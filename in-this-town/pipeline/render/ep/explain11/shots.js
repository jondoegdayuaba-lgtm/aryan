// Shot list for "Explained #11: Why do you get goosebumps?". The hook: a giant block of skin whose hairs spring up ("your
// body trying to puff up fur you don't even have"). Max runs out into the snow in a T-shirt; his arms go bumpy ("Brrr! Why
// is my arm all bumpy?"). Zoom in: every hair grows from a tiny pocket and has its own tiny muscle; the cold sends a message
// down the nerve and they all squeeze at once; each pulls its hair up and the skin bunches into a bump: a goosebump, like a
// plucked goose ("Ewww!"). For a furry animal it's a superpower: Ginger the cat fluffs up and traps warm air like a puffy
// jacket; when Pepper gives her a fright she puffs up twice as big. Our hairs are too thin to help: it's a leftover from
// when we were much, much hairier (Max grows a big orange fur coat). A surprise or a favourite song does it too. "I'm
// puffing up my invisible fur!"
import * as THREE from 'three';
import { lerp, lerpV, ease, easeOut, easeIn, smooth, clamp, noise1 } from '/src/lib.js';
import { makeHome, TABLE, TTOP, SEATS, DADP, DOGP, SKIN, TOPY, FRONT, HX, HZ, YARD } from './sets.js';

export const makers = { home: () => makeHome() };
export const captionStyle = { size: 96, weight: 900, stroke: 0.16, shadow: 0.5, y: 0.73, color: '#ffffff', voiceColor: '#ffe11f', voiceScale: 1.2 };
export const style = { roblox: true };

const EXTRA = [];
let END = 0;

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
  const SNOW = { exposure: 1.0, bloom: [0.3, 0.5, 0.88], vignette: 0.32, sat: 1.08 };
  const DIO = { exposure: 1.0, bloom: [0.55, 0.5, 0.78], vignette: 0.42, sat: 1.15 };
  const K_ = (x, y, z) => [SKIN[0] + x, y, SKIN[1] + z];            // in the skin diorama
  const Yd = (x, y, z) => [YARD[0] + x, y, YARD[1] + z];            // in the yard
  const talk = (T, id, open = 'yell', shut = 'smile') => { const l = line(id); if (T < l.s || T > l.e) return shut; return l.words.some((q) => T >= q.s && T <= q.e + 0.04) && Math.sin(T * 26) > -0.3 ? open : shut; };
  const home = (S, where = null) => { S.reset(); S.cat.root.scale.setScalar(0.5); S.show(where); };
  const dio = (S) => { home(S, 'skin'); S.light('dio'); };
  const yard = (S) => { home(S, 'yard'); S.sunAt(YARD[0], YARD[1] + 8, 0.6); };

  // ----- the kitchen table (as in #10) -----
  const SITY = (sc) => 2.475 - 2 * sc + 0.1;
  const REST = { armL: [-1.2, 0, 0.12], armR: [-1.2, 0, -0.12] };
  const maxSeat = (S, pose = {}, face = 'smile') => S.put(S.max, SEATS.max[0], SEATS.max[1], 0, { sit: true, ...REST, ...pose }, face, SITY(0.62) + 0.6);
  const lilySeat = (S, pose = {}, face = 'smile') => S.put(S.lily, SEATS.lily[0], SEATS.lily[1], 0, { sit: true, ...REST, ...pose }, face, SITY(0.74) + 0.6);
  const DREST = { armL: [-0.25, 0, 0.12], armR: [-0.25, 0, -0.12] };
  const dadAt = (S, pose = {}, face = 'smile') => S.put(S.dad, DADP[0], DADP[1], 0, { ...DREST, ...pose }, face);
  const dogBed = (S, pose = {}, face = 'happy', ry = 0) => S.pet(S.dog, DOGP[0], DOGP[1], ry, { lie: true, ...pose }, face, 0.22);
  const MAXH = [SEATS.max[0], 4.9, SEATS.max[1]];
  // ----- the yard -----
  const MX = Yd(0.6, 0, 11);        // where Max stands in the snow
  const SHIVER = (T, k = 1) => ({ armL: [-0.55, 0, 0.95], armR: [-0.55, 0, -0.95], lean: 0.06 * k, head: [0.12, 0.05 * Math.sin(T * 50) * k, 0.04 * Math.sin(T * 47) * k] });
  const maxYard = (S, T, pose = {}, face = 'worried', at = MX, ry = 0) => S.put(S.max, at[0] + 0.04 * Math.sin(T * 55) * (pose.shiver ?? 0), at[2], ry, pose, face);
  const CAT = Yd(-7.5, 0, 13.5);
  // the hairs standing up: one value, or a wave across the columns
  const wave = (T, t0, d = 0.5, spread = 0.12) => (i, h) => clamp((T - t0 - HX.indexOf(h.x) * spread - HZ.indexOf(h.z) * 0.04) / d);

  // 1. "Goosebumps...": Max's bare arm in the snow; the bumps pop up all over it
  const ARM = { armR: [-1.45, 0.3, -1.05], armL: [-0.55, 0, 0.95], head: [0.3, -0.35, 0], shiver: 0.3 };
  const tPop = w('n01', 0) - 0.05, tCut = w('n01', 4) - 0.1;
  add(0, SNOW, (T, t, u, S, C) => {
    yard(S); S.snow(1, T, Yd(1, 6, 12), 8, 10, 0.28);
    maxYard(S, T, ARM, 'shock');
    S.maxBumps(clamp((T - tPop) / 0.5));
    const h = S.hand(S.max, true, 1.2);
    cam(C, T, u, [h.x + 0.9, h.y + 0.7, h.z + 3.4], [h.x + 0.6, h.y + 0.5, h.z + 2.6], [h.x - 0.5, h.y + 0.3, h.z], null, 38, 0.012);
  }, { chip: 'EXPLAINED #11' });
  // ...and "...trying to puff up fur you don't even have.": the giant skin; the hairs spring up
  const tPuff = w('n01', 6) - 0.05;
  add(tCut, DIO, (T, t, u, S, C) => {
    dio(S);
    S.skin.set(T, { up: wave(T, tPuff, 0.35, 0.06), cold: 0.8, flex: smooth(tPuff - 0.1, tPuff + 0.2, T) * (1 - smooth(tPuff + 0.8, tPuff + 1.4, T)) });
    cam(C, T, u, K_(10, 30, 50), K_(6, 25, 42), K_(0, 8, 0), K_(0, 9, 2), 44, 0.02, easeOut);
  }, { chip: 'EXPLAINED #11', labels: [{ text: '🤯 FUR YOU DON\'T HAVE?!', x: 0.5, y: 0.14, t0: w('n01', 8), color: '#ffe11f' }] });

  // 2. "Max ran outside in just a T-shirt. In the snow.": out of the back door into the snow; he stops dead
  const tRun = ls('n02') - 0.1, tStop = w('n02', 7) - 0.1;
  add(tRun, SNOW, (T, t, u, S, C) => {
    yard(S); S.snow(1, T, Yd(1, 7, 8), 16, 16);
    const k = clamp((T - tRun) / (tStop - tRun)), z = lerp(YARD[1] + 1.4, MX[2], easeOut(k)), runs = T < tStop;
    const cold = smooth(tStop, tStop + 0.3, T);
    maxYard(S, T, runs ? { walk: T * 13, walkAmp: 1.1, armL: [-0.2, 0, 0.1], armR: [0.2, 0, -0.1], lean: 0.12 } : { ...SHIVER(T, cold), shiver: cold }, runs ? 'hugeGrin' : (cold > 0.5 ? 'shock' : 'hugeGrin'), [MX[0], 0, z]);
    S.maxBumps(smooth(tStop + 0.2, tStop + 0.6, T));
    cam(C, T, u, Yd(4.0, 4.6, 30), Yd(2.6, 4.0, 24), Yd(0.4, 5.0, 4), Yd(0.6, 3.4, 10), 44, 0.012);
  }, { labels: [{ text: '👕 JUST A T-SHIRT', x: 0.5, y: 0.14, t0: w('n02', 4), until: w('n02', 7) - 0.05, color: '#ffffff' }, { text: '❄️ IN THE SNOW', x: 0.5, y: 0.14, t0: w('n02', 7), color: '#9fe8ff' }] });
  // 3. "Brrr!": hugging himself, shaking
  add(ls('m1') - 0.1, SNOW, (T, t, u, S, C) => {
    yard(S); S.snow(1, T, Yd(1, 6, 14), 10, 12, 0.3);
    maxYard(S, T, { ...SHIVER(T), shiver: 1 }, talk(T, 'm1', 'gasp', 'nervous'));
    S.maxBumps(1);
    S.say2(0, 'BRRR!', S.headPos(S.max, 2.0).add(new THREE.Vector3(0.45, 0, 0)), clamp((T - w('m1', 0)) / 0.2), 1.15);
    cam(C, T, u, Yd(1.4, 4.6, 18.4), Yd(1.2, 4.4, 17.2), Yd(0.6, 3.9, 11), null, 40, 0.02);
  });
  // 4. "Why is my arm all bumpy?": he holds his arm up and stares at it: bumps all over
  const tArm = w('m1', 1) - 0.1;
  add(tArm, SNOW, (T, t, u, S, C) => {
    yard(S); S.snow(1, T, Yd(1, 6, 12), 8, 10, 0.28);
    const up = easeOut(clamp((T - tArm) / 0.35));
    maxYard(S, T, { armR: [lerp(-0.55, -1.45, up), lerp(0, 0.3, up), lerp(-0.95, -1.05, up)], armL: [-0.55, 0, 0.95], head: [0.3, -0.35 * up, 0], shiver: 0.4 }, talk(T, 'm1', 'gasp', 'worried'));
    S.maxBumps(1);
    const h = S.hand(S.max, true, 1.2);
    S.say2(1, '?', S.headPos(S.max, 1.7).add(new THREE.Vector3(-0.2, 0, 0)), clamp((T - w('m1', 6)) / 0.2), 0.75);
    cam(C, T, u, [h.x + 1.0, h.y + 0.9, h.z + 4.6], [h.x + 0.8, h.y + 0.6, h.z + 3.6], [h.x - 0.6, h.y + 0.4, h.z], null, 40, 0.01);
  }, { labels: [{ text: '🤔 BUMPY?!', x: 0.5, y: 0.14, t0: w('m1', 6), color: '#ffe11f' }] });
  // 5. "Let's zoom in.": rush in on his arm
  const tZoom = w('n03', 1);
  add(ls('n03') - 0.1, SNOW, (T, t, u, S, C, fx) => {
    yard(S); S.snow(0.8, T, Yd(1, 6, 12), 8, 10, 0.25);
    maxYard(S, T, { ...ARM, shiver: 0.2 }, 'worried');
    S.maxBumps(1);
    const h = S.hand(S.max, true, 1.2), z = easeIn(clamp((T - tZoom) / 0.75));
    fx.flash = smooth(le('n03') - 0.15, le('n03') + 0.05, T) * 0.9;
    cam(C, T, u, [h.x + lerp(0.8, 0.2, z), h.y + lerp(0.6, 0.15, z), h.z + lerp(3.6, 0.6, z)], null, [h.x - 0.6, h.y + 0.35, h.z], [h.x - 0.1, h.y + 0.1, h.z], lerp(40, 30, z), 0.01, (k) => k);
  }, { labels: [{ text: '🔬 ZOOM IN', x: 0.5, y: 0.14, t0: tZoom, color: '#9fe8ff' }] });

  // ----- inside the skin -----
  // 6. "Every hair on your skin grows out of a tiny pocket.": the block; the HAIR and POCKET tags
  const tHair = w('n04', 1), tPocket = w('n04', 10);
  add(ls('n04') - 0.1, DIO, (T, t, u, S, C) => {
    dio(S);
    const pulse = 0.6 + 0.4 * Math.sin(T * 10);
    S.skin.set(T, { up: 0, hairGlow: smooth(tHair - 0.05, tHair + 0.2, T) * (1 - smooth(tPocket - 0.3, tPocket - 0.1, T)) * pulse, pocketGlow: smooth(tPocket - 0.05, tPocket + 0.2, T) * pulse, focus: 2 });
    cam(C, T, u, K_(9, 24, 50), K_(1.5, 10.5, 34), K_(0, 9, 2), K_(0.4, 8.6, FRONT), 42, 0.012);
  }, { labels: [{ text: '🔬 INSIDE YOUR SKIN', x: 0.5, y: 0.14, t0: ls('n04'), until: tPocket - 0.05, color: '#9fe8ff' }, { text: '👖 A TINY POCKET', x: 0.5, y: 0.14, t0: tPocket, color: '#ffb0b8' }] });
  // 7. "And every single hair has its own tiny muscle.": in close; the muscle glows
  const tMus = w('n05', 8);
  add(ls('n05') - 0.1, DIO, (T, t, u, S, C) => {
    dio(S);
    const fl = smooth(tMus - 0.1, tMus + 0.2, T);
    S.skin.set(T, { up: (i) => (i === 2 ? 0.12 * fl * (0.5 + 0.5 * Math.sin(T * 9)) : 0), flex: fl * (0.5 + 0.5 * Math.sin(T * 9)), pocketGlow: 0.5 * (1 - smooth(w('n05', 3), w('n05', 3) + 0.3, T)), focus: 2 });
    cam(C, T, u, K_(1.0, 9.6, 33), K_(1.2, 9.0, 29), K_(0.6, 8.4, FRONT), K_(0.8, 8.0, FRONT), 42, 0.01);
  }, { labels: [{ text: '☝️ EVERY SINGLE HAIR', x: 0.5, y: 0.14, t0: w('n05', 1), until: tMus - 0.05, color: '#ffffff' }, { text: '💪 ITS OWN MUSCLE', x: 0.5, y: 0.14, t0: tMus, color: '#ff8a8a' }] });
  // 8. "When you get cold, your brain sends a message, and they all squeeze at once.": snow; the signal; SQUEEZE
  const tCold = w('n06', 3), tMsg = w('n06', 6) - 0.1, tSq = w('n06', 12) - 0.05;
  add(ls('n06') - 0.1, DIO, (T, t, u, S, C, fx) => {
    dio(S);
    const sgl = clamp((T - tMsg) / (tSq - tMsg));
    S.skin.set(T, { up: wave(T, tSq, 0.3, 0.05), cold: smooth(tCold - 0.2, tCold + 0.3, T), nerve: smooth(tMsg - 0.1, tMsg + 0.2, T) * (1 - 0.6 * smooth(tSq + 0.3, tSq + 0.8, T)),
      signal: T > tMsg - 0.05 && T < tSq + 0.05 ? sgl : null, flex: smooth(tSq - 0.05, tSq + 0.15, T) * (1 - 0.5 * smooth(tSq + 0.6, tSq + 1.0, T)), focus: 2 });
    const sh = 0.01 + 0.1 * smooth(tSq - 0.05, tSq + 0.05, T) * (1 - smooth(tSq + 0.3, tSq + 0.6, T));
    cam(C, T, u, K_(0, 15, 50), K_(0, 14, 45), K_(0, 8.0, FRONT - 2), null, 44, sh);
  }, { labels: [{ text: '🥶 COLD!', x: 0.5, y: 0.14, t0: tCold, until: tMsg - 0.05, color: '#9fe8ff' }, { text: '🧠 ➜ 📩 MESSAGE', x: 0.5, y: 0.14, t0: tMsg, until: tSq - 0.05, color: '#ffe14a' },
    { text: '💥 ALL SQUEEZE AT ONCE!', x: 0.5, y: 0.14, t0: tSq, color: '#ff8a8a' }] });
  // 9. "Each muscle pulls its hair straight up, and the skin around it bunches into a bump.": slow, on one hair
  const tPull = w('n07', 2), tBunch = w('n07', 12) - 0.1;
  add(ls('n07') - 0.1, DIO, (T, t, u, S, C) => {
    dio(S);
    const k = smooth(tPull - 0.1, w('n07', 6) + 0.2, T), b = smooth(tBunch - 0.1, w('n07', 15) + 0.1, T);
    S.skin.set(T, { up: (i) => (i === 2 ? k * 0.75 + 0.25 * b : k * 0.6), flex: k, hairGlow: smooth(w('n07', 3), w('n07', 4), T) * (1 - smooth(tBunch - 0.2, tBunch, T)) * 0.7, focus: 2 });
    // the bumps only rise at "bunches"
    for (const h of S.skin.hairs) h.bump.scale.set(1 + 0.25 * b, Math.max(0.02, 0.85 * b), 1 + 0.25 * b);
    cam(C, T, u, K_(1.8, 11.0, 32), K_(1.2, 11.6, 29), K_(0.6, 9.4, FRONT), K_(0.4, 10.8, FRONT), 42, 0.01);
  }, { labels: [{ text: '⬆️ HAIR STRAIGHT UP', x: 0.5, y: 0.14, t0: w('n07', 5), until: tBunch - 0.05, color: '#ffd08a' }, { text: '🔴 SKIN BUNCHES UP', x: 0.5, y: 0.14, t0: tBunch, color: '#ffe11f' }] });
  // 10. "That's a goosebump. It looks just like the skin of a plucked goose.": high over the whole field of bumps
  add(ls('n08') - 0.1, DIO, (T, t, u, S, C) => {
    dio(S);
    S.skin.set(T, { up: 1, focus: 2 });
    cam(C, T, u, K_(-12, 30, 44), K_(-5, 36, 36), K_(0, 9, 0), K_(1, 9, -1), 42, 0.012);
  }, { stamp: { text: 'GOOSEBUMP!', t0: w('n08', 2), hold: 1.0, y: 0.25, color: '#ffe11f' }, labels: [{ text: '🪿 LIKE A PLUCKED GOOSE', x: 0.5, y: 0.14, t0: w('n08', 11), color: '#ffffff' }] });
  // 11. "Ewww!": Lily in the doorway, in her coat
  add(ls('l1') - 0.15, SNOW, (T, t, u, S, C) => {
    yard(S); S.snow(0.9, T, Yd(0, 6, 6), 8, 10, 0.25);
    const rec = easeOut(clamp((T - w('l1', 0) + 0.05) / 0.25));
    S.put(S.lily, YARD[0] - 0.2, YARD[1] + 1.6, 0.15, { armL: [lerp(-0.2, -1.9, rec), 0, lerp(0.1, -0.5, rec)], armR: [lerp(-0.2, -1.9, rec), 0, lerp(-0.1, 0.5, rec)], lean: -0.12 * rec, head: [-0.1 * rec, 0, 0.12 * Math.sin(T * 14) * rec] }, rec > 0.3 ? 'scream' : 'smile');
    S.say2(0, 'EWW!', S.headPos(S.lily, 1.9).add(new THREE.Vector3(0.4, 0, 0)), clamp((T - w('l1', 0)) / 0.2), 1.0);
    cam(C, T, u, Yd(0.4, 4.1, 9.0), Yd(0.3, 4.0, 8.3), Yd(-0.2, 3.6, 1.6), null, 40, 0.012);
  });

  // ----- Ginger the cat -----
  const catSit = (S, T, pose = {}, face = 'happy', at = CAT, ry = 0.5) => S.pet(S.cat, at[0], at[2], ry, { sit: true, ...pose }, face, at[1]);
  // 12. "For a furry animal, this is a superpower.": Ginger in the snow, fur flat
  add(ls('n09') - 0.1, SNOW, (T, t, u, S, C) => {
    yard(S); S.snow(1, T, [CAT[0] + 2, 4, CAT[2] + 3], 6, 8, 0.22);
    catSit(S, T, { tail: 0, wag: Math.sin(T * 1.5) * 0.6, head: [0, 0.2 * Math.sin(T * 0.8), 0] }, 'happy');
    S.catFluff(0, 0, T);
    cam(C, T, u, [CAT[0] + 3.4, 2.4, CAT[2] + 7.4], [CAT[0] + 2.6, 2.0, CAT[2] + 5.6], [CAT[0], 1.2, CAT[2]], null, 40, 0.01);
  }, { labels: [{ text: '🐱 FURRY ANIMAL', x: 0.5, y: 0.14, t0: w('n09', 2), until: w('n09', 7) - 0.05, color: '#ffd08a' }, { text: '🦸 SUPERPOWER', x: 0.5, y: 0.14, t0: w('n09', 7), color: '#ffe11f' }] });
  // 13. "Fluffed-up fur traps warm air next to the skin, like a puffy jacket.": she fluffs up; a warm glow in her fur
  const tFluff = w('n10', 0), tWarm = w('n10', 3) - 0.1, tJack = w('n10', 11);
  add(ls('n10') - 0.1, SNOW, (T, t, u, S, C) => {
    yard(S); S.snow(1, T, [CAT[0] + 2, 4, CAT[2] + 3], 6, 8, 0.22);
    const f = easeOut(clamp((T - tFluff) / 0.5));
    catSit(S, T, { wag: Math.sin(T * 1.2) * 0.4 }, f > 0.5 ? 'happy' : 'neutral');
    S.catFluff(f, smooth(tWarm, tWarm + 0.6, T), T);
    cam(C, T, u, [CAT[0] + 3.2, 2.6, CAT[2] + 7.6], [CAT[0] + 2.6, 2.4, CAT[2] + 6.6], [CAT[0], 1.4, CAT[2]], null, 40, 0.01);
  }, { labels: [{ text: '🔥 WARM AIR TRAPPED', x: 0.5, y: 0.14, t0: tWarm, until: tJack - 0.05, color: '#ffb060' }, { text: '🧥 LIKE A PUFFY JACKET', x: 0.5, y: 0.14, t0: tJack, color: '#ffe11f' }] });
  // 14. "And when a cat gets a fright, it puffs up to look twice as big.": Pepper bursts out barking; Ginger doubles; Pepper backs off
  const tWoof = w('n11', 6) - 0.25, tBig = w('n11', 8) - 0.1, tBack = w('n11', 12);
  add(ls('n11') - 0.1, SNOW, (T, t, u, S, C, fx) => {
    yard(S); S.snow(0.8, T, Yd(-6, 4, 15), 8, 8, 0.25);
    const big = easeOut(clamp((T - tBig) / 0.25)), hop = Math.max(0, Math.sin(clamp((T - tBig + 0.05) / 0.35) * Math.PI)) * 0.9;
    catSit(S, T, { head: [0, -0.5 * big, 0], ears: 1 - big, earsBack: big }, big > 0.3 ? 'determined' : (T > tWoof ? 'shock' : 'happy'), [CAT[0], hop, CAT[2]], 1.15);
    S.cat.root.scale.setScalar(0.5 * (1 + 0.55 * big));
    S.catFluff(big, 0, T);
    // Pepper: out of the door, skids to a stop barking, then backs off
    const run = clamp((T - (tWoof - 0.7)) / 0.7), back = easeOut(clamp((T - tBack) / 0.6));
    const dx = lerp(0, -4.4, easeOut(run)) + 1.2 * back, dz = lerp(1.6, 11.6, easeOut(run)) - 2.6 * back;
    S.pet(S.dog, YARD[0] + dx, YARD[1] + dz, back > 0.05 ? -2.2 : -1.25, run < 1 ? { walk: T * 16, run: true } : back > 0.05 ? { walk: -T * 12 } : { head: [-0.2, 0, 0], ears: 1 }, back > 0.05 ? 'shock' : 'determined', 0);
    S.say2(0, 'WOOF!', new THREE.Vector3(YARD[0] + dx - 0.3, 2.9, YARD[1] + dz + 0.6), clamp((T - tWoof) / 0.18), 1.25, 1 - smooth(tBig, tBig + 0.2, T));
    S.say2(1, 'HISS!', new THREE.Vector3(CAT[0] + 0.5, 4.7, CAT[2] + 0.8), clamp((T - tBig) / 0.18), 1.35);
    const sh = 0.01 + 0.08 * smooth(tBig - 0.05, tBig + 0.05, T) * (1 - smooth(tBig + 0.3, tBig + 0.6, T));
    cam(C, T, u, Yd(-5.4, 3.6, 27.5), Yd(-5.6, 3.4, 26.5), Yd(-5.8, 2.0, 12.5), null, 42, sh);
  }, { labels: [{ text: '😱 A FRIGHT!', x: 0.5, y: 0.14, t0: w('n11', 6), until: tBig - 0.05, color: '#ffffff' }, { text: '😾 TWICE AS BIG!', x: 0.5, y: 0.14, t0: tBig + 0.1, color: '#ffb060' }] });

  // ----- back to Max -----
  // 15. "But humans lost most of our fur. Our hairs are too thin to help.": Max, bumpy and still freezing
  add(ls('n12') - 0.1, SNOW, (T, t, u, S, C) => {
    yard(S); S.snow(1, T, Yd(1, 6, 15), 10, 12, 0.3);
    maxYard(S, T, { ...SHIVER(T), shiver: 1 }, 'worried');
    S.maxBumps(1);
    S.say2(0, 'brrr...', S.headPos(S.max, 2.0).add(new THREE.Vector3(0.4, 0, 0)), clamp((T - w('n12', 7)) / 0.2), 1.0);
    cam(C, T, u, Yd(1.8, 4.6, 18.6), Yd(1.4, 4.3, 17), Yd(0.6, 3.6, 11), null, 40, 0.012);
  }, { labels: [{ text: '🧍 HUMANS: NOT MUCH FUR', x: 0.5, y: 0.14, t0: w('n12', 1), until: w('n12', 7) - 0.05, color: '#ffffff' }, { text: '🥶 TOO THIN TO HELP', x: 0.5, y: 0.14, t0: w('n12', 7), color: '#9fe8ff' }] });
  // 16. "So goosebumps are an old leftover, from when we were much, much hairier.": Max grows a big orange fur coat
  const tM1 = w('n13', 10), tM2 = w('n13', 11);
  add(ls('n13') - 0.1, SNOW, (T, t, u, S, C, fx) => {
    yard(S); S.snow(1, T, Yd(1, 6, 15), 10, 12, 0.3);
    const f = 0.5 * easeOut(clamp((T - tM1) / 0.3)) + 0.5 * easeOut(clamp((T - tM2) / 0.3));
    maxYard(S, T, f > 0.5 ? { armL: [-0.3, 0, 0.5], armR: [-0.3, 0, -0.5], head: [-0.1, 0.2 * Math.sin(T * 3), 0], shiver: 0 } : { ...SHIVER(T), shiver: 1 }, f > 0.5 ? 'hugeGrin' : 'worried');
    S.maxBumps(1 - f); S.maxFur(f);
    fx.flash = 0.35 * (smooth(tM1 - 0.05, tM1, T) * (1 - smooth(tM1 + 0.05, tM1 + 0.2, T)) + smooth(tM2 - 0.05, tM2, T) * (1 - smooth(tM2 + 0.05, tM2 + 0.2, T)));
    cam(C, T, u, Yd(1.8, 4.4, 22), Yd(1.2, 4.0, 18.5), Yd(0.6, 3.2, 11), null, 42, 0.012);
  }, { labels: [{ text: '🦴 AN OLD LEFTOVER', x: 0.5, y: 0.14, t0: w('n13', 5), until: tM1 - 0.05, color: '#ffffff' }, { text: '🦧 MUCH, MUCH HAIRIER', x: 0.5, y: 0.14, t0: tM1, color: '#ffb060' }] });

  // ----- the kitchen -----
  // 17. "That's why a big surprise, or your favourite song, can give you goosebumps too.": Lily jumps out; Dad's song
  const tSur = w('n14', 3) - 0.1, tSong = w('n14', 7) - 0.15, tGB = w('n14', 12);
  add(ls('n14') - 0.1, HOME, (T, t, u, S, C) => {
    home(S); S.speaker.visible = true;
    const jump = Math.max(0, Math.sin(clamp((T - tSur - 0.05) / 0.35) * Math.PI));
    const boo = smooth(tSur - 0.05, tSur + 0.1, T) * (1 - smooth(tSong - 0.2, tSong, T));
    maxSeat(S, T < tSong ? { armL: [-1.2 - 1.2 * jump, 0, 0.6 * jump], armR: [-1.2 - 1.2 * jump, 0, -0.6 * jump], lean: -0.1 * jump } : { armR: [-1.2, 0, -0.12], armL: [-1.2, 0, 0.12], head: [0, 0.25 * Math.sin(T * 6), 0.1 * Math.sin(T * 6)], lean: 0.05 * Math.sin(T * 6) },
      T < tSur ? 'smile' : T < tSong ? 'shock' : 'hugeGrin', SITY(0.62) + 0.6 + 0.4 * jump);
    const pop = easeOut(clamp((T - tSur + 0.12) / 0.2)) * (1 - smooth(tSong - 0.4, tSong - 0.1, T));
    S.put(S.lily, SEATS.max[0] - 2.1, SEATS.max[1] - 0.6, 0.35, { armL: [-2.6 * boo, 0, -0.5 * boo], armR: [-2.6 * boo, 0, 0.5 * boo], head: [0, 0, 0] }, boo > 0.3 ? 'hugeGrin' : 'grin', lerp(-3.4, 1.3, pop));
    S.lily.root.visible = pop > 0.02;
    dadAt(S, { armR: [T > tSong - 0.3 ? -1.4 : -0.25, 0, -0.2] }, T > tSong ? 'grin' : 'smile');
    dogBed(S, { ears: 0.6 }, 'happy', -0.2);
    S.notes(smooth(tSong, tSong + 0.3, T), T, [S.speaker.position.x, S.speaker.position.y + 1.3, S.speaker.position.z]);
    S.maxBumps(Math.max(smooth(tSur + 0.1, tSur + 0.3, T) * (1 - smooth(tSong - 0.4, tSong - 0.1, T)), smooth(tGB - 0.4, tGB, T)));
    S.say2(0, '!', S.headPos(S.max, 1.9), clamp((T - tSur) / 0.18), 1.0, 1 - smooth(tSong - 0.3, tSong - 0.1, T));
    cam(C, T, smooth(tSong - 0.3, tSong + 0.6, T), [5.8, 6.4, 12.0], [7.6, 6.4, 11.4], [5.2, 4.4, -1.0], [7.6, 4.6, -1.0], 44, 0.01);
  }, { labels: [{ text: '😲 A BIG SURPRISE', x: 0.5, y: 0.14, t0: w('n14', 3), until: tSong - 0.05, color: '#ffffff' }, { text: '🎵 YOUR FAVOURITE SONG', x: 0.5, y: 0.14, t0: tSong, color: '#ffe11f' }] });
  // 18. "So next time you get them...": Max looks down at his bumpy arm, thinking
  add(ls('n15') - 0.1, HOME, (T, t, u, S, C) => {
    home(S); S.speaker.visible = true;
    maxSeat(S, { armR: [-1.25, 0, -0.55], head: [0.4, -0.35, 0] }, 'stare');
    S.maxBumps(1);
    lilySeat(S, { head: [0.1, -0.5, 0] }, 'smile');
    cam(C, T, u, [MAXH[0] + 0.2, 5.8, 10.2], [MAXH[0] + 0.3, 5.5, 9.0], [MAXH[0] + 0.3, 4.1, MAXH[2]], null, 40, 0.008);
  }, { labels: [{ text: '🤔 NEXT TIME...', x: 0.5, y: 0.14, t0: w('n15', 1), color: '#ffffff' }] });
  // 19. "I'm puffing up my invisible fur!": Max jumps up and flexes; Lily cracks up; the end card
  END = le('m2') + 0.25;
  add(ls('m2') - 0.1, HOME, (T, t, u, S, C, fx) => {
    home(S); S.speaker.visible = true;
    const up = easeOut(clamp((T - ls('m2')) / 0.3)), lt = T > w('m2', 3);
    const MS = [SEATS.max[0] - 4.6, SEATS.max[1] + 2.6];
    S.put(S.max, MS[0], MS[1], 0.25, { armL: [lerp(-0.2, -1.6, up), 0, lerp(0.1, 1.45, up)], armR: [lerp(-0.2, -1.6, up), 0, lerp(-0.1, -1.45, up)], lean: -0.05, head: [-0.1, 0.12 * Math.sin(T * 3), 0] }, talk(T, 'm2', 'grin', 'proud'));
    S.maxBumps(1);
    const ghost = smooth(w('m2', 4) - 0.1, w('m2', 4) + 0.15, T); S.maxFur(ghost, 0.45 * ghost);
    lilySeat(S, { head: [-0.12, -0.4, 0.05 * Math.sin(T * 18)], armR: [-1.6, 0, -0.2] }, lt ? 'laugh' : 'smile');
    dadAt(S, { head: [-0.1, -0.3, 0] }, lt ? 'laugh' : 'smile');
    dogBed(S, { ears: 0.8 }, 'happy', -0.2);
    S.burst([MS[0], 3.2, MS[1] + 0.8], 3.0 * easeOut(clamp((T - w('m2', 1)) / 0.3)), 0.8 * (1 - clamp((T - w('m2', 1) - 0.3) / 0.4)));
    fx.fade = 0.45 * smooth(END, END + 0.6, T);
    cam(C, T, u, [MS[0] + 0.6, 4.4, MS[1] + 9.4], [MS[0] + 0.9, 4.8, MS[1] + 11.0], [MS[0], 2.9, MS[1]], [MS[0] + 0.4, 3.1, MS[1]], 42, 0.008);
  }, { card: true });
  return { shots };
}

// ================= 2D: labels, stamps, the end card =================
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
export function overlay(ctx, T, W, H, i) {
  const x = EXTRA[i];
  if (!x) return;
  if (x.chip) pill(ctx, '🥶 ' + x.chip, W / 2, H * 0.06, 50, '#ffe11f', T);
  if (x.labels) for (const l of x.labels) {
    if (T < l.t0 || (l.until && T > l.until)) continue;
    pill(ctx, l.text, W * l.x, H * l.y, 58, l.color || '#ffffff', T - l.t0);
  }
  if (x.stamp && T >= x.stamp.t0) {
    const a = T - x.stamp.t0, hold = x.stamp.hold ?? 1.2, s = a < 0.1 ? 2.2 - 1.2 * (a / 0.1) : 1, op = 1 - clamp((a - hold) / 0.3);
    if (op > 0) {
      ctx.save(); ctx.globalAlpha = op; ctx.translate(W / 2, H * x.stamp.y); ctx.rotate(-0.06); ctx.scale(s, s);
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      bigText(ctx, x.stamp.text, 0, 0, 140, x.stamp.color, W * 0.9);
      if (x.stamp.sub) bigText(ctx, x.stamp.sub, 0, 120, 64, '#ffffff', W * 0.8);
      ctx.restore();
    }
  }
  if (x.card) {
    const a = clamp((T - END) / 0.35);
    ctx.save(); ctx.globalAlpha = a; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    bigText(ctx, '🥶 EXPLAINED #11', W / 2, H * 0.33, 84, '#9fe8ff', W * 0.86);
    bigText(ctx, 'WHY DO YOU GET', W / 2, H * 0.42, 92, '#ffffff', W * 0.88);
    bigText(ctx, 'GOOSEBUMPS?', W / 2, H * 0.5, 130, '#ffe11f', W * 0.9);
    pill(ctx, 'FOLLOW FOR #12 👆', W / 2, H * 0.61, 60, '#ffffff', 1);
    ctx.restore();
  }
}
