// Shot list for "In This Town - Mr. Grumble's Garden" (Part 29). Bright Roblox style, cuts every 1–3 s, label chips and
// a location pin (📍) in the "EVERY X = Y" rule format. Saying thank you: a POP, a puff of petals and a flower springs up
// right where you're standing. Mr. Grumble's yard is the only gray one on the street... until his birthday.
import * as THREE from 'three';
import { lerp, lerpV, ease, easeOut, easeIn, smooth, clamp, noise1 } from '/src/lib.js';
import { makeDay, makeNight, makeRooms, NWALK, SWALK, GR, PORCH_Y, STEP_Z, GMAIL, OUR, NX, LEM, BAKERY, BUSG, BUSDOOR, MDAY, ROOM, RTOP } from './sets.js';

export const makers = { day: () => makeDay(), night: () => makeNight(), rooms: () => makeRooms() };
export const captionStyle = { size: 92, weight: 800, stroke: 0.13, shadow: 0.5, y: 0.72, color: '#ffffff', voiceColor: '#ffd23f', voiceScale: 1.35,
  emoji: { flower: '🌸', flowers: '🌸', bakery: '🥐', jungle: '🌴', bus: '🚌', lawnmower: '🚜', "mother's": '💐', houses: '🏠', yard: '🏡',
    "grumble's": '😠', grumble: '😠', mailman: '📬', mail: '📬', hmph: '😤', meanest: '😠', lily: '👧', lonely: '🥺', cookies: '🍪', drawing: '🖍️',
    rock: '🪨', door: '🚪', birthday: '🎂', card: '💌', himself: '💔', something: '💪', knocked: '✊', night: '🌙', surprise: '🎉', cake: '🎂',
    balloons: '🎈', singing: '🎤', badly: '🙉', boot: '🥾', exploded: '💥', nicest: '😊', tuesday: '📅', thank: '🙏' } };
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
  const DAY = { exposure: 1.02, bloom: [0.35, 0.5, 0.86], vignette: 0.2, sat: 1.2 };
  const GRAY = { exposure: 1.0, bloom: [0.3, 0.5, 0.88], vignette: 0.3, sat: 1.08 };
  const ROOMFX = { exposure: 1.02, bloom: [0.45, 0.5, 0.82], vignette: 0.42, sat: 1.05 };
  const NIGHT = { exposure: 1.05, bloom: [0.5, 0.5, 0.8], vignette: 0.38, sat: 1.15 };
  const PARTY = { exposure: 1.02, bloom: [0.55, 0.5, 0.8], vignette: 0.3, sat: 1.2 };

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
  const WALK = 0.5;                                            // the sidewalk is half a unit up
  const yAt = (z) => ((Math.abs(z) > 7 && Math.abs(z) < 12) ? WALK : 0);
  const say = (S, c, T, t0, text = 'THANK YOU!', size = 0.85, up = 2.6) => { if (T >= t0) S.word(text, S.headTop(c, up), T, t0, { size, dur: 0.95, rise: 0.6 }); };
  const head = (S, c, dy = 0) => { const h = S.headAt(c); return [h[0], h[1] + dy, h[2]]; };
  const DOWN = (x = {}) => ({ armR: [0.05, 0, -0.06], armL: [0.05, 0, 0.06], ...x });
  const HOLD = (x = {}) => ({ armR: [-1.25, 0, 0.05], ...x });
  const BOTH = (k = 1, x = {}) => ({ armR: [-1.35 * k, 0, 0.25], armL: [-1.35 * k, 0, -0.25], ...x });
  const CROSS = (x = {}) => ({ armR: [-1.1, 0.0, 0.95], armL: [-1.1, 0.0, -0.95], ...x });
  const CHEER = (T, ph = 0, x = {}) => ({ armR: [-2.7 + Math.sin(T * 9 + ph) * 0.2, 0, -0.35], armL: [-2.7 + Math.sin(T * 9 + ph + 1) * 0.2, 0, 0.35], bob: Math.abs(Math.sin(T * 7 + ph)) * 0.3, ...x });
  const KNOCK = (T, x = {}) => ({ armR: [-1.65 - Math.max(0, Math.sin(T * 16)) * 0.25, 0, 0.1], ...x });
  // a ring of flowers popping up around p, one after another
  const ring = (S, p, T, t0, n, { r0 = 1.4, r1 = 3.6, dt = 0.05, s = [1.1, 1.6], seed = 1, yaw = 0, y = 0 } = {}) => {
    for (let k = 0; k < n; k++) {
      const a = k * 2.4 + seed, rr = lerp(r0, r1, ((k * 0.618 + seed * 0.13) % 1));
      S.pop([p[0] + Math.cos(a) * rr, y, p[2] + Math.sin(a) * rr], T, t0 + k * dt, { s: lerp(s[0], s[1], (k * 0.37) % 1), len: 0.8 + ((k * 0.53) % 1) * 1.0, yaw: yaw + Math.cos(a) * 0.5, seed: seed * 10 + k, fx: k % 2 === 0 });
    }
  };
  const [gx, gz] = GR;
  const DX = gx + 0.2, DZ = gz + 0.75;                        // in his doorway
  const BX = BUSDOOR[0];

  // ======================= THE RULE =======================
  // 1. "In this town, every time you say thank you...": a lemonade stand; the girl gets her cup: THANK YOU!
  const tTy = w('l01', 7) - 0.05, tFl = w('l01', 10) - 0.05;
  add(0, 'day', DAY, (T, t, u, S, C) => {
    S.reset(); S.light(LEM[0], LEM[1]); S.setBloom(0);
    const hand = smooth(0.4, 1.0, T);
    S.put(S.seller, LEM[0] + 0.5, LEM[1] - 1.6, 0.12, { armR: [-1.35 * hand, 0, 0.1], armL: [-0.3, 0, -0.1] }, 'happy');
    S.cupS.visible = T < 1.25;
    S.put(S.girl, LEM[0] + 2.1, LEM[1] + 2.2, N - 0.45, T < 1.25 ? { armR: [-1.1 * hand, 0, -0.05] } : HOLD({ armL: [-0.2, 0, -0.1] }), T > tTy ? 'happy' : 'smile', WALK);
    S.cupG.visible = T >= 1.25;
    say(S, S.girl, T, tTy, 'THANK YOU!', 0.75, 2.4);
    cam(C, T, u, [LEM[0] - 2.2, 4.8, LEM[1] + 13.4], [LEM[0] - 1.8, 4.7, LEM[1] + 12.2], [LEM[0] + 1.3, 4.1, LEM[1] + 0.2], null, 42, 0.012);
  }, { chip: 'EVERY TIME YOU SAY THANK YOU = A FLOWER GROWS 🌸' });
  // 2. "...a flower grows right where you're standing.": POP! a big flower at her feet; she says thank you to it: POP!
  add(tFl - 0.12, 'day', DAY, (T, t, u, S, C) => {
    S.reset(); S.light(LEM[0], LEM[1]); S.setBloom(0);
    const lk = smooth(tFl, tFl + 0.3, T);
    S.put(S.girl, LEM[0] + 0.9, LEM[1] + 2.0, 0.1 + 0.5 * lk, HOLD({ head: [0.35 * lk * (T < w('l01', 13) ? 1 : 0.3), 0, 0], armL: [-0.2, 0, -0.1] }), T < tFl + 0.1 ? 'smile' : T < w('l01', 13) ? 'shock' : 'happy', WALK);
    S.cupG.visible = true;
    S.put(S.seller, LEM[0] + 0.5, LEM[1] - 1.6, 0.12, DOWN(), T > tFl + 0.3 ? 'happy' : 'smile');
    S.pop([LEM[0] + 2.3, WALK, LEM[1] + 2.4], T, tFl, { s: 1.7, len: 1.6, col: 0xff5c8a, yaw: -0.4, seed: 3, word: true });
    const t2 = w('l01', 13) + 0.05;
    say(S, S.girl, T, t2 - 0.25, 'THANK YOU!', 0.7, 2.4);
    S.pop([LEM[0] - 0.4, WALK, LEM[1] + 2.7], T, t2, { s: 1.5, len: 1.3, col: 0xffd34d, yaw: 0.4, seed: 5 });
    S.pop([LEM[0] + 1.2, WALK, LEM[1] + 3.6], T, t2 + 0.12, { s: 1.3, len: 1.0, col: 0xb68cf0, seed: 7 });
    S.popDraw(T);
    cam(C, T, u, [LEM[0] + 2.4, 2.4, LEM[1] + 9.4], [LEM[0] + 2.0, 2.6, LEM[1] + 8.6], [LEM[0] + 1.3, 2.6, LEM[1] + 2.2], null, 44, 0.012);
  }, { chip: 'A FLOWER GROWS RIGHT WHERE YOU STAND 🌸' });
  // 3. "So the bakery is basically a jungle.": flowers up to the roof; a lady wades out with her bread: THANK YOU! POP
  const tBk = w('l02', 4);
  add(ls('l02') - 0.2, 'day', DAY, (T, t, u, S, C) => {
    S.reset(); S.light(BAKERY[0], BAKERY[1] + 6); S.setBloom(0);
    const [bx, bz] = BAKERY, dx = bx + 6.8;
    const wk = clamp((T - ls('l02') + 0.2) / 1.4);
    const lz = bz + 1.5 + wk * 5.4;
    const wv = smooth(tBk - 0.1, tBk + 0.15, T);
    S.put(S.lady, dx - 0.6 + wk * 0.6, lz, 0.1, walkP(T, 6, 0.4 * (1 - wv * 0.6), { armL: [-0.9, 0, 0.1], armR: [-0.4 - 2.3 * wv, 0, -0.5 * wv + Math.sin(T * 12) * 0.2 * wv], head: [0, -0.5 * wv, 0] }), T > tBk ? 'happy' : 'smile', yAt(lz));
    S.bread.visible = true;
    S.put(S.baker, dx, bz + 0.9, 0, { armR: [-2.4 + Math.sin(T * 8) * 0.25, 0, -0.4] }, 'happy');
    say(S, S.lady, T, tBk + 0.25, 'THANK YOU!', 0.8, 2.5);
    S.pop([dx + 1.6, WALK, bz + 7.6], T, tBk + 0.45, { s: 2.0, len: 2.2, col: 0xff8a3d, seed: 11, word: true });
    S.popDraw(T);
    cam(C, T, u, [bx + 3.0, 9.0, bz + 52], [dx - 2.0, 5.4, bz + 19], [bx + 3.0, 10.0, bz], [dx - 0.2, 4.6, bz + 6], 46, 0.012, (x) => ease(clamp(x * 1.15)));
  }, { chip: 'SO THE BAKERY... IS A JUNGLE 🌴', hud: pin('THE BAKERY', ls('l02')) });
  // 4. "The bus driver needs a lawnmower to get to work.": flowers up to the windows; the driver mows a path to the bus door
  add(ls('l03') - 0.12, 'day', DAY, (T, t, u, S, C) => {
    S.reset(); S.light(BUSG[0], BUSG[1] + 10); S.setBloom(0);
    const t0 = ls('l03') - 0.12, z0 = 27, mz = Math.max(BUSDOOR[1] + 3.2, z0 - (T - t0) * 5.6);
    S.busF.draw((i, d) => (Math.abs(d.x - BX) < 2.4 && d.z > mz - 0.6 && d.z < z0 + 2 ? 0 : 1), T, 0.06);
    S.mower.visible = true; S.mower.position.set(BX, 0, mz); S.mower.rotation.set(0, N, Math.sin(T * 30) * 0.015);
    S.put(S.driver, BX, mz + 3.6, N, walkP(T, 7, 0.45, { armR: [-1.25, 0, 0.12], armL: [-1.25, 0, -0.12], lean: 0.12 }), 'determined');
    S.petals([BX + 1.2, 1.2, mz + 0.2], T, t0, { cnt: 60, dur: 4, speed: 4.5, up: 5, g: 9, dir: [1, 0, 0.2], size: 1.0, seed: 4, drag: 1.4 });
    for (let k = 0; k < 4; k++) S.petals([BX + 1.2, 1.2, mz + 0.2], T, t0 + 0.45 * k, { cnt: 14, dur: 0.9, speed: 5, up: 6, g: 10, dir: [1, 0, 0.3], size: 1.0, seed: 9 + k, drag: 1.2 });
    S.bus.setDoor(smooth(le('l03') - 0.5, le('l03'), T));
    cam(C, T, u, [BX + 9.0, 13.0, mz + 14], [BX + 8.4, 12.6, mz + 13.2], [BX - 0.2, 1.2, mz + 0.5], null, 46, 0.014);
  }, { chip: 'THE BUS DRIVER NEEDS A LAWNMOWER 🚜', hud: pin('THE BUS STOP', ls('l03')) });
  // 5. "And on Mother's Day...": two kids give their mom a bouquet: THANKS, MOM! and the flowers burst up all around her
  const tMd = w('l04', 2);
  const MX = MDAY[1] + 6;
  add(ls('l04') - 0.12, 'day', DAY, (T, t, u, S, C) => {
    S.reset(); S.light(MX, -10); S.setBloom(0);
    S.put(S.mom, MX, -9.6, 0.1, T > tMd + 0.2 ? { armR: [-0.6, 0, -0.8], armL: [-0.6, 0, 0.8] } : DOWN(), T > tMd + 0.15 ? 'happy' : 'smile', WALK);
    S.put(S.kid1, MX - 2.1, -8.0, face(MX - 2.1, -8.0, MX, -9.4), { armR: [-1.4, 0, 0.1] }, 'happy', WALK); S.bouquet.visible = true;
    S.put(S.kid2, MX + 2.1, -8.0, face(MX + 2.1, -8.0, MX, -9.4), CHEER(T, 0), 'happy', WALK);
    say(S, S.kid2, T, tMd - 0.25, 'THANKS, MOM!', 0.7, 2.4);
    ring(S, [MX, 0, -9.6], T, tMd + 0.05, 12, { r0: 1.6, r1: 4.0, dt: 0.06, s: [1.3, 1.9], seed: 3, y: WALK });
    S.popDraw(T);
    cam(C, T, u, [MX + 0.8, 5.4, 7.0], [MX + 0.5, 5.2, 5.6], [MX, 4.2, -9.0], null, 46, 0.012);
  }, { chip: "ON MOTHER'S DAY... 💐", hud: pin("MOTHER'S DAY", ls('l04')) });
  // 6. "...you can't even see the houses.": hills of flowers where the houses are; only the roofs poke out
  add(w('l04', 4) - 0.1, 'day', DAY, (T, t, u, S, C) => {
    S.reset(); S.light(MDAY[1] + 10, -20, 1.6); S.setBloom(0);
    S.put(S.mom, MX, -9.6, 0.4, { armR: [-0.6, 0, -0.8], armL: [-0.6, 0, 0.8] }, 'happy', WALK);
    S.put(S.kid1, MX - 2.1, -8.0, face(MX - 2.1, -8.0, MX, -9.4), DOWN(), 'happy', WALK); S.put(S.kid2, MX + 2.1, -8.0, face(MX + 2.1, -8.0, MX, -9.4), DOWN(), 'happy', WALK);
    ring(S, [MX, 0, -9.6], T, -10, 12, { r0: 1.6, r1: 4.0, s: [1.3, 1.9], seed: 3, y: WALK });
    S.popDraw(T);
    cam(C, T, u, [MDAY[3] + 26, 13, 12], [MDAY[3] + 20, 15, 10], [MDAY[1] - 6, 9, -26], [MDAY[1] - 4, 10, -26], 50, 0.01);
  }, { chip: "YOU CAN'T EVEN SEE THE HOUSES 🏠" });

  // ======================= OUR STREET =======================
  // 7. "Every yard on our street was full of flowers.": past yard after yard of flowers
  add(ls('l05') - 0.08, 'day', DAY, (T, t, u, S, C) => {
    S.reset(); S.light(-30, -15, 1.4); S.setBloom(0);
    const k = clamp((T - ls('l05') + 0.08) / (w('l05', 9) - ls('l05') + 0.08));
    cam(C, T, k, [-82, 17, 13], [-36, 17, 13], [-88, 1.5, -15], [-42, 1.5, -15], 48, 0.01, (x) => x);
  }, { chip: 'EVERY YARD = FULL OF FLOWERS 🌸', hud: pin('OUR STREET', ls('l05')) });
  // 8. "Except one.": the camera stops on a gray yard: a dead tree, a KEEP OUT sign
  add(w('l05', 9) - 0.06, 'day', GRAY, (T, t, u, S, C) => {
    S.reset(); S.light(gx, gz + 6); S.setBloom(0);
    cam(C, T, u, [gx - 1.0, 7.4, gz + 44], [gx - 0.8, 7.0, gz + 39], [gx - 0.6, 5.8, gz + 2], null, 46, 0.008);
  }, { chip: 'EXCEPT ONE...' });
  // 9. "Mr. Grumble's.": on his porch, in his rocking chair, scowling
  const ROCKY = seatY(PORCH_Y - 0.12 + 2.45, 1.02);
  const rocker = (S, T, pose = {}, f = 'annoyed', k = 1) => {
    const a = Math.sin(T * 2.2) * 0.07 * k;
    S.rocker.rock.rotation.x = a;
    S.put(S.grumble, gx + 3.6, gz + 2.0, -0.35, SIT(pose), f, ROCKY); tip(S.grumble, a * 0.9);
  };
  add(ls('l06') - 0.25, 'day', GRAY, (T, t, u, S, C) => {
    S.reset(); S.light(gx, gz + 6); S.setBloom(0);
    rocker(S, T, { armR: [-0.7, 0, -0.2], armL: [-0.7, 0, 0.2] }, 'annoyed');
    const h = head(S, S.grumble, -0.2);
    cam(C, T, u, [h[0] - 1.6, h[1] + 0.6, h[2] + 9.5], [h[0] - 1.2, h[1] + 0.3, h[2] + 6.2], h, null, 42, 0.008);
  }, { chip: "MR. GRUMBLE'S 😠", hud: pin("MR. GRUMBLE'S HOUSE", ls('l06')) });
  // 10. "He had never said thank you. Not once.": arms folded; he turns his nose up
  const tOnce = w('l07', 7);
  add(ls('l07') - 0.06, 'day', GRAY, (T, t, u, S, C) => {
    S.reset(); S.light(gx, gz + 6); S.setBloom(0);
    const cr = smooth(tOnce - 0.25, tOnce + 0.05, T);
    rocker(S, T, { armR: [-0.7 - 0.4 * cr, 0, -0.2 + 1.15 * cr], armL: [-0.7 - 0.4 * cr, 0, 0.2 - 1.15 * cr], head: [-0.25 * cr, 0.6 * cr, 0] }, cr > 0.5 ? 'smug' : 'annoyed', 1 - cr * 0.7);
    const h = head(S, S.grumble, -0.3);
    cam(C, T, u, [h[0] - 3.2, h[1] + 0.8, h[2] + 6.8], [h[0] - 2.6, h[1] + 0.6, h[2] + 5.6], h, null, 44, 0.008);
  }, { chip: 'HE NEVER SAID THANK YOU. NOT ONCE. 🚫' });
  // 11. "Not even to the mailman.": the mailman comes up the path, whistling, with the mail
  const tMm = w('l07', 8) - 0.1;
  add(tMm, 'day', GRAY, (T, t, u, S, C) => {
    S.reset(); S.light(gx, gz + 6); S.setBloom(0);
    rocker(S, T, CROSS(), 'annoyed', 0.6);
    const k = clamp((T - tMm) / 1.9), mz = lerp(gz + 13.0, gz + 7.6, k);
    S.put(S.mailman, gx - 0.4, mz, N, walkP(T, 7, 0.45, { armR: [-0.9, 0, 0.1] }), 'happy', yAt(mz));
    S.mailHand.visible = true; S.bag.visible = true;
    S.emo('🎵', S.headTop(S.mailman, 1.8), T, tMm + 0.3, { dur: 1.3, size: 0.9 });
    cam(C, T, u, [gx + 7.5, 5.8, gz + 28], [gx + 6.8, 5.6, gz + 26.5], [gx + 0.6, 4.0, gz + 6.5], null, 46, 0.01);
  }, { chip: 'NOT EVEN TO THE MAILMAN 📬' });
  // 12. "Here's your mail, Mr. Grumble!": at the foot of the steps, holding it out; Mr. Grumble stands at the top
  add(ls('m1') - 0.1, 'day', GRAY, (T, t, u, S, C) => {
    S.reset(); S.light(gx, gz + 6); S.setBloom(0);
    S.put(S.mailman, gx + 1.0, gz + 7.6, N - 0.2, { armR: [-1.6, 0, 0.05], armL: [-0.1, 0, -0.1], head: [-0.25, 0, 0] }, talk(T, 'm1', 'happy', 'smile'));
    S.mailHand.visible = true; S.bag.visible = true;
    S.put(S.grumble, gx + 0.3, gz + 4.2, 0.05, CROSS(), 'annoyed', PORCH_Y);
    cam(C, T, u, [gx + 2.6, 7.4, gz + 0.9], [gx + 2.4, 7.3, gz + 1.3], [gx + 1.0, 4.8, gz + 7.6], null, 46, 0.01);
  }, { chip: "HERE'S YOUR MAIL! 📬" });
  // 13. "Hmph.": he snatches it and turns away; the mailman's smile drops
  const tHm = w('g1', 0);
  add(ls('g1') - 0.2, 'day', GRAY, (T, t, u, S, C) => {
    S.reset(); S.light(gx, gz + 6); S.setBloom(0);
    const sn = smooth(tHm - 0.15, tHm + 0.05, T), turn = smooth(tHm + 0.85, tHm + 1.3, T);
    S.put(S.mailman, gx + 1.0, gz + 7.6, N - 0.2, { armR: [-1.6 + sn * 0.5, 0, 0.05], armL: [-0.1, 0, -0.1] }, sn > 0.5 ? 'worried' : 'happy');
    S.mailHand.visible = sn < 0.5; S.bag.visible = true;
    S.put(S.grumble, gx + 0.3, gz + 4.2 + 0.4 * sn * (1 - turn), 0.05 + turn * 2.6, { armR: [-1.4 * sn * (1 - turn * 0.7), 0, 0.05], armL: [-0.2, 0, -0.1], head: [-0.2 * sn, 0, 0] }, T > tHm ? (T < tHm + 0.4 ? 'grumpTalk' : 'annoyed') : 'annoyed', PORCH_Y);
    S.mailG.visible = sn >= 0.5;
    if (T > tHm) S.word('HMPH.', head(S, S.grumble, 2.2), T, tHm, { size: 0.9, dur: 1.0 });
    const h = head(S, S.grumble, -0.4);
    cam(C, T, u, [gx - 3.4, 4.8, gz + 9.8], [gx - 3.1, 4.9, gz + 9.3], [h[0] + 0.1, h[1] - 0.35, h[2]], null, 46, 0.01);
  }, { chip: 'HMPH. 😤' });
  // 14. "Everybody said he was the meanest man in town.": kids whisper at his fence; he jumps up: GET OFF MY LAWN! They run
  const tMean = w('l08', 5);
  add(ls('l08') - 0.08, 'day', GRAY, (T, t, u, S, C) => {
    S.reset(); S.light(gx, gz + 6); S.setBloom(0);
    if (T < tMean - 0.2) rocker(S, T, CROSS(), 'annoyed', 0.4);
    else { S.rocker.rock.rotation.x = 0; S.put(S.grumble, gx + 3.4, gz + 3.6, 0.2, { armR: [-2.5 + Math.sin(T * 14) * 0.25, 0, -0.2], armL: [-0.4, 0, 0.2], lean: 0.1 }, 'furious', PORCH_Y); }
    if (T > tMean) S.word('GET OFF MY LAWN!', head(S, S.grumble, 2.0), T, tMean, { size: 0.65, dur: 1.2, rise: 0.3 });
    const run = Math.max(0, T - tMean - 0.35);
    S.put(S.kid1, gx - 4.6 + run * 8, gz + 11.0, run > 0 ? E : N, run > 0 ? walkP(T, 15, 0.9, { lean: 0.2 }) : { armR: [-0.3, 0, 0.1] }, run > 0 ? 'scream' : 'hush', WALK);
    S.put(S.kid2, gx - 3.2 + run * 8.4, gz + 11.4, run > 0 ? E : N - 0.6, run > 0 ? walkP(T + 0.3, 15, 0.9, { lean: 0.2 }) : { armR: [-1.9, 0, 0.7], head: [0, 0.5, 0.2] }, run > 0 ? 'scream' : 'hush', WALK);
    cam(C, T, u, [gx - 11.5, 4.8, gz + 22.5], [gx - 10.6, 4.8, gz + 21.6], [gx + 0.6, 4.4, gz + 6], null, 48, 0.012);
  }, { chip: 'THE MEANEST MAN IN TOWN 😠' });
  // 15. "But my little sister Lily didn't think so.": across the street, on our porch, Lily watches his gray house
  add(ls('l09') - 0.1, 'day', DAY, (T, t, u, S, C) => {
    S.reset(); S.light(gx, 0, 1.5); S.setBloom(0);
    S.put(S.lily, 1.6, 10.2, N + 0.1, { armR: [-0.1, 0, -0.1], armL: [-0.1, 0, 0.1], head: [0, 0, T > w('l09', 5) ? 0.25 : 0] }, 'neutral', WALK);
    rocker(S, T, CROSS(), 'annoyed', 0.5);
    cam(C, T, u, [2.9, 4.9, 17.4], [2.7, 4.9, 16.6], [gx + 0.4, 4.9, gz + 2], null, 40, 0.008);
  }, { chip: "MY LITTLE SISTER LILY DIDN'T THINK SO 👧" });
  // 16. "Maybe he's just lonely.": Lily, to us
  add(ls('li1') - 0.12, 'day', DAY, (T, t, u, S, C) => {
    S.reset(); S.light(OUR[0], OUR[1] - 10); S.setBloom(0);
    S.put(S.lily, 1.6, 10.2, N - 0.5, { armR: [-0.1, 0, -0.1], armL: [-0.1, 0, 0.1], head: [0.05, -0.15, 0.1] }, talk(T, 'li1', 'sadTalk', 'worried'), WALK);
    const h = head(S, S.lily, -0.1);
    cam(C, T, u, [h[0] + 3.4, h[1] + 0.4, h[2] - 5.8], [h[0] + 2.9, h[1] + 0.3, h[2] - 4.9], h, null, 42, 0.008);
  }, { chip: "MAYBE HE'S JUST LONELY 🥺" });

  // ======================= LILY'S PRESENTS =======================
  // 17. "So every day, she brought him something.": up his walk with a plate of cookies
  add(ls('l10') - 0.12, 'day', GRAY, (T, t, u, S, C) => {
    S.reset(); S.light(gx, gz + 6); S.setBloom(0);
    const k = clamp((T - ls('l10')) / 1.7), lz = lerp(gz + 11.4, gz + 6.8, k);
    S.put(S.lily, gx + 0.3, lz, N, walkP(T, 9, 0.5, { armR: [-1.2, 0, 0.1] }), 'smile', yAt(lz));
    S.cookies.visible = true;
    cam(C, T, u, [gx - 1.8, 5.8, gz + 3.4], [gx - 1.6, 5.6, gz + 3.8], [gx + 0.3, 3.4, lz + 0.5], null, 46, 0.01);
  }, { chip: 'EVERY DAY, SHE BROUGHT HIM SOMETHING 🎁' });
  // 18-20. "Cookies." / "A drawing." / "Her very best rock.": from his doorway (his point of view), three days, three presents
  const LZ = gz + 4.5;
  const present = (S, T, which, f, t0) => {
    const L = [S.lily, S.lily2, S.lily3][which];
    const up = smooth(t0, t0 + 0.25, T);
    S.put(L, gx + 0.4, LZ, N, which === 1 ? { armR: [-0.9 - 0.3 * up, 0, 0.3], armL: [-0.9 - 0.3 * up, 0, -0.3], head: [-0.25, 0, 0] } : { armR: [-0.7 - 0.35 * up, 0, 0.25], armL: [-0.7 - 0.35 * up, 0, -0.25], head: [-0.25, 0, 0], bob: 0.1 * Math.abs(Math.sin(T * 6)) }, f, PORCH_Y);
    [S.cookies, S.draw, S.rock][which].visible = true;
    S.gdoor.rotation.y = -1.7;
  };
  const pov = (C, T, u, d = 0) => cam(C, T, u, [gx + 0.2, 6.4, gz + 0.5 + d], [gx + 0.25, 6.3, gz + 0.9 + d], [gx + 0.4, 3.5, LZ], null, 50, 0.01);
  const tCk = w('l10', 7) - 0.08, tDr = w('l10', 8) - 0.06, tRk = w('l10', 10) - 0.06;
  add(tCk, 'day', GRAY, (T, t, u, S, C) => {
    S.reset(); S.light(gx, gz + 6); S.setBloom(0);
    present(S, T, 0, 'happy', tCk);
    pov(C, T, u);
  }, { chip: 'COOKIES 🍪' });
  add(tDr, 'day', GRAY, (T, t, u, S, C) => {
    S.reset(); S.light(gx, gz + 6); S.setBloom(0);
    present(S, T, 1, 'proud', tDr);
    pov(C, T, u, 0.3);
  }, { chip: 'A DRAWING 🖍️' });
  add(tRk, 'day', GRAY, (T, t, u, S, C) => {
    S.reset(); S.light(gx, gz + 6); S.setBloom(0);
    present(S, T, 2, T > w('l10', 12) ? 'proud' : 'happy', tRk);
    cam(C, T, u, [gx + 0.2, 6.4, gz + 0.5], [gx + 0.3, 5.6, gz + 1.8], [gx + 0.4, 3.6, LZ], [gx + 0.4, 3.3, LZ], 50, 0.01);
  }, { chip: 'HER VERY BEST ROCK 🪨' });
  // 21. "Hmph.": he looks down at the rock in his hand (from where Lily stands)
  const tHm2 = w('g2', 0);
  add(ls('g2') - 0.3, 'day', GRAY, (T, t, u, S, C) => {
    S.reset(); S.light(gx, gz + 6); S.setBloom(0);
    S.gdoor.rotation.y = -1.7;
    S.put(S.grumble, DX, DZ, 0, { armR: [-1.25, 0, 0.25], armL: [-0.1, 0, -0.1], head: [0.3, 0, 0] }, T > tHm2 && T < tHm2 + 0.3 ? 'grumpTalk' : 'annoyed', PORCH_Y);
    S.rockG.visible = true;
    if (T > tHm2) S.word('HMPH.', head(S, S.grumble, 1.6), T, tHm2, { size: 0.6, dur: 1.0 });
    const h = head(S, S.grumble, -0.6);
    cam(C, T, u, [gx + 0.7, 4.4, gz + 7.4], [gx + 0.7, 4.5, gz + 6.9], [h[0], h[1] - 0.5, h[2]], null, 46, 0.008);
  }, { chip: 'HMPH. 😤' });
  // 22. "And every day, he shut the door.": SLAM. Lily blinks at it
  const tSl = w('l11', 4);
  add(ls('l11') - 0.06, 'day', GRAY, (T, t, u, S, C) => {
    S.reset(); S.light(gx, gz + 6); S.setBloom(0);
    const sh = smooth(tSl - 0.12, tSl, T);
    S.gdoor.rotation.y = -1.7 * (1 - sh);
    if (sh < 0.6) S.put(S.grumble, DX, DZ - 0.3 * sh, 0, CROSS(), 'annoyed', PORCH_Y);
    const jolt = T > tSl ? Math.exp(-(T - tSl) * 6) : 0;
    S.put(S.lily3, gx + 0.4, LZ, N, DOWN({ lean: -0.2 * jolt, head: [-0.2 * jolt, 0, 0] }), T > tSl ? (T < tSl + 0.4 ? 'shut' : 'worried') : 'smile', PORCH_Y);
    S.rock.visible = false;
    if (T > tSl) S.word('SLAM!', [gx + 0.2, 6.6, gz + 1.6], T, tSl, { size: 0.9, dur: 0.8 });
    cam(C, T, u, [gx + 2.4, 6.0, gz + 12.5], [gx + 2.2, 5.9, gz + 11.8], [gx + 0.2, 4.6, gz + 0.5], null, 46, T > tSl && T < tSl + 0.3 ? 0.08 : 0.01);
  }, { chip: 'AND EVERY DAY, HE SHUT THE DOOR 🚪' });

  // ======================= THE CARD =======================
  // 23. "Then one day, Lily saw...": Lily on his porch, on her toes at the window
  add(ls('l12') - 0.1, 'day', GRAY, (T, t, u, S, C) => {
    S.reset(); S.light(gx, gz + 6); S.setBloom(0);
    const k = clamp((T - ls('l12')) / 0.8);
    S.put(S.lily, gx - 3.0 - 2.2 * k, gz + 1.6 - 0.4 * k, N - 0.2 * k, k < 1 ? walkP(T, 8, 0.4) : { armR: [-2.3, 0, 0.2], armL: [-2.3, 0, -0.2] }, k < 1 ? 'smile' : 'neutral', PORCH_Y + 0.15 * k);
    cam(C, T, u, [gx - 1.8, 4.2, gz + 9.0], [gx - 2.2, 4.2, gz + 8.2], [gx - 5.6, 4.0, gz + 0.5], null, 44, 0.01);
  }, { chip: 'THEN ONE DAY... 👀' });
  // 24. "...a birthday card on his table.": inside: he sits alone at a table set for one; Lily's face at the window
  const lilyAtWindow = (S, f = 'neutral') => {
    S.put(S.lily, ROOM[0] + 5.0, ROOM[1] - 12.0, 0, { armR: [-2.6, 0, 0.3], armL: [-2.6, 0, -0.3] }, f, 0);
    const h = S.headAt(S.lily); S.lily.root.position.y += 5.4 - h[1];
  };
  const GRY = seatY(2.475, 1.02);
  add(w('l12', 6) - 0.15, 'rooms', ROOMFX, (T, t, u, S, C) => {
    S.reset();
    S.put(S.grumble, ROOM[0], ROOM[1] - 6.0, 0, SIT({ armR: [-1.0, 0, 0.1], armL: [-1.0, 0, -0.1], head: [0.25, 0, 0] }), 'worried', GRY);
    lilyAtWindow(S, 'shock');
    S.flame.scale.set(0.6 + Math.sin(T * 23) * 0.05, 0.8 + Math.sin(T * 31) * 0.08, 1); S.candle.intensity = 6 + Math.sin(T * 17) * 1.0;
    cam(C, T, u, [ROOM[0] - 3.2, 6.6, ROOM[1] + 7.5], [ROOM[0] - 2.8, 6.2, ROOM[1] + 6.4], [ROOM[0] + 1.6, 4.6, ROOM[1] - 6], null, 46, 0.008);
  }, { chip: 'A BIRTHDAY CARD ON HIS TABLE 💌', hud: pin("MR. GRUMBLE'S HOUSE", w('l12', 6)) });
  // 25. "Just one.": the table: one cupcake, one candle, one card. (Lily's rock is there too. And the plate, empty.)
  add(w('l12', 11) - 0.1, 'rooms', ROOMFX, (T, t, u, S, C) => {
    S.reset();
    S.put(S.grumble, ROOM[0], ROOM[1] - 6.0, 0, SIT({ armR: [-1.0, 0, 0.1], armL: [-1.0, 0, -0.1], head: [0.25, 0, 0] }), 'worried', GRY);
    S.flame.scale.set(0.6 + Math.sin(T * 23) * 0.05, 0.8 + Math.sin(T * 31) * 0.08, 1);
    cam(C, T, u, [ROOM[0] + 0.6, 6.4, ROOM[1] + 3.6], [ROOM[0] + 0.5, 6.0, ROOM[1] + 2.6], [ROOM[0] + 0.4, 4.0, ROOM[1] - 2.4], null, 44, 0.006);
  }, { chip: 'JUST ONE...' });
  // 26. "He'd written it to himself.": the card: Dear Harold, happy birthday. From, Harold
  add(w('l12', 13) - 0.08, 'rooms', ROOMFX, (T, t, u, S, C) => {
    S.reset();
    cam(C, T, u, [ROOM[0] + 3.2, 4.75, ROOM[1] + 1.9], [ROOM[0] + 2.95, 4.7, ROOM[1] + 1.15], [ROOM[0] + 1.81, 4.25, ROOM[1] - 2.24], null, 42, 0.005);
  }, { chip: 'HE WROTE IT TO HIMSELF 💔' });
  // 27. "Nobody had remembered his birthday in a really long time.": alone; he blows out his one candle
  const tBlow = w('l13', 9) + 0.05;
  add(ls('l13') - 0.12, 'rooms', ROOMFX, (T, t, u, S, C) => {
    S.reset();
    const bl = smooth(tBlow - 0.35, tBlow - 0.1, T) * (1 - smooth(tBlow + 0.3, tBlow + 0.7, T));
    S.put(S.grumble, ROOM[0], ROOM[1] - 6.0, 0, SIT({ armR: [-1.0, 0, 0.1], armL: [-1.0, 0, -0.1], head: [0.2 + 0.15 * bl, 0, 0], lean: 0.25 * bl }), bl > 0.5 ? 'kiss' : 'worried', GRY);
    const out = T > tBlow;
    S.flame.visible = !out; S.candle.intensity = out ? 0 : 6 + Math.sin(T * 17) * 1.0;
    S.flame.scale.set(0.6 + Math.sin(T * 23) * 0.05, 0.8 + Math.sin(T * 31) * 0.08, 1);
    S.puff([ROOM[0] - 0.8, RTOP + 1.8, ROOM[1] - 2.4], T, tBlow, { cnt: 4, dur: 1.2, rise: 1.6, size: 0.6, spread: 0.3, color: 0xc8c8c8, op: 0.5, seed: 3 });
    cam(C, T, u, [ROOM[0] - 9.5, 8.6, ROOM[1] + 7.5], [ROOM[0] - 5.4, 6.6, ROOM[1] + 4.2], [ROOM[0] - 0.4, 4.0, ROOM[1] - 4], [ROOM[0] - 0.4, 4.6, ROOM[1] - 4.6], 44, 0.006);
  }, { chip: 'NOBODY REMEMBERED HIS BIRTHDAY 🎂' });
  // 28. "We have to do something.": Lily turns from his window to us
  add(ls('li2') - 0.12, 'day', GRAY, (T, t, u, S, C) => {
    S.reset(); S.light(gx, gz + 6); S.setBloom(0);
    const k = smooth(ls('li2') - 0.12, ls('li2') + 0.25, T);
    S.put(S.lily, gx - 5.2, gz + 1.2, N + (Math.PI - 0.3) * k, { armR: [-0.3, 0, 0.1], armL: [-0.3, 0, -0.1] }, talk(T, 'li2', 'yell', 'determined'), PORCH_Y);
    const h = head(S, S.lily, -0.1);
    cam(C, T, u, [h[0] + 1.6, h[1] + 0.9, h[2] + 4.8], [h[0] + 1.3, h[1] + 0.7, h[2] + 4.0], h, null, 44, 0.008);
  }, { chip: 'WE HAVE TO DO SOMETHING 💪' });
  // 29-31. "So Lily knocked on every single door on the street.": knock knock; a neighbor leans down to hear the plan...
  const door = (S, key, T, t0) => { S.doors[key].rotation.y = -1.7 * smooth(t0, t0 + 0.25, T); };
  add(ls('l14') - 0.1, 'day', DAY, (T, t, u, S, C) => {
    S.reset(); const x = NX[1]; S.light(x, gz + 6); S.setBloom(0);
    const t0 = ls('l14') - 0.1, op = w('l14', 3);
    door(S, 'n' + x, T, op);
    S.put(S.lily, x + 0.6, DZ + 2.2, N, T < op ? KNOCK(T) : { armR: [-0.3, 0, 0.1], armL: [-0.3, 0, -0.1], head: [-0.3, 0, 0] }, 'happy', PORCH_Y);
    if (T < op) S.word('KNOCK KNOCK', [x + 0.4, 7.4, DZ + 1.2], T, t0 + 0.1, { size: 0.6, dur: 0.8, rise: 0.2 });
    if (T > op) S.put(S.n0, x + 0.1, DZ + 0.3, 0, { lean: 0.15, head: [0.3, 0, 0] }, 'happy', PORCH_Y);
    cam(C, T, u, [x + 6.0, 5.0, gz + 14.5], [x + 5.5, 5.0, gz + 13.6], [x + 0.3, 4.6, DZ + 1.0], null, 44, 0.01);
  }, { chip: 'SO LILY KNOCKED ON EVERY DOOR ✊' });
  add(w('l14', 3) + 0.15, 'day', DAY, (T, t, u, S, C) => {
    S.reset(); const x = NX[2]; S.light(x, gz + 6); S.setBloom(0);
    S.doors['n' + x].rotation.y = -1.7;
    S.put(S.n1, x + 0.1, DZ + 0.5, 0, { lean: 0.3, head: [0.35, 0, 0], armR: [-0.4, 0, -0.2] }, T > w('l14', 5) ? 'grin' : 'shock', PORCH_Y);
    S.put(S.lily2, x + 0.5, DZ + 2.0, N - 0.2, { armR: [-2.2, 0, 0.6], head: [-0.2, 0, 0] }, 'smirk', PORCH_Y);
    cam(C, T, u, [x - 6.0, 5.2, gz + 14.0], [x - 5.5, 5.2, gz + 13.2], [x + 0.3, 4.8, DZ + 1.2], null, 44, 0.01);
  }, { chip: 'EVERY. SINGLE. DOOR. 🚪' });
  add(w('l14', 6) - 0.08, 'day', DAY, (T, t, u, S, C) => {
    S.reset(); S.light(0, 0, 1.6); S.setBloom(0);
    const t0 = w('l14', 6) - 0.08, lx = -24 + (T - t0) * 12;
    S.put(S.lily, lx, SWALK, E, walkP(T, 16, 0.9, { lean: 0.15 }), 'happy', WALK);
    const wave = (k) => ({ armR: [-2.6 + Math.sin(T * 9 + k) * 0.25, 0, -0.3] });
    S.put(S.n0, -16, -14.5, 0.3, wave(0), 'happy');
    S.put(S.n1, -6.5, 15.5, N + 0.3, wave(1), 'grin');
    S.put(S.n2, -25, 15.0, N - 0.2, wave(2), 'happy');
    S.put(S.mom, 3.0, 14.8, N, wave(3), 'happy');
    S.put(S.lily2, -20, -14, 0.1, wave(4), 'happy');
    cam(C, T, u, [lx + 3, 30, 24], [lx + 7, 30, 24], [lx + 3, 0, -4], [lx + 7, 0, -4], 46, 0.008, (x) => x);
  }, { chip: 'THE WHOLE STREET 🏘️' });

  // ======================= THAT NIGHT =======================
  // 32. "That night, Mr. Grumble...": his house in the dark, one window lit
  const party = (S, T, on, crowd = 'none') => {
    S.party(on, T);
    S.gwin.emissiveIntensity = 0.9;
    if (crowd !== 'none') { S.crowd.group.visible = true; S.crowd.update(T, typeof crowd === 'object' ? crowd : { mode: crowd, look: [gx, gz + 4] }); }
  };
  add(ls('l15') - 0.1, 'night', NIGHT, (T, t, u, S, C) => {
    S.reset(); S.light(gx, gz); S.setBloom(0);
    party(S, T, 0);
    cam(C, T, u, [gx - 14, 7.5, gz + 34], [gx - 11, 7.0, gz + 30], [gx, 6.4, gz + 2], null, 46, 0.01);
  }, { chip: 'THAT NIGHT... 🌙', hud: pin('THAT NIGHT', ls('l15')) });
  // 33. "...opened his door": the porch light; the door opens; there he is, grumpy, in his slippers
  const tOp = w('l15', 4) - 0.1;
  add(w('l15', 2) - 0.08, 'night', NIGHT, (T, t, u, S, C) => {
    S.reset(); S.light(gx, gz); S.setBloom(0);
    party(S, T, 0);
    const op = smooth(tOp, tOp + 0.35, T);
    S.gdoor.rotation.y = -1.7 * op; S.doorL.intensity = 8 * op;
    if (op > 0.2) S.put(S.grumble, DX, DZ - 0.6 + 0.6 * op, 0, DOWN(), T > w('l15', 6) ? 'shock' : 'annoyed', PORCH_Y);
    cam(C, T, u, [gx + 2.6, 4.4, gz + 15.5], [gx + 2.2, 4.5, gz + 14.0], [gx + 0.2, 4.8, DZ + 0.2], null, 44, 0.008);
  }, { chip: 'MR. GRUMBLE OPENED HIS DOOR... 🚪' });
  // 34. "...and the whole street was there.": over his shoulder: his whole yard full of neighbors, in party hats, in the dark
  const guests = (S, T, pose = () => ({}), f = () => 'smile') => {
    const G = [['lily', -1.2, gz + 7.6, 'happy'], ['mom', -3.4, gz + 8.4], ['mailman', 2.6, gz + 8.2], ['n0', -5.6, gz + 8.0], ['n1', 4.8, gz + 8.6], ['n2', -2.2, gz + 11.2],
      ['baker', 2.2, gz + 11.4], ['driver', 4.4, gz + 12.0], ['seller', -4.6, gz + 11.6], ['girl', 6.8, gz + 7.4], ['kid1', 8.0, gz + 10.8], ['kid2', -7.8, gz + 10.6]];
    G.forEach(([k, x, z0], i) => { const z = z0 + 2.6, c = S[k]; S.put(c, gx + x * 1.15, z, face(gx + x * 1.15, z, gx, gz + 4), pose(i, k), f(i, k), yAt(z)); });
    for (const h of S.hats) h.visible = true;
    S.hatG.visible = false;
  };
  add(w('l15', 7) - 0.1, 'night', NIGHT, (T, t, u, S, C) => {
    S.reset(); S.light(gx, gz + 8); S.setBloom(0);
    party(S, T, 0, { mode: 'idle', look: [gx, gz + 4], face: 'smile' });
    S.gdoor.rotation.y = -1.7; S.doorL.intensity = 8;
    S.put(S.grumble, DX, DZ, 0, DOWN(), 'shock', PORCH_Y);
    guests(S, T, (i) => (i === 0 ? { armR: [-0.5, 0, 0.1] } : {}), () => 'smile');
    cam(C, T, u, [gx + 0.6, 7.4, gz + 2.4], [gx + 0.5, 7.3, gz + 3.2], [gx - 0.4, 3.8, gz + 15], null, 52, 0.008);
  }, { chip: 'THE WHOLE STREET WAS THERE 🏘️' });
  // 35. "SURPRISE!": the lights come on, confetti, everybody cheers
  const tSur = w('s1', 0);
  add(ls('s1') - 0.08, 'night', PARTY, (T, t, u, S, C, fx) => {
    S.reset(); S.light(gx, gz + 8); S.setBloom(0);
    const on = T > tSur ? 1 : 0;
    party(S, T, on, on ? { mode: 'cheer', look: [gx, gz + 4], face: 'laugh' } : { mode: 'idle', look: [gx, gz + 4], face: 'smile' });
    fx.flash = T > tSur && T < tSur + 0.15 ? 0.25 : 0;
    S.gdoor.rotation.y = -1.7; S.doorL.intensity = 8;
    guests(S, T, (i) => (on ? CHEER(T, i) : {}), () => (on ? 'laugh' : 'smile'));
    for (const [k, p] of [[0, [gx - 4, 6, gz + 9]], [1, [gx + 4, 6, gz + 9]], [2, [gx, 7, gz + 12]]]) S.confetti(p, T, tSur + k * 0.05, { cnt: 50, dur: 2.5, speed: 5, up: 10, g: 6, size: 1.6, seed: 5 + k, spin: 8, drag: 0.8 });
    if (T > tSur) S.word('SURPRISE!', [gx, 10.5, gz + 8], T, tSur, { size: 1.6, dur: 1.1, rise: 0.4 });
    cam(C, T, u, [gx + 0.5, 7.2, gz + 3.4], [gx + 0.4, 7.3, gz + 3.0], [gx, 4.0, gz + 15], null, 54, T > tSur && T < tSur + 0.4 ? 0.06 : 0.01);
  }, { chip: 'SURPRISE! 🎉' });
  // 36. his face
  add(tSur + 0.6, 'night', PARTY, (T, t, u, S, C) => {
    S.reset(); S.light(gx, gz + 8); S.setBloom(0);
    party(S, T, 1, { mode: 'cheer', look: [gx, gz + 4], face: 'laugh' });
    S.gdoor.rotation.y = -1.7; S.doorL.intensity = 8;
    S.put(S.grumble, DX, DZ, 0, { armR: [-0.4, 0, 0.3], armL: [-0.4, 0, -0.3], lean: -0.1 }, 'shock', PORCH_Y);
    S.confetti([gx, 9, DZ + 2], T, tSur + 0.4, { cnt: 40, dur: 2.0, speed: 2, up: 1, g: 3, size: 1.5, seed: 21, spin: 8, drag: 0.5 });
    const h = head(S, S.grumble, -0.3);
    cam(C, T, u, [h[0] + 0.3, h[1] + 0.1, h[2] + 4.6], [h[0] + 0.3, h[1] + 0.1, h[2] + 4.0], h, null, 44, 0.01);
  }, { chip: 'SURPRISE! 🎉' });
  // 37. "There was cake,": a big chocolate cake, nine candles
  add(ls('l16') - 0.06, 'night', PARTY, (T, t, u, S, C) => {
    S.reset(); S.light(gx, gz + 8); S.setBloom(0);
    party(S, T, 1, { mode: 'clap', look: [gx + 6.4, gz + 13.4], face: 'happy' });
    S.put(S.lily, gx + 4.0, gz + 12.4, face(gx + 4.0, gz + 12.4, gx + 6.4, gz + 13.4), CHEER(T), 'happy', WALK); S.hats[0].visible = true;
    S.put(S.mom, gx + 8.8, gz + 12.6, W - 0.3, { armR: [-1.0, 0, 0.3] }, 'happy', WALK);
    for (const h of S.hats) h.visible = true;
    cam(C, T, u, [gx + 5.4, 8.6, gz + 8.6], [gx + 5.6, 8.2, gz + 9.2], [gx + 6.4, 5.2, gz + 13.4], null, 44, 0.008);
  }, { chip: 'THERE WAS CAKE 🎂' });
  // 38. "and balloons,"
  add(w('l16', 3) - 0.04, 'night', PARTY, (T, t, u, S, C) => {
    S.reset(); S.light(gx, gz + 8); S.setBloom(0);
    party(S, T, 1, { mode: 'cheer', look: [gx, gz + 4], face: 'laugh' });
    S.put(S.kid1, gx - 1.1, gz + 10.4, N + 0.3, { armR: [-2.6, 0, -0.2], bob: Math.abs(Math.sin(T * 7)) * 0.3 }, 'laugh', WALK); S.balloonsK.visible = true; S.balloonsK.rotation.set(2.6, 0, 0.2);
    S.put(S.kid2, gx + 1.0, gz + 10.8, N - 0.3, { armL: [-2.6, 0, 0.2], bob: Math.abs(Math.sin(T * 7 + 1)) * 0.3 }, 'happy', WALK); S.balloons2.visible = true; S.balloons2.rotation.set(2.6, 0, -0.2);
    for (const h of S.hats) h.visible = true;
    cam(C, T, u, [gx - 0.1, 4.8, gz + 2.4], [gx - 0.1, 4.6, gz + 3.2], [gx - 0.1, 6.2, gz + 10.6], null, 60, 0.01);
  }, { chip: 'AND BALLOONS 🎈' });
  // 39. "and a hundred people singing.": everybody, singing; notes everywhere
  add(w('l16', 5) - 0.06, 'night', PARTY, (T, t, u, S, C) => {
    S.reset(); S.light(gx, gz + 8); S.setBloom(0);
    party(S, T, 1, { mode: 'laugh', look: [gx, gz + 4], face: 'yell' });
    guests(S, T, (i) => ({ armR: [-0.8 - Math.sin(T * 6 + i) * 0.3, 0, -0.5], armL: [-0.8 - Math.sin(T * 6 + i + 1) * 0.3, 0, 0.5], head: [-0.25, 0, Math.sin(T * 3 + i) * 0.15] }), () => 'yell');
    S.put(S.grumble, DX, DZ, 0, DOWN(), 'shock', PORCH_Y); S.gdoor.rotation.y = -1.7; S.doorL.intensity = 8;
    const t0 = w('l16', 5);
    for (let k = 0; k < 10; k++) S.emo(['🎵', '🎶'][k % 2], [gx - 9 + k * 2, 5.5 + (k % 3), gz + 8 + (k % 4) * 1.5], T, t0 + k * 0.12, { dur: 1.4, size: 1.0, rise: 2.4, seed: k });
    cam(C, T, u, [gx + 0.8, 7.0, gz + 1.6], [gx + 0.6, 6.8, gz + 2.8], [gx - 0.4, 4.0, gz + 13], null, 54, 0.008);
  }, { chip: 'A HUNDRED PEOPLE SINGING 🎤' });
  // 40. "Very badly.": the loudest neighbor, eyes shut; the dog howls along: AWOOO!
  const tBad = w('l16', 10);
  add(tBad - 0.1, 'night', PARTY, (T, t, u, S, C) => {
    S.reset(); S.light(gx, gz + 8); S.setBloom(0);
    party(S, T, 1, { mode: 'laugh', look: [gx, gz + 4], face: 'yell' });
    S.put(S.n1, gx + 1.9, gz + 10.6, N - 0.15, { armR: [-0.7, 0, -1.25], armL: [-0.7, 0, 1.25], head: [-0.35, 0, Math.sin(T * 5) * 0.2], lean: -0.1 }, 'stareYell', WALK);
    S.hats[S.hats.length > 8 ? 8 : 0].visible = false;
    for (const h of S.hats) h.visible = true;
    S.dog.root.visible = true; S.dog.at(gx - 0.7, WALK, gz + 10.2, N + 0.3); S.dog.pose({ sit: true, head: [-0.8, 0, 0] }); S.dog.setFace('shock');
    if (T > tBad + 0.2) S.word('AWOOO!', [gx - 0.8, 4.6, gz + 9.8], T, tBad + 0.2, { size: 0.55, dur: 1.1 });
    S.emo('🎵', [gx + 2.6, 8.2, gz + 10.4], T, tBad, { dur: 1.2, size: 0.9, wob: 1.0 });
    cam(C, T, u, [gx + 0.6, 5.8, gz + 1.0], [gx + 0.6, 5.8, gz + 1.6], [gx + 0.6, 4.8, gz + 10.5], null, 52, 0.012);
  }, { chip: 'VERY BADLY 🙉' });

  // ======================= THANK YOU =======================
  // 41. "Mr. Grumble didn't say anything for a really long time.": at the foot of his steps, he just looks at them all
  const GZ = STEP_Z;
  const grumbleYard = (S, pose, f) => S.put(S.grumble, gx + 0.2, GZ, 0, pose, f, 0);
  add(ls('l17') - 0.12, 'night', PARTY, (T, t, u, S, C) => {
    S.reset(); S.light(gx, gz + 8); S.setBloom(0);
    party(S, T, 1);
    const f = T < w('l17', 4) ? 'shock' : T < w('l17', 8) ? 'worried' : 'sob';
    grumbleYard(S, { armR: [-0.2 + jit(T, 0.02), 0, 0.1], armL: [-0.2, 0, -0.1], head: [0.05 + jit(T + 1, 0.015), 0, 0] }, f);
    const h = head(S, S.grumble, -0.3);
    cam(C, T, u, [h[0] + 1.4, h[1] + 0.2, h[2] + 9.0], [h[0] + 0.5, h[1] + 0.1, h[2] + 4.0], h, null, 42, 0.004);
  }, { chip: "HE DIDN'T SAY ANYTHING... 🥺" });
  // 42. "Thank you.": barely a whisper
  add(ls('g3') - 0.3, 'night', PARTY, (T, t, u, S, C) => {
    S.reset(); S.light(gx, gz + 8); S.setBloom(0);
    party(S, T, 1, { mode: 'idle', look: [gx, GZ], face: 'smile' });
    grumbleYard(S, { armR: [-0.2, 0, 0.1], armL: [-0.2, 0, -0.1], head: [0.12, 0, 0] }, talk(T, 'g3', 'tearyTalk', 'teary'));
    S.put(S.lily, gx + 1.6, GZ + 3.4, N - 0.3, DOWN({ head: [-0.3, 0, 0] }), 'sweet'); S.hats[0].visible = true;
    const h = head(S, S.grumble, -0.2);
    cam(C, T, u, [h[0] - 1.2, h[1] - 0.3, h[2] + 5.2], [h[0] - 1.0, h[1] - 0.3, h[2] + 4.4], h, null, 44, 0.004);
  }, { chip: 'THANK YOU. 🥹' });
  // 43. "One tiny flower popped up, right by his boot.": down in the gray dirt: POP. A tiny pink flower
  const tTiny = w('l18', 3) - 0.05;
  add(ls('l18') - 0.1, 'night', PARTY, (T, t, u, S, C) => {
    S.reset(); S.light(gx, gz + 8); S.setBloom(0);
    party(S, T, 1, { mode: T > tTiny + 0.2 ? 'gasp' : 'idle', look: [gx, GZ], face: T > tTiny + 0.2 ? 'shock' : 'smile' });
    grumbleYard(S, { armR: [-0.2, 0, 0.1], armL: [-0.2, 0, -0.1], head: [0.5 * smooth(tTiny + 0.1, tTiny + 0.5, T), 0, 0] }, T > tTiny + 0.3 ? 'shock' : 'teary');
    S.pop([gx + 1.3, 0, GZ + 0.9], T, tTiny, { s: 0.9, len: 0.6, col: 0xff5c8a, yaw: 1.35, tilt: 0.4, seed: 31 });
    if (T > tTiny) S.burst([gx + 1.3, 0.9, GZ + 0.95], 3.0 * easeOut(clamp((T - tTiny) / 0.3)), 0.8 * (1 - clamp((T - tTiny - 0.3) / 1.2)), T);
    if (T > tTiny + 0.35) S.word('OOOH!', [gx - 3.5, 3.0, GZ + 3.5], T, tTiny + 0.35, { size: 0.6, dur: 1.0 });
    S.popDraw(T);
    cam(C, T, u, [gx + 5.8, 1.3, GZ + 1.6], [gx + 5.0, 1.1, GZ + 1.3], [gx + 0.7, 1.2, GZ + 0.7], [gx + 0.9, 1.0, GZ + 0.8], 46, 0.004);
  }, { chip: 'ONE TINY FLOWER 🌸' });
  // 44. "Thank you. Thank you! THANK YOU!": one; three; then a ring of flowers all around him
  const tA = w('g4', 0), tB = w('g4', 2), tC = w('g4', 4);
  add(ls('g4') - 0.12, 'night', PARTY, (T, t, u, S, C) => {
    S.reset(); S.light(gx, gz + 8); S.setBloom(0);
    party(S, T, 1, { mode: T > tC + 0.3 ? 'cheer' : 'gasp', look: [gx, GZ], face: T > tC + 0.3 ? 'laugh' : 'shock' });
    const arms = smooth(tC - 0.1, tC + 0.15, T);
    grumbleYard(S, { armR: [-0.3 - 2.3 * arms, 0, -0.3 * arms], armL: [-0.3 - 2.3 * arms, 0, 0.3 * arms], head: [-0.15 * arms, 0, 0], bob: 0.25 * arms * Math.abs(Math.sin(T * 8)) },
      T < tB ? talk(T, 'g4', 'tearyTalk', 'teary') : T < tC ? talk(T, 'g4', 'happy', 'gladCry') : 'hugeGrin');
    S.pop([gx + 1.3, 0, GZ + 0.9], T, -10, { s: 0.75, len: 0.55, col: 0xff5c8a, yaw: 1.35, tilt: 0.4, seed: 31, fx: false });
    S.pop([gx - 1.2, 0, GZ + 1.2], T, tA + 0.1, { s: 1.1, len: 0.9, col: 0xffd34d, seed: 32 });
    for (let k = 0; k < 3; k++) S.pop([gx + [-2.4, 2.6, 0.4][k], 0, GZ + [0.4, 1.8, 2.6][k]], T, tB + 0.1 + k * 0.07, { s: 1.3, len: 1.1, seed: 40 + k });
    ring(S, [gx, 0, GZ], T, tC + 0.1, 16, { r0: 2.2, r1: 5.5, dt: 0.03, s: [1.3, 1.9], seed: 7 });
    S.popDraw(T);
    cam(C, T, u, [gx + 0.4, 4.4, GZ + 11.5], [gx + 0.3, 4.8, GZ + 13.5], [gx + 0.2, 3.6, GZ], null, 46, T > tC && T < tC + 0.3 ? 0.04 : 0.008);
  }, { chip: 'THANK YOU! THANK YOU! THANK YOU!' });
  // 45. "And then his whole yard exploded.": a wave of flowers out across the yard, up the porch, into the tree; the house
  //     fills with color; fireworks
  const tBoom = w('l19', 5) - 0.12;
  add(ls('l19') - 0.06, 'night', PARTY, (T, t, u, S, C, fx) => {
    S.reset(); S.light(gx, gz + 8);
    const k = smooth(tBoom + 0.15, tBoom + 1.3, T);
    S.setBloom(k, T, tBoom, [gx, GZ], 15);
    party(S, T, 1, { mode: T > tBoom + 0.3 ? 'cheer' : 'gasp', look: [gx, GZ], face: T > tBoom + 0.3 ? 'laugh' : 'shock' });
    grumbleYard(S, CHEER(T), 'hugeGrin'); S.hatG.visible = T > tBoom + 0.2;
    ring(S, [gx, 0, GZ], T, -10, 16, { r0: 2.2, r1: 5.5, s: [1.3, 1.9], seed: 7 });
    S.popDraw(T);
    fx.flash = T > tBoom && T < tBoom + 0.12 ? 0.18 : 0;
    for (let j = 0; j < 5; j++) { const tj = tBoom + 0.3 + j * 0.28, p = [gx - 20 + j * 10, 34 + (j % 2) * 7, gz - 20]; S.stars(p, T, tj, { cnt: 12, dur: 1.2, spread: 7, size: 2.4, seed: 60 + j }); }
    for (const [j, p] of [[0, [gx - 8, 6, gz + 4]], [1, [gx + 8, 6, gz + 4]]]) S.petals(p, T, tBoom + 0.2 + j * 0.1, { cnt: 40, dur: 2.0, speed: 7, up: 9, g: 7, size: 1.3, seed: 70 + j, drag: 0.6 });
    cam(C, T, u, [gx + 2, 12.5, gz + 34], [gx + 1.5, 15, gz + 38], [gx, 5.6, gz + 2], [gx, 7, gz], 52, T > tBoom && T < tBoom + 0.5 ? 0.06 : 0.01);
  }, { chip: 'HIS WHOLE YARD EXPLODED 💥🌸' });

  // ======================= NOW =======================
  // 46. "Now he's the nicest man on the street.": the next morning: his house bright, his yard bursting; he hands the
  //     kids their ball back over the fence: THANK YOU! POP POP
  const tN = ls('l20') - 0.12;
  add(tN, 'day', DAY, (T, t, u, S, C) => {
    S.reset(); S.light(gx, gz + 6); S.setBloom(1);
    S.put(S.grumble, gx - 4.8, gz + 8.3, 0.55, { armR: [-1.5, 0, 0.1], armL: [-0.2, 0, -0.1] }, T > w('l20', 3) ? 'hugeGrin' : 'happy');
    const giv = T > w('l20', 2);
    S.ballG.visible = !giv;
    S.put(S.kid1, gx - 2.3, gz + 11.0, N - 0.6, { armR: [-1.4, 0, 0.1], armL: [-1.4, 0, -0.1] }, 'happy', WALK);
    if (giv) { S.ball.visible = true; S.ball.position.copy(new THREE.Vector3(...S.hand(S.kid1, 'R', 2.3))); }
    S.put(S.kid2, gx - 0.6, gz + 11.6, N - 0.9, CHEER(T), 'laugh', WALK);
    say(S, S.kid1, T, w('l20', 2) + 0.1, 'THANK YOU!', 0.6, 2.4);
    say(S, S.grumble, T, w('l20', 5), 'THANK YOU!', 0.75, 2.6);
    S.pop([gx - 3.4, WALK, gz + 12.0], T, w('l20', 2) + 0.3, { s: 1.4, len: 1.1, seed: 81 });
    ring(S, [gx - 4.8, 0, gz + 7.4], T, w('l20', 5) + 0.15, 5, { r0: 1.2, r1: 2.0, s: [1.3, 1.7], seed: 9 });
    S.popDraw(T);
    cam(C, T, u, [gx - 4.6, 5.0, gz + 23.5], [gx - 4.6, 5.0, gz + 22.0], [gx - 3.9, 4.8, gz + 9.6], null, 48, 0.01);
  }, { chip: "NOW HE'S THE NICEST MAN ON THE STREET 😊", hud: pin('THE NEXT DAY', tN + 0.1) });
  // 47. "He says it so much...": on his porch with Lily and a lemonade: THANK YOU! THANK YOU! (pop pop pop)
  add(ls('l21') - 0.1, 'day', DAY, (T, t, u, S, C) => {
    S.reset(); S.light(gx, gz + 6); S.setBloom(1);
    rocker(S, T, { armL: [-1.25, 0, -0.1], armR: [-0.6, 0, 0.2] }, T > w('l21', 1) ? 'hugeGrin' : 'happy', 0.8); S.lemonG.visible = true;
    S.put(S.lily, gx + 1.4, gz + 3.8, 1.9, { armR: [-0.5, 0, -0.1], armL: [-0.3, 0, 0.1] }, 'happy', PORCH_Y);
    for (let k = 0; k < 3; k++) { const tk = w('l21', 1) + k * 0.42; say(S, S.grumble, T, tk, 'THANK YOU!', 0.55 + 0.1 * k, 2.6 + 0.3 * k); }
    ring(S, [gx + 3.6, 0, gz + 6.4], T, w('l21', 1) + 0.15, 9, { r0: 1.0, r1: 3.0, dt: 0.14, s: [1.1, 1.5], seed: 13 });
    S.popDraw(T);
    cam(C, T, u, [gx + 4.8, 4.8, gz + 16.4], [gx + 4.6, 4.7, gz + 15.4], [gx + 2.6, 5.0, gz + 2.6], null, 46, 0.008);
  }, { chip: 'HE SAYS IT SO MUCH...' });
  // 48. "...we haven't seen the mailman since Tuesday.": a hill of flowers by the mailbox; a hand pokes out, waving a letter
  const tMl = w('l21', 9) - 0.15;
  add(tMl - 0.3, 'day', DAY, (T, t, u, S, C) => {
    S.reset(); S.light(gx, gz + 10); S.setBloom(1);
    S.mailHill.visible = true;
    S.mailArm.rotation.z = -0.25 + Math.sin(T * 7) * 0.25;
    S.put(S.grumble, gx - 1.0, gz + 4.6, 0.3, { armR: [-2.6 + Math.sin(T * 8) * 0.2, 0, -0.3] }, T > le('l21') + 0.6 ? 'winkGrin' : 'hugeGrin', PORCH_Y);
    const tw = le('l21') + 0.2;
    say(S, S.grumble, T, tw, 'THANK YOU!', 0.8, 2.6);
    ring(S, [GMAIL[0] + 0.6, 0, GMAIL[1] + 1.4], T, tw + 0.2, 6, { r0: 3.6, r1: 4.6, dt: 0.1, s: [1.2, 1.6], seed: 17, y: WALK });
    S.popDraw(T);
    cam(C, T, u, [GMAIL[0] + 6.5, 4.6, GMAIL[1] + 10.5], [GMAIL[0] + 9, 6.6, GMAIL[1] + 15], [GMAIL[0] + 0.4, 3.4, GMAIL[1] + 0.6], [GMAIL[0] - 1.6, 4.0, GMAIL[1] - 2], 46, 0.008, (x) => easeOut(clamp(x * 1.6)));
  }, { chip: "WE HAVEN'T SEEN THE MAILMAN SINCE TUESDAY 📬" });

  return { shots };
}
