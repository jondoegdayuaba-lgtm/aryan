// Shot list for "In This Town - The Land of Lost Socks" (Part 37). Bright Roblox style, cuts every 1-2.5 s, label chips,
// a location pin. Every sock that goes missing ends up in the same place. The night before the big game my lucky sock
// vanished; I threw its twin in the dryer and climbed in after it: a land of lonely socks under a dryer-door moon, Sir
// Argyle, a river of lint, the great laundry pile, and my lucky sock on top. The pair found each other. The buzzer went:
// I could've grabbed them. I didn't. I played in Dad's socks (one brown, one cat) and we won. Two weeks later the dryer
// beeped: a tiny striped sock. My lucky socks had a baby.
import * as THREE from 'three';
import { lerp, lerpV, ease, easeOut, easeIn, clamp, noise1 } from '/src/lib.js';
import { makeHome, makeSocks, makeTown, hopP, DRYER, DOOR_C, BR, BED, MATT_Y, HILL1, HILL1_H, hill1Y, RIVER_Z, RIVER_W, STONES, STONE_TOP,
  PILE, PILE_H, pileY, landY, PORTAL, SLING, TUN, SIGN, FIELD, DADSEAT } from './sets.js';

export const makers = { home: () => makeHome(), socks: () => makeSocks(), town: () => makeTown() };
export const captionStyle = { size: 92, weight: 800, stroke: 0.13, shadow: 0.5, y: 0.72, color: '#ffffff', voiceColor: '#ffd23f', voiceScale: 1.35,
  emoji: { sock: '🧦', socks: '🧦', missing: '❓', same: '📍', place: '📍', nobody: '🤷', where: '🤷', night: '🌙', big: '⚽', game: '⚽',
    lucky: '🍀', disappeared: '💨', no: '😱', threw: '🧦', dryer: '🌀', climbed: '🌀', landed: '💥', mountain: '⛰️', millions: '🧦',
    alone: '😢', welcome: '🎩', land: '🧦', lost: '🧦', population: '🧦', one: '☝️', each: '☝️', hand: '✋', wiggle: '〰️', jumped: '💨',
    ran: '💨', chased: '🏃', river: '🌊', lint: '☁️', great: '⛰️', laundry: '🧺', pile: '🧺', there: '✨', found: '💞', hugged: '🤗',
    spun: '💫', around: '💫', pair: '🧦', stronger: '💪', buzzer: '🚨', off: '🚨', closing: '🚪', go: '🏃', grabbed: '✋', didn: '💛',
    played: '⚽', dad: '👨', brown: '🟫', cat: '🐱', won: '🏆', anyway: '🏆', weeks: '📅', beeped: '🔔', inside: '👀', tiny: '🍼',
    striped: '🧦', baby: '🍼' } };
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
  // a sock's mouth: 0..1 open, from the words of a line
  const mouthK = (T, id) => {
    const L = line(id); if (T < L.s || T > L.e) return null;
    for (let i = 0; i < L.words.length; i++) { const s = L.words[i].s, e = we(id, i); if (T >= s && T < e) return Math.sin(clamp((T - s) / Math.max(0.08, e - s)) * Math.PI); }
    return 0;
  };
  const cam = (C, T, u, a, b, la, lb, fov = 45, shake = 0.02, e = ease, roll = 0) => {
    const k = e(clamp(u));
    const p = lerpV(a, b ?? a, k), l = lerpV(la, lb ?? la, k);
    const s = shake;
    C.position.set(p[0] + noise1(T * 0.9, 1) * s, p[1] + noise1(T * 0.8, 2) * s, p[2] + noise1(T * 0.7, 3) * s);
    C.up.set(0, 1, 0);
    C.lookAt(l[0] + noise1(T * 0.6, 4) * s * 0.6, l[1] + noise1(T * 0.5, 5) * s * 0.6, l[2]);
    if (roll) C.rotateZ(roll);
    C.fov = fov; C.near = 0.1; C.far = 6000; C.updateProjectionMatrix();
  };
  const face = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);
  const walkP = (T, rate = 8, amp = 0.55, x = {}) => ({ walk: T * rate, walkAmp: amp, ...x });
  const RUN = (T, x = {}) => ({ walk: T * 17, walkAmp: 1.0, lean: 0.22, ...x });
  const pin = (text, t0 = null) => (T) => ({ icon: '📍', text, pop: t0 != null && T >= t0 && T - t0 < 1 ? T - t0 : null });
  const CHEER = (T, ph = 0, x = {}) => ({ armR: [-2.7 + Math.sin(T * 9 + ph) * 0.2, 0, 0.42], armL: [-2.7 + Math.sin(T * 9 + ph + 1) * 0.2, 0, -0.42], bob: Math.abs(Math.sin(T * 7 + ph)) * 0.3, ...x });
  const SIT = (x = {}) => ({ sit: true, armL: [-0.55, 0, 0.12], armR: [-0.55, 0, -0.12], ...x });
  const R = (S, T) => { S.reset(); S.tick(T); if (S.bunt) S.bunt.visible = true; };
  const fore = (S, c, d, dy = 0, side = 0, up = 0.45) => { const h = S.headAt(c, up, 0), ry = c.root.rotation.y; return [h[0] + Math.sin(ry) * d + Math.cos(ry) * side, h[1] + dy, h[2] + Math.cos(ry) * d - Math.sin(ry) * side]; };
  const head = (S, c, up = 0.45) => S.headAt(c, up, 0);
  const add3 = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  // a sock: place, face, pose; y defaults to the Land's ground
  const sock = (S, s, x, z, ry, pose = {}, fc = 'neutral', y = null) => { s.root.visible = true; s.at(x, y ?? landY(x, z), z, ry); s.setFace(fc); s.pose(pose); return s; };
  // a point on a sock: k up its height (0 base .. 1 cuff), d in front of its face
  const on = (s, k = 0.7, d = 0) => { const sc = s.root.scale.y, ry = s.root.rotation.y, p = s.root.position; return [p.x + Math.sin(ry) * d, p.y + (0.7 + 3.2 * k) * sc, p.z + Math.cos(ry) * d]; };
  const sFore = (s, d, dy = 0, side = 0, k = 0.62) => { const ry = s.root.rotation.y, h = on(s, k); return [h[0] + Math.sin(ry) * d + Math.cos(ry) * side, h[1] + dy, h[2] + Math.cos(ry) * d - Math.sin(ry) * side]; };
  const WIG = (T, a = 1) => ({ tilt: Math.sin(T * 22) * 0.28 * a, twist: Math.sin(T * 17) * 0.2 * a, squash: 1 + Math.sin(T * 31) * 0.07 * a });
  const shots = [];
  const add = (start, set, fx, run, extra = {}) => shots.push({ start, set, fx, run, ...extra });
  const DAY = { exposure: 1.02, bloom: [0.35, 0.5, 0.86], vignette: 0.2, sat: 1.2 };
  const NIGHT = { exposure: 1.08, bloom: [0.5, 0.55, 0.8], vignette: 0.32, sat: 1.12 };
  const MAGIC = { exposure: 1.04, bloom: [0.55, 0.6, 0.78], vignette: 0.24, sat: 1.25 };
  const RULE = 'LOST SOCKS 🧦 = ONE SECRET PLACE';
  const [DX, DY, DZ] = DOOR_C;
  const BX = BED.x, BZ = (BED.z0 + BED.z1) / 2;
  const [PX, PZ] = PILE;
  const TOPZ = PZ - 3.2;                 // where I stand on the top (south edge of the towels)
  const PAIR = [PX + 2.6, PZ - 0.6];     // where the pair cuddles on the top during the launch
  const lucky = (S) => S.luckyA;

  // ======================= THE RULE =======================
  // 1. "In this town, every sock that goes missing": the dryer running (clothes tumbling behind the glass); the green sock
  //    sparkles and POPs out of existence
  const tVan = w('l01', 7) + 0.1;
  add(0, 'home', DAY, (T, t, u, S, C) => {
    R(S, T); S.light(0, -4, 30, 40, 1.1);
    S.tumble.visible = true; S.tumble.rotation.z = -T * 3.2;
    S.tumbleSock.visible = T < tVan;
    S.tumble.updateMatrixWorld(true);
    const sp = S.tumbleSock.getWorldPosition(new THREE.Vector3()).toArray();
    S.stars(sp, T, tVan - 0.05, { cnt: 10, dur: 0.8, spread: 1.2, size: 0.35 });
    S.puff(sp, T, tVan, { cnt: 8, dur: 0.6, spread: 0.7, size: 0.7, color: 0xe8d8ff });
    S.glow(sp, 2.4 * clamp((T - tVan + 0.3) / 0.3), T < tVan ? 0.8 * clamp((T - tVan + 0.3) / 0.3) : 0.8 * (1 - clamp((T - tVan) / 0.4)), 0, 0xc88aff);
    S.word('POP!', add3(sp, [0.6, 0.6, 0.6]), T, tVan, { size: 0.55, dur: 0.7, rise: 0.3 });
    S.setDryer({ text: '0:42', lz: 1.2 }); S.dryer.light.color.setHex(0xfff0d0); S.dryer.light.intensity = 7;
    cam(C, T, u, [DX + 2.4, DY + 2.6, DZ + 11.5], [DX + 1.6, DY + 1.6, DZ + 9.2], [DX, DY + 0.3, DZ - 1.0], [DX, DY - 0.1, DZ - 1.2], 50, 0.01);
  }, { chip: RULE, hud: pin('THE LAUNDRY ROOM', 0.2) });
  // 2. "ends up in the same place.": a glimpse: under a lavender sky with a dryer door for a moon, the green sock falls
  //    out of the light, a glowing streak, onto a mountain of socks
  const tLand = le('l01') - 0.15;
  add(w('l01', 8) - 0.05, 'socks', MAGIC, (T, t, u, S, C) => {
    R(S, T); S.sunAt(0, 20);
    const a = clamp((T - (w('l01', 8) - 0.05)) / (tLand - w('l01', 8) + 0.05));
    const p0 = [PORTAL[0] - 4, PORTAL[1] - 18, PORTAL[2] - 30], p1 = [1.2, hill1Y(1.2, -3) , -3];
    const k = easeIn(a), p = lerpV(p0, p1, k);
    if (T < tLand) {
      const s = sock(S, S.lone[2], p[0], p[2], T * 6, { tilt: T * 9 }, 'gasp', p[1]); s.root.scale.setScalar(0.5);
      S.glow([p[0], p[1] + 0.6, p[2]], 3.5, 0.9, 0, 0xffe0a0);
      S.stars([p[0], p[1] + 1, p[2]], T, T - 0.3, { cnt: 6, dur: 0.6, spread: 1.4, size: 0.5 });
    } else {
      sock(S, S.lone[2], p1[0], p1[2], -0.4, { squash: T < tLand + 0.15 ? 0.7 : 1 }, 'gasp', p1[1] - 0.15).root.scale.setScalar(0.5);
    }
    S.spray(p1, T, tLand, { cnt: 16, dur: 1.2, speed: 5, up: 8, g: 22, size: 0.3, seed: 3 });
    S.puff([p1[0], p1[1] + 0.4, p1[2]], T, tLand, { cnt: 9, dur: 0.7, spread: 1.6, size: 1.6, color: 0xf6e8ff });
    cam(C, T, u, [-3.5, 12.2, -16.5], [-3.2, 11.8, -15.5], [3.0, 22, 30], [2.4, 17, 22], 52, 0.02);
  }, { chip: 'THE SAME PLACE... 🤫' });
  // 3. "Nobody knows where.": Mom and Dad in front of the LOST SOCKS board, each holding up one odd sock; shrug
  add(ls('l02') - 0.05, 'home', DAY, (T, t, u, S, C) => {
    R(S, T); S.light(8, -4, 30, 40, 1.1);
    const sh = clamp((T - w('l02', 1)) / 0.25);
    S.put(S.mom, 9.4, -6.4, -0.15, { armR: [-2.3, 0, -0.15], armL: [-0.3 - sh * 0.5, 0, -0.6 * sh], head: [0, 0, 0.15 * sh] }, T > w('l02', 1) ? 'worried' : 'serious'); S.momSock.visible = true;
    S.put(S.dad, 13.2, -6.0, -0.35, { armR: [-2.3, 0, 0.1], armL: [-0.3 - sh * 0.5, 0, -0.6 * sh], head: [0, 0, -0.15 * sh] }, T > w('l02', 2) ? 'nervousGrin' : 'serious'); S.dadSock.visible = true;
    S.emo('🤷', add3(head(S, S.mom), [-0.4, 1.6, 0.3]), T, w('l02', 1), { dur: 1.2, size: 1.0, rise: 0.6 });
    S.emo('❓', add3(head(S, S.dad), [0.5, 1.7, 0.3]), T, w('l02', 2), { dur: 1.0, size: 1.0, rise: 0.6 });
    cam(C, T, u, [11.2, 6.4, 10.2], [11.3, 6.2, 9.2], [11.3, 5.6, -7.5], null, 52, 0.012);
  }, { chip: 'NOBODY KNOWS WHERE 🤷' });

  // ======================= THE LUCKY SOCK =======================
  // 4. "The night before the big game,": my room at night: the jersey laid out on the bed, the lucky socks on it; me in
  //    pajamas walking in with a ball under my arm
  add(ls('l03') - 0.25, 'home', NIGHT, (T, t, u, S, C) => {
    R(S, T); S.setNight(1); S.light(BR.x, -2, -30, 40, 1);
    const [jx, jy, jz] = S.JERSEY;
    sock(S, S.luckyA, jx - 0.7, jz + 0.5, -Math.PI / 2 + 0.2, {}, 'neutral', jy).root.rotation.z = Math.PI / 2;
    sock(S, S.luckyB, jx + 0.7, jz + 0.3, -Math.PI / 2 - 0.1, {}, 'neutral', jy).root.rotation.z = Math.PI / 2;
    S.put(S.mePJ, BX + 5.2 - t * 1.2, 2.2 - t * 0.9, -2.3, walkP(T, 7, 0.45, { armL: [-0.4, 0, -0.1] }), 'happy');
    cam(C, T, u, [BR.x + 13.0, 10.5, 9.8], [BR.x + 12.2, 9.8, 9.4], [BX + 1.6, 3.2, -4.8], null, 54, 0.01);
  }, { chip: 'THE NIGHT BEFORE THE BIG GAME ⚽', hud: pin('MY ROOM', ls('l03')) });
  // 5. "my lucky sock disappeared.": over my shoulder, leaning over the bed: sparkle, POOF: one of them is gone
  const tGone = w('l03', 9) + 0.12;
  add(w('l03', 6) - 0.05, 'home', NIGHT, (T, t, u, S, C) => {
    R(S, T); S.setNight(1); S.light(BR.x, -2, -30, 40, 1);
    const [jx, jy, jz] = S.JERSEY;
    sock(S, S.luckyA, jx - 0.7, jz + 0.5, -Math.PI / 2 + 0.2, {}, 'neutral', jy).root.rotation.z = Math.PI / 2;
    if (T < tGone) sock(S, S.luckyB, jx + 0.7, jz + 0.3, -Math.PI / 2 - 0.1, WIG(T, clamp((T - tGone + 0.5) / 0.5) * 0.4), 'neutral', jy).root.rotation.z = Math.PI / 2;
    const bp = [jx + 0.9, jy + 0.4, jz + 0.3];
    S.glow(bp, 2.0, T < tGone ? 0.9 * clamp((T - tGone + 0.45) / 0.45) : 0.9 * (1 - clamp((T - tGone) / 0.35)), 0, 0xc88aff);
    S.stars(bp, T, tGone - 0.1, { cnt: 10, dur: 0.8, spread: 1.4, size: 0.4 });
    S.puff(bp, T, tGone, { cnt: 8, dur: 0.6, spread: 0.8, size: 0.9, color: 0xe8d8ff });
    S.word('POOF!', add3(bp, [0.3, 1.2, 0]), T, tGone, { size: 0.7, dur: 0.8, rise: 0.4 });
    const g = T > tGone + 0.1;
    S.put(S.mePJ, jx + 0.2, BED.z1 + 1.4, Math.PI, { lean: 0.35, armR: [-1.0, 0, 0.1], armL: [-1.0, 0, -0.1], head: [0.2, 0, 0] }, g ? 'shock' : 'happy');
    cam(C, T, u, [jx + 0.4, jy + 7.6, jz + 4.6], [jx + 0.3, jy + 6.4, jz + 3.8], [jx + 0.1, jy, jz + 0.3], null, 44, 0.008);
  }, { chip: 'MY LUCKY SOCK... 🍀', hud: pin('MY ROOM') });
  // 6. "No, no, no!": me flat on the floor, head under the bed, junk flying out behind me
  add(ls('m0') - 0.1, 'home', NIGHT, (T, t, u, S, C) => {
    R(S, T); S.setNight(1); S.light(BR.x, -2, -30, 40, 1);
    const ex = BX + BED.w / 2;
    const c = S.put(S.mePJ, ex + 3.0, BZ + 1.2, -Math.PI / 2, { armL: [-3.0, 0, 0], armR: [-3.0, 0, 0], legL: [Math.sin(T * 14) * 0.5 - 0.3, 0, 0], legR: [-Math.sin(T * 14) * 0.5 - 0.3, 0, 0] }, 'panic', 0.42);
    c.root.rotation.set(Math.PI / 2 - 0.12, -Math.PI / 2, 0, 'YXZ');
    for (let k = 0; k < 3; k++) S.junk([ex + 0.2, 0.8, BZ + 1.0], T, ls('m0') - 0.1 + k * 0.25, { cnt: 3, dur: 1.1, speed: 6, up: 7, g: 20, size: 1.0, seed: 3 + k, dir: [0.7, 0, 0.6] });
    S.word('NOOO!', [ex + 2.6, 4.4, BZ + 1.6], T, ls('m0') + 0.05, { size: 0.9, dur: 0.75, rise: 0.4 });
    cam(C, T, u, [ex + 7.4, 4.8, BZ + 11.4], [ex + 7.0, 4.4, BZ + 10.8], [ex + 1.8, 1.4, BZ + 1.0], null, 52, 0.03);
  }, { chip: 'NO NO NO! 😱' });
  // 7. "Not the lucky sock!": sitting on the floor, holding up the one that's left
  add(w('m0', 3) - 0.08, 'home', NIGHT, (T, t, u, S, C) => {
    R(S, T); S.setNight(1); S.light(BR.x, -2, -30, 40, 1);
    S.put(S.mePJ, BX - 1.0, BED.z1 + 3.0, 0.15, SIT({ armR: [-2.4, 0, -0.15], armL: [-0.9, 0, 0.3], head: [0.05, 0, Math.sin(T * 3) * 0.06] }), talk(T, 'm0', 'cry', 'teary'), -0.98);
    S.handSock.visible = true; S.handSock.rotation.set(0, 0, Math.sin(T * 5) * 0.1);
    cam(C, T, u, [BX + 0.4, 2.9, BED.z1 + 11.4], [BX + 0.2, 2.8, BED.z1 + 10.8], [BX - 0.8, 2.2, BED.z1 + 3.0], null, 46, 0.01);
  }, { chip: 'NOT THE LUCKY SOCK! 😭' });
  // 8. "So I threw the other one in the dryer,": the laundry room at night, the dryer open: the sock sails in
  const tThrow = w('l04', 2), tIn = w('l04', 8) + 0.05;
  add(ls('l04') - 0.12, 'home', NIGHT, (T, t, u, S, C) => {
    R(S, T); S.setNight(1); S.light(0, -4, -30, 40, 1);
    S.setDryer({ open: 1.75, swirl: 0.25 + 0.2 * clamp((T - tIn) / 0.3), T, text: '0:00' });
    const me = S.put(S.mePJ, DX + 0.6, DZ + 6.0, Math.PI + 0.1, { armR: T < tThrow ? [-2.6 + (T - ls('l04')) * 2, 0, 0.1] : [-1.3 + clamp((T - tThrow) / 0.2) * 0.3, 0, 0.1], lean: 0.1 }, 'determined');
    if (T < tThrow + 0.02) S.handSock.visible = true;
    else if (T < tIn) {
      const a = (T - tThrow) / (tIn - tThrow), p0 = S.hand(me, 'R', 2.2), p1 = [DX, DY - 0.4, DZ - 1.6];
      S.handSock.visible = false;
      const s = S.oddSock; s.o.face = false; sock(S, S.luckyA, lerp(p0[0], p1[0], a), lerp(p0[2], p1[2], a), T * 9, { tilt: T * 7 }, 'neutral', lerp(p0[1], p1[1], a) + Math.sin(a * Math.PI) * 1.6 - 0.6);
    }
    S.stars([DX, DY, DZ - 1.0], T, tIn, { cnt: 8, dur: 0.8, spread: 1.0, size: 0.35, colors: [0xc88aff, 0xffffff, 0x8fe0ff] });
    cam(C, T, u, [DX + 9.0, 6.4, DZ + 13.6], [DX + 8.4, 6.0, DZ + 13.0], [DX - 0.4, DY - 0.2, DZ + 2.2], null, 50, 0.01);
  }, { chip: 'INTO THE DRYER 🌀', hud: pin('THE LAUNDRY ROOM', ls('l04')) });
  // 9. "and climbed in after it.": head first into the drum, legs kicking out of the door... WHOOSH: gone
  const tSuck = le('l04') - 0.3;
  add(w('l04', 9) - 0.1, 'home', NIGHT, (T, t, u, S, C) => {
    R(S, T); S.setNight(1); S.light(0, -4, -30, 40, 1);
    S.setDryer({ open: 1.75, swirl: 0.6 + 0.4 * clamp((T - tSuck + 0.6) / 0.6), T, text: '0:00' });
    const a = clamp((T - (w('l04', 9) - 0.1)) / (tSuck - w('l04', 9) + 0.1));
    if (T < tSuck + 0.12) {
      const s = T < tSuck ? 1 : 1 - (T - tSuck) / 0.12;
      const z = lerp(DZ + 3.4, DZ + 1.7, easeOut(a)) - (T > tSuck ? (T - tSuck) * 30 : 0);
      const c = S.put(S.mePJ, DX, z, Math.PI, { armL: [-3.0, 0, 0.1], armR: [-3.0, 0, -0.1], legL: [Math.sin(T * 16) * 0.6, 0, 0], legR: [-Math.sin(T * 16) * 0.6, 0, 0] }, 'determined', DY - 0.5);
      c.root.rotation.set(-Math.PI / 2 + 0.1, Math.PI, 0, 'YXZ'); c.root.scale.setScalar(0.72 * s);
    }
    S.glow([DX, DY, DZ + 0.2], 5 + Math.sin(T * 8) * 0.4, 0.5 + 0.4 * clamp((T - tSuck + 0.5) / 0.5), 0, 0xc88aff);
    S.word('WHOOSH!', [DX - 1.6, DY + 2.8, DZ + 1.2], T, tSuck, { size: 0.8, dur: 0.8, rise: 0.3 });
    S.stars([DX, DY, DZ + 0.4], T, tSuck, { cnt: 12, dur: 0.8, spread: 2.0, size: 0.4, colors: [0xc88aff, 0xffffff, 0x8fe0ff] });
    cam(C, T, u, [DX + 10.5, DY + 2.6, DZ + 9.4], [DX + 9.8, DY + 2.2, DZ + 8.6], [DX - 0.2, DY - 0.3, DZ + 1.4], null, 50, 0.012);
  }, { chip: 'AND CLIMBED IN 🌀' });
  // 10. (the gap): down the swirl tunnel, tumbling, socks flying past
  add(le('l04') + 0.0, 'socks', MAGIC, (T, t, u, S, C) => {
    R(S, T);
    const z = TUN[2];
    const c = S.put(S.me, TUN[0] + Math.sin(T * 3) * 0.4, z, Math.PI, { armL: [-2.8, 0, -0.6], armR: [-2.8, 0, 0.6], legL: [0.4, 0, -0.2], legR: [-0.3, 0, 0.2] }, 'scream', TUN[1] - 1.8 + Math.cos(T * 2.6) * 0.3);
    c.root.rotation.set(0.6, Math.PI, T * 3.5, 'YXZ');
    for (let k = 0; k < 4; k++) S.spray([TUN[0], TUN[1], z - 30 + k * 4], T, le('l04') - 0.3 + k * 0.12, { cnt: 8, dur: 1.6, speed: 24, up: 3, g: 0, size: 0.5, seed: 11 + k, dir: [0, 0, 1] });
    cam(C, T, u, [TUN[0] + 0.4, TUN[1] + 1.0, z + 7.5], [TUN[0] - 0.3, TUN[1] + 0.6, z + 6.0], [TUN[0], TUN[1] - 0.6, z - 6], null, 64, 0.06, ease, Math.sin(T * 2) * 0.25);
  }, { chip: 'WHOOOAAA 🌀' });

  // ======================= THE LAND OF LOST SOCKS =======================
  // 11. "I landed on a mountain of socks.": out of the sky: THWUMP, a splash of socks; I pop up dizzy
  const tHit = w('l05', 1) + 0.05;
  add(ls('l05') - 0.05, 'socks', MAGIC, (T, t, u, S, C) => {
    R(S, T); S.sunAt(0, 0);
    const top = hill1Y(0, 0);
    let y, face_ = 'scream', pose = { armL: [-2.8, 0, -0.5], armR: [-2.8, 0, 0.5], legL: [0.3, 0, 0], legR: [-0.3, 0, 0] };
    if (T < tHit) y = top + (tHit - T) * 26;
    else if (T < tHit + 0.45) { y = top - 1.6 + Math.sin((T - tHit) / 0.45 * Math.PI) * 0.2; face_ = 'dizzy'; }
    else { const a = clamp((T - tHit - 0.45) / 0.25); y = top - 1.6 + easeOut(a) * 1.6 + Math.sin(a * Math.PI) * 0.6; face_ = T > tHit + 1.0 ? 'starry' : 'dizzy'; pose = CHEER(T, 0, { bob: 0 }); }
    S.put(S.me, 0, 0, Math.PI - 0.2, pose, face_, y);
    S.spray([0, top, 0], T, tHit, { cnt: 30, dur: 1.4, speed: 7, up: 11, g: 22, size: 0.36, seed: 5 });
    S.puff([0, top + 0.5, 0], T, tHit, { cnt: 10, dur: 0.8, spread: 2.4, size: 2.0, color: 0xf6e8ff });
    S.word('THWUMP!', [-2.4, top + 4.4, -1], T, tHit, { size: 1.0, dur: 0.9, rise: 0.4 });
    S.stars([0, top + 3.4, 0], T, tHit + 0.5, { cnt: 6, dur: 0.9, spread: 1.0, size: 0.4 });
    cam(C, T, u, [1.6, top + 3.2, -13.5], [1.2, top + 2.6, -12.0], [0, top + 3.6, 0], [0, top + 1.8, 0], 48, 0.02);
  }, { chip: 'A MOUNTAIN OF SOCKS ⛰️', hud: pin('THE LAND OF LOST SOCKS', ls('l05')) });
  // 12. "Millions of them.": the big view: socks to the horizon, the river of lint, the great pile, the dryer-door moon
  add(ls('l06') - 0.05, 'socks', MAGIC, (T, t, u, S, C) => {
    R(S, T); S.sunAt(0, 40, 2);
    S.put(S.me, 0, 0, 0.2, { armR: [-0.4, 0, 0.3], armL: [-0.4, 0, -0.3], head: [-0.2, 0, 0] }, 'starry', hill1Y(0, 0));
    cam(C, T, u, [-6, 13.2, -24], [-7.5, 15.0, -29], [2, 18.5, 40], [2, 21, 40], 54, 0.01);
  }, { chip: 'MILLIONS OF THEM 🧦🧦🧦' });
  // 13. "And every single one was alone.": lonely socks along the slope, each by itself, sighing
  add(w('l06', 4) - 0.1, 'socks', MAGIC, (T, t, u, S, C) => {
    R(S, T); S.sunAt(0, -10);
    const L = [[-0.9, -17.2, Math.PI + 0.35], [1.3, -14.0, Math.PI - 0.3], [-1.5, -10.6, Math.PI + 0.2], [1.7, -7.0, Math.PI - 0.15]];
    L.forEach(([x, z, ry], i) => sock(S, S.lone[i], x, z, ry, { lean: 0.25 + Math.sin(T * 1.5 + i) * 0.05, tilt: Math.sin(T * 1.1 + i * 2) * 0.06, squash: 1 - Math.max(0, Math.sin(T * 2.2 + i * 1.7)) * 0.04 }, i === 1 && T > w('l06', 7) ? 'sad' : 'sad'));
    S.emo('💧', add3(on(S.lone[1], 0.8, 0.3), [0.3, 0, 0]), T, w('l06', 7), { dur: 1.1, size: 0.45, rise: -0.6, wob: 0.05 });
    const a = ease(u);
    cam(C, T, u, [0.3, 10.0, -23.0], [0.2, 9.9, -21.6], [0, 9.0, -9.0], null, 42, 0.01);
  }, { chip: 'EVERY ONE... ALONE 😢' });
  // 14. "Welcome to the Land of Lost Socks!": SPROING: Sir Argyle pops out of the pile beside me, top hat, a bow
  const tPop = ls('a0') - 0.15;
  add(le('l06') + 0.3, 'socks', MAGIC, (T, t, u, S, C) => {
    R(S, T); S.sunAt(0, -10);
    const mx = -1.4, mz = -1.2, ax = 1.4, az = -3.0;
    S.put(S.me, mx, mz, face(mx, mz, ax, az) - 0.3, { armR: [-0.3, 0, 0.2], armL: [-0.3, 0, -0.2], lean: T > tPop ? -0.12 : 0 }, T > tPop ? 'shock' : 'neutral', hill1Y(mx, mz));
    if (T > tPop) {
      const a = clamp((T - tPop) / 0.35), bow = T > w('a0', 2) && T < w('a0', 6) ? Math.sin(clamp((T - w('a0', 2)) / 0.8) * Math.PI) * 0.6 : 0;
      const ry = face(ax, az, mx, mz) * 0.5 + Math.PI * 0.5 - 0.5;
      sock(S, S.argyle, ax, az, Math.PI - 0.55, { hop: Math.sin(a * Math.PI) * 1.4 - (1 - a) * 1.6, squash: a < 1 ? 1.15 : 1, lean: bow, talk: mouthK(T, 'a0') }, mouthK(T, 'a0') > 0.2 ? 'talk' : 'happy');
      if (S.argyle.hat) S.argyle.hat.rotation.z = -0.12 - bow * 0.4;
    }
    S.spray([ax, hill1Y(ax, az), az], T, tPop, { cnt: 14, dur: 1.0, speed: 4, up: 8, g: 22, size: 0.3, seed: 8 });
    S.word('SPROING!', [ax + 1.6, hill1Y(ax, az) + 3.4, az], T, tPop, { size: 0.7, dur: 0.75, rise: 0.3 });
    const top = hill1Y(0, -2);
    cam(C, T, u, [0.4, top + 3.0, -15.0], [0.3, top + 2.8, -14.0], [0.2, top + 1.9, -2.2], null, 44, 0.01);
  }, { chip: 'SIR ARGYLE 🎩', hud: pin('THE LAND OF LOST SOCKS') });
  // 15. "Population: one of each!": Sir Argyle close, the sign behind him; he points at it with his whole body
  add(w('a0', 7) - 0.12, 'socks', MAGIC, (T, t, u, S, C) => {
    R(S, T); S.sunAt(0, -10);
    const ax = 1.4, az = -3.0;
    const k = mouthK(T, 'a0');
    const dl = Math.hypot(ax - SIGN[0], az - SIGN[1]), dx = (ax - SIGN[0]) / dl, dz = (az - SIGN[1]) / dl;
    sock(S, S.argyle, ax, az, Math.atan2(dx, dz) - 0.17, { lean: Math.sin(T * 3) * 0.04, tilt: T > w('a0', 8) ? -0.25 : 0.12, talk: k }, k > 0.2 ? 'talk' : 'happy');
    S.put(S.me, -1.4, -1.2, 2.4, { armR: [-0.3, 0, 0.2], armL: [-0.3, 0, -0.2] }, 'smile', hill1Y(-1.4, -1.2));
    const tg = on(S.argyle, 0.8), f = [ax + dx * 7.2, tg[1] + 0.9, az + dz * 7.2];
    cam(C, T, u, f, [ax + dx * 6.2, tg[1] + 0.8, az + dz * 6.2], add3(tg, [0, 0.5, 0]), null, 44, 0.008);
  }, { chip: 'POPULATION: 1 OF EACH 🧦' });

  // ======================= THE CHASE =======================
  // 16. "Then the sock in my hand started to wiggle.": the lucky sock in my palm... it wiggles, and opens its eyes
  const tEyes = w('l07', 8) - 0.05;
  add(ls('l07') - 0.1, 'socks', MAGIC, (T, t, u, S, C) => {
    R(S, T); S.sunAt(0, -10);
    const me = S.put(S.me, -0.6, -1.0, Math.PI - 0.2, { armR: [-1.25, 0, 0.12], armL: [-0.3, 0, -0.15], head: [0.35, 0, 0] }, T > tEyes + 0.1 ? 'shock' : 'neutral', hill1Y(-0.6, -1.0));
    const hp = S.hand(me, 'R', 2.15), ry = me.root.rotation.y;
    const wig = clamp((T - w('l07', 6)) / 0.3);
    const s = sock(S, S.luckyA, hp[0] + Math.sin(ry) * 0.1, hp[2] + Math.cos(ry) * 0.1, ry, WIG(T, wig), T > tEyes + 0.2 ? 'happy' : 'gasp', hp[1] + 0.1);
    s.faceG.visible = T > tEyes; s.faceG.scale.setScalar(T > tEyes ? Math.min(1, 0.4 + (T - tEyes) * 5) : 1);
    S.word('WIGGLE', add3(on(s, 1), [-0.7, 0.7, 0]), T, w('l07', 8), { size: 0.45, dur: 0.6, rise: 0.2 });
    S.stars(on(s, 0.7, 0.3), T, tEyes, { cnt: 6, dur: 0.6, spread: 0.6, size: 0.18 });
    const mid = lerpV(on(s, 0.7), head(S, me), 0.45), f = sFore(s, 5.2, 1.4, -0.3);
    cam(C, T, u, f, add3(f, [0, -0.2, 0.8]), mid, null, 44, 0.006);
  }, { chip: 'IT WIGGLED 〰️🧦' });
  // 17. "It jumped out and ran.": BOING out of my hand, and off down the hill, hop hop hop
  const tJump = w('l08', 1);
  add(w('l07', 8) + 0.38, 'socks', MAGIC, (T, t, u, S, C) => {
    R(S, T); S.sunAt(0, 10);
    const me = S.put(S.me, -0.6, -1.0, 0.4, { armR: T < tJump ? [-1.25, 0, 0.12] : [-1.6, 0, 0.1], armL: [-0.3, 0, -0.15], lean: T > tJump + 0.3 ? 0.25 : 0 }, T > tJump ? 'shock' : 'gasp', hill1Y(-0.6, -1.0));
    const hp = S.hand(me, 'R', 2.15);
    let x, z, y, hop = 0, sq = 1;
    if (T < tJump) { x = hp[0]; z = hp[2]; y = hp[1] + 0.1; sq = 1 - clamp((T - tJump + 0.2) / 0.2) * 0.3; }
    else if (T < tJump + 0.5) { const a = (T - tJump) / 0.5; x = lerp(hp[0], 1.4, a); z = lerp(hp[2], 3.2, a); y = lerp(hp[1], hill1Y(1.4, 3.2), a) + Math.sin(a * Math.PI) * 2.0; }
    else { const a = T - tJump - 0.5; x = 1.4 + a * 0.6; z = 3.2 + a * 5.5; const hh = hopP(a, 0.3, 0.8); y = hill1Y(x, z); hop = hh.hop; sq = hh.squash; }
    sock(S, S.luckyA, x, z, face(-0.6, -1.0, 2.0, 12), { hop, squash: sq, lean: 0.2 }, 'happy', y);
    S.word('BOING!', [hp[0] + 1, hp[1] + 1.4, hp[2] + 1], T, tJump, { size: 0.6, dur: 0.7, rise: 0.3 });
    S.puff([x, hill1Y(x, z) + 0.2, z], T, tJump + 0.5, { cnt: 5, dur: 0.5, spread: 0.6, size: 0.6 });
    const top = hill1Y(0, 0);
    cam(C, T, u, [-4.4, top + 1.5, 10.2], [-4.2, top + 1.3, 9.6], [0.1, top + 1.4, 0.2], [0.6, top + 0.8, 2.0], 46, 0.012);
  }, { chip: 'IT RAN! 💨' });
  // 18. "I chased it across a river of lint,": the side view of the river: the sock hops the lint balls, I hop after it
  const t18 = w('l09', 0) - 0.1;
  add(t18, 'socks', MAGIC, (T, t, u, S, C) => {
    R(S, T); S.sunAt(0, RIVER_Z);
    // stones at z: STONES; the sock is ~1 stone ahead of me
    const path = (q) => { // q: 0..5: bank, 4 stones, far bank -> [x, y, z]
      const P = [[0, 0.1, RIVER_Z - 9], ...STONES.map(([x, z]) => [x, STONE_TOP, z]), [0.2, 0.1, RIVER_Z + 9]];
      const i = Math.min(P.length - 2, Math.floor(q)), f = q - i, a = P[i], b = P[i + 1];
      return [lerp(a[0], b[0], f), lerp(a[1], b[1], f) + Math.sin(f * Math.PI) * 1.6, lerp(a[2], b[2], f)];
    };
    const qs = clamp((T - t18) * 2.3 + 1.2, 0, 5), qm = clamp((T - t18) * 2.3, 0, 5);
    const ps = path(qs), pm = path(qm);
    sock(S, S.luckyA, ps[0], ps[2], 0, { squash: (qs % 1) < 0.1 ? 0.8 : 1.05 }, 'happy', ps[1]);
    S.put(S.me, pm[0], pm[2], 0, { ...RUN(T), armL: [-1.8, 0, -0.5], armR: [-0.4, 0, 0.5] }, 'determined', pm[1]);
    for (let k = 0; k < 4; k++) S.lintFx([STONES[k][0], STONE_TOP, STONES[k][1]], T, t18 + (k + 0.5) / 2.3, { cnt: 4, dur: 0.7, speed: 2, up: 4, g: 10, size: 0.8, seed: 2 + k });
    cam(C, T, u, [15.0, 9.4, RIVER_Z - 12.0], [14.0, 9.0, RIVER_Z - 11.0], [0, 2.6, (pm[2] + ps[2]) / 2], null, 48, 0.01);
  }, { chip: 'THE RIVER OF LINT ☁️', hud: pin('THE RIVER OF LINT', t18 + 0.2) });
  // 19. "and up the great laundry pile.": low, looking up the pile of folded clothes; me climbing, the sock ahead
  const t19 = w('l09', 8) - 0.1;
  add(t19, 'socks', MAGIC, (T, t, u, S, C) => {
    R(S, T); S.sunAt(PX, PZ - 10);
    const a = clamp((T - t19) / (ls('l10') - t19));
    const dm = lerp(19, 9.5, a), ds = dm - 3.4;
    const mx = PX - 0.8, mz = PZ - dm, sx = PX + 0.3, sz = PZ - ds;
    S.put(S.me, mx, mz, 0, { armL: [-2.6 + Math.sin(T * 9) * 0.5, 0, -0.3], armR: [-2.6 - Math.sin(T * 9) * 0.5, 0, 0.3], legL: [-0.6 + Math.sin(T * 9) * 0.4, 0, 0], legR: [-0.6 - Math.sin(T * 9) * 0.4, 0, 0], lean: 0.5 }, 'determined', pileY(mx, mz) - 0.6);
    const hh = hopP(T, 0.32, 1.0);
    sock(S, S.luckyA, sx, sz, 0, { hop: hh.hop, squash: hh.squash, lean: 0.25 }, 'happy', pileY(sx, sz) + 0.2);
    const ym = pileY(mx, mz);
    const sy = pileY(sx, sz);
    cam(C, T, u, [PX - 1.2, 12.5, PZ - 31], [PX - 1.0, 17.0, PZ - 26], [(mx + sx) / 2, (ym + sy) / 2 + 1.2, (mz + sz) / 2], null, 40, 0.012);
  }, { chip: 'THE GREAT LAUNDRY PILE 🧺', hud: pin('THE GREAT LAUNDRY PILE', t19 + 0.2) });
  // 20. "And there it was. My lucky sock.": the top: my other lucky sock, sitting all alone, looking up at the dryer door;
  //     it turns around
  const tTurn = w('l10', 4);
  add(ls('l10') - 0.2, 'socks', MAGIC, (T, t, u, S, C) => {
    R(S, T); S.sunAt(PX, PZ);
    const ry = T < tTurn ? 0.25 : lerp(0.25, Math.PI - 0.15, easeOut(clamp((T - tTurn) / 0.35)));
    sock(S, S.luckyB, PX + 0.4, PZ + 0.6, ry, { lean: T < tTurn ? -0.18 : 0, squash: 1 + Math.sin(T * 1.6) * 0.02 }, T < tTurn + 0.2 ? 'sad' : 'gasp', PILE_H);
    S.glow(on(S.luckyB, 0.6), 1.6, T > tTurn ? 0.35 : 0, 0, 0xfff0c0);
    cam(C, T, u, [PX - 0.3, PILE_H + 1.6, PZ - 4.4], [PX, PILE_H + 1.3, PZ - 3.4], [PX + 0.4, PILE_H + 0.9, PZ + 0.6], null, 44, 0.008);
  }, { chip: 'THERE IT WAS ✨', hud: pin('THE TOP OF THE PILE', ls('l10')) });
  // 21. "They found each other.": the two of them, face to face; eyes wide
  const tMeet = ls('l11') - 0.1;
  add(tMeet, 'socks', MAGIC, (T, t, u, S, C) => {
    R(S, T); S.sunAt(PX, PZ);
    const c0 = [PX - 0.2, PZ - 0.2];
    sock(S, S.luckyA, c0[0] - 0.75, c0[1], Math.PI / 2, { squash: 1 + Math.sin(T * 9) * 0.03 }, 'gasp', PILE_H);
    sock(S, S.luckyB, c0[0] + 0.75, c0[1], -Math.PI / 2, { squash: 1 + Math.sin(T * 9 + 1) * 0.03 }, 'gasp', PILE_H);
    S.emo('❗', add3(on(S.luckyA, 1.1), [0, 0.3, 0]), T, w('l11', 1), { dur: 0.7, size: 0.4, rise: 0.3 });
    S.emo('❗', add3(on(S.luckyB, 1.1), [0, 0.3, 0]), T, w('l11', 1) + 0.08, { dur: 0.7, size: 0.4, rise: 0.3 });
    cam(C, T, u, [c0[0] + 0.2, PILE_H + 1.1, c0[1] - 5.4], [c0[0] + 0.2, PILE_H + 1.05, c0[1] - 4.8], [c0[0], PILE_H + 0.8, c0[1]], null, 40, 0.006);
  }, { chip: 'THEY FOUND EACH OTHER 💞' });
  // 22. "They hugged.": they lean into each other; hearts
  add(w('l11', 4) - 0.08, 'socks', MAGIC, (T, t, u, S, C) => {
    R(S, T); S.sunAt(PX, PZ);
    const c0 = [PX - 0.2, PZ - 0.2], a = easeOut(clamp((T - w('l11', 5)) / 0.25));
    sock(S, S.luckyA, c0[0] - lerp(0.75, 0.42, a), c0[1], Math.PI / 2, { lean: 0.32 * a, squash: 1 - 0.05 * a }, 'closed', PILE_H);
    sock(S, S.luckyB, c0[0] + lerp(0.75, 0.42, a), c0[1], -Math.PI / 2, { lean: 0.32 * a, squash: 1 - 0.05 * a }, 'closed', PILE_H);
    for (let k = 0; k < 3; k++) S.emo('❤️', [c0[0] + (k - 1) * 0.4, PILE_H + 1.4, c0[1]], T, w('l11', 5) + k * 0.15, { dur: 1.2, size: 0.4, rise: 1.0, wob: 0.15, seed: k });
    cam(C, T, u, [c0[0] - 0.3, PILE_H + 1.3, c0[1] - 3.4], [c0[0] - 0.3, PILE_H + 1.25, c0[1] - 3.0], [c0[0], PILE_H + 0.85, c0[1]], null, 40, 0.006);
  }, { chip: 'THEY HUGGED 🤗' });
  // 23. "They spun around.": round and round, holding on, sparkles; me behind them, grinning
  const tSpin = w('l11', 6) - 0.05;
  add(tSpin, 'socks', MAGIC, (T, t, u, S, C) => {
    R(S, T); S.sunAt(PX, PZ);
    const c0 = [PX - 0.2, PZ - 0.2], a = (T - tSpin) * 7.5;
    for (const [s, ph] of [[S.luckyA, 0], [S.luckyB, Math.PI]]) {
      const x = c0[0] + Math.cos(a + ph) * 0.42, z = c0[1] + Math.sin(a + ph) * 0.42;
      sock(S, s, x, z, face(x, z, c0[0], c0[1]), { lean: 0.3, hop: Math.abs(Math.sin(a)) * 0.35 }, 'happy', PILE_H);
    }
    S.put(S.me, PX - 1.3, PZ + 3.4, Math.PI + 0.2, { armR: [-0.4, 0, 0.1], armL: [-0.4, 0, -0.1] }, 'hugeGrin', PILE_H);
    S.stars([c0[0], PILE_H + 1.0, c0[1]], T, tSpin + 0.1, { cnt: 10, dur: 1.2, spread: 1.6, size: 0.3 });
    S.stars([c0[0], PILE_H + 0.8, c0[1]], T, tSpin + 0.7, { cnt: 8, dur: 0.9, spread: 1.4, size: 0.25, seed: 7 });
    cam(C, T, u, [c0[0] + 1.6, PILE_H + 2.2, c0[1] - 6.6], [c0[0] - 1.4, PILE_H + 2.0, c0[1] - 6.4], [c0[0] - 0.4, PILE_H + 1.6, c0[1] + 1.0], null, 46, 0.008);
  }, { chip: 'THEY SPUN AROUND 💫' });
  // 24. "A pair is a pair, kid.": Sir Argyle has hopped up beside me; we watch them cuddle
  add(ls('a1') - 0.1, 'socks', MAGIC, (T, t, u, S, C) => {
    R(S, T); S.sunAt(PX, PZ);
    sock(S, S.luckyA, PX + 0.05, PZ + 1.2, -Math.PI / 2 - 0.3, { lean: 0.25 }, 'closed', PILE_H);
    sock(S, S.luckyB, PX + 0.45, PZ + 1.2, Math.PI / 2 + 0.3, { lean: 0.25 }, 'closed', PILE_H);
    S.put(S.me, PX - 0.9, TOPZ - 0.4, 0.3, { armR: [-0.3, 0, 0.1], armL: [-0.3, 0, -0.1] }, 'sweet', PILE_H);
    const k = mouthK(T, 'a1');
    sock(S, S.argyle, PX + 1.1, TOPZ - 0.6, -0.5, { talk: k, lean: Math.sin(T * 2) * 0.03 }, k > 0.2 ? 'talk' : 'smile', PILE_H);
    cam(C, T, u, [PX + 0.2, PILE_H + 3.8, TOPZ - 12.0], [PX + 0.2, PILE_H + 3.6, TOPZ - 11.2], [PX + 0.2, PILE_H + 2.0, PZ - 0.6], null, 44, 0.008);
  }, { chip: '“A PAIR IS A PAIR, KID.” 🎩' });
  // 25. "Nothing's stronger.": Sir Argyle close: the monocle glints
  add(w('a1', 6) - 0.12, 'socks', MAGIC, (T, t, u, S, C) => {
    R(S, T); S.sunAt(PX, PZ);
    const k = mouthK(T, 'a1');
    sock(S, S.argyle, PX + 1.1, TOPZ - 0.6, -0.4, { talk: k, tilt: 0.06, lean: -0.05 }, k > 0.2 ? 'talk' : 'smile', PILE_H);
    sock(S, S.luckyA, PX + 0.05, PZ + 1.2, -Math.PI / 2 - 0.3, { lean: 0.25 }, 'closed', PILE_H);
    sock(S, S.luckyB, PX + 0.45, PZ + 1.2, Math.PI / 2 + 0.3, { lean: 0.25 }, 'closed', PILE_H);
    const g = on(S.argyle, 0.78, 0.4);
    S.stars(add3(g, [0.15, 0.05, 0]), T, w('a1', 7), { cnt: 4, dur: 0.6, spread: 0.25, size: 0.25 });
    const f = sFore(S.argyle, 4.6, 0.5, 0.3);
    cam(C, T, u, f, add3(f, [0, -0.05, 0.5]), add3(on(S.argyle, 0.8), [0, 0.3, 0]), null, 42, 0.005);
  }, { chip: 'NOTHING’S STRONGER 💪' });

  // ======================= THE BUZZER =======================
  // 26. "Then the dryer buzzer went off.": the dryer door in the sky flashes red: BZZZT; everything shakes
  const tBuzz = w('l12', 3);
  add(ls('l12') - 0.12, 'socks', MAGIC, (T, t, u, S, C) => {
    R(S, T); S.sunAt(PX, PZ);
    const on_ = T > tBuzz ? 0.5 + 0.5 * Math.sin((T - tBuzz) * 22) : 0;
    S.alarm.material.opacity = on_; S.portalLight.intensity = on_ * 3;
    S.put(S.me, PX - 0.8, TOPZ, 0.1, { armR: [-0.3, 0, 0.2], armL: [-0.3, 0, -0.2], head: [-0.55, 0, 0] }, T > tBuzz ? 'shock' : 'neutral', PILE_H);
    sock(S, S.argyle, PX + 1.2, TOPZ + 0.2, 0.3, { lean: -0.35 }, T > tBuzz ? 'gasp' : 'smile', PILE_H);
    const cp = [PX - 3.2, PILE_H + 1.2, TOPZ - 6.5];
    S.word('BZZZT!', lerpV(cp, [PORTAL[0], PORTAL[1] - 6, PORTAL[2]], 0.3), T, tBuzz, { size: 4.2, dur: 1.2, rise: 1.0 });
    const sh = T > tBuzz ? 0.12 : 0.01;
    cam(C, T, u, cp, null, [PX + 2, PILE_H + 18, PZ + 10], null, 52, sh);
  }, { chip: 'BZZZT! 🚨' });
  // 27. "The door's closing!": the big round door starts to swing shut; Sir Argyle yells
  const tClose = w('a2', 2);
  const doorK = (T) => T < tClose ? 1 : 1 - clamp((T - tClose) / 6.2) * 0.95;
  add(ls('a2') - 0.1, 'socks', MAGIC, (T, t, u, S, C) => {
    R(S, T); S.sunAt(PX, PZ);
    S.portalDoor(doorK(T)); S.alarm.material.opacity = 0.5 + 0.5 * Math.sin(T * 22);
    const k = mouthK(T, 'a2');
    sock(S, S.argyle, PX + 0.4, TOPZ + 0.6, Math.PI - 0.2, { talk: k, hop: Math.abs(Math.sin(T * 9)) * 0.25, lean: 0.1 }, k > 0.2 ? 'yell' : 'gasp', PILE_H);
    const f = sFore(S.argyle, 5.4, -0.2, -0.6);
    cam(C, T, u, f, sFore(S.argyle, 4.6, -0.25, -0.5), add3(on(S.argyle, 0.55), [0, 0.35, 0]), null, 46, 0.03);
  }, { chip: 'THE DOOR’S CLOSING! 🚪' });
  // 28. "Go, go, go!": into the slingshot: the socks haul the band back, me in the pouch
  const tGo = w('a2', 3) - 0.1;
  const pullK = (T) => easeOut(clamp((T - tGo) / 1.4));
  const pouchAt = (S, k) => {
    S.slingG.updateMatrixWorld(true);
    const mid = S.slingG.localToWorld(new THREE.Vector3(0, 7.6, 0));
    return [mid.x, mid.y - k * 2.2, mid.z - k * 3.6];
  };
  add(tGo, 'socks', MAGIC, (T, t, u, S, C) => {
    R(S, T); S.sunAt(PX, PZ);
    S.portalDoor(doorK(T)); S.alarm.material.opacity = 0.5 + 0.5 * Math.sin(T * 22);
    const pp = pouchAt(S, pullK(T)); S.setSling(pp);
    S.put(S.me, pp[0], pp[2] - 0.3, 0, SIT({ armL: [-2.4, 0, -0.3], armR: [-2.4, 0, 0.3] }), 'determined', pp[1] - 1.6);
    const k = mouthK(T, 'a2');
    sock(S, S.argyle, PX - 2.6, pp[2] - 1.2, 0.5, { talk: k, hop: Math.abs(Math.sin(T * 8)) * 0.3 }, k > 0.2 ? 'yell' : 'gasp', PILE_H);
    S.lone.slice(0, 3).forEach((s, i) => sock(S, s, pp[0] - 0.8 + i * 0.8, pp[2] - 1.4 - i * 0.2, Math.PI, { lean: -0.35, squash: 0.95 }, 'yell', PILE_H));
    cam(C, T, u, [PX + 15.5, PILE_H + 5.0, PZ - 7.0], [PX + 14.5, PILE_H + 4.8, PZ - 6.6], [PX + 0.4, PILE_H + 3.6, PZ + 1.6], null, 48, 0.02);
  }, { chip: 'GO, GO, GO! 🏃' });
  // 29. "I could've grabbed them.": in the pouch, pulled all the way back: the pair, right there; my hand reaches... stops
  add(ls('l13') - 0.15, 'socks', MAGIC, (T, t, u, S, C) => {
    R(S, T); S.sunAt(PX, PZ);
    S.portalDoor(doorK(T)); S.alarm.material.opacity = 0.35 + 0.35 * Math.sin(T * 22);
    const pp = pouchAt(S, 1); S.setSling(pp);
    const reach = Math.sin(clamp((T - w('l13', 1)) / 1.0) * Math.PI);
    const mry = face(pp[0], pp[2], PAIR[0], PAIR[1] - 1.1);
    const me = S.put(S.me, pp[0], pp[2] - 0.3, mry, SIT({ armR: [-1.0 - reach * 0.7, 0, 0.2], armL: [-0.8, 0, -0.3], head: [0.35, 0, 0] }), 'worried', pp[1] - 1.6);
    sock(S, S.luckyA, PAIR[0], PAIR[1] - 1.2, Math.PI / 2 + 0.2, { lean: 0.28 }, 'closed', PILE_H);
    sock(S, S.luckyB, PAIR[0] + 0.42, PAIR[1] - 1.1, -Math.PI / 2 - 0.2, { lean: 0.28 }, 'closed', PILE_H);
    const h = head(S, me);
    cam(C, T, u, [PAIR[0] + 3.0, PILE_H + 3.4, PAIR[1] - 13.6], [PAIR[0] + 2.7, PILE_H + 3.3, PAIR[1] - 12.8], [PX + 1.3, PILE_H + 1.9, PAIR[1] + 1.0], null, 46, 0.008);
  }, { chip: 'I COULD’VE GRABBED THEM... ✋' });
  // 30. "But I didn't.": a smile; I wave; they wave back
  add(ls('l14') - 0.12, 'socks', MAGIC, (T, t, u, S, C) => {
    R(S, T); S.sunAt(PX, PZ);
    S.portalDoor(doorK(T)); S.alarm.material.opacity = 0.35 + 0.35 * Math.sin(T * 22);
    const pp = pouchAt(S, 1); S.setSling(pp);
    const mry = face(pp[0], pp[2], PAIR[0], PAIR[1] - 1.1);
    const me = S.put(S.me, pp[0], pp[2] - 0.3, mry, SIT({ armR: [-2.6, 0, 0.3 + Math.sin(T * 9) * 0.25], armL: [-0.8, 0, -0.3], head: [0.3, 0, 0] }), 'sweet', pp[1] - 1.6);
    const ry0 = face(PAIR[0], PAIR[1], pp[0], pp[2]);
    sock(S, S.luckyA, PAIR[0], PAIR[1] - 1.2, ry0, { lean: -0.1, tilt: Math.sin(T * 9) * 0.2 }, 'happy', PILE_H);
    sock(S, S.luckyB, PAIR[0] + 0.42, PAIR[1] - 1.1, ry0, { lean: -0.1, tilt: Math.sin(T * 9 + 1) * 0.2 }, 'happy', PILE_H);
    const h = head(S, me);
    cam(C, T, u, [PAIR[0] + 1.2, PILE_H + 3.0, PAIR[1] - 12.4], [PAIR[0] + 1.0, PILE_H + 3.0, PAIR[1] - 11.8], [PX + 1.3, PILE_H + 1.9, PAIR[1] + 1.0], null, 46, 0.008);
  }, { chip: 'BUT I DIDN’T 💛' });
  // 31. (the gap): LAUNCH: SPROING, straight up at the closing door; the socks wave far below
  const tLaunch = le('l14') - 0.02;
  add(le('l14') - 0.12, 'socks', MAGIC, (T, t, u, S, C) => {
    R(S, T); S.sunAt(PX, PZ + 20);
    S.portalDoor(Math.max(0.05, doorK(T))); S.alarm.material.opacity = 0.35 + 0.35 * Math.sin(T * 22);
    const pp = pouchAt(S, T < tLaunch ? 1 : Math.max(-0.3, 1 - (T - tLaunch) * 12)); S.setSling(pp);
    const a = clamp((T - tLaunch) / 0.7), tgt = [PORTAL[0], PORTAL[1] - 2, PORTAL[2] - 4];
    const p = T < tLaunch ? [pp[0], pp[1] - 1.6, pp[2] - 0.3] : lerpV([pp[0], pp[1] - 1.6, pp[2]], tgt, easeIn(a) * 0.98);
    const c = S.put(S.me, p[0], p[2], 0, { armL: [-3.0, 0, -0.2], armR: [-3.0, 0, 0.2] }, T > tLaunch ? 'hugeGrin' : 'determined', p[1]);
    c.root.rotation.set(-0.5, 0, 0, 'YXZ'); c.root.scale.setScalar(0.72 * (1 - a * 0.5));
    sock(S, S.luckyA, PAIR[0], PAIR[1] - 1.2, Math.PI, { tilt: Math.sin(T * 9) * 0.2 }, 'happy', PILE_H);
    sock(S, S.luckyB, PAIR[0] + 0.45, PAIR[1] - 1.0, Math.PI, { tilt: Math.sin(T * 9 + 1) * 0.2 }, 'happy', PILE_H);
    S.word('SPROING!', [PX + 2, PILE_H + 6, PZ], T, tLaunch, { size: 1.4, dur: 0.6, rise: 0.6 });
    S.glow(p, 3, T > tLaunch ? 0.5 : 0, 0, 0xfff0c0);
    cam(C, T, u, [PX - 9, PILE_H + 2.2, PZ - 16], [PX - 9, PILE_H + 2.6, PZ - 16.4], [PX + 1, PILE_H + 14, PZ + 6], [PX + 3, PILE_H + 26, PZ + 12], 58, 0.03);
  }, { chip: 'BYE, LUCKY SOCKS! 👋' });

  // ======================= THE BIG GAME =======================
  const [FX, FZ] = FIELD;
  // 32. "I played the big game in my dad's socks.": game day: me dribbling down the wing, the crowd on its feet
  add(ls('l15') - 0.06, 'town', DAY, (T, t, u, S, C) => {
    R(S, T); S.sunAt(FX + 8, FZ);
    const mx = FX + 2 + t * 6.2, mz = FZ + 6;
    S.put(S.me, mx, mz, Math.PI / 2, RUN(T), 'determined');
    S.ball.position.set(mx + 1.3, 0.75, mz + 0.1); S.ball.rotation.set(0, 0, -T * 9);
    S.put(S.k3, mx + 4.6, mz - 2.0, -1.8, RUN(T + 1), 'serious');
    S.put(S.k0, mx - 3.4, mz + 3.2, Math.PI / 2, RUN(T + 2), 'happy');
    S.crowdDo(T, 'cheer');
    S.put(S.dad, DADSEAT[0], S.BLEACH(0)[0] - 0.3, 0, CHEER(T, 1), 'laugh', S.BLEACH(0)[1]); S.finger.visible = true;
    cam(C, T, u, [mx - 2.0, 4.0, mz + 13.0], [mx + 0.2, 4.0, mz + 12.6], [mx + 1.4, 2.2, mz - 2.0], null, 46, 0.02);
  }, { chip: 'GAME DAY ⚽', hud: pin('THE BIG GAME', ls('l15')) });
  // 33. "One brown, one with a cat on it.": low, alongside my running feet: the brown sock, the cat sock
  add(w('l15', 9) - 0.1, 'town', DAY, (T, t, u, S, C) => {
    R(S, T); S.sunAt(FX + 8, FZ);
    const mx = FX + 14 + t * 4.6, mz = FZ + 6;
    const c = S.put(S.me, mx, mz, Math.PI / 2, { walk: T * 12, walkAmp: 0.8, lean: 0.15 }, 'happy');
    S.ball.position.set(mx + 1.5, 0.75, mz); S.ball.rotation.set(0, 0, -T * 7);
    const brown = T < w('l15', 11);
    const lp = c.hipL.localToWorld(new THREE.Vector3(0, -1.4, 0)), rp = c.hipR.localToWorld(new THREE.Vector3(0, -1.4, 0));
    const tg = brown ? lp : rp;
    cam(C, T, u, [mx + 1.2, 1.1, mz + (brown ? -7.0 : 7.0)], null, [tg.x + 0.3, tg.y + 0.5, tg.z], null, 34, 0.01);
    S.emo(brown ? '🟫' : '🐱', [tg.x + 0.4, tg.y + 1.0, tg.z + (brown ? -0.5 : 0.5)], T, brown ? w('l15', 9) : w('l15', 11), { dur: 1.0, size: 0.4, rise: 0.4 });
  }, { chip: 'DAD’S SOCKS 🧦🐱' });
  // 34. (the gap): Dad in the stands, in sandals, foam finger up
  add(w('l15', 16) + 0.05, 'town', DAY, (T, t, u, S, C) => {
    R(S, T); S.sunAt(FX, FZ - 10);
    S.crowdDo(T, 'cheer');
    const [bz, top] = S.BLEACH(0);
    S.put(S.dad, DADSEAT[0], bz - 0.3, 0, CHEER(T, 1), 'laugh', top); S.finger.visible = true;   // cheering like Mom, foam finger up
    S.put(S.mom, DADSEAT[0] + 2.4, bz - 0.3, -0.1, CHEER(T, 2), 'hugeGrin', top);
    S.bunt.visible = false;   // the bunting hangs right across their faces from here
    cam(C, T, u, [DADSEAT[0] - 3.6, top + 3.9, bz + 9.4], [DADSEAT[0] - 3.2, top + 3.8, bz + 8.7], [DADSEAT[0] + 0.9, top + 3.5, bz - 0.3], null, 44, 0.012);
  }, { chip: 'DAD: SANDALS TODAY 😂' });
  // 35. "We won anyway.": the shot, the net bulges, GOAL; the team piles on me; confetti
  const tKick = ls('l16') + 0.02;
  add(ls('l16') - 0.17, 'town', DAY, (T, t, u, S, C) => {
    R(S, T); S.sunAt(FX + 24, FZ);
    S.setScore(T > tKick + 0.45 ? 2 : 1, 1);
    const mx = FX + 21, mz = FZ + 2;
    const kick = T > tKick ? Math.sin(clamp((T - tKick) / 0.3) * Math.PI) : 0;
    S.put(S.me, mx, mz, Math.PI / 2 - 0.1, T < tKick + 0.6 ? { legR: [-1.4 * kick, 0, 0], armL: [-1.0 * kick, 0, -0.4], lean: -0.15 * kick } : CHEER(T, 0), T > tKick + 0.5 ? 'hugeGrin' : 'determined');
    const a = clamp((T - tKick) / 0.45);
    if (T < tKick) S.ball.position.set(mx + 1.2, 0.75, mz + 0.1);
    else S.ball.position.set(lerp(mx + 1.2, FX + 33.4, a), 0.75 + Math.sin(a * Math.PI * 0.85) * 2.6, lerp(mz + 0.1, FZ + 2.4, a));
    const dv = clamp((T - tKick - 0.1) / 0.35);
    const gk = S.put(S.k5, FX + 31, FZ - 0.5 - dv * 1.2, -Math.PI / 2, { armL: [-2.8, 0, -0.4], armR: [-2.8, 0, 0.4] }, dv > 0.5 ? 'shock' : 'serious', dv * 1.0); gk.root.rotation.z = -dv * 1.2; S.gloves.forEach((g) => (g.visible = true));
    S.nets[1].scale.set(1, 1, 1); S.nets[1].position.x = FX + 32 + 2.6 + (T > tKick + 0.45 ? Math.sin(clamp((T - tKick - 0.45) / 0.4) * Math.PI) * 0.8 : 0);
    [[mx - 3.5, mz + 3.0, 0], [mx - 4.4, mz - 3.2, 1], [mx - 6.0, mz + 0.5, 2]].forEach(([x, z, i]) => {
      const run = clamp((T - tKick - 0.5) / 0.9); S.put(S.kids[i], lerp(x, mx - 1.2, run * 0.8), lerp(z, mz + (i - 1) * 1.2, run * 0.8), face(x, z, mx, mz), run < 1 ? RUN(T + i) : CHEER(T, i), 'hugeGrin');
    });
    S.word('GOAL!!', [FX + 31, 7.5, FZ + 1], T, tKick + 0.45, { size: 2.2, dur: 1.2, rise: 0.8 });
    S.confetti([FX + 24, 12, FZ], T, tKick + 0.5, { cnt: 80, dur: 2.0, speed: 7, up: 3, g: 3, drag: 1.2, size: 1.1, seed: 5 });
    cam(C, T, u, [mx - 7.5, 3.2, mz + 6.5], [mx - 6.5, 3.6, mz + 5.2], [FX + 28, 2.8, FZ + 0.5], null, 48, T > tKick + 0.45 ? 0.06 : 0.02);
  }, { chip: 'WE WON ANYWAY 🏆' });

  // ======================= THE BABY =======================
  // 36. "Two weeks later, the dryer beeped.": the laundry room by day; the dryer says DONE: BEEP BEEP; I walk in
  const tBeep = w('l17', 5);
  add(ls('l17') - 0.1, 'home', DAY, (T, t, u, S, C) => {
    R(S, T); S.light(0, -4, 30, 40, 1.1);
    S.setDryer({ led: T > tBeep && Math.sin((T - tBeep) * 18) > 0 ? 0xffd34d : 0x5aff8a, text: T > tBeep ? 'DONE' : '0:01' });
    S.word('BEEP BEEP!', [DX + 1.6, 8.6, DZ + 0.4], T, tBeep, { size: 0.9, dur: 0.9, rise: 0.3 });
    const a = clamp((T - ls('l17')) / 1.3);
    S.put(S.me, lerp(DX - 6.4, DX - 1.4, a), lerp(DZ + 8.5, DZ + 3.2, a), face(DX - 4, DZ + 6, DX, DZ), a < 1 ? walkP(T, 7, 0.45) : { head: [0.1, 0.2, 0] }, T > tBeep ? 'gasp' : 'neutral');
    cam(C, T, u, [DX + 8.0, 6.8, DZ + 13.8], [DX + 7.2, 6.4, DZ + 13.0], [DX - 1.4, 3.6, DZ + 1.6], null, 50, 0.01);
  }, { chip: '2 WEEKS LATER 📅', hud: pin('THE LAUNDRY ROOM', ls('l17')) });
  // 37. "Inside was a tiny striped sock.": I open the door: in the drum, the littlest striped sock blinks up at me
  const tOpen = ls('l18') - 0.05;
  add(ls('l18') - 0.2, 'home', DAY, (T, t, u, S, C) => {
    R(S, T); S.light(0, -4, 30, 40, 1.1);
    S.setDryer({ open: 1.6 * easeOut(clamp((T - tOpen) / 0.5)), text: 'DONE', lz: 1.6 });
    S.dryer.light.color.setHex(0xfff0d0); S.dryer.light.intensity = 8;
    const bl = Math.sin(T * 2.2) > 0.96;
    const b = sock(S, S.baby, DX, DY - 1.55, 0.15, { squash: 1 + Math.sin(T * 3) * 0.03, blink: bl, lean: -0.15 }, T > w('l18', 3) ? 'happy' : 'neutral', 0);
    b.root.position.set(DX + 0.1, DY - 1.62, DZ - 2.2);
    S.stars(add3(b.root.position.toArray(), [0, 0.5, 0.3]), T, w('l18', 3), { cnt: 6, dur: 0.8, spread: 0.6, size: 0.16 });
    cam(C, T, u, [DX + 0.5, DY + 0.3, DZ + 2.6], [DX + 0.3, DY + 0.0, DZ + 1.4], [DX + 0.1, DY - 1.1, DZ - 2.2], null, 40, 0.006);
  }, { chip: 'A TINY STRIPED SOCK 🧦', hud: pin('THE LAUNDRY ROOM') });
  // 38. "My lucky socks had a baby.": the baby in my hand, hopping; hearts; I'm grinning; pull back to the end
  add(ls('l19') - 0.15, 'home', DAY, (T, t, u, S, C) => {
    R(S, T); S.light(0, -4, 30, 40, 1.1);
    S.setDryer({ open: 1.6, text: 'DONE' });
    const me = S.put(S.me, DX + 0.2, DZ + 3.0, 0.1, { armR: [-1.3, 0, 0.12], armL: [-1.1, 0, -0.35], head: [0.3, 0, 0] }, T > w('l19', 5) ? 'gladCry' : 'hugeGrin');
    const hp = S.hand(me, 'R', 2.15);
    const hh = hopP(T, 0.55, 0.35);
    sock(S, S.baby, hp[0] - 0.15, hp[2] + 0.05, 0.1, { hop: hh.hop, squash: hh.squash }, 'happy', hp[1] + 0.05);
    for (let k = 0; k < 4; k++) S.emo('❤️', add3(hp, [(k - 1.5) * 0.4, 1.0, 0.2]), T, w('l19', 4) + k * 0.25, { dur: 1.4, size: 0.4, rise: 1.4, wob: 0.15, seed: k });
    S.stars(add3(hp, [0, 0.8, 0]), T, w('l19', 5), { cnt: 8, dur: 1.0, spread: 1.2, size: 0.25 });
    const pull = easeOut(clamp((T - le('l19') + 0.2) / 2.0));
    const h = head(S, me);
    cam(C, T, u, lerpV([h[0] + 0.5, h[1] - 0.4, h[2] + 6.4], [h[0] + 1.4, h[1] + 0.4, h[2] + 10.0], pull), null, lerpV([h[0] - 0.2, h[1] - 1.0, h[2] + 0.6], [h[0] - 0.4, h[1] - 1.0, h[2]], pull), null, 44, 0.008, () => 0);
  }, { chip: 'MY LUCKY SOCKS HAD A BABY 🧦❤️🧦' });

  return { shots };
}
