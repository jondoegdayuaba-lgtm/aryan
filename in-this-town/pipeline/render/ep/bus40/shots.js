// Shot list for "In This Town - The Flying School Bus" (Part 40). Bright Roblox style, cuts every 1-2.5 s, label chips,
// a location pin. The school bus flies, but only if every kid on it is happy; one frown and it sinks. Jokes, songs and
// cookies every morning, over the whole town. Then the new kid, Oliver, who hasn't smiled in a year, gets on; the bus
// drops over the lake; jokes, songs, every cookie ("I don't like cookies."); falling faster; then my backpack: Nugget,
// my hamster, in a tiny pilot hat. Oliver laughs the loudest laugh ever and we shoot up through a cloud. Now he's the
// happiest kid on the bus, which is a problem: the bus won't come down. We've been up here since Tuesday.
import * as THREE from 'three';
import { lerp, lerpV, ease, easeOut, easeIn, clamp, noise1 } from '/src/lib.js';
import { makeTown, LAKE, CLOUD, ROWS, SIDE, SEAT_TOP, seatY } from './sets.js';

export const makers = { town: () => makeTown() };
export const captionStyle = { size: 92, weight: 800, stroke: 0.13, shadow: 0.5, y: 0.72, color: '#ffffff', voiceColor: '#ffd23f', voiceScale: 1.35,
  emoji: { bus: '🚌', flies: '✈️', happy: '😄', frown: '😠', sink: '⬇️', jokes: '😂', sing: '🎵', sang: '🎵', cookies: '🍪', cookie: '🍪',
    town: '🏘️', new: '🆕', oliver: '😐', smiled: '😑', year: '📅', hold: '😬', dropped: '😱', lake: '🌊', faster: '😱', backpack: '🎒',
    hamster: '🐹', pilot: '✈️', laughed: '😂', loudest: '📢', cloud: '☁️', happiest: '😄', problem: '😅', down: '⬇️', tuesday: '📅' } };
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
  const V = new THREE.Vector3(), V2 = new THREE.Vector3(), UPV = new THREE.Vector3();
  // a camera in the world
  const cam = (C, T, u, a, b, la, lb, fov = 45, shake = 0.02, e = ease) => {
    const k = e(clamp(u)), p = lerpV(a, b ?? a, k), l = lerpV(la, lb ?? la, k);
    C.position.set(p[0] + noise1(T * 0.9, 1) * shake, p[1] + noise1(T * 0.8, 2) * shake, p[2] + noise1(T * 0.7, 3) * shake);
    C.up.set(0, 1, 0); C.lookAt(l[0], l[1], l[2]); C.fov = fov; C.near = 0.1; C.far = 6000; C.updateProjectionMatrix();
  };
  // a camera riding in the bus (positions in the bus's own frame; it tilts and shakes with the bus)
  const bcam = (C, S, T, u, a, b, la, lb, fov = 50, shake = 0.02, e = ease, wup = false) => {
    const k = e(clamp(u)), p = lerpV(a, b ?? a, k), l = lerpV(la, lb ?? la, k);
    const g = S.bus.g; g.updateMatrixWorld(true);
    V.set(p[0] + noise1(T * 1.3, 1) * shake, p[1] + noise1(T * 1.1, 2) * shake, p[2] + noise1(T * 1.2, 3) * shake).applyMatrix4(g.matrixWorld);
    V2.set(...l).applyMatrix4(g.matrixWorld);
    UPV.set(0, 1, 0); if (!wup) UPV.applyQuaternion(g.quaternion);
    C.position.copy(V); C.up.copy(UPV); C.lookAt(V2); C.fov = fov; C.near = 0.1; C.far = 6000; C.updateProjectionMatrix();
  };
  const pin = (text, t0 = null) => (T) => ({ icon: '📍', text, pop: t0 != null && T >= t0 && T - t0 < 1 ? T - t0 : null });
  const SIT = (x = {}) => ({ sit: true, armL: [-0.55, 0, 0.12], armR: [-0.55, 0, -0.12], ...x });
  const CHEER = (T, ph = 0, x = {}) => ({ sit: true, armR: [-2.5 + Math.sin(T * 9 + ph) * 0.2, 0, 0.75], armL: [-2.5 + Math.sin(T * 9 + ph + 1) * 0.2, 0, -0.75], ...x });
  const PANIC = (T, ph = 0, x = {}) => ({ sit: true, armR: [-2.9 + Math.sin(T * 14 + ph) * 0.3, 0, 0.6], armL: [-2.9 + Math.sin(T * 13 + ph + 1) * 0.3, 0, -0.6], ...x });
  const SWAY = (T, ph = 0, x = {}) => ({ sit: true, armR: [-1.3, 0, 0.5 + Math.sin(T * 5 + ph) * 0.3], armL: [-1.3, 0, -0.5 + Math.sin(T * 5 + ph) * 0.3], twist: Math.sin(T * 5 + ph) * 0.15, ...x });
  const ARMS = { sit: true, armL: [-1.0, 0, -0.75], armR: [-1.0, 0, 0.75] };   // arms crossed (ish)
  const add3 = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  const shots = [];
  const add = (start, set, fx, run, extra = {}) => shots.push({ start, set, fx, run, ...extra });
  const DAY = { exposure: 1.02, bloom: [0.35, 0.5, 0.86], vignette: 0.2, sat: 1.2 };
  const IN = { exposure: 1.06, bloom: [0.4, 0.5, 0.84], vignette: 0.24, sat: 1.2 };
  const RULE = 'SCHOOL BUS 🚌 = IT FLIES ✈️';
  const H0 = 58;                         // cruising height
  const R = (S, x = 0, z = 0) => { S.reset(); S.light(x, z, 1.4, 0); };
  // seat everybody: kids on the benches facing forward (+x); me on the left of row 2; Oliver alone at the back
  const SEATS = [[2, 1], [3, -1], [3, 1], [5, -1], [4, -1], [6, -1]];
  const MEP = [ROWS[2], -SIDE - 0.3], OLP = [ROWS[5], SIDE + 0.2];
  const HK = 5.95, HM = 5.8;                                   // seated head heights (kids, me and Oliver)
  // the standard inside cameras (bus frame): down the aisle from the front, from the back, and a close-up on a seat
  const FRONT = [[9.7, 9.25, 0.2], [-10, 4.2, 0]], BACK = [[-9.6, 7.4, 0.5], [5, 5.6, 0]];
  // the centre of a character's face, in the bus's own frame
  const FV = new THREE.Vector3();
  const face = (S, c) => { S.bus.g.updateMatrixWorld(true); c.head.localToWorld(FV.set(0, 0.64, 0)); return S.bus.g.worldToLocal(FV.clone()); };
  // a close-up on someone sitting on side sd: from the aisle, above the seat in front (or behind, if they're turned round)
  const cuOn = (S, c, sd, back = false, dist = 2.7, dy = 0.3, aim = 0) => { const f = face(S, c); const d = back ? -1 : 1;
    return [[f.x + d * dist, f.y + dy, sd * 0.15], [f.x, f.y + aim, f.z]]; };
  const cu = (r, sd, dz = 0.1, dy = 0.35, H = HK) => [[ROWS[r] + 2.7, H + dy, sd * dz], [ROWS[r] + 0.1, H - 0.2, sd * SIDE]];
  const riders = (S, T, { kidPose = null, kidFace = 'happy', me = null, meFace = 'happy', oli = true, oliPose = null, oliFace = 'stare', look = null, turned = null } = {}) => {
    S.bus.kids.forEach((c, j) => {
      const [r, sd] = SEATS[j];
      const back = turned && turned(j);
      c.root.visible = true; c.at(ROWS[r] + (back ? -0.2 : 0.1), seatY(c), sd * SIDE, back ? -Math.PI / 2 : Math.PI / 2);
      c.pose(kidPose ? kidPose(T, j) : SIT({ head: [0, look ? look(j) : 0, 0] }));
      c.setFace(typeof kidFace === 'function' ? kidFace(T, j) : kidFace);
    });
    S.me.root.visible = true; S.me.at(MEP[0] + 0.1, seatY(S.me), MEP[1], Math.PI / 2); S.me.pose(me ?? SIT()); S.me.setFace(meFace);
    if (oli) { S.oli.root.visible = true; S.oli.at(OLP[0] + 0.1, seatY(S.oli), OLP[1], Math.PI / 2); S.oli.pose(oliPose ?? ARMS); S.oli.setFace(oliFace); }
  };
  // the bus in the air, cruising: a gentle bob and roll
  const cruise = (S, T, x, y, z, ry = 0, wob = 1) => S.fly(x, y + Math.sin(T * 1.7) * 0.4 * wob, z, ry, Math.sin(T * 1.3) * 0.03 * wob, Math.sin(T * 1.1) * 0.02 * wob);
  const heading = (ry) => [Math.cos(ry), -Math.sin(ry)];

  // ======================= THE RULE =======================
  // 1. "In this town, the school bus flies.": on our street: the wings pop out, the wheels leave the road, it lifts off
  const tLift = w('l01', 5);
  add(0, 'town', DAY, (T, t, u, S, C) => {
    R(S, 0, 0);
    const k = clamp((T - tLift) / 1.6), wg = clamp((T - (tLift - 0.9)) / 0.4);
    S.fly(-10 + 14 * easeIn(clamp((T - tLift + 0.6) / 2.4)), easeIn(k) * 9, 0, 0, 0, easeOut(k) * 0.12, easeOut(wg));
    riders(S, T, { kidPose: (T2, j) => CHEER(T2, j), kidFace: 'starry', oli: false });
    cam(C, T, u, [12, 1.2, 16], [11, 1.4, 15], [-4, 4.5, 0], [0, 8.5, 0], 50, 0.02);
  }, { chip: RULE, hud: pin('OUR STREET', 0.2) });
  // 2. "...flies.": it swoops right over us, banking, the town below
  add(w('l01', 6) - 0.05, 'town', DAY, (T, t, u, S, C) => {
    R(S, 20, 0);
    const k = clamp(t / 2.2), ry = 0.35;
    S.fly(lerp(-6, 40, k), lerp(12, 26, k), lerp(10, -6, k), ry, -0.18, 0.1, 1);
    cam(C, T, u, [30, 3, 22], [30, 3.4, 21], [lerp(-6, 40, k * 0.6), lerp(12, 22, k), 4], [lerp(10, 40, k), 24, -2], 56, 0.02);
  });
  // 3. "But only if every single kid on it is happy.": inside, from the front: every kid grinning, arms up
  add(ls('l02') - 0.1, 'town', IN, (T, t, u, S, C) => {
    R(S, 0, 0); cruise(S, T, 0, H0, 0);
    riders(S, T, { kidPose: (T2, j) => CHEER(T2, j), kidFace: 'happy', me: CHEER(T, 3), oli: false });
    bcam(C, S, T, u, FRONT[0], add3(FRONT[0], [-0.6, -0.2, 0]), FRONT[1], null, 58, 0.03);
  }, { chip: 'EVERY KID MUST BE HAPPY 😄' });
  // 4. "One frown, and it starts to sink.": outside, close: one kid at a window frowns; the bus dips with a wobble
  add(ls('l03') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    R(S, 0, 0);
    const fr = T > w('l03', 1), dip = fr ? easeOut(clamp((T - w('l03', 5)) / 1.0)) : 0;
    S.fly(0, H0 - dip * 4 + Math.sin(T * 1.7) * 0.3, 0, 0, Math.sin(T * 9) * 0.04 * dip, -0.12 * dip);
    riders(S, T, { kidFace: (T2, j) => (j === 2 && fr ? 'angry' : 'happy'), oli: false, kidPose: (T2, j) => (j === 2 && fr ? { sit: true, armL: [-1.0, 0, -0.75], armR: [-1.0, 0, 0.75] } : SIT()) });
    const [a, l] = cuOn(S, S.bus.kids[2], SEATS[2][1], false, 2.9);
    bcam(C, S, T, u, a, add3(a, [-0.2, 0, 0]), l, null, 44, 0.02 + dip * 0.04, ease, true);
  }, { chip: 'ONE FROWN = IT SINKS 😠⬇️' });
  // 5-7. "So every morning, we tell jokes, we sing, we pass around cookies.": inside
  add(ls('l04') - 0.1, 'town', IN, (T, t, u, S, C) => {
    R(S, 0, 0); cruise(S, T, 0, H0, 0);
    riders(S, T, { kidPose: (T2, j) => SIT({ lean: -0.15 + Math.sin(T2 * 10 + j) * 0.05, armL: [-0.6, 0, 0.5], armR: [-0.6, 0, -0.5] }), kidFace: 'laugh', look: (j) => (j % 2 ? 0.5 : -0.5),
      me: { armR: [-2.4, 0, 0.3], armL: [-0.5, 0, -0.2], head: [0, 0, 0] }, meFace: talk(T, 'l04', 'happy', 'grin'), oli: false });
    S.me.at(7.2, 2.4, 0.3, -Math.PI / 2);                     // standing at the front, telling a joke
    bcam(C, S, T, u, [-3.6, 7.0, 0.5], [-3.0, 6.9, 0.4], [7.2, 5.4, 0.3], null, 36, 0.02);
  }, { chip: 'JOKES 😂' });
  add(w('l04', 6) - 0.1, 'town', IN, (T, t, u, S, C) => {
    R(S, 0, 0); cruise(S, T, 0, H0, 0);
    riders(S, T, { kidPose: (T2, j) => SWAY(T2, j * 0.4), kidFace: 'happy', me: SWAY(T, 1), oli: false });
    bcam(C, S, T, u, [9.2, 7.3, 0.9], [9.0, 7.2, 0.5], [-10, 5.2, -0.6], null, 56, 0.02);
  }, { chip: 'SONGS 🎵' });
  add(w('l04', 8) - 0.1, 'town', IN, (T, t, u, S, C) => {
    R(S, 0, 0); cruise(S, T, 0, H0, 0);
    const k = clamp((T - w('l04', 8) + 0.1) / 0.8);
    riders(S, T, { kidFace: (T2, j) => (j === 0 ? (k >= 1 ? 'chew' : 'happy') : 'happy'), kidPose: (T2, j) => (j === 0 ? SIT({ armL: [-1.5, 0, 0.35], armR: [-1.5, 0, -0.35] }) : SIT()), oli: false });
    // a cookie flies across the aisle into kid 0's hands
    const f0 = face(S, S.bus.kids[0]);
    const c0 = S.cookies[0]; c0.visible = true;
    c0.position.set(f0.x + 0.7, lerp(f0.y + 0.1, f0.y - 0.85, k) + Math.sin(k * Math.PI) * 0.6, lerp(-1.2, f0.z - 0.3, ease(k))); c0.rotation.set(Math.PI / 2 - 0.4, 0, T * 6 * (1 - k));
    const [a, l] = cuOn(S, S.bus.kids[0], SEATS[0][1], false, 2.8, 0.2, -0.3);
    bcam(C, S, T, u, a, add3(a, [-0.15, 0, 0]), l, null, 50, 0.015);
  }, { chip: 'COOKIES 🍪' });
  // 8. "And we fly over the whole town.": big aerial: the bus banking over the town, the water tower, the hills
  add(ls('l05') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    R(S, 0, 0);
    const k = clamp(t / 2.6), a = lerp(-0.4, 0.5, k);
    S.fly(Math.sin(a) * 60, H0, -Math.cos(a) * 60 + 20, -a - Math.PI / 2 + Math.PI, -0.25, 0.02);
    cam(C, T, u, [70, H0 + 24, 70], [60, H0 + 22, 64], [0, H0 - 10, -10], [6, H0 - 6, -16], 50, 0.01);
  }, { chip: 'OVER THE WHOLE TOWN 🏘️' });

  // ======================= OLIVER =======================
  // 9. "Then the new kid got on.": landed at the stop: the door folds open, Oliver climbs in, hood up
  add(ls('l06') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    R(S, 0, 0);
    S.fly(0, 0, -2, 0, 0, 0, 0); S.bus.setDoor(clamp((T - ls('l06') + 0.2) / 0.5));
    S.oli.root.visible = true; const k = clamp((T - ls('l06') - 0.3) / 1.4);
    S.oli.at(8.6, lerp(0, 1.6, k), lerp(7.0, 3.4, k), Math.PI, { walk: T * 7, walkAmp: 0.5, head: [0.3, 0, 0] }); S.oli.pose({ walk: T * 7, walkAmp: 0.5, head: [0.3, 0, 0] }); S.oli.setFace('stare');
    cam(C, T, u, [13.5, 3.4, 13], [12.5, 3.2, 12], [8.6, 3.6, 4], null, 44, 0.015);
  }, { chip: 'THE NEW KID 🆕', hud: pin('THE BUS STOP', ls('l06')) });
  // 10. "His name was Oliver.": his face, flat
  add(ls('l07') - 0.1, 'town', IN, (T, t, u, S, C) => {
    R(S, 0, 0); S.fly(0, 0, -2, 0, 0, 0, 0);
    S.oli.root.visible = true; S.oli.at(7.4, 2.4, 0.2, -Math.PI / 2 + 0.15); S.oli.pose({ head: [0.12, 0, 0], armL: [0, 0, -0.08], armR: [0, 0, 0.08] }); S.oli.setFace(((T % 2.4) < 0.12) ? 'shut' : 'stare');
    bcam(C, S, T, u, [2.6, 6.4, -0.3], [3.0, 6.35, -0.25], [7.4, 5.7, 0.2], null, 38, 0.008);
  }, { chip: 'OLIVER 😐' });
  // 11. "And he had not smiled in a whole year.": he sits alone at the back, arms crossed; the class turns round, nervous
  add(w('l07', 4) - 0.1, 'town', IN, (T, t, u, S, C) => {
    R(S, 0, 0); cruise(S, T, 0, H0, 0, 0, 0.5);
    riders(S, T, { kidFace: 'worried', turned: () => true, meFace: 'worried', me: SIT() });
    S.me.at(MEP[0] - 0.2, seatY(S.me), MEP[1], -Math.PI / 2);
    bcam(C, S, T, u, BACK[0], add3(BACK[0], [0.3, -0.1, 0]), BACK[1], null, 50, 0.01);
  }, { chip: 'NO SMILE FOR A WHOLE YEAR 😑' });
  // 12. "Uh oh. Everybody, hold on!": Ms. Rosa looks back over her shoulder, then grips the wheel
  add(ls('d0') - 0.1, 'town', IN, (T, t, u, S, C) => {
    R(S, 0, 0); const dip = clamp((T - w('d0', 2)) / 1.0);
    S.fly(0, H0 - dip * 3, 0, 0, Math.sin(T * 11) * 0.03 * dip, -0.15 * dip);
    riders(S, T, { kidFace: 'shock' });
    const D = S.bus.driver; D.setFace(T < w('d0', 2) ? 'nervous' : 'yell'); D.pose({ sit: true, armL: [-1.2, 0, 0.1], armR: [-1.2, 0, -0.1], head: [0, T < w('d0', 2) ? -0.9 : -0.3, 0] });
    const fd = face(S, D);
    bcam(C, S, T, u, [9.9, fd.y + 0.35, fd.z + 2.3], [9.9, fd.y + 0.3, fd.z + 2.1], [fd.x, fd.y - 0.1, fd.z], null, 50, 0.02 + dip * 0.05, ease, true);
  }, { chip: 'MS. ROSA 😬' });

  // ======================= THE DROP =======================
  const tDrop = ls('l08') - 0.1;
  const dropY = (T) => H0 - 34 * easeIn(clamp((T - tDrop) / 9.2));   // from 58 down toward the water, by "falling faster"
  const LX = LAKE.x, LZ = LAKE.z - 10;
  // 13. "The bus dropped.": over the lake: the nose drops, it falls, the camera alongside
  add(tDrop, 'town', DAY, (T, t, u, S, C) => {
    R(S, LX, LZ); const y = dropY(T) - 3;
    S.fly(LX, y, LZ, 0, Math.sin(T * 7) * 0.08, -0.35 - Math.sin(T * 3) * 0.05);
    cam(C, T, u, [LX + 30, y + 16, LZ + 42], [LX + 30, y + 8, LZ + 42], [LX, y + 2, LZ], [LX, y - 2, LZ], 46, 0.08);
  }, { chip: 'THE BUS DROPPED 😱' });
  // 14. "Right over the lake.": from high above: the little yellow bus falling toward the big blue lake
  add(w('l08', 3) - 0.1, 'town', DAY, (T, t, u, S, C) => {
    R(S, LX, LZ); const y = dropY(T) - 3;
    S.fly(LX, y, LZ, 0.3, Math.sin(T * 7) * 0.08, -0.4);
    cam(C, T, u, [LX - 20, y + 60, LZ - 40], [LX - 18, y + 56, LZ - 38], [LX, 0, LZ + 10], null, 52, 0.02);
  }, { chip: 'RIGHT OVER THE LAKE 🌊', hud: pin('THE LAKE', w('l08', 3)) });
  // 15-17. "We told jokes. We sang. We gave him every cookie on the bus.": inside, tilting, everyone at Oliver
  const inDrop = (S, T) => S.fly(LX, dropY(T), LZ, 0, Math.sin(T * 7) * 0.05, -0.18);
  add(ls('l09') - 0.1, 'town', IN, (T, t, u, S, C) => {
    R(S, LX, LZ); inDrop(S, T);
    riders(S, T, { kidPose: (T2, j) => PANIC(T2, j), kidFace: 'panic', turned: () => true, me: { armL: [-2.6, 0, -0.5], armR: [-2.6, 0, 0.5], bob: Math.abs(Math.sin(T * 9)) * 0.2 }, meFace: 'grin' });
    S.me.at(OLP[0] + 1.5, 2.4, 0.4, -0.75);                    // in the aisle, pulling a funny face at him
    bcam(C, S, T, u, [OLP[0] + 4.4, 7.6, -0.6], [OLP[0] + 4.0, 7.5, -0.5], [OLP[0] - 0.2, HM - 0.3, OLP[1]], null, 44, 0.05, ease, true);
  }, { chip: 'JOKES! 😂' });
  add(w('l09', 3) - 0.1, 'town', IN, (T, t, u, S, C) => {
    R(S, LX, LZ); inDrop(S, T);
    riders(S, T, { kidPose: (T2, j) => SWAY(T2 * 1.6, j), kidFace: 'yell', turned: () => true, me: SWAY(T * 1.6, 2), meFace: 'yell' });
    S.me.at(MEP[0] - 0.2, seatY(S.me), MEP[1], -Math.PI / 2);
    bcam(C, S, T, u, BACK[0], add3(BACK[0], [0.4, 0, 0]), BACK[1], null, 50, 0.05, ease, true);
  }, { chip: 'SONGS! 🎵' });
  add(w('l09', 5) - 0.1, 'town', IN, (T, t, u, S, C) => {
    R(S, LX, LZ); inDrop(S, T);
    riders(S, T, { kidFace: 'worried', turned: () => true });
    // the cookies pile up on the seat beside him
    const n = Math.min(14, Math.floor((T - w('l09', 5) + 0.1) / 0.16));
    S.cookies.forEach((c, i) => { c.visible = i < n; c.position.set(OLP[0] + 0.1 + (i % 2) * 0.08, SEAT_TOP + 0.08 + i * 0.11, SIDE - 1.0 + Math.sin(i) * 0.06); c.rotation.set(0, i, 0); });
    if (S.seatBack['4+']) S.seatBack['4+'].visible = false; const [a, l] = cuOn(S, S.oli, 1, false, 1.75, 0.5, -0.6);
    bcam(C, S, T, u, a, add3(a, [-0.05, 0, 0]), add3(l, [0, 0, -0.55]), null, 56, 0.04, ease, true);
  }, { chip: 'EVERY COOKIE ON THE BUS 🍪🍪🍪' });
  // 18. "I don't like cookies.": Oliver, deadpan, the cookie tower beside him
  add(ls('o0') - 0.1, 'town', IN, (T, t, u, S, C) => {
    R(S, LX, LZ); inDrop(S, T);
    riders(S, T, { kidFace: 'worried', turned: () => true, oliFace: talk(T, 'o0', 'annoyed', 'stare') });
    S.cookies.forEach((c, i) => { c.visible = true; c.position.set(OLP[0] + 0.1 + (i % 2) * 0.08, SEAT_TOP + 0.08 + i * 0.11, SIDE - 1.0 + Math.sin(i) * 0.06); c.rotation.set(0, i, 0); });
    const [a, l] = cuOn(S, S.oli, 1, false, 2.6, 0.25, -0.1);
    bcam(C, S, T, u, a, add3(a, [-0.1, 0, 0]), l, null, 38, 0.03, ease, true);
  }, { chip: '"I DON\'T LIKE COOKIES." 😑' });
  // 19. "We were falling faster.": from the water: the bus coming straight down at us
  add(ls('l10') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    R(S, LX, LZ); const y = lerp(30, 14, clamp(t / 1.6));
    S.fly(LX, y, LZ, 0, Math.sin(T * 9) * 0.1, -0.7);
    cam(C, T, u, [LX + 14, 1.2, LZ + 12], [LX + 13, 1.0, LZ + 11], [LX, y + 2, LZ], null, 54, 0.05);
  }, { chip: 'FALLING FASTER!! 😱🌊' });

  // ======================= NUGGET =======================
  const LOW = 14;
  const lowBus = (S, T) => S.fly(LX, LOW + Math.sin(T * 9) * 0.2, LZ, 0, Math.sin(T * 9) * 0.05, -0.12);
  // 20. "Then I remembered what was in my backpack.": me, a gasp, grabbing my backpack
  add(ls('l11') - 0.1, 'town', IN, (T, t, u, S, C) => {
    R(S, LX, LZ); lowBus(S, T);
    riders(S, T, { kidPose: (T2, j) => PANIC(T2, j), kidFace: 'panic', me: SIT({ armL: [-1.3, 0, 0.3], armR: [-1.3, 0, -0.3], head: [0.1, 0.4, 0] }), meFace: T < w('l11', 2) ? 'gasp' : 'determined' });
    S.pack.visible = true; S.pack.position.set(MEP[0] + 0.2, SEAT_TOP, -1.55); S.pack.rotation.set(0, Math.PI / 2, 0);
    const [a, l] = cuOn(S, S.me, -1, false, 3.0, 0.3, -0.45);
    bcam(C, S, T, u, a, add3(a, [-0.1, 0, 0]), add3(l, [0, 0, 0.45]), null, 48, 0.03, ease, true);
  }, { chip: 'MY BACKPACK 🎒' });
  // 21. "My hamster.": Nugget pops out of the backpack
  const tPop = w('l12', 0) + 0.1;
  add(ls('l12') - 0.1, 'town', IN, (T, t, u, S, C) => {
    R(S, LX, LZ); lowBus(S, T);
    S.pack.visible = true; S.pack.position.set(MEP[0] + 0.2, SEAT_TOP, -1.55); S.pack.rotation.set(0, Math.PI / 2, 0);
    const k = easeOut(clamp((T - tPop) / 0.35));
    S.nugget.visible = true; S.nugget.scale.setScalar(1.1); S.nugget.position.set(MEP[0] + 0.2, SEAT_TOP + 0.3 + k * 1.0, -1.55); S.nugget.rotation.set(0, 1.0, 0);
    S.nugget.userData.head.rotation.set(0, 0, Math.sin(T * 3) * 0.15);
    bcam(C, S, T, u, [MEP[0] + 2.9, SEAT_TOP + 2.4, -0.1], [MEP[0] + 2.8, SEAT_TOP + 2.35, -0.2], [MEP[0] + 0.2, SEAT_TOP + 1.6, -1.55], null, 40, 0.02, ease, true);
  }, { chip: 'NUGGET 🐹' });
  // 22. "Wearing a tiny pilot hat.": Nugget close up, a little head tilt, the goggles glinting
  add(w('l12', 2) - 0.1, 'town', IN, (T, t, u, S, C) => {
    R(S, LX, LZ); lowBus(S, T);
    S.nugget.visible = true; S.nugget.scale.setScalar(1.1); S.nugget.position.set(MEP[0] + 0.2, SEAT_TOP + 1.3, -1.55); S.nugget.rotation.set(0, 1.05, 0);
    S.nugget.userData.head.rotation.set(0, 0, 0.25 * Math.sin(clamp(t / 0.8) * Math.PI));
    bcam(C, S, T, u, [MEP[0] + 2.5, SEAT_TOP + 2.4, -0.4], [MEP[0] + 2.35, SEAT_TOP + 2.35, -0.45], [MEP[0] + 0.2, SEAT_TOP + 2.05, -1.55], null, 38, 0.01, ease, true);
  }, { chip: 'IN A TINY PILOT HAT ✈️🐹' });
  // 23. "Oliver looked at him.": I hold Nugget up; Oliver's eyes go wide
  add(ls('l13') - 0.1, 'town', IN, (T, t, u, S, C) => {
    R(S, LX, LZ); lowBus(S, T);
    riders(S, T, { kidFace: 'worried', turned: () => true, oliFace: T < w('l13', 2) ? 'stare' : 'shock', oliPose: SIT({ head: [0.1, -0.35, 0] }) });
    S.me.root.visible = false;
    const fo = face(S, S.oli);
    S.nugget.visible = true; S.nugget.scale.setScalar(1.0); S.nugget.position.set(fo.x + 0.9, fo.y - 1.45, 0.9); S.nugget.rotation.set(0, -0.6, 0);
    if (S.seatBack['4+']) S.seatBack['4+'].visible = false; const [a, l] = cuOn(S, S.oli, 1, false, 1.75, 0.3, -0.45);
    bcam(C, S, T, u, a, add3(a, [-0.05, 0, 0]), add3(l, [0.25, 0, -0.45]), null, 58, 0.02, ease, true);
  }, { chip: 'OLIVER LOOKED AT HIM 👀' });
  // 24. "And then he laughed. The loudest laugh I have ever heard.": Oliver bursting out laughing; everyone cheers
  add(w('l13', 4) - 0.1, 'town', IN, (T, t, u, S, C) => {
    R(S, LX, LZ); const up = clamp((T - w('l13', 6)) / 1.5);
    S.fly(LX, LOW + up * 6, LZ, 0, 0, -0.12 + up * 0.3);
    riders(S, T, { kidPose: (T2, j) => CHEER(T2, j), kidFace: 'starry', oliPose: SIT({ lean: -0.25 + Math.sin(T * 12) * 0.08, armL: [-0.7, 0, 0.6], armR: [-0.7, 0, -0.6], bob: Math.abs(Math.sin(T * 12)) * 0.15 }), oliFace: 'laugh' });
    S.me.root.visible = false;
    const fo = face(S, S.oli);
    S.nugget.visible = true; S.nugget.scale.setScalar(1.0); S.nugget.position.set(fo.x + 0.9, fo.y - 1.45 + Math.abs(Math.sin(T * 8)) * 0.2, 0.9); S.nugget.rotation.set(0, -0.6, 0);
    if (S.seatBack['4+']) S.seatBack['4+'].visible = false; const [a, l] = cuOn(S, S.oli, 1, false, 1.75, 0.25, -0.2);
    bcam(C, S, T, u, a, add3(a, [-0.05, 0, 0]), l, null, 54, 0.02 + up * 0.06, ease, true);
  }, { chip: 'HE LAUGHED!! 😂' });
  add(w('l13', 8) - 0.1, 'town', IN, (T, t, u, S, C) => {
    R(S, LX, LZ); S.fly(LX, LOW + 8 + t * 6, LZ, 0, 0, 0.25);
    riders(S, T, { kidPose: (T2, j) => CHEER(T2, j), kidFace: 'starry', oliPose: SIT({ lean: -0.3 + Math.sin(T * 12) * 0.08, armL: [-0.7, 0, 0.6], armR: [-0.7, 0, -0.6] }), oliFace: 'laugh', me: CHEER(T, 2), meFace: 'starry' });
    bcam(C, S, T, u, FRONT[0], add3(FRONT[0], [-0.5, -0.2, 0]), FRONT[1], null, 60, 0.08, ease, true);
  }, { chip: 'THE LOUDEST LAUGH EVER 📢😂' });

  // ======================= UP THROUGH A CLOUD =======================
  // 25. "The bus shot up so fast": from the lake: it skims the water and rockets up past the camera
  add(ls('l14') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    R(S, LX, LZ); const k = easeIn(clamp(t / 1.6));
    S.fly(LX + k * 10, 6 + k * 60, LZ, 0, 0, 0.3 + k * 0.6);
    cam(C, T, u, [LX + 20, 2, LZ + 16], [LX + 20, 2.4, LZ + 16], [LX + 2, 10, LZ], [LX + 8, 50, LZ], 54, 0.04);
  }, { chip: 'WHOOOSH 🚀' });
  // 26. "we went right through a cloud": the bus bursts out of the top of the big cloud
  add(w('l14', 6) - 0.1, 'town', DAY, (T, t, u, S, C) => {
    R(S, CLOUD[0], CLOUD[2]); const k = clamp(t / 1.8);
    S.fly(CLOUD[0], CLOUD[1] - 10 + k * 34, CLOUD[2], 0, 0, 0.9 - k * 0.4);
    cam(C, T, u, [CLOUD[0] + 26, CLOUD[1] + 18, CLOUD[2] + 30], [CLOUD[0] + 24, CLOUD[1] + 22, CLOUD[2] + 28], [CLOUD[0], CLOUD[1] + 8, CLOUD[2]], [CLOUD[0], CLOUD[1] + 18, CLOUD[2]], 52, 0.03);
  }, { chip: 'RIGHT THROUGH A CLOUD ☁️' });

  // ======================= THE PROBLEM =======================
  // 27. "Now Oliver is the happiest kid on the bus.": Oliver laughing with Nugget on his head; everyone happy
  add(ls('l15') - 0.1, 'town', IN, (T, t, u, S, C) => {
    R(S, 0, 0); cruise(S, T, 0, H0 + 30, 0);
    riders(S, T, { kidFace: 'happy', turned: () => true, oliPose: SIT({ armL: [-2.5, 0, -0.4], armR: [-2.5, 0, 0.4] }), oliFace: 'laugh' });
    S.nugget.visible = true; S.nugget.scale.setScalar(0.9);
    const fo = face(S, S.oli);
    S.nugget.position.set(fo.x - 0.1, fo.y + 0.6, fo.z); S.nugget.rotation.set(0, Math.PI / 2, 0);
    const [a, l] = cuOn(S, S.oli, 1, false, 3.4, 0.6, 0.35);
    bcam(C, S, T, u, a, add3(a, [-0.1, 0, 0]), l, null, 46, 0.015);
  }, { chip: 'THE HAPPIEST KID ON THE BUS 😄' });
  // 28. "Which is a problem. Because the bus won't come down.": Ms. Rosa pushes the wheel, nothing; the bus floats up
  add(ls('l16') - 0.1, 'town', IN, (T, t, u, S, C) => {
    R(S, 0, 0); cruise(S, T, 0, H0 + 30, 0);
    riders(S, T, { kidFace: 'happy' });
    const D = S.bus.driver; D.setFace(T > w('l16', 4) ? 'annoyed' : 'nervous');
    D._p = { sit: true, armL: [-1.4 + Math.sin(T * 6) * 0.2, 0, 0.1], armR: [-1.4 + Math.sin(T * 6 + 1) * 0.2, 0, -0.1], lean: 0.2 };
    D.pose({ ...D._p, head: [0, -0.5, 0] }); const fd = face(S, D);
    bcam(C, S, T, u, [9.9, fd.y + 0.35, fd.z + 2.3], [9.9, fd.y + 0.3, fd.z + 2.1], [fd.x, fd.y - 0.1, fd.z], null, 50, 0.015);
  }, { chip: 'THE BUS WON\'T COME DOWN 😅' });
  add(w('l16', 4) - 0.1, 'town', DAY, (T, t, u, S, C) => {
    R(S, 0, 0); cruise(S, T, 0, H0 + 30 + t * 2, 0);
    cam(C, T, u, [-34, H0 + 12, 34], [-36, H0 + 10, 38], [0, H0 + 30, 0], null, 50, 0.01);
  }, { chip: 'IT WON\'T COME DOWN ⬆️' });
  // 29. "We've been up here since Tuesday.": the bus parked on a cloud, everyone asleep; Oliver still giggling
  add(ls('l17') - 0.1, 'town', IN, (T, t, u, S, C) => {
    R(S, 0, 0); cruise(S, T, 0, H0 + 40, 0, 0, 0.4);
    riders(S, T, { kidPose: (T2, j) => SIT({ head: [0.5, (j % 2 ? 0.4 : -0.4), 0.3] }), kidFace: 'sleep', me: SIT({ head: [0.5, 0.3, 0] }), meFace: 'sleep',
      oliPose: SIT({ bob: Math.abs(Math.sin(T * 7)) * 0.06, armL: [-0.7, 0, 0.6], armR: [-0.7, 0, -0.6] }), oliFace: 'laugh' });
    bcam(C, S, T, u, FRONT[0], add3(FRONT[0], [-0.4, 0, 0]), FRONT[1], null, 58, 0.01);
  }, { chip: 'SINCE TUESDAY 📅😂' });
  return { shots };
}
