// Shot list for "In This Town - Old Goldie's Secret" (Part 45). Adventure with a warm ending. Bright Roblox style, the
// camera always moving, a face held on every big beat and a reaction after every reveal.
// Signature start: the town hall bell rings three times under "In this town" (the three-note bell sting in the mix).
// The clue in plain sight from the first lake shots: Grandpa's line ends in a red bobber and nothing else (my line has
// a big shiny hook with a worm). The last shot matches the first pier shot, so the video loops.
import * as THREE from 'three';
import { lerp, lerpV, ease, easeOut, easeIn, smooth, clamp, noise1 } from '/src/lib.js';
import { makeTown, SQ, BELL, HOME, PIER, PIER_END, PIER_Y, MOOR, SIGN45, SWIM, BEACH, BRIDGE45, DECK_Y, WATER_Y, LAKE_W } from './sets.js';

export const makers = { town: () => makeTown() };
export const captionStyle = { size: 92, weight: 800, stroke: 0.13, shadow: 0.5, y: 0.72, color: '#ffffff', voiceColor: '#ffd23f', voiceScale: 1.35,
  emoji: { fish: '🐟', secret: '🤫', wig: '👨‍🦲', spinach: '🥬', pickles: '🐶', cat: '🐱', pier: '🎣', statue: '🗿', phone: '📱', goldie: '🐠',
    boat: '🚣', bridge: '🌉', pull: '💪', hook: '🪝', saturday: '📅' } };
export const chipStyle = { y: 0.155 };
export const style = { roblox: true };

export function buildShots(TL) {
  const line = (id) => TL.lines.find((l) => l.id === id);
  const ls = (id) => line(id).s;
  const le = (id) => line(id).e;
  const w = (id, i) => line(id).words[i].s;
  const we = (id, i) => line(id).words[i].e;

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
  const V = new THREE.Vector3(), V2 = new THREE.Vector3();
  const headOf = (c) => { c.root.updateMatrixWorld(true); c.head.getWorldPosition(V); const k = c.root.scale.x; return [V.x, V.y + 0.6 * k, V.z]; };
  const faceCam = (C, T, u, c, { d0 = 6.6, d1 = 5.9, side = 0.25, dy = 0.2, ly = 0, ox = 0, fov = 40, shake = 0.005 } = {}) => {
    const h = headOf(c), a = c.root.rotation.y + side;
    const p = (d) => [h[0] + Math.sin(a) * d + ox, h[1] + dy, h[2] + Math.cos(a) * d];
    cam(C, T, u, p(d0), p(d1), [h[0] + ox, h[1] + ly, h[2]], null, fov, shake);
  };
  // a fish's face: where it is, and a close-up on it
  const fishHead = (f) => { f.root.updateMatrixWorld(true); V.set(0, f.h * 0.1, f.len / 2).applyMatrix4(f.root.matrixWorld); return [V.x, V.y, V.z]; };
  const fishCam = (C, T, u, f, { d0 = 4, d1 = 3.2, side = 0.25, dy = 0.3, ly = 0, fov = 40, shake = 0.005 } = {}) => {
    const h = fishHead(f); f.root.updateMatrixWorld(true); V2.set(0, 0, 1).transformDirection(f.root.matrixWorld);
    const a = Math.atan2(V2.x, V2.z) + side, s = f.root.scale.x;
    const p = (d) => [h[0] + Math.sin(a) * d * s, h[1] + dy * s, h[2] + Math.cos(a) * d * s];
    cam(C, T, u, p(d0), p(d1), [h[0], h[1] + ly * s, h[2]], null, fov, shake);
  };
  const ftalk = (T, id, open = 'talk', closed = 'neutral') => talk(T, id, open, closed);
  const blink = (T, f, every = 3.1, ph = 0) => (((T + ph) % every) < 0.13 ? 'blink' : f);
  const cblink = (T, f, every = 3.1, ph = 0) => (((T + ph) % every) < 0.13 ? 'sleepSmile' : f);   // a character's blink (only fish have 'blink')
  const shots = [];
  const add = (start, set, fx, run, extra = {}) => shots.push({ start, set, fx, run, ...extra });

  const DAY = { exposure: 1.02, bloom: [0.4, 0.5, 0.85], vignette: 0.2, sat: 1.16 };
  const DAWN = { exposure: 1.04, bloom: [0.55, 0.55, 0.8], vignette: 0.28, sat: 1.15 };
  const WARM = { exposure: 1.02, bloom: [0.45, 0.5, 0.85], vignette: 0.28, sat: 1.12 };
  const FLASH = { exposure: 1.06, bloom: [0.45, 0.5, 0.85], vignette: 0.45, sat: 0.6, sepia: 1.6 };

  // ---------- staging helpers ----------
  const town = (S, x, z, mood = 0, k = 1, front = false) => { S.reset(); S.setMood(mood); S.light(x, z, k, front); };
  const lakeT = (S, T, x, z, mood = 0.25, k = 1.2, front = false) => { town(S, x, z, mood, k, front); S.lakeTick(T); };
  const run = (T, rate = 13, amp = 1.0, x = {}) => ({ walk: T * rate, walkAmp: amp, lean: 0.22, ...x });
  const walkP = (T, rate = 8, amp = 0.55, x = {}) => ({ walk: T * rate, walkAmp: amp, ...x });
  const count = (T, t0, t1, a, b) => Math.round(lerp(a, b, easeOut(clamp((T - t0) / (t1 - t0)))));
  const toward = (a, b) => Math.atan2(b[0] - a[0], b[1] - a[1]);
  const MAX_SIT = 1.18;   // a sitting character's seat is this far above its root (times its scale)
  // where a hand is in the world
  const handW = (c, side = 'R', d = 2.1) => { c.root.updateMatrixWorld(true); const sh = side === 'R' ? c.shR : c.shL; V.set(0, -d, 0.25); sh.localToWorld(V); return [V.x, V.y, V.z]; };
  // a rod in a hand: elev = angle above level, yawOff turns it from where the holder faces, bend < 0 pulls the tip down
  const rodIn = (r, c, elev = 0.6, bend = 0, yawOff = 0, side = 'R', at = null) => {
    const h = at || handW(c, side); r.root.visible = true; r.root.position.set(h[0], h[1], h[2]);
    r.root.rotation.set(-(Math.PI / 2 - elev), c.root.rotation.y - Math.PI + yawOff, 0, 'YXZ'); r.bend(bend);
    const t = r.tipW(); return [t.x, t.y, t.z];
  };
  const HOLD = { armL: [-1.0, 0, 0.42], armR: [-1.1, 0, -0.2] };
  const HOLD_UP = { armL: [-1.45, 0, 0.42], armR: [-1.55, 0, -0.2] };
  const PULL = { armL: [-1.25, 0, 0.36], armR: [-1.3, 0, -0.18], lean: -0.32 };
  // a line from a rod tip down to a bobber floating on the water (and the end below it under water)
  const fishLine = (S, ln, tip, bob, bobM, T, ph = 0, rip = -1) => {
    const y = WATER_Y + 0.08 + Math.sin(T * 2.2 + ph) * 0.04;
    ln.span(tip, [bob[0], y + 0.3, bob[1]], 0.35, 0.026);
    bobM.visible = true; bobM.position.set(bob[0], y, bob[1]); bobM.rotation.set(Math.sin(T * 1.7 + ph) * 0.08, 0, Math.sin(T * 1.3 + ph) * 0.08);
    if (rip >= 0) S.ripAt(rip, bob[0], bob[1], T + ph, 0.55, 0.7);
  };
  // Grandpa's line hanging from his tip in the air: the bobber, then nothing (the clue)
  const bareLine = (S, tip, T, drop = 1.9, sway = 0.12, ph = 0) => {
    const sx = Math.sin(T * 1.6 + ph) * sway, sz = Math.cos(T * 1.3 + ph) * sway * 0.6;
    const b = [tip[0] + sx, tip[1] - drop, tip[2] + sz], k = [tip[0] + sx * 1.4, tip[1] - drop - 0.85, tip[2] + sz * 1.4];
    S.lineG.set([tip, [lerp(tip[0], b[0], 0.5), lerp(tip[1], b[1], 0.5), lerp(tip[2], b[2], 0.5)], [b[0], b[1] + 0.3, b[2]], b, k]);
    S.bobG.visible = true; S.bobG.position.set(b[0], b[1], b[2]); S.knotG.visible = true; S.knotG.position.set(...k);
    return k;
  };
  // my line hanging from my tip, with the big hook and worm on it
  const hookLine = (S, tip, T, drop = 1.6, sway = 0.1, ph = 1) => {
    const sx = Math.sin(T * 1.7 + ph) * sway, sz = Math.cos(T * 1.2 + ph) * sway * 0.6;
    const e = [tip[0] + sx, tip[1] - drop, tip[2] + sz];
    S.lineM.set([tip, [lerp(tip[0], e[0], 0.5), lerp(tip[1], e[1], 0.5), lerp(tip[2], e[2], 0.5)], e]);
    S.hookM.visible = true; S.hookM.position.set(...e); S.hookM.rotation.set(0, T * 0.4 + ph, Math.sin(T * 2 + ph) * 0.1);
    return e;
  };

  // a point beside someone, in their own frame (x to their side, z ahead), from a world point h
  const side = (c, h, dx = 0, dz = 0, dy = 0) => { const r = c.root.rotation.y; return [h[0] + Math.cos(r) * dx + Math.sin(r) * dz, h[1] + dy, h[2] - Math.sin(r) * dx + Math.cos(r) * dz]; };
  const loc = (o, x, y, z) => { o.updateWorldMatrix(true, false); V.set(x, y, z).applyMatrix4(o.matrixWorld); return [V.x, V.y, V.z]; };
  // a camera fixed to the boat (its frame: x to the side, z to the bow)
  const boatCam = (S, C, T, u, p0, p1, l0, l1 = null, fov = 46, shake = 0.02) => cam(C, T, u, loc(S.boat, ...p0), loc(S.boat, ...(p1 || p0)), loc(S.boat, ...l0), l1 ? loc(S.boat, ...l1) : null, fov, shake);
  // hold a small fish beside someone's head (dx: their side; it faces their ear)
  const fishAtEar = (f, c, dx = 1.1, dz = 0.25, dy = -0.25, turn = 0) => {
    const h = headOf(c), p = side(c, h, dx, dz, dy); f.root.visible = true;
    f.at(p[0], p[1], p[2], c.root.rotation.y - Math.sign(dx) * Math.PI / 2 + turn); return f;
  };

  // ---------- the pier ----------
  const ME_P = [PIER_END[0] + 0.5, PIER_END[1] - 0.55], GP_P = [PIER_END[0] - 1.9, PIER_END[1] + 0.2], DAD_P = [PIER_END[0] + 2.75, PIER_END[1] - 0.55];
  const BOB_G = [GP_P[0] - 1.6, PIER_END[1] - 6.8], BOB_M = [ME_P[0] + 0.8, PIER_END[1] - 6.0], BOB_D = [DAD_P[0] + 1.6, PIER_END[1] - 6.4];
  const meEdge = (S, f = 'smile', x = {}) => S.put(S.me, ME_P[0], ME_P[1], Math.PI, { sit: true, ...HOLD, ...x }, f, PIER_Y - MAX_SIT * S.me.o.scale + 0.02);
  const gpStool = (S, f = 'smile', x = {}) => S.put(S.grandpa, GP_P[0], GP_P[1], Math.PI, { sit: true, ...HOLD, ...x }, f, PIER_Y + 1.24 - MAX_SIT * S.grandpa.o.scale);
  const mooredBoat = (S, T) => { S.boat.visible = true; S.boat.position.set(MOOR[0], WATER_Y - 0.18 + Math.sin(T * 1.4) * 0.04, MOOR[1]); S.boat.rotation.set(Math.sin(T * 1.1) * 0.01, Math.PI, Math.sin(T * 1.3) * 0.015); };
  // both fishing off the end of the pier; bobbers out on the water (mine with my hook under it)
  const pierFish = (S, T, gf = 'smile', mf = 'smile', o = {}) => {
    const g = gpStool(S, gf, o.gp || {}), m = meEdge(S, mf, o.me || {});
    const tg = rodIn(S.rodG, g, o.ge ?? 0.62, -0.05, 0.12), tm = o.noMe ? null : rodIn(S.rodM, m, o.me2 ?? 0.55, -0.04, -0.1);
    if (!o.noLines) { fishLine(S, S.lineG, tg, BOB_G, S.bobG, T, 0, 0); if (tm) fishLine(S, S.lineM, tm, BOB_M, S.bobM, T, 1.3, 1); }
    mooredBoat(S, T);
    return { g, m, tg, tm };
  };
  // the opening (and the last shot, the loop): I hold a little fish to my ear; Grandpa's line hangs in the air: a bobber, and nothing
  const opening = (S, T, fishFace, myFace) => {
    const { g, m } = pierFish(S, T, cblink(T, 'smile', 3.3), myFace, { noLines: true, noMe: true, me: { armL: [-2.2, 0, 0.75], armR: [-0.6, 0, -0.2] }, gp: HOLD_UP });
    const tg = rodIn(S.rodG, g, 0.92, 0.08, -0.45); bareLine(S, tg, T, 2.7, 0.1);
    fishAtEar(S.kfish, m, -1.55, 0.45, -0.3, -0.55); S.kfish.pose({ swim: T * 11, amp: 0.35 }); S.kfish.setFace(fishFace);
    return { g, m };
  };
  const OPEN_CAM = (C, T, u) => cam(C, T, u, [PIER_END[0] - 4.6, PIER_Y + 5.4, PIER_END[1] - 13.5], [PIER_END[0] - 3.8, PIER_Y + 5.0, PIER_END[1] - 11.6], [PIER_END[0] - 0.6, PIER_Y + 4.3, PIER_END[1] - 1.0], null, 44, 0.008);

  // ---------- the boat ----------
  const boatAt = (S, x, z, ry, T, roll = 0, pitch = 0) => {
    const b = S.boat; b.visible = true; b.position.set(x, WATER_Y - 0.18 + Math.sin(T * 1.6) * 0.05, z);
    b.rotation.set(pitch + Math.sin(T * 1.2) * 0.012, ry, roll + Math.sin(T * 1.5) * 0.018, 'YXZ'); b.updateMatrixWorld(true); return b;
  };
  // put someone in the boat: lx, lz in the boat's frame; seat: sit on the seat there, else stand at ly
  const inBoat = (S, c, lx, lz, lry, p, f, { seat = true, ly = 0.25 } = {}) => {
    const b = S.boat, sc = c.o.scale, y = seat ? b.userData.seatY - MAX_SIT * sc : ly;
    V.set(lx, y, lz).applyMatrix4(b.matrixWorld);
    S.put(c, V.x, V.z, b.rotation.y + lry, seat ? { sit: true, ...p } : p, f, V.y);
    c.root.rotation.z = b.rotation.z * 0.8; return c;
  };
  // the chase: the boat's path from the pier, through the swimming lesson, under the bridge, to the beach
  const PATH = new THREE.CatmullRomCurve3([[MOOR[0], 0, MOOR[1]], [-9, 0, -168], [5, 0, -178], [24, 0, -182], [46, 0, -181], [75, 0, -179], [101, 0, -177], [117, 0, -166], [121, 0, -156]].map((q) => new THREE.Vector3(...q)));
  const KEYS = [[55.4, 0], [56.6, 0.03], [59.8, 0.3], [62.6, 0.56], [67.4, 0.7], [73.4, 0.8], [76.6, 0.9], [79.5, 1.0]];
  const chaseF = (T) => { if (T <= KEYS[0][0]) return 0; for (let i = 1; i < KEYS.length; i++) if (T < KEYS[i][0]) return lerp(KEYS[i - 1][1], KEYS[i][1], (T - KEYS[i - 1][0]) / (KEYS[i][0] - KEYS[i - 1][0])); return 1; };
  const PP = new THREE.Vector3(), PT = new THREE.Vector3();
  const pathAt = (f) => { PATH.getPointAt(clamp(f), PP); PATH.getTangentAt(clamp(f, 0, 0.999), PT); return [PP.x, PP.z, Math.atan2(PT.x, PT.z)]; };
  const chaseBoat = (S, T, fOff = 0) => {
    const f = chaseF(T) + fOff, [x, z, ry] = pathAt(f), sp = clamp((chaseF(T + 0.1) - chaseF(T)) * 40);
    boatAt(S, x, z, ry, T, Math.sin(T * 7) * 0.03 * sp, -0.07 * sp);
    const pts = []; for (let k = 1; k <= 26; k++) { const [wx, wz] = pathAt(f - k * 0.0045); pts.push([wx, wz, k * 0.09]); }
    if (f > 0.01) S.wake(pts, 1.0 + sp * 0.4);
    // Goldie, just under the surface ahead: only her fin breaks the water
    const [gx, gz, gry] = pathAt(Math.min(1, f + 0.05));
    S.goldie.root.visible = true; S.goldie.at(gx, WATER_Y - 1.75, gz, gry); S.goldie.pose({ swim: T * 9, amp: 0.4 });
    return { f, x, z, ry, sp, g: [gx, WATER_Y - 0.2, gz] };
  };
  const goldieMouth = (S) => fishHead(S.goldie);
  const CREW_P = { armL: [-1.45, 0, 0.55], armR: [-1.45, 0, -0.55], lean: -0.2 };
  const chaseCrew = (S, T, gf, mf) => {
    const g = inBoat(S, S.grandpa, 0, 1.4, 0, PULL, gf, { seat: false, ly: 0.2 });
    const m = inBoat(S, S.me, 0.1, -0.6, 0, CREW_P, mf, { seat: false, ly: 0.2 });
    return { g, m };
  };
  const crew3 = (S, T, gf, mf, df) => {
    const { g, m } = chaseCrew(S, T, gf, mf);
    const d = inBoat(S, S.dad, -0.05, 3.1, 0, { ...PULL, lean: -0.38 }, df, { seat: false, ly: 0.2 });
    return { g, m, d };
  };
  // the rod in Grandpa's hands, the line to Goldie
  const chaseRod = (S, c, bend = -0.9, sag = 0) => { const tm = rodIn(S.rodM, c, 0.5, bend, 0); S.lineM.span(tm, goldieMouth(S), sag); return tm; };

  // the beach after the catch: Goldie in the shallows, us at the water's edge, the town behind
  const GRY = Math.PI / 2 - 0.4, GB = [119.5, -150.8], ME_B = [121.3, -144.8], GP_B = [118.3, -145.2], DAD_B = [124.4, -145.0];
  const beach = (S, T, mood = 0.25) => {
    lakeT(S, T, GB[0], GB[1] + 4, mood, 1.0, false);
    S.goldie.root.visible = true; S.goldie.at(GB[0], WATER_Y - 0.15 + Math.sin(T * 1.5) * 0.06, GB[1], GRY); S.goldie.pose({ swim: T * 2.2, amp: 0.15 });
    boatAt(S, 112.5, -152.5, 0.5, T);
    S.ripAt(0, GB[0] - 2.2, GB[1] + 1.0, T, 0.4, 2.0); S.ripAt(1, GB[0] + 2.2, GB[1] - 0.5, T + 0.5, 0.4, 2.2);
  };
  const crowdBeach = (S, T, face, mode = 'idle', lean = 0) => {
    S.crowd44.visible = true;
    S.crowd44.people.forEach((p, k) => { const n = S.crowd44.people.length, a = lerp(-1.05, 1.05, (k + 0.5) / n), rr = k % 2 ? 17.0 : 13.8; p.x = GB[0] + Math.sin(a) * rr * 1.2; p.z = GB[1] + Math.cos(a) * rr; });
    S.crowd44.update(T, { mode, face, look: [GB[0], GB[1]], lean });
  };
  const us3 = (S, mf, gf, df, o = {}) => {
    const mp = o.mpos || ME_B, m = S.put(S.me, mp[0], mp[1], o.mry ?? Math.PI, o.mp || {}, mf);
    const g = S.put(S.grandpa, GP_B[0], GP_B[1], o.gry ?? Math.PI + 0.12, o.gp || {}, gf);
    const d = S.put(S.dad, DAD_B[0], DAD_B[1], o.dry ?? Math.PI - 0.12, o.dp || {}, df);
    return { m, g, d };
  };
  const GOLDIE_CAM = (S, C, T, u, d0 = 9.5, d1 = 8.2, sd = 0) => fishCam(C, T, u, S.goldie, { d0, d1, side: sd, dy: 1.3, ly: 0.1, fov: 40 });

  // ===== THE RULE =====
  // 1. "In this town,": the town hall bell rings three times (our signature start)
  add(0, 'town', DAY, (T, t, u, S, C, fx) => {
    town(S, SQ[0], -80, 0.35, 1.2);
    S.bell.rotation.z = Math.sin((T - 0.1) / 0.64 * Math.PI * 2) * 0.42 * Math.exp(-T * 0.6);
    flashIn(fx, T - 0.1, 0.14, 0.25);
    cam(C, T, u, [BELL[0] + 2.4, 43.6, BELL[2] + 21], [BELL[0] + 1.4, 44.4, BELL[2] + 16.5], [BELL[0], 45.0, BELL[2]], null, 42, 0.02);
  }, { chip: 'IN THIS TOWN...' });
  // 2. "every fish you catch has to tell you one secret.": the pier at sunrise; a little fish whispers in my ear
  add(w('l01', 3) - 0.08, 'town', DAWN, (T, t, u, S, C) => {
    lakeT(S, T, PIER_END[0], PIER_END[1], 0.55, 1.2, true);
    const sec = T > w('l01', 11) - 0.05;
    opening(S, T, sec ? (Math.sin(T * 24) > 0 ? 'talk' : 'whisper') : 'neutral', sec ? 'gasp' : 'happy');
    OPEN_CAM(C, T, u);
  }, { chip: 'THE LAKE', hud: (T) => (T > w('l01', 11) ? { icon: '🐟', text: '= 1 SECRET', pop: T - w('l01', 11) } : null) });
  // 3. "Then you let it go.": I let it go: plop
  add(w('l01', 13) - 0.1, 'town', DAWN, (T, t, u, S, C) => {
    lakeT(S, T, PIER_END[0], PIER_END[1], 0.55, 1.2, true);
    const t0 = w('l01', 15), g = clamp((T - t0) / 0.55);
    const { m, g: gp } = pierFish(S, T, 'smile', T > t0 + 0.3 ? 'hugeGrin' : 'smile', { noLines: true, noMe: true, me: g > 0 ? { armL: [-2.8, 0, -0.4], armR: [-2.8, 0, 0.4] } : { armL: [-1.7, 0, 0.35], armR: [-1.7, 0, -0.35] }, gp: HOLD_UP });
    const tg = rodIn(S.rodG, gp, 1.0, 0.08, -0.45); bareLine(S, tg, T, 2.0, 0.1);
    const h = headOf(m), p0 = side(m, h, 0, 1.3, -1.4), p1 = [ME_P[0] + 0.4, WATER_Y - 0.3, ME_P[1] - 3.8];
    const f = S.kfish; f.root.visible = T < t0 + 0.75; f.setFace(g > 0 ? 'happy' : 'neutral'); f.pose({ swim: T * 16, amp: 0.55 });
    f.at(lerp(p0[0], p1[0], g), lerp(p0[1], p1[1], easeIn(g)) + Math.sin(Math.PI * g) * 1.2, lerp(p0[2], p1[2], g), Math.PI, lerp(-0.3, 1.1, g));
    S.spray([p1[0], WATER_Y, p1[2]], T - t0 - 0.55, { up: 0.45, spread: 0.5, size: 0.7 });
    if (T > t0 + 0.55) S.ripAt(2, p1[0], p1[2], T - t0 - 0.55, 0.9, 1.2);
    cam(C, T, u, [ME_P[0] + 4.0, PIER_Y + 3.0, ME_P[1] - 12.0], [ME_P[0] + 3.2, PIER_Y + 2.8, ME_P[1] - 10.8], [ME_P[0] - 0.4, PIER_Y + 1.9, ME_P[1] - 1.8], null, 44, 0.008);
  });

  // ===== THE EXAMPLES =====
  // 4. "The librarian caught a trout that told her,": on the west shore, the mayor beside her
  const LIB_S = [-44, -158.5], LIB_RY = 0.25, MAY_S = [-46.4, -161.2];
  const libShore = (S, T, lf, mf, gust = 0) => {
    lakeT(S, T, LIB_S[0], LIB_S[1], 0.3, 1.0, false);
    const L = S.put(S.librarian, LIB_S[0], LIB_S[1], LIB_RY, { armR: [-2.45, 0, 0.15], armL: [-0.3, 0, 0.15] }, lf);
    fishAtEar(S.trout, L, 1.0, 0.35, -0.3, 0.5); S.trout.pose({ swim: T * 6, amp: 0.22 });
    S.put(S.mayorB, MAY_S[0], MAY_S[1], 0.55, { armL: [-0.3, 0, 0.2], armR: [-0.3, 0, -0.2], lean: -0.05 }, mf);
    if (gust > 0) { const g = easeOut(clamp(gust)); S.wig.position.set(0.3 * g, 3.4 * g, -1.8 * g); S.wig.rotation.set(-1.4 * g, 0.6 * g, 0.4 * g); }
    return L;
  };
  add(ls('l02') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    libShore(S, T, 'happy', 'proud'); S.trout.setFace('neutral');
    const a = LIB_RY - 0.4, c = [LIB_S[0] - 0.8, 0, LIB_S[1] - 1.0];
    cam(C, T, u, [c[0] + Math.sin(a) * 12.5, 5.0, c[2] + Math.cos(a) * 12.5], [c[0] + Math.sin(a) * 10.8, 4.8, c[2] + Math.cos(a) * 10.8], [c[0], 3.9, c[2]], null, 42, 0.008);
  }, { chip: 'THE LIBRARIAN' });
  // 5. "The mayor wears a wig.": the trout whispers in her ear
  add(ls('tr0') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    libShore(S, T, T > w('tr0', 4) ? 'gasp' : 'smile', 'proud');
    S.trout.setFace(ftalk(T, 'tr0', 'whisper', 'sly'));
    const L = S.librarian, h = headOf(L), f = fishHead(S.trout), mid = [(h[0] + f[0]) / 2, (h[1] + f[1]) / 2, (h[2] + f[2]) / 2], a = LIB_RY - 0.05;
    cam(C, T, u, [mid[0] + Math.sin(a) * 6.6, mid[1] + 0.3, mid[2] + Math.cos(a) * 6.6], [mid[0] + Math.sin(a) * 5.6, mid[1] + 0.2, mid[2] + Math.cos(a) * 5.6], mid, null, 40, 0.005);
  });
  // 6. ...a gust: the mayor's top hat and his wig fly off together
  add(w('tr0', 4) + 0.02, 'town', DAY, (T, t, u, S, C, fx) => {
    const g = clamp((T - (w('tr0', 4) + 0.15)) / 0.6);
    libShore(S, T, 'gasp', g > 0.1 ? 'shock' : 'proud', g);
    flashIn(fx, T - (w('tr0', 4) + 0.15), 0.14, 0.3);
    faceCam(C, T, u, S.mayorB, { d0: 10.0, d1: 8.8, side: -0.6, dy: 1.0, ly: 1.2, fov: 44, shake: g > 0 && g < 0.6 ? 0.04 : 0.006 });
  }, { hud: (T) => (T > w('tr0', 4) + 0.4 ? { icon: '👨‍🦲', text: 'WIG!', pop: T - w('tr0', 4) - 0.4 } : null) });
  // 7. "Mr. Ortiz caught a catfish that told him he'd had spinach in his teeth.": on the pier, the catfish talking
  const ORT_S = [PIER[0] - 0.8, PIER[1] - 6];
  const ortizPier = (S, T, f) => {
    lakeT(S, T, ORT_S[0], ORT_S[1], 0.25, 1.0, true);
    const o = S.put(S.ortiz, ORT_S[0], ORT_S[1], 0.4, { armR: [-1.3, 0, -0.2], armL: [-0.3, 0, 0.2] }, f, PIER_Y);
    { const h = headOf(o), p = side(o, h, 0.55, 1.35, -1.75); S.catfish.root.visible = true; S.catfish.at(p[0], p[1], p[2], o.root.rotation.y + 0.75, -0.35); } S.catfish.pose({ swim: T * 5, amp: 0.22 });
    return o;
  };
  add(ls('l03') + 0.85, 'town', DAY, (T, t, u, S, C) => {
    ortizPier(S, T, 'smile');
    S.catfish.setFace(T > w('l03', 6) - 0.05 && T < we('l03', 13) ? (Math.sin(T * 26) > 0 ? 'talk' : 'neutral') : 'neutral');
    faceCam(C, T, u, S.ortiz, { d0: 9.5, d1: 8.4, side: 0.3, dy: 0.2, ly: -0.9, fov: 42 });
  }, { chip: 'MR. ORTIZ' });
  // 8. "For three weeks.": his grin: spinach in his teeth
  add(w('l03', 14) - 0.08, 'town', DAY, (T, t, u, S, C) => {
    const o = ortizPier(S, T, 'hugeGrin'); S.spinach(o);
    S.catfish.setFace('sly');
    faceCam(C, T, u, o, { d0: 7.4, d1: 6.6, side: 0.15, dy: 0.1, ly: -0.5, fov: 40 });
  }, { hud: () => ({ icon: '🥬', text: '3 WEEKS' }) });
  // 9. "And Pickles caught one with his mouth.": a splash in the shallows, up he comes with a fish
  const PK_S = [-36, -152];
  add(ls('l04') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    lakeT(S, T, PK_S[0], PK_S[1], 0.25, 1.0, true);
    const t0 = w('l04', 2), g = clamp((T - t0) / 0.45), up = clamp((T - t0 - 0.45) / 0.4);
    const dy = -Math.sin(Math.PI * g) * 1.3;
    S.putDog(S.pickles, PK_S[0], PK_S[1] - 1.5, Math.PI, { head: [g > 0 && up < 1 ? 0.9 : -0.3 * up, 0, 0], wag: T * 14, sit: up > 0.5 }, dy);
    S.pickles.setFace(up > 0.5 ? 'happy' : 'puppy'); S.pickChoc.visible = false;
    if (up > 0) { const p = loc(S.pickles.head, 0, -0.55, 1.45); S.pfish.root.visible = true; S.pfish.at(p[0] + 0.4, p[1], p[2], Math.PI / 2 + Math.PI, 0, 0.2); S.pfish.pose({ swim: T * 18, amp: 0.6 }); S.pfish.setFace('shock'); }
    S.spray([PK_S[0], WATER_Y, PK_S[1] - 3.0], T - t0 - 0.1, { up: 0.6, spread: 0.7, size: 1.0 });
    cam(C, T, u, [PK_S[0] + 3.8, 3.0, PK_S[1] - 11.5], [PK_S[0] + 3.0, 2.7, PK_S[1] - 10.0], [PK_S[0], 1.5, PK_S[1] - 2.0], null, 42, 0.012);
  }, { chip: 'PICKLES' });
  // 10. "It told him the cat next door is scared of him.": the cat on a crate; Pickles, proud; the cat bolts
  add(w('l04', 7) - 0.1, 'town', DAY, (T, t, u, S, C) => {
    lakeT(S, T, PK_S[0], PK_S[1], 0.25, 1.0, true);
    const t0 = w('l04', 15), g = clamp((T - t0) / 0.5);
    S.putDog(S.pickles, PK_S[0], PK_S[1] - 0.5, 0.6, { head: [-0.25, 0, 0], wag: T * 16, sit: true, ears: 0.5 }); S.pickles.setFace('happy'); S.pickChoc.visible = false;
    const p = loc(S.pickles.head, 0, -0.55, 1.45); S.pfish.root.visible = true; S.pfish.at(p[0] - 0.35, p[1], p[2] + 0.1, Math.PI / 2 + 0.6, 0, 0.2); S.pfish.pose({ swim: T * 10, amp: 0.4 }); S.pfish.setFace('whisper');
    S.crate.visible = true; S.crate.position.set(PK_S[0] + 3.4, 0, PK_S[1] + 3.4);
    const cx = PK_S[0] + 3.4 + easeIn(g) * 9, cz = PK_S[1] + 3.4 + easeIn(g) * 3;
    S.putDog(S.cat45, cx, cz, g > 0 ? 1.9 : toward([PK_S[0] + 3.4, PK_S[1] + 3.4], [PK_S[0], PK_S[1]]), g > 0 ? { walk: T * 20, run: true } : { sit: true, ears: 0.8 }, 1.6 - easeIn(g) * 1.6);
    S.cat45.setFace(T > t0 - 0.3 ? 'shock' : 'neutral');
    cam(C, T, u, [PK_S[0] - 7.5, 4.8, PK_S[1] + 15.5], [PK_S[0] - 6.4, 4.4, PK_S[1] + 13.8], [PK_S[0] + 1.7, 1.6, PK_S[1] + 1.4], null, 42, 0.01);
  }, { hud: (T) => (T > w('l04', 15) ? { icon: '🐱', text: 'SCARED OF PICKLES', pop: T - w('l04', 15) } : null) });

  // ===== GRANDPA, FORTY YEARS ON THE PIER =====
  // 11. "But my grandpa has fished on the same old pier": the end of the pier from the side; both lines in the air
  //     (his: a bobber and nothing; mine: a big shiny hook and a worm)
  add(ls('l05') - 0.1, 'town', DAWN, (T, t, u, S, C) => {
    lakeT(S, T, PIER_END[0], PIER_END[1], 0.5, 1.1, true);
    const { g, m } = pierFish(S, T, cblink(T, 'smile'), 'happy', { noLines: true, gp: HOLD_UP, me: HOLD_UP });
    const tg = rodIn(S.rodG, g, 0.95, 0.08, -0.3), kg = bareLine(S, tg, T, 2.4, 0.08);
    const tm = rodIn(S.rodM, m, 0.9, 0.05, 0.3), km = hookLine(S, tm, T, 2.0, 0.08); S.hookM.scale.setScalar(1.35);
    const mid = [(kg[0] + km[0]) / 2, (kg[1] + km[1]) / 2 + 0.5, (kg[2] + km[2]) / 2];
    cam(C, T, u, [mid[0] + 1.2, mid[1] + 0.4, mid[2] - 7.5], [mid[0] + 0.8, mid[1] + 0.3, mid[2] - 6.0], mid, null, 44, 0.006);
  }, { chip: 'THE OLD PIER' });
  // 12. "every single Saturday for forty years.": Grandpa casts; the bare line swings out over the water
  add(w('l05', 10) - 0.08, 'town', DAWN, (T, t, u, S, C) => {
    lakeT(S, T, PIER_END[0], PIER_END[1], 0.5, 1.1, true);
    const c = clamp((T - w('l05', 12)) / 0.7);
    const { g } = pierFish(S, T, c > 0 ? 'happy' : 'smile', 'smile', { noLines: true, gp: HOLD_UP, me2: 0.55 });
    const el = c <= 0 ? 1.08 : lerp(1.45, 0.6, easeOut(c));
    const tg = rodIn(S.rodG, g, el, -0.25 * Math.sin(Math.PI * c) + 0.08 * (1 - c), 0.3);
    if (c < 0.98) bareLine(S, tg, T, lerp(2.0, 0.8, c), 0.12 + c * 0.7); else fishLine(S, S.lineG, tg, BOB_G, S.bobG, T, 0, 0);
    S.lineM.hide(); S.bobM.visible = false;
    cam(C, T, u, [GP_P[0] - 3.5, PIER_Y + 4.8, GP_P[1] - 14.5], [GP_P[0] - 3.0, PIER_Y + 4.6, GP_P[1] - 12.5], [GP_P[0] - 0.4, PIER_Y + 4.6, GP_P[1] - 2.0], null, 44, 0.006);
  }, { hud: (T) => { const n = count(T, w('l05', 13), we('l05', 15), 1, 40); return T > w('l05', 13) ? { icon: '🎣', text: n + ' YEARS', pop: n === 40 ? T - we('l05', 15) : null } : null; } });
  // 13. "So he must know every secret in this whole town.": high over the lake, the pier, the whole town beyond
  add(ls('l06') - 0.1, 'town', DAWN, (T, t, u, S, C) => {
    lakeT(S, T, PIER_END[0], PIER_END[1] + 10, 0.5, 1.6, true);
    pierFish(S, T, 'smile', 'smile');
    cam(C, T, u, [PIER_END[0] - 5, 23, PIER_END[1] - 34], [PIER_END[0] - 3, 19, PIER_END[1] - 28], [PIER_END[0] + 4, 2, PIER_END[1] + 34], [PIER_END[0] + 3, 1.5, PIER_END[1] + 34], 46, 0.01);
  }, { hud: (T) => ({ icon: '🤫', text: count(T, w('l06', 3), we('l06', 9), 0, 10000).toLocaleString('en-US') + ' SECRETS' }) });
  // 14. "And he has never told anyone. Not one.": his face, lips pressed tight
  add(w('l06', 10) - 0.08, 'town', DAWN, (T, t, u, S, C) => {
    lakeT(S, T, PIER_END[0], PIER_END[1], 0.5, 1.1, true);
    const { g, tg } = pierFish(S, T, T > w('l06', 16) ? 'smug' : 'shut', 'smile', { noLines: true });
    const t2 = rodIn(S.rodG, g, 0.62, -0.05, 0.75); fishLine(S, S.lineG, t2, [GP_P[0] - 7.5, PIER_END[1] - 6.5], S.bobG, T, 0, 0);
    faceCam(C, T, u, g, { d0: 6.8, d1: 5.9, side: -0.35, dy: 0.15, fov: 40 });
  }, { hud: (T) => ({ icon: '🤐', text: 'TOLD: 0', color: '#ff6b6b', pop: T > w('l06', 16) ? T - w('l06', 16) : null }) });
  // 15. "The newspaper offered him a thousand dollars.": the paperboy and the front page
  const NEWS_S = [PIER[0] + 3.6, PIER[1] + 4.0];
  add(ls('l07') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    lakeT(S, T, NEWS_S[0], NEWS_S[1], 0.3, 1.0, false);
    const k = S.put(S.nextKid, NEWS_S[0], NEWS_S[1], 0.25, { armL: [-1.05, 0, 0.3], armR: [-1.05, 0, -0.3] }, talk(T, 'l07', 'yell', 'happy'), Math.abs(Math.sin(T * 6)) * 0.25);
    S.paper45.visible = true;
    const p = loc(S.paper45, 0, 0, 0), a = 0.25 + 0.2;
    cam(C, T, u, [p[0] + Math.sin(a) * 9.5, p[1] + 0.6, p[2] + Math.cos(a) * 9.5], [p[0] + Math.sin(a) * 7.8, p[1] + 0.3, p[2] + Math.cos(a) * 7.8], [p[0], p[1] + 0.5, p[2]], null, 42, 0.01);
  }, { hud: () => ({ icon: '📰', text: '$1,000' }) });
  // 16. "The mayor offered him a statue.": the sheet comes off: Grandpa, in stone
  const STAT_S = [PIER[0] + 10, PIER[1] + 6];
  add(w('l07', 7) - 0.08, 'town', DAY, (T, t, u, S, C, fx) => {
    lakeT(S, T, STAT_S[0], STAT_S[1], 0.3, 1.0, false);
    const t0 = w('l07', 12) - 0.1, g = clamp((T - t0) / 0.55);
    S.plinth.visible = true; S.plinth.position.set(STAT_S[0], 0, STAT_S[1]); S.plinth.rotation.y = 0;
    S.put(S.statue, STAT_S[0], STAT_S[1], 0, { armR: [-2.9, 0, -0.3], armL: [-0.2, 0, 0.15] }, 'proud', 1.8);
    S.sheet.position.set(g * 1.5, 5.6 + easeOut(g) * 8, -g * 5); S.sheet.rotation.set(-g * 0.9, 0, -g * 0.8); S.sheet.visible = g < 0.9;
    S.put(S.mayorB, STAT_S[0] + 4.2, STAT_S[1] + 1.8, -0.5, { armL: [-2.6 * g - 0.4, 0, 0.3], armR: [-0.4, 0, -0.2] }, g > 0.2 ? 'hugeGrin' : 'proud');
    flashIn(fx, T - t0 - 0.4, 0.14, 0.25);
    cam(C, T, u, [STAT_S[0] + 3.2, 6.4, STAT_S[1] + 22], [STAT_S[0] + 2.6, 6.8, STAT_S[1] + 18.5], [STAT_S[0] + 0.8, 6.0, STAT_S[1]], null, 44, 0.01);
  }, { hud: (T) => (T > w('l07', 12) + 0.3 ? { icon: '🗿', text: 'A STATUE', pop: T - w('l07', 12) - 0.3 } : null) });
  // 17. "My lips are sealed.": Grandpa zips his lips, a wink
  add(ls('g0') - 0.12, 'town', DAWN, (T, t, u, S, C) => {
    lakeT(S, T, PIER_END[0], PIER_END[1], 0.5, 1.1, true);
    const z = clamp((T - w('g0', 3)) / 0.35), fc = T > w('g0', 3) + 0.4 ? 'wink' : talk(T, 'g0', 'softTalk', 'smile');
    const { g } = pierFish(S, T, fc, 'smile', { gp: { armL: [-1.0, 0, 0.42], armR: [-2.55, lerp(-0.6, 0.6, z), -0.55] }, noLines: true });
    S.rodG.root.visible = false;
    faceCam(C, T, u, g, { d0: 6.8, d1: 6.0, side: -0.5, dy: 0.1, fov: 40 });
  });

  // ===== DAD =====
  // 18. "My dad used to fish with Grandpa every Saturday, when he was my age.": thirty years ago, the same pier
  add(ls('l08') - 0.1, 'town', FLASH, (T, t, u, S, C) => {
    lakeT(S, T, PIER_END[0], PIER_END[1], 0.35, 1.1, true);
    const g = S.put(S.gpYoung, GP_P[0], GP_P[1], Math.PI, { sit: true, ...HOLD }, T > w('l08', 9) + 0.3 ? 'laugh' : 'smile', PIER_Y + 1.24 - MAX_SIT * S.gpYoung.o.scale);
    const t0 = w('l08', 9), up = clamp((T - t0) / 0.5);
    const k = S.put(S.kidDad, ME_P[0] + 0.3, ME_P[1] + 0.6, Math.PI, up > 0 ? { ...HOLD_UP, lean: -0.15 } : HOLD, up > 0.3 ? 'hugeGrin' : 'happy', PIER_Y);
    const tg = rodIn(S.rodY, g, 0.6, -0.04, 0.12); fishLine(S, S.lineY, tg, BOB_G, S.bobG, T, 0);
    const tk = rodIn(S.rodK, k, lerp(0.5, 1.2, up), lerp(-0.25, -0.45, up), -0.15);
    const fy = lerp(WATER_Y - 0.3, tk[1] - 1.5, easeOut(up)), fz = tk[2] - (1 - up) * 3;
    S.lineK.span(tk, [tk[0], fy + 0.5, fz], 0.05);
    S.kfish.root.visible = true; S.kfish.at(tk[0], fy, fz, Math.PI / 2, 0, -Math.PI / 2 + 0.3); S.kfish.pose({ swim: T * 16, amp: 0.6 }); S.kfish.setFace('happy');
    mooredBoat(S, T);
    cam(C, T, u, [PIER_END[0] + 5.8, PIER_Y + 4.4, PIER_END[1] - 11.0], [PIER_END[0] + 4.8, PIER_Y + 4.1, PIER_END[1] - 9.4], [PIER_END[0] - 0.4, PIER_Y + 3.6, PIER_END[1]], null, 44, 0.008);
  }, { chip: '30 YEARS AGO' });
  // 19. "Now he's always at work. Always on the phone.": Dad down the front path, phone at his ear; me on the porch steps with two rods
  const ME_STEP = [-1.4, -15.6];
  const PHONE_ARM = { armR: [-2.6, 0, -0.5], armL: [-0.15, 0, 0.1] };
  const meSteps = (S, f, x = {}) => { const m = S.put(S.me, ME_STEP[0], ME_STEP[1], 0.15, { armL: [-0.55, 0, 0.25], armR: [-0.55, 0, -0.25], ...x }, f, 1.25); rodIn(S.rodM, m, 1.35, 0, Math.PI - 0.35, 'R'); rodIn(S.rodK, m, 1.35, 0, Math.PI + 0.35, 'L'); return m; };
  add(w('l08', 14) - 0.08, 'town', WARM, (T, t, u, S, C) => {
    town(S, HOME[0], HOME[1] + 8, 0.3, 1.0);
    const zz = lerp(-13.5, -7.0, clamp((T - w('l08', 14) + 0.1) / 2.4));
    S.put(S.dad, 2.0, zz, 0.15, walkP(T, 8, 0.45, PHONE_ARM), talk(T, 'l08', 'softTalk', 'smile'));
    S.phone.visible = true; S.briefcase.visible = true;
    meSteps(S, 'smile');
    cam(C, T, u, [9.5, 5.2, 0.5], [8.6, 4.9, -1.2], [0.4, 3.4, -11.5], [1.0, 3.4, -10.0], 42, 0.008);
  }, { hud: (T) => (T > w('l08', 19) ? { icon: '📱', text: 'ALWAYS', pop: T - w('l08', 19) } : null) });
  // 20. "Next Saturday, buddy. I promise.": Dad turns back, half listening to the phone
  add(ls('d0') - 0.12, 'town', WARM, (T, t, u, S, C) => {
    town(S, HOME[0], HOME[1] + 8, 0.3, 1.0);
    const d = S.put(S.dad, 1.8, -7.6, Math.PI + 0.5, PHONE_ARM, talk(T, 'd0', 'softTalk', 'smile'));
    S.phone.visible = true; S.briefcase.visible = true;
    meSteps(S, 'smile');
    faceCam(C, T, u, d, { d0: 7.2, d1: 6.4, side: -0.75, dy: 0.1, fov: 40 });
  }, { hud: () => ({ icon: '📅', text: 'NEXT SATURDAY' }) });
  // 21. "He's said that for three years.": me, on the steps with the two rods
  add(ls('l09') - 0.1, 'town', WARM, (T, t, u, S, C) => {
    town(S, HOME[0], HOME[1] + 8, 0.3, 1.0);
    const m = meSteps(S, 'worried', { head: [0.2, 0, 0] });
    faceCam(C, T, u, m, { d0: 7.4, d1: 6.6, side: 0.45, dy: 0.3, ly: -0.4, fov: 42 });
  }, { hud: (T) => (T > w('l09', 3) ? { icon: '📅', text: count(T, w('l09', 3), we('l09', 5), 2, 156) + ' SATURDAYS', color: '#ff6b6b' } : null) });

  // ===== OLD GOLDIE =====
  // 22. "So it's just me and Grandpa.": the two of us out on the pier at dawn, rods on our shoulders
  add(ls('l10') - 0.1, 'town', DAWN, (T, t, u, S, C) => {
    lakeT(S, T, PIER[0], PIER[1] - 8, 0.6, 1.0, true);
    const zz = lerp(PIER[1] - 1.5, PIER[1] - 7.5, clamp((T - ls('l10')) / 3));
    const g = S.put(S.grandpa, PIER[0] - 1.3, zz - 0.4, Math.PI, walkP(T, 6, 0.4, { armR: [-2.6, 0, -0.2] }), 'smile', PIER_Y);
    const m = S.put(S.me, PIER[0] + 1.3, zz, Math.PI, walkP(T + 0.4, 7, 0.45, { armR: [-2.6, 0, -0.2] }), 'smile', PIER_Y);
    rodIn(S.rodG, g, 0.5, 0.05, Math.PI - 0.4); rodIn(S.rodM, m, 0.5, 0.05, Math.PI - 0.4);
    mooredBoat(S, T);
    cam(C, T, u, [PIER[0] + 2.5, PIER_Y + 4.0, PIER[1] - 21], [PIER[0] + 2.0, PIER_Y + 3.7, PIER[1] - 18], [PIER[0], PIER_Y + 3.0, PIER[1] - 5], null, 44, 0.008);
  });
  // 23. "And Grandpa says there's one fish nobody has ever caught.": in the boat, Grandpa leans in and whispers
  const moored = (S, T, gf, mf, o = {}) => {
    lakeT(S, T, MOOR[0], MOOR[1], o.mood ?? 0.6, 1.0, true);
    boatAt(S, MOOR[0], MOOR[1], Math.PI, T);
    const g = inBoat(S, S.grandpa, 0, -2.7, o.gry ?? 0, { ...HOLD, ...(o.gp || {}) }, gf);
    const m = inBoat(S, S.me, 0, 2.9, o.mry ?? 0, { ...HOLD, ...(o.mp || {}) }, mf);
    return { g, m };
  };
  add(w('l10', 6) - 0.08, 'town', DAWN, (T, t, u, S, C) => {
    lakeT(S, T, PIER_END[0], PIER_END[1], 0.6, 1.1, true);
    const { g } = pierFish(S, T, T > w('l10', 9) ? 'hush' : 'smirk', 'worried', { noLines: true, gp: { ...HOLD, lean: 0.2 } });
    g.root.rotation.y = Math.PI - 0.45;
    const tm = rodIn(S.rodM, S.me, 0.55, -0.04, -0.1); fishLine(S, S.lineM, tm, BOB_M, S.bobM, T, 1.3, 1);
    faceCam(C, T, u, g, { d0: 9.5, d1: 8.4, side: -0.4, dy: 0.2, ly: -0.8, fov: 42 });
  });
  // 24. "Old Goldie.": the sign by the pier
  add(ls('l11') - 0.1, 'town', DAWN, (T, t, u, S, C) => {
    lakeT(S, T, SIGN45[0], SIGN45[1], 0.6, 1.0, false);
    const a = 0.35, d0 = 7.4, d1 = 5.6;
    cam(C, T, u, [SIGN45[0] + Math.sin(a) * d0 + 0.8, 4.7, SIGN45[1] + Math.cos(a) * d0], [SIGN45[0] + Math.sin(a) * d1, 4.4, SIGN45[1] + Math.cos(a) * d1], [SIGN45[0], 4.3, SIGN45[1]], null, 42, 0.006);
  }, { chip: 'OLD GOLDIE' });
  // 25. "The biggest fish in the lake.": a huge golden fin slides past the boat
  add(w('l11', 2) - 0.08, 'town', DAWN, (T, t, u, S, C) => {
    lakeT(S, T, PIER_END[0], PIER_END[1], 0.6, 1.1, false);
    pierFish(S, T, 'shock', 'shock', { noLines: true });
    const f = clamp((T - w('l11', 2)) / 2.6), gx = PIER_END[0] + lerp(-7, 7, f), gz = PIER_END[1] - 8.5;
    S.goldie.root.visible = true; S.goldie.at(gx, WATER_Y - 1.35, gz, Math.PI / 2); S.goldie.pose({ swim: T * 3, amp: 0.35 });
    S.ripAt(0, gx + 1, gz, T, 0.9, 2.4); S.ripAt(1, gx - 2.5, gz, T + 0.4, 0.9, 2.0);
    S.wake([[gx - 1.5, gz, 0.1], [gx - 3.5, gz, 0.4], [gx - 5.5, gz, 0.8], [gx - 7.5, gz, 1.2], [gx - 9.5, gz, 1.6]], 1.0);
    cam(C, T, u, [PIER_END[0] - 1.5, PIER_Y + 2.0, PIER_END[1] - 18.5], [PIER_END[0] - 1.2, PIER_Y + 2.2, PIER_END[1] - 17.0], [PIER_END[0] - 0.5, PIER_Y + 2.4, PIER_END[1]], null, 46, 0.008);
  }, { hud: (T) => (T > w('l11', 3) ? { icon: '🐠', text: 'THE BIGGEST', pop: T - w('l11', 3) } : null) });
  // 26. "She's a hundred years old, and she knows the biggest secret in town.": her face, just above the water, then gone
  add(w('l11', 8) - 0.08, 'town', DAWN, (T, t, u, S, C) => {
    lakeT(S, T, MOOR[0], MOOR[1] - 10, 0.6, 1.0, true);
    const sink = clamp((T - w('l11', 18)) / 0.9), gx = MOOR[0] + 2, gz = MOOR[1] - 10;
    S.goldie.root.visible = true; S.goldie.at(gx, WATER_Y - 0.1 - easeIn(sink) * 2.6, gz, Math.PI - 0.5); S.goldie.pose({ swim: T * 1.5, amp: 0.12 });
    S.goldie.setFace(T > w('l11', 15) ? 'sly' : blink(T, 'wise', 2.6));
    S.ripAt(0, gx + 0.8, gz - 2, T, 0.5, 2.4);
    fishCam(C, T, u, S.goldie, { d0: 10.5, d1: 9.0, side: 0.15, dy: 1.6, ly: -0.1, fov: 38 });
  }, { hud: (T) => (T > w('l11', 10) ? { icon: '🐠', text: count(T, w('l11', 10), we('l11', 12), 1, 100) + ' YEARS OLD', pop: T > we('l11', 12) ? T - we('l11', 12) : null } : null) });
  // 27. "This Saturday, we were going to catch her!": me, my big hook and worm held up
  add(ls('l12') - 0.1, 'town', DAWN, (T, t, u, S, C) => {
    const { m } = moored(S, T, 'smile', 'determined', { mp: { armL: [-2.5, 0, 0.3], armR: [-1.4, 0, -0.3] }, mry: 0.5 });
    const tm = rodIn(S.rodM, m, 1.3, 0.05, 0.9), hl = handW(m, 'L'), e = [hl[0], hl[1] - 1.1, hl[2]];
    S.lineM.set([tm, [lerp(tm[0], hl[0], 0.5), lerp(tm[1], hl[1], 0.5) - 0.3, lerp(tm[2], hl[2], 0.5)], hl, e]);
    S.hookM.visible = true; S.hookM.scale.setScalar(1.5); S.hookM.position.set(...e); S.hookM.rotation.set(0, T * 0.5, Math.sin(T * 2) * 0.08);
    faceCam(C, T, u, m, { d0: 7.6, d1: 6.6, side: 0.4, dy: 0.25, ly: -0.6, fov: 42 });
  }, { hud: () => ({ icon: '📅', text: 'SATURDAY' }) });
  // 28. "At six in the morning,": the bobber, still on the water; then it's yanked under
  add(ls('l13') - 0.1, 'town', DAWN, (T, t, u, S, C, fx) => {
    const { m } = moored(S, T, 'smile', 'smile');
    const t0 = w('l13', 7) - 0.1, g = clamp((T - t0) / 0.25);
    const tm = rodIn(S.rodM, m, 0.55, lerp(-0.04, -0.7, g), -0.05);
    const bob = [MOOR[0] + 1.4, MOOR[1] - 9.0];
    if (g <= 0) fishLine(S, S.lineM, tm, bob, S.bobM, T, 1.3, 1);
    else { S.lineM.span(tm, [bob[0], WATER_Y - 0.6, bob[1]], 0); S.bobM.visible = g < 0.6; S.bobM.position.set(bob[0], WATER_Y - g * 0.8, bob[1]); }
    S.spray([bob[0], WATER_Y, bob[1]], T - t0, { up: 0.8, spread: 0.6, size: 0.9 });
    flashIn(fx, T - t0, 0.12, 0.3);
    cam(C, T, u, [bob[0] - 1.2, 1.6, bob[1] + 4.6], [bob[0] - 1.0, 1.4, bob[1] + 3.8], [bob[0], WATER_Y + 0.3, bob[1]], null, 38, g > 0 ? 0.06 : 0.004);
  }, { hud: () => ({ icon: '⏰', text: '6:00 AM' }) });
  // 29. "my line went crazy!": my face, the rod bent double
  add(w('l13', 7) + 0.25, 'town', DAWN, (T, t, u, S, C) => {
    const { m } = moored(S, T, 'shock', 'scream', { mp: PULL });
    const tm = rodIn(S.rodM, m, 0.45, -0.95 + Math.sin(T * 30) * 0.05, 0);
    S.lineM.span(tm, [MOOR[0] + 1.4, WATER_Y - 0.6, MOOR[1] - 9.0], 0);
    faceCam(C, T, u, m, { d0: 7.0, d1: 6.0, side: -0.4, dy: 0.2, fov: 42, shake: 0.05 });
  });
  // 30. "Old Goldie didn't just pull the line. She pulled the whole boat!": the rope snaps, off we go
  add(ls('l14') - 0.1, 'town', DAY, (T, t, u, S, C, fx) => {
    lakeT(S, T, MOOR[0] + 8, MOOR[1] - 10, 0.35, 1.2, true);
    const { x, z, sp } = chaseBoat(S, T);
    const { g, m } = chaseCrew(S, T, 'shock', 'scream');
    chaseRod(S, g);
    const snap = T > w('l14', 8);
    if (!snap) S.lineE.span([PIER_END[0] + 3.0, PIER_Y - 0.3, PIER_END[1] + 6], loc(S.boat, 0, 0.8, -3.6), 0.6, 0.07);
    flashIn(fx, T - w('l14', 8), 0.14, 0.35);
    S.spray([x, WATER_Y, z], T - w('l14', 8), { up: 0.7, spread: 1.2, size: 1.1 });
    cam(C, T, u, [14, 7.5, -188], [11, 7.0, -186], [x, 2.6, z], null, 44, 0.02 + sp * 0.03);
  }, { hud: (T) => (T > w('l14', 8) ? { icon: '🚣', text: 'THE WHOLE BOAT', pop: T - w('l14', 8) } : null) });
  // 31. "Across the lake!": from high up, the boat and its wake
  add(ls('l15') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    const { x, z, ry } = chaseBoat(S, T);
    lakeT(S, T, x, z, 0.3, 1.6, true); chaseBoat(S, T);
    const { g } = chaseCrew(S, T, 'shock', 'scream'); chaseRod(S, g);
    cam(C, T, u, [x - Math.sin(ry) * 18 + 10, 24, z - Math.cos(ry) * 18], [x - Math.sin(ry) * 14 + 8, 20, z - Math.cos(ry) * 14], [x + Math.sin(ry) * 6, 0, z + Math.cos(ry) * 6], null, 48, 0.02);
  });
  // 32. "Right through Mr. Ortiz's swimming lesson!": the floats, the kids in their rings, Mr. Ortiz in his duck
  const swimSet = (S, T, hit, faceO, faceK) => {
    S.swimFloats.visible = true;
    const sp = (i, ox, oz) => { const k = clamp(hit - i * 0.05); return [SWIM[0] + ox + k * (ox > 0 ? 3 : -3), SWIM[1] + oz + k * (oz > 0 ? 2.5 : -2.5), k * 7 * (i % 2 ? 1 : -1)]; };
    const kids = [[-4.5, -3.5], [3.8, -2.8], [-2.5, 3.6]];
    S.swimKids.forEach((c, i) => { const [x, z, spin] = sp(i, ...kids[i]); S.put(c, x, z, Math.PI / 2 + spin + Math.sin(T * 2 + i) * 0.2, { armL: [-2.5, 0, -0.5 - Math.sin(T * 9 + i) * 0.2], armR: [-2.5, 0, 0.5] }, faceK, WATER_Y - 2.55 + Math.sin(T * 3 + i) * 0.08); const r = S.kidRings[i]; r.visible = true; r.position.set(x, WATER_Y + 0.05, z); });
    const [ox, oz, ospin] = sp(3, 4.5, 3.0);
    const o = S.put(S.ortizSwim, ox, oz, -Math.PI / 2 + ospin * 1.6, { armL: [-2.4, 0, -0.6], armR: [-2.4, 0, 0.6] }, faceO, WATER_Y - 2.75 + Math.sin(T * 3) * 0.08);
    S.duckRing.visible = true; S.duckRing.position.set(ox, WATER_Y + 0.08, oz); S.duckRing.rotation.y = Math.PI / 2 + ospin * 1.6;
    return o;
  };
  add(w('l15', 3) - 0.08, 'town', DAY, (T, t, u, S, C, fx) => {
    lakeT(S, T, SWIM[0], SWIM[1], 0.3, 1.2, true);
    const { x, z } = chaseBoat(S, T);
    const { g } = chaseCrew(S, T, 'shock', 'scream'); chaseRod(S, g);
    const hit = clamp((T - (w('l15', 7) - 0.1)) / 0.5);
    swimSet(S, T, hit, hit > 0.1 ? 'shock' : 'happy', hit > 0.1 ? 'laugh' : 'happy');
    S.spray([SWIM[0] - 2, WATER_Y, SWIM[1]], T - w('l15', 7), { up: 0.9, spread: 1.6, size: 1.2 });
    S.spray2([SWIM[0] + 3, WATER_Y, SWIM[1] + 2], T - w('l15', 7) - 0.15, { up: 0.7, spread: 1.4, size: 1.0 });
    cam(C, T, u, [SWIM[0] + 2, 7.5, SWIM[1] + 19], [SWIM[0] + 1.5, 6.8, SWIM[1] + 16], [SWIM[0] - 1, 1.5, SWIM[1]], [x, 1.5, z], 46, hit > 0 ? 0.06 : 0.01);
  }, { chip: 'SWIMMING LESSON' });
  // 33. "Not again!": Mr. Ortiz, spinning in his duck
  add(ls('o0') - 0.12, 'town', DAY, (T, t, u, S, C) => {
    lakeT(S, T, SWIM[0], SWIM[1], 0.3, 1.2, true);
    const o = swimSet(S, T, 1, talk(T, 'o0', 'yell', 'annoyed'), 'laugh');
    const ry = -0.35 + Math.sin((T - ls('o0')) * 3.2) * 0.35;
    o.root.rotation.y = ry; S.duckRing.rotation.y = ry + Math.PI;
    S.spray([o.root.position.x, WATER_Y, o.root.position.z], (T - ls('o0') + 0.4) % 1.2, { up: 0.35, spread: 0.5, size: 0.6 });
    faceCam(C, T, u, o, { d0: 8.2, d1: 7.2, side: 0.25, dy: 1.4, ly: -0.6, fov: 42, shake: 0.012 });
  });
  // 34. "Under the bridge!": low on the water, the boat shoots under
  add(ls('l16') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    lakeT(S, T, BRIDGE45[0], BRIDGE45[1], 0.3, 1.2, true);
    const { x, z } = chaseBoat(S, T);
    const { g } = chaseCrew(S, T, 'scream', 'scream'); chaseRod(S, g);
    cam(C, T, u, [BRIDGE45[0] + 16, 1.6, BRIDGE45[1] + 3.5], [BRIDGE45[0] + 13, 1.5, BRIDGE45[1] + 2.5], [x, 2.6, z], null, 50, 0.02);
  }, { chip: 'THE BRIDGE' });
  // 35. "Grandpa held the rod. I held Grandpa!": in the boat, from ahead of the bow
  add(w('l16', 3) - 0.08, 'town', DAY, (T, t, u, S, C) => {
    const { x, z, ry } = chaseBoat(S, T);
    lakeT(S, T, x, z, 0.3, 1.0, true); chaseBoat(S, T);
    const { g } = chaseCrew(S, T, 'determined', T > w('l16', 7) ? 'determined' : 'scream');
    chaseRod(S, g, -0.85 + Math.sin(T * 24) * 0.05);
    S.spray([x + Math.sin(ry) * 4, WATER_Y, z + Math.cos(ry) * 4], (T * 1.3) % 1.4, { up: 0.5, spread: 1.0, size: 0.8 });
    boatCam(S, C, T, u, [5.0, 6.2, 15.5], [4.4, 5.9, 14.0], [0, 3.4, 0.6], null, 44, 0.03);
  });
  // 36. "And the line... was about to snap.": the line, stretched tight
  add(ls('l17') - 0.1, 'town', DAY, (T, t, u, S, C, fx) => {
    const { x, z } = chaseBoat(S, T);
    lakeT(S, T, x, z, 0.3, 1.0, true); chaseBoat(S, T);
    const { g } = chaseCrew(S, T, 'scared', 'scared');
    const tm = rodIn(S.rodM, g, 0.5, -1.0 + Math.sin(T * 40) * 0.04, 0), gm = goldieMouth(S);
    S.lineM.span(tm, gm, 0, 0.05 + Math.max(0, Math.sin(T * 50)) * 0.015);
    if (T > w('l17', 6)) flashIn(fx, T - w('l17', 6), 0.1, 0.25);
    boatCam(S, C, T, u, [-4.2, 5.6, -3.5], [-3.8, 5.4, -2.6], [0.2, 2.6, 9.0], null, 46, 0.03);
  }, { hud: () => ({ icon: '⚠️', text: 'SNAP...', color: '#ff6b6b' }) });
  // 37. "Then someone grabbed the rod. Dad! In his work suit!"
  add(ls('l18') - 0.1, 'town', DAY, (T, t, u, S, C, fx) => {
    const { x, z } = chaseBoat(S, T);
    lakeT(S, T, x, z, 0.3, 1.0, true); chaseBoat(S, T);
    const grab = T > w('l18', 2);
    const { g, d } = crew3(S, T, grab ? 'gasp' : 'scared', 'gasp', 'determined');
    d.root.visible = grab;
    chaseRod(S, g);
    flashIn(fx, T - w('l18', 2), 0.12, 0.3);
    if (T < w('l18', 5)) boatCam(S, C, T, u, [5.0, 6.2, 16], [4.4, 5.9, 14.6], [0, 3.4, 1.4], null, 44, 0.03);
    else faceCam(C, T, u, d, { d0: 7.8, d1: 7.0, side: 0.65, dy: 0.3, fov: 42, shake: 0.03 });
  }, { hud: (T) => (T > w('l18', 5) ? { icon: '👔', text: 'DAD!', pop: T - w('l18', 5) } : null) });
  // 38. "He'd seen us from the bridge on his way to work.": Dad on the bridge, on the phone, looking down
  const DAD_BR = [BRIDGE45[0] + 4.6, BRIDGE45[1] + 6.5];
  add(ls('l19') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    lakeT(S, T, BRIDGE45[0], BRIDGE45[1], 0.3, 1.1, true);
    const seen = T > w('l19', 1);
    const d = S.put(S.dad, DAD_BR[0], DAD_BR[1], Math.PI / 2 - (seen ? 0.5 : 0), { ...PHONE_ARM, lean: seen ? 0.25 : 0 }, seen ? 'shock' : 'tired', DECK_Y + 0.36);
    S.phone.visible = true; S.briefcase.visible = true;
    faceCam(C, T, u, d, { d0: 9.0, d1: 7.8, side: -0.55, dy: -0.9, ly: -0.3, fov: 42 });
  }, { chip: 'ON HIS WAY TO WORK' });
  // 39. "He dropped his phone... and he jumped!": the phone falls; over the railing he goes
  add(w('l19', 11) - 0.08, 'town', DAY, (T, t, u, S, C, fx) => {
    lakeT(S, T, BRIDGE45[0], BRIDGE45[1], 0.3, 1.1, true);
    const t0 = w('l19', 12), tj = w('l19', 17) - 0.15, j = clamp((T - tj) / 1.1);
    const p0 = [DAD_BR[0], DECK_Y + 0.36, DAD_BR[1]], p1 = [BRIDGE45[0] + 11, WATER_Y + 0.4, BRIDGE45[1] + 2.0];
    const px = lerp(p0[0], p1[0], j), pz = lerp(p0[2], p1[2], j), py = lerp(p0[1], p1[1], j) + Math.sin(Math.PI * j) * 3.0;
    const d = S.put(S.dad, px, pz, Math.PI / 2, j > 0 ? { armL: [-2.3, 0, -0.9], armR: [-2.3, 0, 0.9], legL: [-0.6, 0, 0], legR: [0.4, 0, 0] } : { armL: [-0.15, 0, 0.1], armR: [-1.0, 0, -0.3], lean: 0.35 }, j > 0 ? 'determined' : 'shock', py);
    S.briefcase.visible = j <= 0; S.phone.visible = false;
    const f = clamp((T - t0) / 0.9); if (T > t0 && f < 1) { S.phoneW.visible = true; S.phoneW.position.set(DAD_BR[0] + 1.2 + f * 0.5, DECK_Y + 2.5 - 8 * f * f, DAD_BR[1]); S.phoneW.rotation.set(T * 9, T * 4, 0); }
    S.spray([BRIDGE45[0] + 6.2, WATER_Y, DAD_BR[1]], T - t0 - 0.9, { up: 0.4, spread: 0.4, size: 0.5 });
    flashIn(fx, T - tj, 0.12, 0.25);
    cam(C, T, u, [BRIDGE45[0] + 26, 5.0, DAD_BR[1] + 4.5], [BRIDGE45[0] + 24, 4.6, DAD_BR[1] + 4.0], [lerp(DAD_BR[0] + 1.0, px, j), lerp(DECK_Y + 1.8, py + 1.5, j), lerp(DAD_BR[1], pz, j)], null, 44, 0.012);
  }, { hud: (T) => (T > w('l19', 12) + 0.2 ? { icon: '📱', text: 'BYE, PHONE', pop: T - w('l19', 12) - 0.2 } : null) });
  // 40. "Pull!": Dad, shouting
  add(ls('d1') - 0.1, 'town', DAY, (T, t, u, S, C, fx) => {
    const { x, z } = chaseBoat(S, T);
    lakeT(S, T, x, z, 0.3, 1.0, true); chaseBoat(S, T);
    const { g, d } = crew3(S, T, 'determined', 'determined', talk(T, 'd1', 'yell', 'determined'));
    chaseRod(S, g, -0.95);
    flashIn(fx, T - w('d1', 0), 0.1, 0.2);
    faceCam(C, T, u, d, { d0: 6.8, d1: 5.9, side: -0.4, dy: 0.2, fov: 42, shake: 0.04 });
  });
  // 41. "Three of us. One rod!": all three leaning back together
  add(ls('l20') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    const { x, z } = chaseBoat(S, T);
    lakeT(S, T, x, z, 0.3, 1.0, true); chaseBoat(S, T);
    const heave = Math.max(0, Math.sin((T - ls('l20')) * 4.5));
    const { g } = crew3(S, T, 'determined', 'determined', 'determined');
    for (const c of [S.grandpa, S.me, S.dad]) c.root.rotation.x = -heave * 0.12;
    const tm = rodIn(S.rodM, g, 0.6 + heave * 0.2, -0.9, 0); S.lineM.span(tm, goldieMouth(S), 0);
    boatCam(S, C, T, u, [-5.2, 4.4, 15.5], [-4.6, 4.2, 14.0], [0, 3.4, 1.2], null, 44, 0.03);
  }, { hud: (T) => (T > w('l20', 3) ? { icon: '💪', text: '3 OF US · 1 ROD', pop: T - w('l20', 3) } : null) });
  // 42. "And Old Goldie came flying out of the water!": she leaps, gold in the sun, spray everywhere
  add(w('l20', 5) - 0.08, 'town', DAY, (T, t, u, S, C, fx) => {
    const f0 = chaseF(w('l20', 5)), [bx, bz, bry] = pathAt(f0);
    lakeT(S, T, bx, bz, 0.3, 1.2, true);
    boatAt(S, bx, bz, bry, T);
    const { g } = crew3(S, T, 'shock', 'shock', 'shock');
    const t0 = w('l20', 8) - 0.2, j = clamp((T - t0) / 1.6);
    const sx = bx + Math.sin(bry) * 13, sz = bz + Math.cos(bry) * 13;
    const gy = WATER_Y - 1.5 + Math.sin(Math.PI * j) * 9.5;
    S.goldie.root.visible = true; S.goldie.at(sx - Math.sin(bry) * lerp(2, -4, j), gy, sz - Math.cos(bry) * lerp(2, -4, j), bry + Math.PI + 0.9, lerp(-0.9, 0.9, j) * 0.6, Math.sin(T * 3) * 0.1);
    S.goldie.pose({ swim: T * 6, amp: 0.5, flop: Math.sin(T * 4) * 0.3 }); S.goldie.setFace(j > 0.3 ? 'happy' : 'shock');
    S.spray([sx, WATER_Y, sz], T - t0, { up: 1.6, spread: 1.8, size: 1.8 }); S.spray2([sx, WATER_Y, sz], T - t0 - 1.5, { up: 1.2, spread: 2.0, size: 1.6 });
    const tm = rodIn(S.rodM, g, 0.8, -0.6, 0); S.lineM.span(tm, goldieMouth(S), 0.2);
    flashIn(fx, T - t0 - 0.5, 0.2, 0.3);
    boatCam(S, C, T, u, [-3.0, 6.0, -8.5], [-3.4, 5.6, -9.4], [0, 4.5, 13], [0, 7.0, 13], 48, 0.02);
  });
  // 43. "The whole town came running!": down the beach
  add(ls('l21') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    beach(S, T);
    S.crowd44.visible = true;
    S.crowd44.update(T, { mode: 'walk', face: 'gasp', walk: (p) => [BEACH[0] - 24 + (p.i % 13) * 3.6 + Math.sin(p.i) * 1.0, -122 - clamp((T - ls('l21') + 0.2) / 2.0) * 12 + Math.floor(p.i / 13) * 3.2, Math.PI] });
    us3(S, 'happy', 'happy', 'happy');
    cam(C, T, u, [GB[0] + 3, 6.0, GB[1] - 2], [GB[0] + 2.5, 5.6, GB[1] - 0.5], [BEACH[0], 3.2, -128], null, 46, 0.015);
  }, { chip: 'THE BEACH' });
  // 44. "A hundred years, and nobody had ever caught her.": Goldie in the shallows, the town all round
  add(w('l21', 5) - 0.08, 'town', DAY, (T, t, u, S, C) => {
    beach(S, T);
    crowdBeach(S, T, 'gasp', 'gasp');
    us3(S, 'starry', 'smile', 'happy');
    S.goldie.setFace(blink(T, 'wise', 2.8));
    cam(C, T, u, [GB[0] - 17, 11, GB[1] - 11], [GB[0] - 15, 10, GB[1] - 9.5], [GB[0] + 1, 2.0, GB[1] + 4], null, 46, 0.01);
  }, { hud: (T) => (T > w('l21', 9) ? { icon: '🏆', text: 'CAUGHT!', pop: T - w('l21', 9) } : null) });
  // 45. "Everybody wanted to hear the biggest secret in town.": the crowd leans in (from Goldie)
  add(ls('l22') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    beach(S, T);
    crowdBeach(S, T, 'stare', 'idle', 0.2);
    us3(S, 'starry', 'nervous', 'stare', { mp: { lean: 0.1 }, dp: { lean: 0.1 } });
    S.goldie.root.visible = false;
    cam(C, T, u, [ME_B[0] + 0.6, 4.6, GB[1] + 1.3], [ME_B[0] + 0.5, 4.4, GB[1] + 2.3], [ME_B[0] + 0.2, 3.6, ME_B[1] + 8], null, 46, 0.006);
  });
  // 46. "Goldie looked right at me... and said...": her face turns to me
  add(w('l22', 9) - 0.08, 'town', DAY, (T, t, u, S, C) => {
    beach(S, T);
    us3(S, 'stare', 'nervous', 'stare');
    S.goldie.setFace(T > w('l22', 13) ? 'look' : 'wise');
    GOLDIE_CAM(S, C, T, u, 11.0, 9.6, 0.3);
  });
  // 47. "Your grandpa has never caught a single fish.": Goldie, close
  add(ls('gd0') - 0.12, 'town', DAY, (T, t, u, S, C) => {
    beach(S, T);
    us3(S, 'stare', 'nervous', 'stare');
    S.goldie.setFace(ftalk(T, 'gd0', 'wiseTalk', 'wise'));
    GOLDIE_CAM(S, C, T, u, 8.6, 7.4, -0.1);
  });
  // 48. "What?!": me
  add(ls('l23') - 0.08, 'town', DAY, (T, t, u, S, C, fx) => {
    beach(S, T);
    crowdBeach(S, T, 'shock', 'gasp');
    const { m } = us3(S, 'shock', 'nervousGrin', 'shock', { mp: { armL: [-0.4, 0, 0.6], armR: [-0.4, 0, -0.6] } });
    flashIn(fx, T - w('l23', 0), 0.12, 0.3);
    faceCam(C, T, u, m, { d0: 6.6, d1: 5.6, side: 0.0, dy: 0.2, fov: 42, shake: 0.03 });
  });
  // 49. "Forty years. He's never even used a hook.": Goldie, amused
  add(ls('gd1') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    beach(S, T);
    us3(S, 'shock', 'nervousGrin', 'stare');
    S.goldie.setFace(ftalk(T, 'gd1', 'amusedTalk', 'amused'));
    GOLDIE_CAM(S, C, T, u, 9.0, 8.0, -0.4);
  }, { hud: (T) => (T > w('gd1', 7) ? { icon: '🪝', text: '0 HOOKS', pop: T - w('gd1', 7) } : null) });
  // 50. "We all looked at Grandpa's line.": the town turns to Grandpa; he lifts his rod
  add(ls('l24') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    beach(S, T);
    crowdBeach(S, T, 'gasp');
    const lift = clamp((T - ls('l24')) / 0.9);
    const { g } = us3(S, 'stare', 'nervousGrin', 'stare', { gry: Math.PI + 0.7, mry: Math.PI + 1.2, dry: Math.PI + 1.0, gp: { armR: [lerp(-0.6, -1.9, lift), 0, -0.2] } });
    const tg = rodIn(S.rodG, g, lerp(0.1, 1.2, lift), 0.05, 0.3); bareLine(S, tg, T, 1.9, 0.1);
    cam(C, T, u, [GP_B[0] - 8.5, 5.4, GP_B[1] - 8.5], [GP_B[0] - 7.4, 5.0, GP_B[1] - 7.4], [GP_B[0] + 0.5, 4.4, GP_B[1] + 0.5], null, 44, 0.008);
  });
  // 51. "There was no hook.": the end of his line, big: the bobber, and nothing
  add(w('l24', 6) - 0.08, 'town', DAY, (T, t, u, S, C) => {
    beach(S, T);
    const { g } = us3(S, 'stare', 'nervousGrin', 'stare', { gry: Math.PI + 0.7, gp: { armR: [-1.9, 0, -0.2] } });
    const tg = rodIn(S.rodG, g, 1.2, 0.05, 0.3), k = bareLine(S, tg, T, 1.9, 0.06);
    cam(C, T, u, [k[0] + 1.9, k[1] + 1.0, k[2] - 2.9], [k[0] + 1.5, k[1] + 0.8, k[2] - 2.2], [k[0], k[1] + 0.6, k[2]], null, 40, 0.006);
  }, { chip: 'NO HOOK' });
  // 52. "There never was.": Grandpa, a sheepish little smile
  add(w('l24', 10) - 0.08, 'town', DAY, (T, t, u, S, C) => {
    beach(S, T);
    const { g } = us3(S, 'stare', 'shy', 'stare', { gp: { armR: [-0.9, 0, -0.2] } });
    rodIn(S.rodG, g, 0.9, 0.05, 0.3);
    faceCam(C, T, u, g, { d0: 6.8, d1: 6.0, side: 0.3, dy: 0.15, fov: 40 });
  });
  // 53. "I never came here for the fish.": Grandpa, warm
  add(ls('g1') - 0.12, 'town', WARM, (T, t, u, S, C) => {
    beach(S, T, 0.45);
    const { g } = us3(S, 'teary', talk(T, 'g1', 'softTalk', 'sweet'), 'stare', { mpos: [GP_B[0] - 2.8, GP_B[1] + 0.8], mry: Math.PI + 0.9 });
    faceCam(C, T, u, g, { d0: 6.6, d1: 5.9, side: 0.15, dy: 0.1, fov: 40 });
  });
  // 54. "I came every Saturday... in case my fishing buddy came back.": he turns to Dad
  add(ls('g2') - 0.1, 'town', WARM, (T, t, u, S, C) => {
    beach(S, T, 0.45);
    us3(S, 'teary', talk(T, 'g2', 'tearyTalk', 'teary'), T > w('g2', 7) ? 'teary' : 'stare', { mpos: [GP_B[0] - 2.8, GP_B[1] + 0.8], mry: Math.PI + 0.9, gry: toward(GP_B, DAD_B), dry: toward(DAD_B, GP_B) });
    cam(C, T, u, [DAD_B[0] + 2.0, 5.6, DAD_B[1] - 6.8], [DAD_B[0] + 1.4, 5.4, DAD_B[1] - 5.8], [GP_B[0] - 0.4, 4.9, GP_B[1]], null, 42, 0.005);
  });
  // 55. "...came back.": Dad, it lands
  add(w('g2', 7) - 0.08, 'town', WARM, (T, t, u, S, C) => {
    beach(S, T, 0.45);
    const { d } = us3(S, 'teary', 'teary', 'teary', { mpos: [GP_B[0] - 2.8, GP_B[1] + 0.8], mry: Math.PI + 0.9, gry: toward(GP_B, DAD_B), dry: toward(DAD_B, GP_B) });
    faceCam(C, T, u, d, { d0: 6.8, d1: 5.8, side: 0.85, dy: 0.15, fov: 40 });
  });
  // 56. "Dad didn't say anything for a long time. Then he said...": he loosens his tie, looks at Grandpa
  add(ls('l25') - 0.1, 'town', WARM, (T, t, u, S, C) => {
    beach(S, T, 0.5);
    us3(S, 'teary', 'sweet', 'teary', { mpos: [GP_B[0] - 2.8, GP_B[1] + 0.8], mry: Math.PI + 0.9, gry: toward(GP_B, DAD_B), dry: toward(DAD_B, GP_B) - 0.3, dp: { armR: [-2.2, 0, -0.9], head: [0.15, 0, 0] } });
    const mid = [(GP_B[0] + DAD_B[0]) / 2, 0, GP_B[1]];
    cam(C, T, u, [mid[0] + 2.5, 5.0, mid[2] + 13.5], [mid[0] + 2.0, 4.8, mid[2] + 12.0], [mid[0], 4.0, mid[2]], null, 42, 0.004);
  });
  // 57. "Next Saturday.": Dad, smiling through tears
  add(ls('d2') - 0.12, 'town', WARM, (T, t, u, S, C) => {
    beach(S, T, 0.5);
    const { d } = us3(S, 'teary', 'teary', talk(T, 'd2', 'tearyTalk', 'gladCry'), { mpos: [GP_B[0] - 2.8, GP_B[1] + 0.8], mry: Math.PI + 0.9, gry: toward(GP_B, DAD_B), dry: toward(DAD_B, GP_B), dp: { armR: [-1.5, 0, 0.2] } });
    faceCam(C, T, u, d, { d0: 6.8, d1: 6.0, side: 0.85, dy: 0.15, fov: 40 });
  }, { hud: () => ({ icon: '📅', text: 'NEXT SATURDAY' }) });
  // 58. "And this time... he meant it.": a hug; I jump in
  add(ls('l26') - 0.1, 'town', WARM, (T, t, u, S, C) => {
    beach(S, T, 0.5);
    crowdBeach(S, T, 'gladCry', 'clap');
    const mid = [(GP_B[0] + DAD_B[0]) / 2, GP_B[1]];
    S.put(S.dad, mid[0] + 1.1, mid[1], -Math.PI / 2, { armL: [-1.6, 0, 0.6], armR: [-1.6, 0, -0.6] }, 'gladCry');
    S.put(S.grandpa, mid[0] - 1.1, mid[1], Math.PI / 2, { armL: [-1.6, 0, 0.6], armR: [-1.6, 0, -0.6] }, 'gladCry');
    const j = clamp((T - w('l26', 3)) / 0.5);
    S.put(S.me, mid[0], mid[1] + 1.6 - j * 0.5, Math.PI, { armL: [-2.6, 0, -0.45], armR: [-2.6, 0, 0.45] }, 'hugeGrin', Math.sin(Math.PI * j) * 1.2);
    S.goldie.root.visible = false;
    cam(C, T, u, [mid[0] - 1.2, 5.6, mid[1] - 11.5], [mid[0] - 1.0, 5.4, mid[1] - 10.2], [mid[0], 4.6, mid[1] + 0.3], null, 42, 0.006);
  });
  // 59. "So we let Old Goldie go.": she swims off, a flick of her tail and a wink
  add(ls('l27') - 0.1, 'town', WARM, (T, t, u, S, C) => {
    beach(S, T, 0.55);
    const f = clamp((T - ls('l27') - 0.4) / 1.5), turn = easeOut(clamp(f * 2));
    S.goldie.at(GB[0] + f * 2, WATER_Y - 0.15 - f * 1.4, GB[1] - easeIn(f) * 7, lerp(GRY, Math.PI, turn)); S.goldie.pose({ swim: T * 7, amp: 0.5 }); S.goldie.setFace('wink');
    S.spray([GB[0], WATER_Y, GB[1] - 3], T - ls('l27') - 1.3, { up: 0.8, spread: 1.0, size: 1.2 });
    us3(S, 'hugeGrin', 'happy', 'happy', { mp: { armR: [-2.8, 0, 0.4 + Math.sin(T * 10) * 0.25] } });
    cam(C, T, u, [GB[0] + 16, 4.0, GB[1] + 5.5], [GB[0] + 15, 3.8, GB[1] + 4.8], [GB[0] + 1.5, 1.6, GB[1] - 1.8], null, 42, 0.006);
  });
  // 60. "And now every Saturday, there are three of us on the pier!": the pier at sunrise, three of us
  add(w('l27', 6) - 0.08, 'town', DAWN, (T, t, u, S, C) => {
    lakeT(S, T, PIER_END[0], PIER_END[1], 0.65, 1.2, true);
    pierFish(S, T, 'happy', 'hugeGrin');
    const d = S.put(S.dad, DAD_P[0], DAD_P[1], Math.PI, { sit: true, ...HOLD }, 'happy', PIER_Y - MAX_SIT * S.dad.o.scale + 0.02);
    const td = rodIn(S.rodE, d, 0.55, -0.04, -0.15); fishLine(S, S.lineE, td, BOB_D, S.bobE, T, 2.1, 2);
    cam(C, T, u, [PIER_END[0] + 9.5, PIER_Y + 7.5, PIER_END[1] - 16], [PIER_END[0] + 8.2, PIER_Y + 7.0, PIER_END[1] - 14], [PIER_END[0] + 0.5, PIER_Y + 3.2, PIER_END[1]], null, 44, 0.006);
  }, { hud: (T) => (T > w('l27', 12) ? { icon: '🎣', text: '3 OF US', pop: T - w('l27', 12) } : null) });
  // 61. "And Grandpa's line? Go back and look.": his line end, in the air
  add(ls('l28') - 0.1, 'town', DAWN, (T, t, u, S, C) => {
    lakeT(S, T, PIER_END[0], PIER_END[1], 0.55, 1.1, true);
    const { g } = pierFish(S, T, 'smile', 'smile', { noLines: true, noMe: true, gp: HOLD_UP });
    const tg = rodIn(S.rodG, g, 1.0, 0.08, -0.45), k = bareLine(S, tg, T, 2.0, 0.08);
    cam(C, T, u, [k[0] - 2.4, k[1] + 1.1, k[2] - 3.0], [k[0] - 1.9, k[1] + 0.9, k[2] - 2.3], [k[0], k[1] + 0.7, k[2]], null, 40, 0.005);
  }, { chip: 'GRANDPA\'S LINE' });
  // 62. "There's never been a hook on it. Not once.": the pier as at the start (the loop)
  add(w('l28', 7) - 0.08, 'town', DAWN, (T, t, u, S, C) => {
    lakeT(S, T, PIER_END[0], PIER_END[1], 0.55, 1.2, true);
    opening(S, T, 'neutral', 'happy');
    OPEN_CAM(C, T, u * 0.6);
  });
  return { shots };
}
