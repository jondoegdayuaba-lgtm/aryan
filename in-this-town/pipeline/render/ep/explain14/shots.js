// Shot list for "Explained #14: Why can't you tickle yourself?".
// The hook: Max tickles himself, deadpan: nothing; inside the giant head, THE GUESSER (the back of the brain) already
// knows: "IT'S JUST ME". The story: Max says he's the most ticklish kid alive ("Watch! I'm SUPER ticklish!"): nothing.
// "Huh? Nothing." Lily: "Let me try." HA HA HA! STOP! The science, inside his head: every time you move, the back of your
// brain makes a guess (what will this feel like?) and turns the feeling way down (the TICKLE-O-METER drops). It can't guess
// someone else's fingers ("???"), so the feeling comes through at FULL BLAST (the head laughs and shakes). The tickle robot:
// you move a handle and a robot strokes your other hand; with no delay it barely tickled, add a fifth of a second and it
// tickled way more, because the guess comes too late. The end: Max built his own: the Tickle-Tron 3000. "ACTIVATE!" It
// works... "Okay, turn it off! TURN IT OFF!" Lily, holding the remote: "Nope."
import * as THREE from 'three';
import { lerp, lerpV, ease, easeOut, easeIn, smooth, clamp, noise1 } from '/src/lib.js';
import { makeHome, TABLE, TTOP, SEATS, DADP, DOGP, HEAD, ROBO, TRON } from './sets.js';

export const makers = { home: () => makeHome() };
export const captionStyle = { size: 96, weight: 900, stroke: 0.16, shadow: 0.5, y: 0.73, color: '#ffffff', voiceColor: '#ffe11f', voiceScale: 1.2 };
export const style = { roblox: true };

const EXTRA = [];
let END = 0;
const PI = Math.PI;

export function buildShots(TL) {
  const line = (id) => TL.lines.find((l) => l.id === id);
  const ls = (id) => line(id).s, le = (id) => line(id).e, w = (id, i) => line(id).words[i].s;
  const shots = [];
  const add = (start, fx, run, x2 = null) => { EXTRA[shots.length] = x2; shots.push({ start, set: 'home', fx, run }); };
  const cam = (C, T, u, a, b, la, lb, fov = 42, shake = 0.02, e = ease) => {
    const k = e(clamp(u)); const p = lerpV(a, b ?? a, k), l = lerpV(la, lb ?? la, k);
    C.position.set(p[0] + noise1(T * 0.9, 1) * shake, p[1] + noise1(T * 0.8, 2) * shake, p[2] + noise1(T * 0.7, 3) * shake);
    C.up.set(0, 1, 0); C.lookAt(l[0] + noise1(T * 0.6, 4) * shake * 0.6, l[1] + noise1(T * 0.5, 5) * shake * 0.6, l[2]);
    C.fov = fov; C.near = 0.1; C.far = 6000; C.updateProjectionMatrix(); C.updateMatrixWorld(true);
  };
  const HOME = { exposure: 1.02, bloom: [0.3, 0.5, 0.86], vignette: 0.3, sat: 1.12 };
  const DIO = { exposure: 1.0, bloom: [0.45, 0.5, 0.82], vignette: 0.42, sat: 1.12 };
  const LAB = { exposure: 1.02, bloom: [0.3, 0.5, 0.86], vignette: 0.34, sat: 1.08 };
  const H = (x, y, z) => [HEAD[0] + x, y, HEAD[1] + z];          // in the giant head
  const Rb = (x, y, z) => [ROBO[0] + x, y, ROBO[1] + z];         // in the tickle lab
  const talk = (T, id, open = 'yell', shut = 'smile') => { const l = line(id); if (T < l.s || T > l.e) return shut; return l.words.some((q) => T >= q.s && T <= q.e + 0.04) && Math.sin(T * 26) > -0.3 ? open : shut; };
  const home = (S, where = null) => { S.reset(); S.cat.root.scale.setScalar(0.5); S.show(where); };
  const head = (S) => { home(S, 'head'); S.light('dio'); };
  const lab = (S) => { home(S, 'robo'); S.sunAt(ROBO[0], ROBO[1] + 8, 0.6); };

  // ----- the kitchen -----
  const SITY = (sc) => 2.475 - 2 * sc + 0.1;
  const REST = { armL: [-1.2, 0, 0.12], armR: [-1.2, 0, -0.12] };
  const MX = [4.6, 7.6];                    // Max stands on the kitchen floor in front of the table, facing +z
  const LX = [6.9, 7.7];                    // where Lily stands to tickle him (facing -x)
  const wig = (T, f = 30, a = 0.14) => a * Math.sin(T * f);
  // tickling himself: both hands on his tummy, fingers wiggling
  const SELF = (T, k = 1) => ({ armL: [-0.75 + wig(T, 31) * k, 0, 0.75], armR: [-0.75 + wig(T + 0.3, 29) * k, 0, -0.75] });
  // being tickled: arms flailing, leaning, squirming
  const LAUGHP = (T, k = 1) => ({ armL: [-0.6 + 0.5 * Math.sin(T * 11) * k, 0, -1.4 - 0.4 * Math.sin(T * 9) * k], armR: [-0.6 + 0.5 * Math.sin(T * 10 + 1) * k, 0, 1.4 + 0.4 * Math.sin(T * 8 + 2) * k],
    lean: 0.18 * Math.sin(T * 7) * k - 0.05, twist: 0.25 * Math.sin(T * 6) * k, head: [-0.15, 0.15 * Math.sin(T * 9), 0.12 * Math.sin(T * 8)] });
  const maxStand = (S, pose = {}, face = 'smile', at = MX, ry = 0) => S.put(S.max, at[0], at[1], ry, pose, face);
  const maxSeat = (S, pose = {}, face = 'smile') => S.put(S.max, SEATS.max[0], SEATS.max[1], 0, { sit: true, ...REST, ...pose }, face, SITY(0.62) + 0.6);
  const lilySeat = (S, pose = {}, face = 'smile') => S.put(S.lily, SEATS.lily[0], SEATS.lily[1], 0, { sit: true, ...REST, ...pose }, face, SITY(0.74) + 0.6);
  const dogBed = (S, pose = {}, face = 'happy', ry = 0) => S.pet(S.dog, DOGP[0], DOGP[1], ry, { lie: true, ...pose }, face, 0.22);
  const tickleLily = (S, T, face = 'grin', k = 1) => S.put(S.lily, LX[0], LX[1], -PI / 2, { armL: [-1.35 + wig(T, 27, 0.16) * k, 0, 0.3], armR: [-1.35 + wig(T + 0.2, 33, 0.16) * k, 0, -0.3], lean: 0.12 }, face);
  // the TICKLE-O-METER (2D): a function of time
  const meter = (fn) => ({ fn });

  // ===== 1. THE HOOK =====
  // Max tickles himself, deadpan: "..."
  const tCut1 = w('n01', 6) - 0.05;
  add(0, HOME, (T, t, u, S, C) => {
    home(S);
    maxStand(S, SELF(T), 'stare');
    lilySeat(S, { head: [0.05, -0.3, 0] }, 'neutral');
    dogBed(S, { ears: 0.4 }, 'bored', -0.4);
    S.say5(0, '...', S.headPos(S.max, 0.6).add(new THREE.Vector3(-1.3, 0.2, 0.4)), clamp((T - 0.7) / 0.15), 1.1);
    const h = S.headPos(S.max, 0);
    cam(C, T, u, [h.x + 0.4, h.y + 0.2, h.z + 8.6], [h.x + 0.3, h.y + 0.1, h.z + 7.6], [h.x, h.y - 0.6, h.z], null, 42, 0.01);
  }, { chip: 'EXPLAINED #14', meter: meter(() => 0.04) });
  // inside the giant head: the guesser already knows: "IT'S JUST ME"
  add(tCut1, DIO, (T, t, u, S, C) => {
    head(S);
    S.brain(T, { sig: 1, size: 0.9, dim: 1, guess: 1, gl: 1, face: 'calm', think: ['ME', clamp((T - w('n01', 7)) / 0.2)] });
    S.htag(0, '🔮 THE GUESSER', [0.3, 16.9, -3.9], clamp((T - tCut1 - 0.15) / 0.2), '#ffb050', 4.8);
    cam(C, T, u, H(16, 22, 26), H(14, 21, 22), H(0, 20.5, -1.5), null, 42, 0.01);
  }, { chip: 'EXPLAINED #14', meter: meter(() => 0.04) });

  // ===== THE STORY =====
  // 3. "Max said he was the most ticklish kid alive.": Max, chest out; Lily at the table, unconvinced
  add(ls('n02') - 0.1, HOME, (T, t, u, S, C) => {
    home(S);
    maxStand(S, { armL: [0.1, 0, -0.5], armR: [0.1, 0, 0.5], lean: -0.1, head: [-0.15, 0, 0] }, 'proud');
    lilySeat(S, { head: [0.05, -0.4, 0] }, T > w('n02', 6) ? 'stare' : 'neutral');
    dogBed(S, { ears: 0.4 }, 'happy', -0.4);
    cam(C, T, u, [MX[0] + 1.4, 4.4, MX[1] + 9.4], [MX[0] + 1.2, 4.2, MX[1] + 8.4], [MX[0] + 1.0, 2.7, MX[1]], null, 42, 0.008);
  }, { labels: [{ text: '🏆 MOST TICKLISH KID ALIVE?', x: 0.5, y: 0.14, t0: w('n02', 5), color: '#ffe11f' }] });
  // 4. "Watch! I'm SUPER ticklish!" ... he tickles himself... nothing
  const tSelf = le('m1') + 0.1;
  add(ls('m1') - 0.1, HOME, (T, t, u, S, C) => {
    home(S);
    const go = T > tSelf;
    maxStand(S, go ? SELF(T) : { armL: [-0.3, 0, -0.3], armR: [0.1, 0, 2.6 + 0.15 * Math.sin(T * 12)], head: [-0.1, 0.15, 0] }, go ? (T > tSelf + 0.5 ? 'stare' : 'hugeGrin') : talk(T, 'm1', 'hugeGrin', 'grin'));
    lilySeat(S, { head: [0.05, -0.4, 0] }, 'stare');
    dogBed(S, { ears: 0.6 }, 'happy', -0.4);
    const h = S.headPos(S.max, 0);
    cam(C, T, u, [h.x + 0.8, h.y + 0.3, h.z + 8.4], [h.x + 0.5, h.y + 0.2, h.z + 7.6], [h.x, h.y - 0.6, h.z], null, 42, 0.008);
  }, { meter: meter((T) => (T > tSelf ? 0.05 + 0.03 * Math.sin(T * 9) : 0)), meterT0: tSelf });
  // 5. "Huh? ...Nothing.": confused; "?" then "..."
  add(ls('m2') - 0.05, HOME, (T, t, u, S, C) => {
    home(S);
    const stop = T > w('m2', 1) - 0.3;
    maxStand(S, stop ? { armL: [-0.5, 0, 0.3], armR: [-0.5, 0, -0.3], head: [0.25, 0, 0] } : { ...SELF(T, 0.6), head: [0.1, 0, 0.15] }, stop ? 'stare' : 'worried');
    S.say5(0, '?', S.headPos(S.max, 0.9).add(new THREE.Vector3(0.75, 0.3, 0.4)), clamp((T - w('m2', 0)) / 0.15), 0.85, 1 - clamp((T - w('m2', 1) + 0.3) / 0.15));
    S.say5(1, '...', S.headPos(S.max, 0.9).add(new THREE.Vector3(0.75, 0.3, 0.4)), clamp((T - w('m2', 1) + 0.2) / 0.15), 0.85);
    const h = S.headPos(S.max, 0);
    cam(C, T, u, [h.x + 0.3, h.y + 0.3, h.z + 5.8], [h.x + 0.2, h.y + 0.2, h.z + 5.2], [h.x - 0.2, h.y - 0.5, h.z], null, 42, 0.006);
  });
  // 6. "Let me try.": Lily walks over, wiggling her fingers
  const tWalk0 = ls('l1') - 0.2, tWalk1 = le('l1') + 0.1;
  add(ls('l1') - 0.15, HOME, (T, t, u, S, C) => {
    home(S);
    const k = smooth(tWalk0, tWalk1, T);
    const lx = lerp(LX[0] + 2.6, LX[0], k), lz = lerp(LX[1] - 2.2, LX[1], k);
    S.put(S.lily, lx, lz, -PI / 2 - 0.5 * (1 - k), { walk: k < 1 ? T * 7 : 0, walkAmp: 0.6 * (1 - k), armL: [-1.5 + wig(T, 24, 0.2), 0, 0.4], armR: [-1.5 + wig(T + 0.3, 28, 0.2), 0, -0.4] }, talk(T, 'l1', 'grin', 'smirk'));
    maxStand(S, { armL: [-0.3, 0, 0.1], armR: [-0.3, 0, -0.1], head: [0, -0.35, 0] }, 'nervous');
    dogBed(S, { ears: 0.8 }, 'happy', 0.3);
    cam(C, T, u, [MX[0] + 1.6, 4.8, MX[1] + 12.4], [MX[0] + 1.8, 4.6, MX[1] + 11.6], [MX[0] + 2.2, 2.7, MX[1]], null, 42, 0.008);
  });
  // 7. "Ha ha ha ha! STOP! Stop!": tickled! Max squirms and laughs; Pepper barks
  const tTick = ls('m3') - 0.05, tClose = w('m3', 3) - 0.2;
  add(tTick, HOME, (T, t, u, S, C) => {
    home(S);
    maxStand(S, LAUGHP(T), 'laugh');
    tickleLily(S, T, 'hugeGrin');
    S.pet(S.dog, DOGP[0] - 0.4, DOGP[1], -0.6, { sit: true, ears: 1, tail: Math.sin(T * 20) }, 'happy', 0.22);
    S.say5(0, 'HA HA!', S.headPos(S.max, 1.3).add(new THREE.Vector3(0.1, 0.2, 0.6)), clamp((T - tTick - 0.1) / 0.15), 1.2, 1, -0.1);
    S.say5(1, 'WOOF!', S.headPos(S.dog, 0.8).add(new THREE.Vector3(0.5, 0.9, 0.3)), clamp((T - w('m3', 1) - 0.2) / 0.15), 1.1, 1 - clamp((T - w('m3', 2) - 0.3) / 0.2));
    cam(C, T, u, [MX[0] - 3.4, 4.9, MX[1] + 10.4], [MX[0] - 3.0, 4.7, MX[1] + 9.6], [MX[0] + 1.3, 3.4, MX[1]], null, 42, 0.02);
  });
  add(tClose, HOME, (T, t, u, S, C) => {
    home(S);
    maxStand(S, LAUGHP(T, 1.2), 'laugh');
    tickleLily(S, T, 'hugeGrin');
    dogBed(S, { ears: 1 }, 'happy', 0.3);
    S.say5(0, 'STOP!', S.headPos(S.max, 0.3).add(new THREE.Vector3(0.95, 0.0, 0.5)), clamp((T - w('m3', 3)) / 0.15), 0.95, 1, 0.1);
    S.say5(1, 'HA!', S.headPos(S.max, -0.2).add(new THREE.Vector3(-1.15, -0.4, 0.6)), clamp((T - w('m3', 3) - 0.6) / 0.15), 0.85, 1, -0.15);
    const h = S.headPos(S.max, 0);
    cam(C, T, u, [h.x + 0.6, h.y + 0.1, h.z + 6.4], [h.x + 0.5, h.y + 0.05, h.z + 5.8], [h.x + 0.3, h.y - 0.35, h.z], null, 42, 0.035);
  }, { meter: meter((T) => 0.96 - 0.04 * Math.abs(Math.sin(T * 14))) });
  // 8. "So what's going on? Let's look inside his head.": Lily stops; Max catches his breath; a push into his head, a flash
  const tPush = w('n03', 6) - 0.1, tIn = w('n03', 8) + 0.2;
  add(ls('n03') - 0.1, HOME, (T, t, u, S, C) => {
    home(S);
    const k = smooth(ls('n03'), ls('n03') + 0.6, T);
    maxStand(S, LAUGHP(T, 0.25 * (1 - k)), k < 0.6 ? 'laugh' : 'dizzy');
    S.put(S.lily, LX[0] + 0.4, LX[1], -PI / 2, { armL: [-0.2, 0, 0.1], armR: [-0.2, 0, -0.1] }, 'smug');
    dogBed(S, { ears: 0.6 }, 'happy', 0.3);
    const h = S.headPos(S.max, 0), p = easeIn(smooth(tPush, tIn, T));
    cam(C, T, u, [lerp(h.x + 0.4, h.x, p), lerp(h.y + 0.2, h.y + 0.1, p), lerp(h.z + 6.6, h.z + 0.9, p)], null, [h.x, h.y - 0.6 * (1 - p), h.z], null, lerp(42, 30, p), 0.008);
  }, { flash: tIn });

  // ===== INSIDE THE GIANT HEAD =====
  // 9. "Every time you move, the back of your brain makes a guess: what will this feel like?"
  const tBack = w('n04', 5), tGuess = w('n04', 11);
  add(tIn, DIO, (T, t, u, S, C) => {
    head(S);
    const gl = smooth(tBack - 0.1, tBack + 0.3, T);
    S.brain(T, { sig: smooth(w('n04', 3) - 0.2, w('n04', 3) + 0.3, T), size: 1, dim: 0, guess: 0, gl, face: T > tGuess ? 'think' : 'calm', think: ['FEEL', clamp((T - tGuess) / 0.2)] });
    S.htag(0, '🔮 THE GUESSER', [0.3, 16.9, -3.9], clamp((T - tBack) / 0.2), '#ffb050', 4.8);
    cam(C, T, u, H(8, 19, 52), H(14, 21, 22), H(0, 18, 0), H(0, 20.5, -1.5), 42, 0.012, (k) => easeOut(clamp(k * 1.3)));
  }, { labels: [{ text: '⚡ FEELINGS FROM YOUR BODY', x: 0.5, y: 0.14, t0: w('n04', 3), until: tBack - 0.1, color: '#ff8ad0' }] });
  // 10. "Then it turns that feeling WAY down, so you don't jump at your own fingers.": the blue guesses shrink the signals
  const tDown = w('n05', 5);
  add(ls('n05') - 0.1, DIO, (T, t, u, S, C) => {
    head(S);
    const d = smooth(tDown - 0.4, w('n05', 6) + 0.2, T);
    S.brain(T, { sig: 1, size: 1, dim: d, guess: smooth(ls('n05'), ls('n05') + 0.4, T), gl: 1, face: d > 0.5 ? 'calm' : 'think', think: ['ME', clamp((T - w('n05', 10)) / 0.2)] });
    cam(C, T, u, H(14, 21, 22), H(12.5, 20.6, 19.5), H(0, 20.2, -1.5), null, 42, 0.008);
  }, { labels: [{ text: '🔉 TURNED WAY DOWN', x: 0.5, y: 0.3, t0: tDown, color: '#7ad8ff' }], meter: meter((T) => lerp(0.72, 0.07, smooth(tDown - 0.3, w('n05', 6) + 0.3, T))), meterT0: ls('n05') });
  // 11. "But it can't guess what someone ELSE's fingers will do.": no guesses; "???"
  add(ls('n06') - 0.1, DIO, (T, t, u, S, C) => {
    head(S);
    S.brain(T, { sig: 1, size: 1.1, dim: 0, guess: 0, gl: 0.5 + 0.5 * Math.abs(Math.sin(T * 6)), face: 'confused', think: ['???', clamp((T - w('n06', 5)) / 0.2)], shake: 0.15 });
    cam(C, T, u, H(15, 24, 21), H(13.5, 23, 19), H(0, 20.2, -1.5), null, 42, 0.01);
  }, { labels: [{ text: "🫵 SOMEONE ELSE'S FINGERS?", x: 0.5, y: 0.3, t0: w('n06', 5), color: '#ffffff' }], meter: meter((T) => 0.4 + 0.25 * smooth(ls('n06'), le('n06'), T)) });
  // 12. "So the feeling comes through... at FULL blast!": the signals swell, the head bursts out laughing and shakes
  const tBlast = w('n07', 7) - 0.05;
  add(ls('n07') - 0.1, DIO, (T, t, u, S, C) => {
    head(S);
    const b = smooth(tBlast - 0.1, tBlast + 0.15, T);
    S.brain(T, { sig: 1, size: lerp(1.2, 2.8, smooth(w('n07', 3), tBlast, T)), dim: 0, guess: 0, gl: 0.3, face: b > 0.5 ? 'laugh' : 'shock', blast: b, shake: b, jaw: 0.75 * b * (0.7 + 0.3 * Math.sin(T * 16)), shut: b > 0.5, rate: lerp(0.55, 1.2, b) });
    cam(C, T, u, H(10, 17, 40), H(12, 18, 46), H(0, 17, 0), null, 42, 0.012 + 0.25 * b);
  }, { meter: meter((T) => b14(T)), stamp: { t0: tBlast, text: 'HA HA HA!', color: '#ff7ab0', y: 0.36, hold: 1.0 } });
  const b14 = (T) => (T < tBlast ? lerp(0.6, 0.85, smooth(ls('n07'), tBlast, T)) : 1.0 - 0.03 * Math.abs(Math.sin(T * 15)));

  // ===== THE TICKLE ROBOT =====
  const labMax = (S, T, face = 'neutral', pose = {}) => S.put(S.max, ROBO[0], ROBO[1], 0, { sit: true, ...REST, ...pose }, face, SITY(0.62) + 0.6);
  // 13. "Scientists even built a tickle robot. You move a handle...": the lab, wide
  const tHandle = w('n08', 9) - 0.25;
  add(ls('n08') - 0.15, LAB, (T, t, u, S, C) => {
    lab(S);
    labMax(S, T, 'smile', { head: [0.2, 0, 0] });
    S.robo(T, 0, smooth(w('n08', 7), w('n08', 7) + 0.3, T));
    S.roboDelay('0.0 s');
    cam(C, T, u, Rb(2.5, 7.4, 16.5), Rb(1.4, 6.4, 13.0), Rb(-0.2, 4.2, 0.5), Rb(-0.3, 4.4, 0.5), 42, 0.008);
  }, { labels: [{ text: '🤖 TICKLE ROBOT', x: 0.5, y: 0.14, t0: w('n08', 4), color: '#7aff8a' }] });
  // 14. "...and the robot tickles your other hand.": close on both hands: the handle, the sponge stroking his palm
  add(tHandle + 0.85, LAB, (T, t, u, S, C) => {
    lab(S);
    labMax(S, T, 'smile', { head: [0.45, 0, 0] });
    const r = S.robo(T, 0, 1);
    S.roboDelay('0.0 s');
    const c = r.left.clone().add(r.right).multiplyScalar(0.5);
    cam(C, T, u, Rb(c.x + 0.1, c.y + 2.6, c.z + 6.6), Rb(c.x + 0.1, c.y + 2.3, c.z + 6.0), Rb(c.x + 0.2, c.y + 0.4, c.z), null, 44, 0.006);
  }, { labels: [{ text: '🕹️ YOU MOVE THIS', x: 0.36, y: 0.3, t0: tHandle + 0.85, color: '#ffffff' }, { text: '🧽 IT TICKLES THIS', x: 0.64, y: 0.62, t0: w('n08', 13), color: '#ffe14a' }] });
  // 15. "With no delay, it barely tickled. But add a delay of just a fifth of a second, and it tickled WAY more."
  const tFifth = w('n09', 13), tMore = w('n09', 19) - 0.1;
  add(ls('n09') - 0.1, LAB, (T, t, u, S, C) => {
    lab(S);
    const on = T > tFifth, gig = T > tMore;
    labMax(S, T, gig ? 'laugh' : on ? 'nervousGrin' : 'stare', gig ? { lean: 0.1 * Math.sin(T * 9), head: [0.1, 0.12 * Math.sin(T * 8), 0] } : { head: [0.15, 0, 0] });
    S.robo(T, on ? 0.2 : 0, 1);
    S.roboDelay(on ? '0.2 s' : '0.0 s', on);
    if (gig) S.say5(0, 'HA!', S.headPos(S.max, 1.3).add(new THREE.Vector3(-0.8, 0.3, 0.4)), clamp((T - tMore) / 0.15), 1.1, 1, -0.12);
    cam(C, T, u, Rb(-0.6, 5.6, 13.0), Rb(-0.5, 5.4, 11.6), Rb(-0.9, 5.2, -2.0), null, 44, 0.008);
  }, { labels: [{ text: '⏱️ NO DELAY → 😐', x: 0.5, y: 0.3, t0: w('n09', 1), until: tFifth - 0.1, color: '#ffffff' }, { text: '⏱️ +⅕ SECOND → 🤣', x: 0.5, y: 0.3, t0: tFifth, color: '#ff8ad0' }],
    meter: meter((T) => (T < tFifth ? 0.12 + 0.02 * Math.sin(T * 9) : lerp(0.12, 0.88, smooth(tFifth + 0.3, tMore + 0.3, T)) - 0.03 * Math.abs(Math.sin(T * 13)))) });
  // 16. "Because now, the brain's guess comes too late.": back in the head: the guesses arrive after the signals passed
  add(ls('n10') - 0.1, DIO, (T, t, u, S, C) => {
    head(S);
    S.brain(T, { sig: 1, size: 1.7, dim: 0, guess: 1, late: 1, gl: 1, face: T > w('n10', 6) ? 'laugh' : 'shock', blast: 0.4 * smooth(w('n10', 6), w('n10', 7) + 0.3, T), shake: 0.4 * smooth(w('n10', 6), le('n10'), T), think: ['LATE', clamp((T - w('n10', 4)) / 0.2)] });
    cam(C, T, u, H(13, 20.5, 20.5), H(14.5, 21, 23), H(0, 20.2, -1.5), null, 42, 0.01);
  }, { labels: [{ text: '⏰ THE GUESS IS TOO LATE', x: 0.5, y: 0.3, t0: w('n10', 4), color: '#ffe11f' }], meter: meter((T) => lerp(0.5, 0.92, smooth(ls('n10'), w('n10', 7), T))) });

  // ===== THE TICKLE-TRON =====
  const tronCam = (C, T, u, a, b) => cam(C, T, u, a, b, [TRON[0] + 0.9, 4.0, TRON[1] - 0.6], null, 42, 0.008);
  // 17. "So Max built his own.": the Tickle-Tron 3000 on the table; Max, proud; Lily, unconvinced
  add(ls('n11') - 0.1, HOME, (T, t, u, S, C) => {
    home(S);
    S.tron(true, T, {});
    maxSeat(S, { armL: [-1.2, 0, 0.12], armR: [-1.1, 0, 0.55], head: [0.1, 0.35, 0] }, 'proud');
    lilySeat(S, { head: [0.05, -0.5, 0] }, 'stare');
    dogBed(S, { ears: 0.5 }, 'happy', -0.3);
    cam(C, T, u, [TRON[0] + 1.4, 6.0, TRON[1] + 10.4], [TRON[0] + 1.2, 5.6, TRON[1] + 9.2], [TRON[0] + 1.0, 3.9, TRON[1] - 0.8], null, 42, 0.008);
  }, { labels: [{ text: '🤖 TICKLE-TRON 3000', x: 0.5, y: 0.14, t0: w('n11', 2), color: '#ffb050' }] });
  // 18. "Tickle-Tron... ACTIVATE!": he slams the button; CLICK! BEEP!; the arm swings out to his side
  const tPress = w('m4', 1) + 0.12, tBeep = tPress + 0.35, tReach = tBeep + 0.3;
  add(ls('m4') - 0.1, HOME, (T, t, u, S, C) => {
    home(S);
    const pr = smooth(tPress - 0.12, tPress, T) * (1 - smooth(tPress + 0.2, tPress + 0.4, T));
    const live = smooth(tBeep - 0.05, tBeep + 0.1, T), reach = easeOut(smooth(tReach, tReach + 0.5, T));
    S.tron(true, T, { press: pr, live, reach, wig: T > tReach + 0.5 ? 1 : 0 });
    const up = T < tPress - 0.12;
    maxSeat(S, up ? { armR: [-1.2, 0, -0.12], armL: [-2.7, 0, -0.35], head: [0, -0.3, 0] } : { armR: [-1.2, 0, -0.12], armL: [lerp(-1.75, -1.4, pr), 0, -0.62], head: [0.2, -0.3, 0] }, T > tReach + 0.6 ? 'nervousGrin' : talk(T, 'm4', 'yell', 'hugeGrin'));
    lilySeat(S, { head: [0.05, -0.5, 0] }, 'stare');
    S.say5(0, 'CLICK!', new THREE.Vector3(TRON[0] - 0.2, TTOP + 2.3, TRON[1] + 1.0), clamp((T - tPress) / 0.08), 1.1, 1 - clamp((T - tPress - 0.4) / 0.2), -0.15);
    S.say5(1, 'BEEP!', new THREE.Vector3(TRON[0] - 0.6, TTOP + 2.0, TRON[1] + 1.0), clamp((T - tBeep) / 0.08), 1.0, 1 - clamp((T - tBeep - 0.6) / 0.2), 0.12);
    cam(C, T, u, [TRON[0] + 1.2, 5.8, TRON[1] + 9.4], [TRON[0] + 1.1, 5.5, TRON[1] + 8.6], [TRON[0] + 0.9, 4.2, TRON[1] - 0.8], null, 42, 0.008);
  });
  // 19. "Ha ha ha! It works! It WORKS! Okay, turn it off! TURN IT OFF!": the feather won't stop
  const tPanic = w('m5', 5) - 0.1;
  add(ls('m5') - 0.1, HOME, (T, t, u, S, C) => {
    home(S);
    S.tron(true, T, { live: 1, reach: 1, wig: 1 });
    maxSeat(S, { ...LAUGHP(T, 0.8), lean: 0.08 * Math.sin(T * 7) - 0.1 }, 'laugh');
    lilySeat(S, { head: [0.05, -0.5, 0] }, 'smirk');
    S.say5(0, 'HA HA!', S.headPos(S.max, 1.1).add(new THREE.Vector3(0.6, 0.2, 0.6)), clamp((T - ls('m5')) / 0.15), 1.15, 1 - clamp((T - tPanic) / 0.15), 0.1);
    S.say5(1, 'OFF!', S.headPos(S.max, 1.35).add(new THREE.Vector3(0.1, 0.1, 0.4)), clamp((T - w('m5', 9)) / 0.15), 0.95, 1, -0.06);
    const h = S.headPos(S.max, 0);
    const k = smooth(tPanic - 0.2, tPanic + 0.3, T);
    cam(C, T, u, [lerp(TRON[0] + 2.6, h.x + 0.2, k), lerp(5.4, h.y + 0.6, k), lerp(TRON[1] + 8.4, h.z + 6.8, k)], null, [lerp(TRON[0] + 1.5, h.x - 0.4, k), lerp(4.0, h.y - 0.4, k), lerp(TRON[1] - 0.8, h.z, k)], null, 42, 0.03);
  }, { meter: meter(() => 0.97), meterT0: ls('m5'), meterUntil: tPanic });
  // 20. "Nope.": Lily holds up the remote, smug; Max still laughing beside her; the end card
  END = le('l2') + 0.25;
  add(ls('l2') - 0.1, HOME, (T, t, u, S, C, fx) => {
    home(S);
    S.tron(true, T, { live: 1, reach: 1, wig: 1 });
    maxSeat(S, LAUGHP(T, 0.6), 'laugh');
    lilySeat(S, { armL: [-0.4, 0, -2.3], armR: [-1.2, 0, -0.12], head: [0.05, -0.25, 0.1] }, talk(T, 'l2', 'smug', 'smug'));
    S.remote(S.hand(S.lily, false, 2.0).add(new THREE.Vector3(0, 0.35, 0.1)));
    S.say5(0, 'NOPE.', S.headPos(S.lily, 1.5).add(new THREE.Vector3(0.3, 0.2, 0.4)), clamp((T - w('l2', 0)) / 0.15), 1.4, 1, 0.08);
    fx.fade = 0.45 * smooth(END, END + 0.6, T);
    cam(C, T, u, [SEATS.lily[0] - 0.6, 5.0, SEATS.lily[1] + 8.6], [SEATS.lily[0] - 0.7, 5.2, SEATS.lily[1] + 10.0], [SEATS.lily[0] - 0.6, 4.6, SEATS.lily[1] + 0.4], null, 42, 0.008);
  }, { card: true });
  return { shots };
}

// ================= 2D: labels, stamps, the TICKLE-O-METER, the end card =================
const FONT = (px) => `900 ${px}px Montserrat, 'Noto Color Emoji'`;
function pill(ctx, text, cx, cy, size, color, age) {
  const s = age < 0.08 ? 0.6 + 0.6 * (age / 0.08) : age < 0.18 ? 1.2 - 0.2 * ((age - 0.08) / 0.1) : 1;
  ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s);
  ctx.font = FONT(size); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  let tw = ctx.measureText(text).width;
  const maxW = 920; if (tw + size * 1.2 > maxW) { size = Math.floor(size * (maxW - size * 1.2) / tw); ctx.font = FONT(size); tw = ctx.measureText(text).width; }
  const ph = size * 1.5, pw = tw + size * 1.2;
  ctx.fillStyle = 'rgba(10,18,36,0.8)';
  ctx.beginPath(); ctx.roundRect(-pw / 2, -ph / 2, pw, ph, ph / 2); ctx.fill();
  ctx.lineWidth = size * 0.08; ctx.strokeStyle = color; ctx.stroke();
  ctx.fillStyle = color; ctx.fillText(text, 0, size * 0.05);
  ctx.restore();
}
function bigText(ctx, text, x, y, px, color, maxW) {
  ctx.font = FONT(px);
  const tw = ctx.measureText(text).width;
  if (tw > maxW) { px = Math.floor(px * maxW / tw); ctx.font = FONT(px); }
  ctx.lineJoin = 'round'; ctx.lineWidth = px * 0.2; ctx.strokeStyle = '#000'; ctx.strokeText(text, x, y);
  ctx.fillStyle = color; ctx.fillText(text, x, y);
}
// the TICKLE-O-METER: a half-dial from green (nothing) to red (full blast), a needle, a face
function gauge(ctx, W, H, T, v, a) {
  const cx = W * 0.5, cy = H * 0.215, R = W * 0.2;
  ctx.save(); ctx.globalAlpha = a; ctx.translate(cx, cy);
  ctx.fillStyle = 'rgba(12,18,40,0.88)'; ctx.beginPath(); ctx.roundRect(-R - 40, -R - 34, 2 * R + 80, R + 96, 36); ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = '#ffe11f'; ctx.stroke();
  const segs = 24; for (let i = 0; i < segs; i++) { const a0 = PI + (i / segs) * PI, a1 = PI + ((i + 1) / segs) * PI + 0.01, f = i / (segs - 1);
    ctx.strokeStyle = `hsl(${Math.round(120 - 120 * f)}, 85%, 55%)`; ctx.lineWidth = 30; ctx.beginPath(); ctx.arc(0, 0, R - 18, a0, a1); ctx.stroke(); }
  const an = PI + clamp(v) * PI;
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(an) * (R - 30), Math.sin(an) * (R - 30)); ctx.stroke();
  ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(0, 0, 14, 0, PI * 2); ctx.fill();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = FONT(54); ctx.fillText(v < 0.2 ? '😐' : v < 0.5 ? '🙂' : v < 0.85 ? '😆' : '🤣', 0, -R * 0.42);
  bigText(ctx, 'TICKLE-O-METER', 0, 44, 44, v > 0.85 ? '#ff7ab0' : '#ffe11f', 2 * R + 40);
  ctx.restore();
}
export function overlay(ctx, T, W, H, i) {
  const x = EXTRA[i];
  if (!x) return;
  if (x.flash !== undefined) { const a = 1 - Math.abs(T - x.flash) / 0.25; if (a > 0) { ctx.save(); ctx.globalAlpha = clamp(a) * 0.9; ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, W, H); ctx.restore(); } }
  if (x.chip) pill(ctx, '😆 ' + x.chip, W / 2, H * 0.06, 50, '#ffb050', T);
  if (x.meter && T >= (x.meterT0 ?? -1) && T < (x.meterUntil ?? 1e9)) gauge(ctx, W, H, T, x.meter.fn(T), x.meterT0 !== undefined ? clamp((T - x.meterT0) / 0.2) : 1);
  if (x.labels) for (const l of x.labels) {
    if (T < l.t0 || (l.until && T > l.until)) continue;
    pill(ctx, l.text, W * l.x, H * l.y, 58, l.color || '#ffffff', T - l.t0);
  }
  if (x.stamp && T >= x.stamp.t0) {
    const a = T - x.stamp.t0, hold = x.stamp.hold ?? 1.2, s = a < 0.1 ? 2.2 - 1.2 * (a / 0.1) : 1, op = 1 - clamp((a - hold) / 0.3);
    if (op > 0) {
      ctx.save(); ctx.globalAlpha = op; ctx.translate(W / 2, H * x.stamp.y); ctx.rotate(-0.06); ctx.scale(s, s);
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      bigText(ctx, x.stamp.text, 0, 0, 160, x.stamp.color, W * 0.9);
      ctx.restore();
    }
  }
  if (x.card) {
    const a = clamp((T - END) / 0.35);
    ctx.save(); ctx.globalAlpha = a; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    bigText(ctx, '😆 EXPLAINED #14', W / 2, H * 0.3, 84, '#ffb050', W * 0.86);
    bigText(ctx, "WHY CAN'T YOU", W / 2, H * 0.39, 84, '#ffffff', W * 0.88);
    bigText(ctx, 'TICKLE YOURSELF?', W / 2, H * 0.47, 104, '#ffe11f', W * 0.9);
    pill(ctx, 'FOLLOW FOR #15 👆', W / 2, H * 0.58, 60, '#ffffff', 1);
    ctx.restore();
  }
}
