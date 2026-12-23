// Shot list for "In This Town - Biscuit Talks" (Part 35). Bright Roblox style, cuts every 1-2.5 s, label chips, a location
// pin. On your birthday your pet can talk, for one day. My dog Biscuit's first words were about bacon and the ball; at
// show and tell he told the class about Mister Snuggles, the mirror, Lily, the homework. I yelled the worst thing I ever
// said. At 11:59 he climbed onto my bed: ten years of stuff to say, one day to say it. You're my favourite person. Woof.
import * as THREE from 'three';
import { lerp, lerpV, ease, easeOut, easeIn, clamp, noise1 } from '/src/lib.js';
import { makeHome, makeSchool, makeTown, BED, MATT_Y, PILLOW, NIGHT, NIGHT_Y, WIN, DESK, MIRZ, MIRY, MIRX, DOGBED, GK, BOWL, COUNTER_Y, GCLOCK,
  FRONTZ, DESKS, SHOW, SHOW_Y, PARKP, WALKZ, WALKY, HOUSE, SCHOOL, PARTY, SEATS, LILY_SEAT } from './sets.js';

export const makers = { home: () => makeHome(), school: () => makeSchool(), town: () => makeTown() };
export const captionStyle = { size: 92, weight: 800, stroke: 0.13, shadow: 0.5, y: 0.72, color: '#ffffff', voiceColor: '#ffd23f', voiceScale: 1.35,
  emoji: { birthday: '🎂', pet: '🐶', talk: '🗣️', day: '1️⃣', tenth: '🔟', dog: '🐶', biscuit: '🐶', "biscuit!": '🐶', words: '💬', hi: '👋', love: '❤️', bacon: '🥓', ball: '🎾',
    best: '🥳', ever: '🥳', school: '🏫', show: '🐶', tell: '📣', big: '😬', mistake: '😬', teddy: '🧸', bear: '🧸', snuggles: '🧸', mister: '🧸',
    class: '🏫', laughed: '🤣', morning: '☀️', practices: '🪞', lily: '💖', mirror: '🪞', hey: '😎', sitting: '😳', there: '😳', okay: '😅',
    homework: '📝', ate: '😋', "didn't": '🙅', face: '😳', redder: '🍅', tomato: '🍅', yelled: '😡', worst: '💔', wish: '💔', never: '💔',
    ears: '🐶', flat: '😞', word: '🤐', home: '🏠', night: '🌙', eleven: '🕚', nine: '🕚', climbed: '🛏️', bed: '🛏️', sorry: '🥺', ten: '🔟',
    years: '📅', what: '🥺', favorite: '❤️', person: '❤️', bad: '🌧️', days: '🌧️', thanks: '🥹', picking: '🥹', shelter: '🏠', clock: '🕛',
    midnight: '🕛', woof: '🐶', anymore: '🤐', know: '❤️', saying: '❤️', first: '👋', back: '❤️', too: '❤️' } };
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
  const talking = (T, id) => talk(T, id, 1, 0) === 1;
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
  const kick = (T, t0, amp, dur = 0.5) => { const a = T - t0; return a < 0 || a > dur ? 0 : amp * (1 - a / dur) ** 2; };
  const face = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);
  const walkP = (T, rate = 8, amp = 0.55, x = {}) => ({ walk: T * rate, walkAmp: amp, ...x });
  const pin = (text, t0 = null) => (T) => ({ icon: '📍', text, pop: t0 != null && T >= t0 && T - t0 < 1 ? T - t0 : null });
  const CHEER = (T, ph = 0, x = {}) => ({ armR: [-2.7 + Math.sin(T * 9 + ph) * 0.2, 0, 0.42], armL: [-2.7 + Math.sin(T * 9 + ph + 1) * 0.2, 0, -0.42], bob: Math.abs(Math.sin(T * 7 + ph)) * 0.3, ...x });
  const WAVE = (T, x = {}) => ({ armR: [-2.6, 0, 0.35 + Math.sin(T * 12) * 0.3], ...x });
  const SIT = (x = {}) => ({ sit: true, armL: [-0.55, 0, 0.12], armR: [-0.55, 0, -0.12], ...x });
  const V = new THREE.Vector3();
  const dogHead = (d, up = 0.4, fwd = 0.6) => { d.root.updateMatrixWorld(true); d.head.localToWorld(V.set(0, up, fwd)); return [V.x, V.y, V.z]; };
  // Biscuit: put him somewhere and drive his eyes + mouth from a line (talking) or a still face
  const dog = (S, x, z, ry, pose, y = 0) => S.putPet(S.dog, x, z, ry, pose, null, y);
  const dogSay = (S, T, id, eyes = 'happy', open = 'talk', closed = 'neutral') => S.dog.setFace2(eyes, talk(T, id, open, closed));
  const R = (S, T) => { S.reset(); S.tick(T); };
  const shots = [];
  const add = (start, set, fx, run, extra = {}) => shots.push({ start, set, fx, run, ...extra });
  const DAY = { exposure: 1.02, bloom: [0.35, 0.5, 0.86], vignette: 0.2, sat: 1.2 };
  const ROOM = { exposure: 1.04, bloom: [0.4, 0.5, 0.82], vignette: 0.24, sat: 1.2 };
  const NITE = { exposure: 1.1, bloom: [0.6, 0.6, 0.7], vignette: 0.34, sat: 1.1 };
  const GOLD = { exposure: 1.04, bloom: [0.5, 0.55, 0.8], vignette: 0.3, sat: 1.22 };
  const RULE = 'BIRTHDAY = YOUR PET TALKS 🐶';
  const [PX, PZ] = PARTY;
  const TOP = 3.75;                          // the party table's top (with the cloth)
  const BTOP = MATT_Y + 0.38;                // the blanket's top
  const bedIn = (S, up = 2.2) => { S.blanket.scale.y = up; S.blanket.position.y = MATT_Y + 0.18 + 0.2 * (up - 1); S.blanketM.scale.copy(S.blanket.scale); S.blanketM.position.copy(S.blanket.position); };
  // me lying in bed on my back, head on the pillow (night)
  const lieInBed = (S, c, face_, pose = {}, roll = 0) => { S.put(c, BED.x - 0.2, PILLOW[1] + 4.55, 0, { armR: [0.1, 0, -0.1], armL: [0.1, 0, 0.1], ...pose }, face_, MATT_Y + 0.42); c.root.rotation.set(-Math.PI / 2, 0, roll); return c; };
  const sitInBed = (S, c, pose, face_, ry = 0.35) => S.put(c, BED.x, PILLOW[1] + 2.3, ry, SIT(pose), face_, MATT_Y + 0.3 - 1.36 * 0.72);

  // ======================= THE RULE =======================
  // 1. "In this town, on your birthday,": Mia's backyard party: the cake, the candles, kids in party hats singing; crane in
  add(0, 'town', DAY, (T, t, u, S, C) => {
    R(S, T); S.light(PX, PZ, 1.2);
    S.put(S.mia, PX - 1.2, PZ + 3.6, Math.PI, CHEER(T, 0, { bob: 0.1 }), 'hugeGrin'); S.hats[0].visible = true;
    [[-6.6, 1.2, -2.3], [-5.0, 4.4, -2.7], [4.0, 4.4, 2.6], [6.6, 1.8, 2.2], [-2.4, -3.8, 0.1]].forEach(([dx, dz, ry], i) => {
      const c = S.kids[i]; S.put(c, PX + dx, PZ + dz, ry, i % 2 ? CHEER(T, i, { bob: 0.08 }) : { armR: [-1.4, 0, 0.3], armL: [-1.4, 0, -0.3], bob: Math.abs(Math.sin(T * 6 + i)) * 0.1 }, ['happy', 'laugh', 'grin', 'hugeGrin', 'happy'][i]); S.hats[i + 1].visible = true; });
    S.put(S.a0, PX + 9.4, PZ + 6.5, -2.4, { armR: [-1.6, 0, 0.3], armL: [-1.6, 0, -0.3] }, 'happy');
    S.putPet(S.cat, PX + 1.8, PZ - 0.4, Math.PI * 0.95, { sit: true, wag: T * 3 }, 'neutral', TOP);
    S.confetti([PX, 9, PZ], T, 0.3, { cnt: 60, dur: 2.2, speed: 5, up: 2, g: 3, drag: 1.4, size: 1.0, seed: 3 });
    cam(C, T, u, [PX + 3, 9.5, PZ - 17], [PX + 1.5, 6.5, PZ - 12], [PX, 4.0, PZ + 1], [PX, 4.2, PZ + 1], 48, 0.015);
  }, { chip: RULE, hud: pin("MIA'S PARTY", 0.2) });
  // 2. "your pet can talk.": the cat on the table opens its mouth: HAPPY BIRTHDAY, MIA!; everyone gasps
  const tCat = w('l01', 7);
  add(w('l01', 6) - 0.1, 'town', DAY, (T, t, u, S, C) => {
    R(S, T); S.light(PX, PZ, 1.2);
    const c0 = [PX + 1.8, PZ - 0.4];
    S.putPet(S.cat, c0[0], c0[1], Math.PI * 0.95 - 0.25, { sit: true, wag: T * 4, head: [-0.15, 0, 0.1 * Math.sin(T * 3)] }, null, TOP);
    const open = T > tCat && T < tCat + 1.3 && Math.sin((T - tCat) * 26) > -0.2;
    S.cat.setFace2('happy', open ? 'talk' : 'neutral');
    S.say('HAPPY BIRTHDAY, MIA! 🎉', dogHead(S.cat, 0.2, 0.9).map((v, i) => v + [1.9, 0.9, 0][i]), T, tCat, { size: 1.1, dur: 1.6 });
    S.put(S.mia, PX - 1.2, PZ + 3.6, Math.PI - 0.5, { armR: [-1.9, 0, 0.3], armL: [-1.9, 0, -0.3] }, T > tCat + 0.25 ? 'starry' : 'happy'); S.hats[0].visible = true;
    S.put(S.kids[2], PX + 4.0, PZ + 4.4, 2.8, { armR: [-2.4, 0, 0.5], armL: [-2.4, 0, -0.5] }, T > tCat + 0.2 ? 'gasp' : 'happy'); S.hats[3].visible = true;
    S.put(S.kids[3], PX + 6.6, PZ + 1.8, 2.2, { armR: [-1.4, 0, 0.3], armL: [-1.4, 0, -0.3] }, T > tCat + 0.3 ? 'shock' : 'happy'); S.hats[4].visible = true;
    S.stars(dogHead(S.cat, 0.6, 0.2), T, tCat, { cnt: 8, dur: 0.6, spread: 1.4, size: 0.4 });
    cam(C, T, u, [PX + 1.0, 5.1, PZ - 7.0], [PX + 1.3, 4.9, PZ - 5.6], [PX + 2.2, 4.6, PZ + 0.4], null, 44, 0.012);
  }, { chip: RULE });
  // 3. "But only for one day.": Grandpa's kitchen at midnight: the goldfish talking, talking... the clock hits 12: BLUB.
  const tMid0 = w('l01', 13);
  add(w('l01', 10) - 0.1, 'home', NITE, (T, t, u, S, C) => {
    R(S, T); S.setNight(1); S.light(GK[0], GK[1], 40, 50, 0.6);
    const mid = T > tMid0; S.setGClock(mid ? 12 : 11, mid ? 0 : 59);
    const f = S.bowl.fish; f.pose({ swim: T * 9 }); f.root.rotation.y = 0.3 + Math.sin(T * 1.4) * 0.4;
    f.setFace(!mid && Math.sin(T * 24) > 0 ? 'talk' : mid ? 'shock' : 'neutral');
    const bp = [BOWL[0] - 2.5, COUNTER_Y + 3.0, BOWL[1] + 1.8];
    if (!mid) S.say('...AND ANOTHER THING—', bp, T, w('l01', 10) - 0.1, { size: 1.25, dur: tMid0 - w('l01', 10) + 0.1 });
    else S.say('BLUB.', bp, T, tMid0 + 0.05, { size: 1.25, dur: 2 });
    S.word('DING!', [GCLOCK[0] - 1.6, GCLOCK[1] + 1.4, BOWL[1] - 0.4], T, tMid0, { size: 0.7, dur: 0.6, rise: 0.3 });
    cam(C, T, u, [BOWL[0] - 2.2, 6.6, BOWL[1] + 13], [BOWL[0] - 1.6, 6.4, BOWL[1] + 11.4], [BOWL[0], 6.9, BOWL[1]], null, 50, 0.01);
  }, { chip: 'ONLY FOR ONE DAY ⏰' });

  // ======================= MY TENTH BIRTHDAY =======================
  // 4. "On my tenth birthday,": my room, morning: me sitting up in bed in a party hat; Mom comes in with pancakes and a candle
  add(ls('l02') - 0.12, 'home', ROOM, (T, t, u, S, C) => {
    R(S, T); bedIn(S); S.light(-6, -6);
    sitInBed(S, S.mePJ, CHEER(T, 0, { bob: 0.05 }), 'hugeGrin'); S.hats[0].visible = true;
    const mx = lerp(-0.2, -2.6, easeOut(clamp(t / 1.0)));
    S.put(S.mom, mx, -4.6, face(mx, -4.6, BED.x, -7.4), { armR: [-1.4, 0, -0.25], armL: [-1.4, 0, 0.25], walk: t < 1 ? T * 8 : null, walkAmp: 0.3 }, 'happy'); S.tray.visible = true;
    S.putPet(S.dog, DOGBED[0], DOGBED[1], -0.8, { lie: true, head: [0.3, 0, 0], ears: 0.2 }, 'sleep', 0.3);
    cam(C, T, u, [-1.4, 6.2, 4.2], [-2.0, 5.8, 3.0], [-5.4, 4.0, -6.8], null, 54, 0.012);
  }, { chip: 'MY 10th BIRTHDAY 🎂', hud: pin('MY ROOM', ls('l02')) });
  // 5. "my dog Biscuit": Biscuit in his bed: one eye, then up, ears perk, tail goes
  add(w('l02', 4) - 0.1, 'home', ROOM, (T, t, u, S, C) => {
    R(S, T); S.light(DOGBED[0], DOGBED[1]);
    const up = T > w('l02', 6);
    dog(S, DOGBED[0], DOGBED[1], -0.5, up ? { sit: true, wag: T * 16, ears: 0.9, tilt: Math.sin(T * 3) * 0.15 } : { lie: true, head: [0.3, 0, 0], ears: 0.2 }, 0.3);
    S.dog.setFace(up ? 'puppy' : 'sleep');
    S.stars(dogHead(S.dog, 1.0), T, w('l02', 6), { cnt: 6, dur: 0.5, spread: 1.0, size: 0.35 });
    cam(C, T, u, [DOGBED[0] - 4.2, 2.6, DOGBED[1] + 6.2], [DOGBED[0] - 3.4, 2.3, DOGBED[1] + 5.0], [DOGBED[0] - 0.2, 1.2, DOGBED[1]], null, 44, 0.01);
  }, { chip: 'BISCUIT 🐶' });
  // 6. "said his very first words.": he leaps onto my bed and opens his mouth; I freeze
  const tJump = w('l02', 7) + 0.05;
  add(w('l02', 7) - 0.1, 'home', ROOM, (T, t, u, S, C) => {
    R(S, T); bedIn(S); S.light(-6, -6);
    sitInBed(S, S.mePJ, { armR: [-1.0, 0, 0.2], armL: [-1.0, 0, -0.2] }, T > tJump + 0.7 ? 'shock' : 'happy'); S.hats[0].visible = true;
    const k = clamp((T - tJump) / 0.6), p0 = [-1.6, 0, -3.4], p1 = [BED.x + 1.0, BTOP + 0.05, -5.4];
    const pos = lerpV(p0, p1, easeOut(k)); pos[1] += Math.sin(k * Math.PI) * 2.6;
    dog(S, pos[0], pos[2], k < 1 ? -1.9 : Math.PI - 0.45, k < 1 ? { run: true, walk: T * 14, ears: 1 } : { sit: true, wag: T * 16, ears: 1 }, pos[1]);
    S.dog.setFace2('puppy', T > tJump + 0.8 && Math.sin(T * 9) > 0 ? 'talk' : 'neutral');
    S.puff([BED.x + 1.0, BTOP + 0.2, -5.4], T, tJump + 0.6, { cnt: 6, dur: 0.5, size: 0.9, spread: 1.0, color: 0xffffff });
    cam(C, T, u, [-0.6, 5.6, -5.0], [-1.4, 5.3, -5.4], [BED.x + 0.8, 4.0, -6.6], null, 52, 0.012);
  }, { chip: 'HIS FIRST WORDS 💬' });
  // 7. "Hi! I love you!": Biscuit, right in my face, so happy; hearts; I go starry
  add(ls('b0') - 0.1, 'home', ROOM, (T, t, u, S, C) => {
    R(S, T); bedIn(S); S.light(-6, -6);
    sitInBed(S, S.mePJ, { armR: [-1.3, 0, 0.5], armL: [-1.3, 0, -0.5], lean: -0.1 }, T > w('b0', 1) ? 'starry' : 'gasp'); S.hats[0].visible = true;
    dog(S, BED.x + 0.9, -5.7, Math.PI - 0.5, { sit: true, wag: T * 20, ears: 1, head: [-0.15, 0, 0], jump: Math.abs(Math.sin(T * 7)) * 0.25 }, BTOP + 0.05);
    dogSay(S, T, 'b0', 'happy', 'bark', 'neutral');
    S.emo('❤️', dogHead(S.dog, 1.2, 0.2), T, w('b0', 2), { size: 0.7, dur: 1.2, rise: 1.4 });
    S.emo('❤️', dogHead(S.dog, 1.0, 0.2).map((v, i) => v + (i === 0 ? 0.8 : 0)), T, w('b0', 2) + 0.3, { size: 0.6, dur: 1.2, rise: 1.4, seed: 4 });
    cam(C, T, u, [BED.x + 5.6, 5.0, -5.2], [BED.x + 5.0, 4.9, -5.5], [BED.x + 0.4, 4.4, -6.8], null, 46, 0.012);
  }, { chip: 'HIS FIRST WORDS 💬' });
  // 8. "Is that bacon? I love bacon!": his head snaps to Mom's tray; drool; Mom laughs
  add(w('b0', 4) - 0.1, 'home', ROOM, (T, t, u, S, C) => {
    R(S, T); bedIn(S); S.light(-4, -5);
    sitInBed(S, S.mePJ, { armR: [-1.0, 0, 0.3], armL: [-1.0, 0, -0.3] }, 'laugh'); S.hats[0].visible = true;
    S.put(S.mom, -2.6, -4.6, face(-2.6, -4.6, BED.x, -6.5), { armR: [-1.4, 0, -0.25], armL: [-1.4, 0, 0.25], lean: -0.1 }, T > w('b0', 7) ? 'laugh' : 'smile'); S.tray.visible = true;
    const hx = face(BED.x + 0.7, -5.4, -2.2, -3.4);
    dog(S, BED.x + 0.7, -5.4, hx, { sit: true, wag: T * 22, ears: 1, head: [0.1, 0, 0], tilt: 0.1 * Math.sin(T * 6) }, BTOP + 0.05);
    dogSay(S, T, 'b0', 'puppy', 'bark', 'lick');
    S.word('SNIFF SNIFF', [-4.2, 5.8, -4.6], T, w('b0', 4) + 0.1, { size: 0.55, dur: 0.8, rise: 0.4 });
    S.emo('🥓', S.hand(S.mom, 'R'), T, w('b0', 7), { size: 0.7, dur: 1.0, rise: 1.0 });
    cam(C, T, u, [-1.2, 6.4, -1.4], [-1.6, 6.2, -2.0], [-7.4, 4.5, -5.8], null, 48, 0.012);
  }, { chip: 'BACON?! 🥓' });
  // 9. "Where's the ball?!": he spins in circles on the floor; the ball by the toy box; I crack up
  add(w('b0', 10) - 0.1, 'home', ROOM, (T, t, u, S, C) => {
    R(S, T); bedIn(S); S.light(-2, -3);
    sitInBed(S, S.mePJ, { armR: [-1.6, 0, 0.6], armL: [-0.3, 0, -0.2], lean: -0.15 }, 'laugh'); S.hats[0].visible = true;
    const a = T * 7;
    dog(S, -1.2 + Math.cos(a) * 0.9, -2.6 + Math.sin(a) * 0.9, -a, { run: true, walk: T * 16, wag: T * 24, ears: 1 });
    dogSay(S, T, 'b0', 'side', 'bark', 'neutral');
    S.ball.visible = true; S.ball.position.set(-10.5, 0.42, 6.2);
    S.puff([-1.2, 0.3, -2.6], T, T - 0.3, { cnt: 3, dur: 0.6, size: 0.8, spread: 1.4, color: 0xe8dcc0, op: 0.7 });
    cam(C, T, u, [4.0, 4.4, 5.6], [3.4, 4.2, 4.8], [-2.8, 1.8, -3.2], null, 50, 0.014);
  }, { chip: 'WHERE’S THE BALL?! 🎾' });
  // 10. "Best birthday ever.": me hugging him on my bed, both grinning; confetti
  add(ls('l03') - 0.12, 'home', ROOM, (T, t, u, S, C) => {
    R(S, T); bedIn(S); S.light(-6, -6);
    sitInBed(S, S.mePJ, { armR: [-1.3, 0, -0.55], armL: [-1.3, 0, 0.55], head: [0.1, 0, 0.15] }, 'hugeGrin'); S.hats[0].visible = true;
    dog(S, BED.x, -6.2, 0.15, { sit: true, wag: T * 20, ears: 0.8, head: [-0.1, 0, 0.15] }, BTOP + 0.05);
    S.dog.setFace('love');
    S.confetti([BED.x, 9, -6], T, ls('l03'), { cnt: 50, dur: 2.0, speed: 4, up: 2, g: 3, drag: 1.4, size: 0.9, seed: 9 });
    cam(C, T, u, [BED.x + 1.6, 5.4, 1.6], [BED.x + 1.2, 5.2, 0.6], [BED.x, 4.6, -7.0], null, 44, 0.012);
  }, { chip: 'BEST BIRTHDAY EVER 🥳' });

  // ======================= SHOW AND TELL =======================
  // 11. "So I took him to school": the sidewalk; Biscuit on the leash, chatting non-stop; tracking
  const walkX = (T) => 40 + (T - w('l03', 3)) * 5.5;
  add(w('l03', 3) - 0.1, 'town', DAY, (T, t, u, S, C) => {
    R(S, T); const x = walkX(T); S.light(x, WALKZ, 1);
    S.put(S.me, x, WALKZ - 0.6, Math.PI / 2, walkP(T, 9, 0.6, { armR: [-0.9, 0, 0.2] }), 'happy', WALKY); S.myBag.visible = true;
    dog(S, x + 3.6, WALKZ + 0.8, Math.PI / 2 + Math.sin(T * 2) * 0.3, { walk: T * 13, wag: T * 18, ears: 0.9 }, WALKY);
    S.dog.setFace2('happy', Math.sin(T * 17) > 0 ? 'talk' : 'neutral');
    S.leash(S.hand(S.me, 'R'), dogHead(S.dog, -0.55, -0.1), 0.5);
    S.say('SQUIRREL!!', dogHead(S.dog, 0.6, 0.6), T, w('l03', 3) + 0.1, { size: 0.75, dur: 1.0 });
    S.say('I LOVE THIS STREET!', dogHead(S.dog, 0.6, 0.6), T, w('l03', 3) + 1.15, { size: 0.75, dur: 1.2 });
    cam(C, T, u, [x + 2.0, 3.0, WALKZ + 10.5], [x + 3.4, 3.0, WALKZ + 10.0], [x + 1.6, 2.4, WALKZ], [x + 2.6, 2.4, WALKZ], 46, 0.02);
  }, { chip: 'OFF TO SCHOOL 🏫', hud: pin('MAPLE STREET', w('l03', 3)) });
  // 12. "for show and tell.": up the school path; kids at the door stare at the talking dog
  const [SX, SZ] = SCHOOL;
  add(w('l03', 9) - 0.1, 'town', DAY, (T, t, u, S, C) => {
    R(S, T); S.light(SX, SZ + 8, 1);
    const z = -14 - t * 2.6;
    S.put(S.me, SX - 0.8, z, Math.PI, walkP(T, 8, 0.5, { armR: [-0.7, 0, 0.2] }), 'proud'); S.myBag.visible = true;
    dog(S, SX + 1.4, z - 1.6, Math.PI, { walk: T * 12, wag: T * 18, ears: 1, head: [-0.2, 0, 0] });
    S.dog.setFace2('happy', Math.sin(T * 15) > 0 ? 'talk' : 'neutral');
    S.leash(S.hand(S.me, 'R'), dogHead(S.dog, -0.55, -0.1), 0.4);
    [[-4.5, -25.2, 0.2, 'gasp'], [-2.0, -26.6, 0.1, 'shock'], [3.2, -26.0, -0.1, 'starry'], [5.6, -25.0, -0.3, 'gasp']].forEach(([dx, zz, ry, f], i) => {
      S.put(S.kids[i], SX + dx, zz, ry, { armR: [-2.2, 0, 0.4], armL: i % 2 ? [-2.2, 0, -0.4] : [0, 0, 0] }, f, 0.5); S.kidBags[i].visible = true; });
    S.emo('😲', [SX - 2, 5.0, -25.5], T, w('l03', 10), { size: 0.7, dur: 1.2 });
    cam(C, T, u, [SX + 3.0, 3.6, -4.0], [SX + 2.6, 3.8, -6.0], [SX, 3.0, -22], null, 48, 0.014);
  }, { chip: 'SHOW AND TELL 🐶', hud: pin('MAPLE ELEMENTARY', w('l03', 9)) });
  // the class at their desks (mood: 'watch' | 'laugh' | 'gasp' | 'turn' (look at me))
  const [TX, TZ] = SHOW;
  const KF = ['happy', 'grin', 'smile', 'happy', 'starry', 'grin', 'smile', 'happy', 'grin', 'smile'];
  const klass = (S, T, mood = 'watch', meAt = [TX - 3.1, TZ + 0.6]) => {
    SEATS.forEach(([k, d], j) => {
      const c = S.kids[k];
      if (mood === 'laugh') S.seat(c, d, { armR: [-1.0 + Math.sin(T * 14 + j) * 0.2, 0, -0.5], armL: [-0.3, 0, 0.6], lean: 0.25 * Math.abs(Math.sin(T * 10 + j)), bob: Math.abs(Math.sin(T * 11 + j)) * 0.12 }, ['laugh', 'laugh', 'hugeGrin', 'laugh', 'laugh', 'grin', 'laugh', 'hugeGrin', 'laugh', 'laugh'][j]);
      else if (mood === 'gasp') S.seat(c, d, { armR: [-2.0, 0, -0.5], armL: [-2.0, 0, 0.5] }, ['gasp', 'shock', 'gasp', 'scared', 'shock', 'gasp', 'worried', 'shock', 'gasp', 'worried'][j]);
      else if (mood === 'turn') { const [x, z] = DESKS[d]; S.seat(c, d, {}, ['gasp', 'smirk', 'grin', 'gasp', 'laugh', 'smirk', 'grin', 'gasp', 'smile', 'grin'][j], face(x, z + 1.9, meAt[0], meAt[1])); }
      else S.seat(c, d, { head: [0.05, 0, 0] }, KF[j]);
    });
  };
  const lilyAt = (S, pose = {}, face_ = 'smile', ry = Math.PI) => S.seat(S.lily, LILY_SEAT, pose, face_, ry);
  const biscuitOnTable = (S, T, pose = {}) => dog(S, TX, TZ, 0, { sit: true, wag: T * 14, ears: 0.9, ...pose }, SHOW_Y);
  const meAtFront = (S, pose = {}, face_ = 'happy', ry = 0.25) => { S.put(S.me, TX - 3.1, TZ + 0.6, ry, pose, face_); S.myBag.visible = true; };
  // 13. "Big mistake.": the classroom from the back: Biscuit on the show-and-tell table, me proud beside him; slow push in
  add(ls('l04') - 0.12, 'school', ROOM, (T, t, u, S, C) => {
    R(S, T); S.light(0, -6, 60, 10);
    klass(S, T, 'watch'); lilyAt(S, {}, 'smile');
    biscuitOnTable(S, T); S.dog.setFace('smug');
    meAtFront(S, { armR: [-0.3, 0, 0.6], armL: [-2.6, 0, -0.3] }, 'proud');
    S.put(S.park, PARKP[0], PARKP[1], -0.9, { armR: [-1.4, 0, -0.3], armL: [-1.4, 0, 0.3] }, 'smile');
    cam(C, T, u, [-2.0, 8.2, 15.5], [-1.4, 7.4, 12.5], [0, 3.4, -9.5], null, 48, 0.01);
  }, { chip: 'BIG MISTAKE 😬', hud: pin('MS. PARK’S CLASS', ls('l04')) });
  // 14. "He still sleeps with a teddy bear!": Biscuit announces it to the class; behind him my face drops
  add(ls('b1') - 0.1, 'school', ROOM, (T, t, u, S, C) => {
    R(S, T); S.light(0, -8, 60, 10);
    biscuitOnTable(S, T, { head: [-0.2, 0.2 * Math.sin(T * 2.4), 0], jump: Math.abs(Math.sin(T * 5)) * 0.08 }); dogSay(S, T, 'b1', 'happy', 'talk', 'neutral');
    meAtFront(S, { armR: [-0.2, 0, 0.1], armL: [-0.2, 0, -0.1] }, T > w('b1', 5) ? 'shock' : 'nervousGrin');
    cam(C, T, u, [7.6, 4.9, -3.2], [6.6, 4.7, -4.0], [-0.8, 3.7, -10.2], null, 42, 0.01);
  }, { chip: 'OH NO 😳' });
  // 15. "His name is Mister Snuggles!": flashback: me asleep hugging Mister Snuggles, the night light glow
  add(w('b1', 7) - 0.1, 'home', NITE, (T, t, u, S, C) => {
    R(S, T); S.setNight(1); bedIn(S, 1.6); S.light(-8, -8); S.lamp.intensity = 7;
    lieInBed(S, S.mePJ, 'sleep', { armR: [-0.95, 0, -0.55], armL: [-0.95, 0, 0.55], head: [0, 0, 0.25] }, 0);
    S.teddy.visible = true; S.teddy.scale.setScalar(0.72); S.teddy.position.set(BED.x - 0.2, MATT_Y + 1.45, PILLOW[1] + 3.4); S.teddy.rotation.set(-1.35, 0, 0.3);
    S.emo('💤', [BED.x - 1.2, 6.0, PILLOW[1]], T, w('b1', 7), { size: 0.7, dur: 1.6, rise: 1.0 });
    S.emo('💕', [BED.x + 0.8, 5.4, PILLOW[1] + 1.4], T, w('b1', 10), { size: 0.6, dur: 1.2, rise: 1.0, seed: 3 });
    cam(C, T, u, [BED.x + 4.6, 8.6, PILLOW[1] + 6.6], [BED.x + 3.8, 7.8, PILLOW[1] + 5.6], [BED.x - 0.2, 3.6, PILLOW[1] + 2.4], null, 42, 0.008);
  }, { chip: 'MISTER SNUGGLES 🧸' });
  // 16. "The whole class laughed.": the class from the front, cracking up; HA HA HA
  add(ls('l05') - 0.12, 'school', ROOM, (T, t, u, S, C) => {
    R(S, T); S.light(0, 0, 60, 10);
    klass(S, T, 'laugh'); lilyAt(S, { armR: [-1.6, 0, -0.4] }, 'laugh');
    S.word('HA HA HA!', [-2.6, 6.6, -1], T, ls('l05') + 0.1, { size: 1.0, dur: 1.2, rise: 0.4 });
    S.word('HA HA!', [1.2, 6.4, 5], T, ls('l05') + 0.4, { size: 0.8, dur: 1.0, rise: 0.4 });
    cam(C, T, u, [-1.0, 9.0, -14.6], [-1.0, 8.6, -13.8], [-1.0, 2.4, 6], null, 58, 0.016);
  }, { chip: 'THE WHOLE CLASS 🤣' });
  // 17. "And every morning,": me waving my arms (stop!), Biscuit carrying right on
  add(ls('b2') - 0.1, 'school', ROOM, (T, t, u, S, C) => {
    R(S, T); S.light(0, -8, 60, 10);
    biscuitOnTable(S, T, { head: [-0.15, -0.3, 0] }); dogSay(S, T, 'b2', 'happy', 'talk', 'neutral');
    meAtFront(S, { armR: [-2.2 + Math.sin(T * 14) * 0.4, 0, 0.6], armL: [-2.2 + Math.sin(T * 14 + 1.5) * 0.4, 0, -0.6] }, 'panic', 0.9);
    S.word('SHHH!', S.headAt(S.me, 1.2, 0.5), T, ls('b2'), { size: 0.6, dur: 0.7, rise: 0.3 });
    cam(C, T, u, [-1.0, 4.4, -2.0], [-1.0, 4.3, -3.0], [-1.3, 3.6, -11], null, 50, 0.012);
  }, { chip: 'STOP TALKING 😱' });
  // 18. "he practices saying hi to Lily in the mirror!": flashback: me at the mirror in PJs, practising a wave; the reflection
  add(w('b2', 3) - 0.1, 'home', ROOM, (T, t, u, S, C) => {
    R(S, T); S.light(10, 2);
    const mx = MIRX - 3.4, pz = MIRZ - 0.2;
    const pose = { armR: [-2.4, 0, 0.3 + Math.sin(T * 10) * 0.3], armL: [-0.1, 0, -0.1], head: [0, 0, 0.15 * Math.sin(T * 2)] };
    const f = Math.sin(T * 2.2) > 0 ? 'wink' : 'hugeGrin';
    S.put(S.mePJ, mx, pz, Math.PI / 2, pose, f);
    S.mePJM.root.visible = true; S.mePJM.at(mx, 0, pz, Math.PI / 2); S.mePJM.root.scale.setScalar(0.72); S.mePJM.pose(pose); S.mePJM.setFace(f);
    dog(S, DOGBED[0], DOGBED[1], 0.9, { lie: true, head: [0.2, 0, 0], ears: 0.4 }, 0.3); S.dog.setFace('smug');
    S.dogM.root.visible = true; S.dogM.at(DOGBED[0], 0.3, DOGBED[1], 0.9); S.dogM.pose({ lie: true, head: [0.2, 0, 0], ears: 0.4 }); S.dogM.setFace('smug');
    S.emo('💖', [MIRX - 0.4, 6.4, MIRZ + 1.0], T, w('b2', 8), { size: 0.7, dur: 1.4, rise: 1.0 });
    cam(C, T, u, [6.6, 5.6, -1.8], [7.2, 5.4, -1.4], [14.9, 4.6, 2.9], null, 46, 0.008);
  }, { chip: 'THE MIRROR 🪞' });
  // 19. "Hey, Lily. Hey, Lily!": Biscuit up on his back legs doing my cool wave; the class howls
  add(w('b2', 12) - 0.1, 'school', ROOM, (T, t, u, S, C) => {
    R(S, T); S.light(0, -8, 60, 10);
    dog(S, TX, TZ, 0.15, { beg: true, wag: T * 16, ears: 0.6, head: [0, 0, 0.25 * Math.sin(T * 4)] }, SHOW_Y);
    S.dog.setFace2(talking(T, 'b2') ? 'wink' : 'smug', talk(T, 'b2', 'talk', 'smug'));
    klass(S, T, 'laugh'); lilyAt(S, {}, 'shy');
    meAtFront(S, { armR: [-0.4, 0, 0.1], armL: [-0.4, 0, -0.1], head: [0.3, 0, 0] }, 'shy');
    cam(C, T, u, [-0.6, 4.2, -3.6], [-0.5, 4.1, -4.4], [-0.9, 3.8, -11], null, 50, 0.012);
  }, { chip: '“HEY, LILY” 😎' });
  // 20. "Lily was sitting right there.": Lily, front row, slowly turns to look at me; me frozen at the front
  add(ls('l06') - 0.12, 'school', ROOM, (T, t, u, S, C) => {
    R(S, T); S.light(2, -6, 60, 10);
    const [lx, lz] = DESKS[LILY_SEAT];
    const k = ease(clamp(t / 1.2));
    lilyAt(S, { head: [0.1, 0, 0] }, k > 0.5 ? 'shy' : 'smile', lerp(Math.PI, face(lx, lz + 1.9, TX - 3.1, TZ + 0.6), k));
    klass(S, T, 'turn'); lilyAt(S, { head: [0.1, 0, 0] }, k > 0.5 ? 'shy' : 'smile', lerp(Math.PI, face(lx, lz + 1.9, TX - 3.1, TZ + 0.6), k));
    meAtFront(S, { armR: [0, 0, 0], armL: [0, 0, 0] }, 'stare', 0.4);
    biscuitOnTable(S, T, { ears: 0.5 }); S.dog.setFace('side');
    S.emo('😳', S.headAt(S.lily, 1.6, 0.2), T, ls('l06') + 0.9, { size: 0.6, dur: 1.2, rise: 0.6 });
    cam(C, T, u, [-4.8, 5.0, -8.6], [-4.4, 4.9, -8.0], [lx, 3.4, lz + 1.9], null, 36, 0.008);
  }, { chip: 'LILY 💖' });
  // 21. "Okay! Thank you, Biscuit!": Ms. Park swoops in, clapping, a big nervous smile
  add(ls('t0') - 0.1, 'school', ROOM, (T, t, u, S, C) => {
    R(S, T); S.light(6, -10, 60, 10);
    const px = lerp(PARKP[0], 5.0, easeOut(clamp(t / 0.6)));
    const clap = Math.sin(T * 16) > 0;
    S.put(S.park, px, -10.2, -0.55, { armR: [-1.5, 0, clap ? -0.45 : -0.1], armL: [-1.5, 0, clap ? 0.45 : 0.1], walk: t < 0.6 ? T * 9 : null, walkAmp: 0.4 }, talk(T, 't0', 'nervousGrin', 'nervous'));
    biscuitOnTable(S, T, { head: [-0.1, 0.5, 0] }); S.dog.setFace('happy');
    meAtFront(S, {}, 'nervous', 0.4);
    S.word('CLAP!', [px - 1.2, 5.6, -9.4], T, ls('t0') + 0.05, { size: 0.5, dur: 0.5, rise: 0.2 });
    cam(C, T, u, [5.4, 4.9, -2.8], [5.3, 4.8, -3.8], [4.8, 4.5, -10.2], null, 44, 0.012);
  }, { chip: 'MS. PARK 😅' });
  // 22. "Oh! And he didn't finish his homework.": Biscuit spins to Ms. Park and tells her; she holds up my blank homework
  add(ls('b3') - 0.1, 'school', ROOM, (T, t, u, S, C) => {
    R(S, T); S.light(4, -10, 60, 10);
    dog(S, TX, TZ, 0.45, { sit: true, wag: T * 14, ears: 1, head: [-0.1, 0.25, 0] }, SHOW_Y);
    dogSay(S, T, 'b3', 'happy', 'talk', 'neutral');
    S.put(S.park, 3.6, -11.2, -0.3, { armR: [-2.2, 0, -0.3], armL: [-0.4, 0, 0.2] }, T > w('b3', 6) ? 'annoyed' : 'gasp'); S.homework.visible = true; S.homework.rotation.set(2.2, 0, 0);
    meAtFront(S, {}, 'nervous', 0.4);
    cam(C, T, u, [1.0, 4.8, -2.6], [1.1, 4.7, -3.4], [1.8, 4.3, -11], null, 50, 0.01);
  }, { chip: 'THE HOMEWORK 📝' });
  // 23. "He told you I ate it. I didn't!": Biscuit, outraged: I DIDN'T!; Ms. Park looks at me; I sweat
  add(w('b3', 7) - 0.1, 'school', ROOM, (T, t, u, S, C) => {
    R(S, T); S.light(0, -10, 60, 10);
    dog(S, TX, TZ, face(TX, TZ, 3.6, -11.2) - 0.6, { sit: true, ears: 1, head: [-0.2, 0.25 * Math.sin(T * 9), 0] }, SHOW_Y);
    dogSay(S, T, 'b3', T > w('b3', 13) - 0.1 ? 'determined' : 'happy', 'bark', 'neutral');
    S.put(S.park, 3.6, -11.2, face(3.6, -11.2, TX - 3.1, TZ + 0.6), { armR: [-0.4, 0, 0.1], armL: [-1.6, 0, 0.6] }, 'annoyed'); S.homework.visible = true; S.homework.rotation.set(0.4, 0, 0);
    meAtFront(S, { armR: [-0.6, 0, 0.3], armL: [-0.6, 0, -0.3] }, 'nervousGrin', 0.4);
    S.emo('💦', S.headAt(S.me, 1.3, 0.3), T, w('b3', 10), { size: 0.5, dur: 1.0, rise: 0.4 });
    S.word("I DIDN'T!", dogHead(S.dog, 1.3, 0.4), T, w('b3', 13), { size: 0.55, dur: 0.8, rise: 0.3 });
    cam(C, T, u, [3.4, 4.3, -5.4], [3.0, 4.2, -6.0], [0.0, 4.0, -11], null, 44, 0.012);
  }, { chip: "“I DIDN'T!” 🙅" });
  // 24. "My face was redder than a tomato.": me, close: red, steaming
  add(ls('l07') - 0.12, 'school', ROOM, (T, t, u, S, C) => {
    R(S, T); S.light(-3, -9, 60, 10);
    meAtFront(S, { armR: [-0.3, 0, 0.1], armL: [-0.3, 0, -0.1], head: [0.1, 0, 0] }, 'angry', 0.3);
    const h = S.headAt(S.me, 0.55, 0.9), k = clamp((T - ls('l07')) / 1.3);
    S.glow(h, 2.4 * k, 0.75 * k, 0, 0xff2a1a);
    S.emo('🍅', S.headAt(S.me, 1.6, 0.4).map((v, i) => v + (i === 0 ? 1.1 : 0)), T, w('l07', 6), { size: 0.8, dur: 1.2, rise: 0.4 });
    S.puff(S.headAt(S.me, 0.6, 0).map((v, i) => v + (i === 0 ? -1.0 : 0)), T, w('l07', 4), { cnt: 4, dur: 0.8, size: 0.6, rise: 1.4, color: 0xffffff, spread: 0.4 });
    S.puff(S.headAt(S.me, 0.6, 0).map((v, i) => v + (i === 0 ? 1.0 : 0)), T, w('l07', 4) + 0.15, { cnt: 4, dur: 0.8, size: 0.6, rise: 1.4, color: 0xffffff, spread: 0.4, seed: 5 });
    const hp = S.headAt(S.me, 0.4, 0);
    cam(C, T, u, [hp[0] + 1.6, hp[1] + 0.2, hp[2] + 5.4], [hp[0] + 1.2, hp[1] + 0.1, hp[2] + 4.4], [hp[0], hp[1], hp[2]], null, 40, 0.008);
  }, { chip: 'RED AS A TOMATO 🍅' });
  // 25. "So I yelled the worst thing I've ever said.": I turn on him; fists; the room goes quiet; slow push
  add(w('l07', 7) - 0.1, 'school', ROOM, (T, t, u, S, C) => {
    R(S, T); S.light(-1, -9, 60, 10);
    meAtFront(S, { armR: [-0.2, 0, -0.15], armL: [-0.2, 0, 0.15], lean: 0.1 }, 'furious', face(TX - 3.1, TZ + 0.6, TX, TZ));
    biscuitOnTable(S, T, { wag: 0, ears: 0.8, head: [0, -0.5, 0] }); S.dog.setFace('happy');
    cam(C, T, u, [TX + 5.6, 4.6, TZ + 5.4], [TX + 4.6, 4.5, TZ + 4.4], [TX - 1.6, 4.0, TZ + 0.2], null, 44, 0.006);
  }, { chip: 'THE WORST THING 💔' });
  // 26. "I wish you never learned to talk!": I yell right at him; the class gasps; the camera jolts
  add(ls('m0') - 0.1, 'school', ROOM, (T, t, u, S, C) => {
    R(S, T); S.light(0, -8, 60, 10);
    meAtFront(S, { armR: [-0.5, 0, -0.4], armL: [-0.5, 0, 0.4], lean: 0.25 }, talk(T, 'm0', 'yell', 'furious'), face(TX - 3.1, TZ + 0.6, TX, TZ));
    biscuitOnTable(S, T, { wag: 0, ears: T > w('m0', 4) ? 0.1 : 0.8, head: [0, -0.6, 0] }); S.dog.setFace(T > w('m0', 2) ? 'shock' : 'happy');
    klass(S, T, 'gasp'); lilyAt(S, { armR: [-2.0, 0, -0.5], armL: [-2.0, 0, 0.5] }, 'gasp');
    cam(C, T, u, [-5.4, 4.0, -4.4], [-5.0, 4.0, -5.0], [-0.6, 3.4, -10.8], null, 46, 0.012 + kick(T, ls('m0'), 0.12, 0.4) + kick(T, w('m0', 6), 0.14, 0.4));
  }, { chip: '“I WISH YOU NEVER LEARNED TO TALK!”' });
  // 27. "His ears went flat.": Biscuit, close: the ears drop flat, his eyes fill up, his head goes down
  add(ls('l08') - 0.2, 'school', ROOM, (T, t, u, S, C) => {
    R(S, T); S.light(0, -10, 60, 10);
    const k = ease(clamp((T - w('l08', 1)) / 0.9));
    biscuitOnTable(S, T, { wag: 0, ears: 0.1, earsBack: k, head: [0.35 * k, -0.4, 0] }); S.dog.setFace(k > 0.5 ? 'teary' : 'sad');
    S.put(S.me, TX - 3.1, TZ + 0.6, face(TX - 3.1, TZ + 0.6, TX, TZ), { armR: [0, 0, 0], armL: [0, 0, 0] }, 'angry');
    cam(C, T, u, [TX + 0.9, 4.9, TZ + 5.6], [TX + 0.7, 4.8, TZ + 4.8], [TX, 4.4, TZ], null, 40, 0.006);
  }, { chip: 'HIS EARS WENT FLAT 😞' });
  // 28. "And he didn't say one word the whole way home.": the golden walk home; me stomping ahead, him far behind, head down
  add(w('l08', 4) - 0.1, 'town', GOLD, (T, t, u, S, C) => {
    R(S, T); S.setMood(1);
    const x = 128 - t * 4.2; S.light(x - 6, WALKZ, 1);
    S.put(S.me, x - 6, WALKZ - 0.6, -Math.PI / 2, walkP(T, 8.5, 0.6, { armR: [-0.6, 0, 0.1] }), 'annoyed', WALKY); S.myBag.visible = true;
    dog(S, x - 2.4, WALKZ + 0.7, -Math.PI / 2, { walk: T * 7, ears: 0.1, earsBack: 1, head: [0.4, 0, 0], wag: 0 }, WALKY); S.dog.setFace('sad');
    S.leash(S.hand(S.me, 'R'), dogHead(S.dog, -0.55, -0.1), 1.6);
    cam(C, T, u, [x - 3.2, 2.8, WALKZ + 13], [x - 5.2, 2.8, WALKZ + 12.4], [x - 4.2, 2.4, WALKZ], [x - 6.2, 2.4, WALKZ], 46, 0.01);
  }, { chip: 'NOT ONE WORD 🤐' });

  // ======================= 11:59 =======================
  const [NX, NZ] = NIGHT;
  const nightRoom = (S, lamp = 0) => { S.setNight(1); bedIn(S, 2.7); S.light(-8, -8); S.lamp.intensity = lamp; };
  // the dog lying beside me on the bed, facing me (head by my shoulder)
  // he sits up on the wall side of the bed, turned to me and a little toward the foot (the camera's side); or lies curled there
  const dogBesideMe = (S, T, pose = {}) => dog(S, BED.x - 2.3, PILLOW[1] + 2.8, Math.PI / 2 - 0.45, { sit: true, wag: 0, ears: 0.4, ...pose }, BTOP + 0.1);
  const dogCurled = (S, T, pose = {}) => dog(S, BED.x - 2.3, PILLOW[1] + 2.5, Math.PI / 2 - 0.25, { lie: true, wag: 0, ears: 0.4, ...pose }, BTOP + 0.1);
  const dogCU = (S, fov = 40, d = 1) => { const h = dogHead(S.dog, 0.1, 0.3), r = S.dog.root.rotation.y; return [[h[0] + Math.sin(r) * 3.2 * d, h[1] + 0.35, h[2] + Math.cos(r) * 3.2 * d], h, fov]; };   // his face, from my side
  const meCU = (S) => { const h = S.headAt(S.mePJ, 0.1, 0.4); return [[BED.x - 1.9, h[1] + 3.2, PILLOW[1] + 4.4], h]; };   // my face, from above on his side
  // 29. "That night, at eleven fifty nine,": the alarm clock: 11:59, glowing red
  add(ls('l09') - 0.2, 'home', NITE, (T, t, u, S, C) => {
    R(S, T); nightRoom(S); S.setClock(11, 59);
    lieInBed(S, S.mePJ, 'tired', {}, 0.0);
    const ca = S.clockAt;
    cam(C, T, u, [ca[0] + 1.6, ca[1] + 0.9, ca[2] + 6.4], [ca[0] + 1.1, ca[1] + 0.7, ca[2] + 5.0], ca, null, 34, 0.004);
  }, { chip: '11:59 PM 🌙', hud: pin('MY ROOM', ls('l09')) });
  // 30. "he climbed onto my bed.": the bed from the side in moonlight; he climbs up from the floor, slowly, ears low
  add(w('l09', 6) - 0.1, 'home', NITE, (T, t, u, S, C) => {
    R(S, T); nightRoom(S); S.setClock(11, 59);
    lieInBed(S, S.mePJ, T > w('l09', 8) ? 'worried' : 'tired', {}, 0);
    const k = ease(clamp((T - w('l09', 6)) / 1.1));
    const p = lerpV([BED.x - 5.6, 0, PILLOW[1] + 0.9], [BED.x - 2.3, BTOP + 0.1, PILLOW[1] + 2.8], k); p[1] += Math.sin(k * Math.PI) * 0.9;
    dog(S, p[0], p[2], lerp(1.02, Math.PI / 2 - 0.45, k), k < 1 ? { walk: T * 6, ears: 0.2, earsBack: 0.7, head: [0.3, 0, 0] } : { sit: true, ears: 0.2, earsBack: 0.7 }, p[1]);
    S.dog.setFace('sad');
    cam(C, T, u, [BED.x + 7.6, 7.4, PILLOW[1] + 10.5], [BED.x + 6.8, 7.0, PILLOW[1] + 9.5], [BED.x - 1.6, 3.8, PILLOW[1] + 2.2], null, 44, 0.006);
  }, { chip: 'HE CLIMBED UP 🛏️' });
  // 31. "I'm sorry. I had ten years of stuff to say.": the two of us in the moonlight; he talks softly; I turn my head
  add(ls('b4') - 0.1, 'home', NITE, (T, t, u, S, C) => {
    R(S, T); nightRoom(S); S.setClock(11, 59);
    lieInBed(S, S.mePJ, 'worried', { head: [0, 0.2, 0] }, 0);
    dogBesideMe(S, T, { earsBack: 0.5, head: [0.15, 0, 0] }); dogSay(S, T, 'b4', 'teary', 'talk', 'sad');
    cam(C, T, u, [BED.x + 4.2, 11.0, PILLOW[1] + 7.8], [BED.x + 3.8, 10.4, PILLOW[1] + 7.2], [BED.x - 0.9, 4.0, PILLOW[1] + 2.2], null, 42, 0.005);
  }, { chip: 'I’M SORRY 🥺' });
  // 32. "And only one day to say it.": Biscuit close, moonlight on his face, a sad little smile
  add(w('b4', 10) - 0.1, 'home', NITE, (T, t, u, S, C) => {
    R(S, T); nightRoom(S); S.setClock(11, 59);
    lieInBed(S, S.mePJ, 'teary', { head: [0, 0.2, 0] }, 0);
    dogBesideMe(S, T, { earsBack: 0.4, head: [0.05, 0, 0.12] }); dogSay(S, T, 'b4', 'teary', 'talk', 'sad');
    const [cp, h, fv] = dogCU(S, 38, 1.0);
    cam(C, T, u, cp, [cp[0] + 0.15, cp[1] - 0.05, cp[2] - 0.5], h, null, fv, 0.004);
  }, { chip: 'ONLY ONE DAY 🥺' });
  // 33. "Like what?": me, close, turned to him on the pillow
  add(ls('m1') - 0.12, 'home', NITE, (T, t, u, S, C) => {
    R(S, T); nightRoom(S); S.setClock(11, 59);
    lieInBed(S, S.mePJ, talk(T, 'm1', 'gasp', 'teary'), { head: [0, -0.6, 0] }, 0);
    dogBesideMe(S, T, { earsBack: 0.3 }); S.dog.setFace('sad');
    const [cp, h] = meCU(S);
    cam(C, T, u, cp, [cp[0] - 0.2, cp[1] - 0.2, cp[2] - 0.3], h, null, 36, 0.004);
  }, { chip: 'LIKE WHAT? 🥺' });
  // 34. "Like... you're my favorite person.": Biscuit close; big puppy eyes; a heart floats up
  add(ls('b5') - 0.1, 'home', NITE, (T, t, u, S, C) => {
    R(S, T); nightRoom(S); S.setClock(11, 59);
    lieInBed(S, S.mePJ, 'teary', { head: [0, 0.2, 0] }, 0);
    dogBesideMe(S, T, { earsBack: 0, ears: 0.6, head: [0, 0, 0.15], wag: T * 4 }); dogSay(S, T, 'b5', T > w('b5', 1) ? 'love' : 'puppy', 'talk', 'neutral');
    S.emo('❤️', dogHead(S.dog, 1.2, 0.2), T, w('b5', 3), { size: 0.6, dur: 1.4, rise: 1.2 });
    const [cp, h, fv] = dogCU(S, 34, 0.85);
    cam(C, T, u, cp, [cp[0] + 0.1, cp[1] - 0.05, cp[2] - 0.4], h, null, fv, 0.004);
  }, { chip: 'MY FAVORITE PERSON ❤️' });
  // 35. "Even on bad days.": the two-shot: I'm crying a little; his paw on my arm
  add(w('b5', 5) - 0.1, 'home', NITE, (T, t, u, S, C) => {
    R(S, T); nightRoom(S); S.setClock(11, 59);
    lieInBed(S, S.mePJ, 'gladCry', { head: [0, 0.2, 0], armL: [-0.4, 0, -0.45] }, 0);
    dogBesideMe(S, T, { ears: 0.6, head: [0.05, 0, 0.15], wag: T * 4 }); dogSay(S, T, 'b5', 'love', 'talk', 'neutral');
    cam(C, T, u, [BED.x + 3.6, 10.6, PILLOW[1] + 7.0], [BED.x + 3.3, 10.2, PILLOW[1] + 6.5], [BED.x - 0.9, 3.9, PILLOW[1] + 2.0], null, 40, 0.004);
  }, { chip: 'EVEN ON BAD DAYS 🌧️' });
  // 36. "Thanks for picking me at the shelter.": the photo on my corkboard: me and a tiny Biscuit; a slow push in
  add(w('b5', 9) - 0.1, 'home', NITE, (T, t, u, S, C) => {
    R(S, T); nightRoom(S, 6); S.setClock(11, 59); S.moon.intensity = 26;
    const [dx, dz] = DESK;
    cam(C, T, u, [11.0, 9.2, dz - 0.9], [12.8, 9.05, dz - 0.9], [16, 9.0, dz - 0.9], null, 40, 0.003);
  }, { chip: 'THANKS FOR PICKING ME 🥹' });
  // 37. "Then the clock hit midnight.": 11:59 -> 12:00; a little sparkle leaves Biscuit
  const tMid = w('l10', 4);
  add(ls('l10') - 0.12, 'home', NITE, (T, t, u, S, C) => {
    R(S, T); nightRoom(S); S.setClock(T > tMid ? 12 : 11, T > tMid ? 0 : 59);
    lieInBed(S, S.mePJ, 'teary', { head: [0, 0.2, 0] }, 0);
    dogBesideMe(S, T, { ears: 0.6 }); S.dog.setFace('love');
    S.glow(S.clockAt, 1.6 + kick(T, tMid, 2.0, 0.6), 0.6 + kick(T, tMid, 0.4, 0.6), 0, 0xff3a3a);
    const ca = S.clockAt;
    cam(C, T, u, [ca[0] + 1.2, ca[1] + 0.8, ca[2] + 5.6], [ca[0] + 0.9, ca[1] + 0.6, ca[2] + 4.4], ca, null, 36, 0.004);
  }, { chip: 'MIDNIGHT 🕛' });
  // 38. "I love you... woof.": he gets the words out as the magic leaves him: sparkles float off; the last word is a woof
  add(ls('b6') - 0.1, 'home', NITE, (T, t, u, S, C) => {
    R(S, T); nightRoom(S); S.setClock(12, 0);
    lieInBed(S, S.mePJ, T > w('b6', 3) ? 'gladCry' : 'teary', { head: [0, 0.2, 0] }, 0);
    const woof = T > w('b6', 3) - 0.05;
    dogBesideMe(S, T, { ears: woof ? 1 : 0.6, head: [woof ? -0.2 : 0, 0, 0.1], wag: T * (woof ? 18 : 4) });
    S.dog.setFace2(woof ? 'happy' : 'love', woof ? (T < w('b6', 3) + 0.35 ? 'bark' : 'happy') : talk(T, 'b6', 'talk', 'neutral'));
    S.stars(dogHead(S.dog, 1.0, 0), T, w('b6', 2), { cnt: 10, dur: 1.2, spread: 2.0, size: 0.4, colors: [0xfff1b0, 0xffffff, 0xffd34d] });
    S.word('WOOF!', dogHead(S.dog, 1.4, 0.5), T, w('b6', 3), { size: 0.6, dur: 0.8, rise: 0.3 });
    cam(C, T, u, [BED.x + 3.8, 10.2, PILLOW[1] + 7.0], [BED.x + 3.4, 9.8, PILLOW[1] + 6.4], [BED.x - 0.8, 4.2, PILLOW[1] + 2.2], null, 40, 0.004);
  }, { chip: 'I LOVE Y— WOOF 🐶' });
  // 39. "He can't talk anymore. But that's okay.": I hug him; the camera drifts up and back
  add(ls('l11') - 0.15, 'home', NITE, (T, t, u, S, C) => {
    R(S, T); nightRoom(S); S.setClock(12, 0);
    lieInBed(S, S.mePJ, 'gladCry', { head: [0, 0.2, 0], armL: [-0.5, 0, -0.55], armR: [0.1, 0, -0.1] }, 0);
    dogCurled(S, T, { ears: 0.5, wag: T * 6, head: [0.1, 0, 0.2] }); S.dog.setFace('love');
    cam(C, T, u, [BED.x + 3.4, 9.6, PILLOW[1] + 6.4], [BED.x + 5.0, 13.0, PILLOW[1] + 9.4], [BED.x - 0.9, 3.7, PILLOW[1] + 2.2], null, 42, 0.004);
  }, { chip: 'HE CAN’T TALK ANYMORE' });
  // 40. "I know what he's saying.": he licks my face; tail going; I laugh through the tears
  add(w('l11', 7) - 0.1, 'home', NITE, (T, t, u, S, C) => {
    R(S, T); nightRoom(S); S.setClock(12, 1);
    lieInBed(S, S.mePJ, 'laugh', { head: [0, 0.2, 0], armL: [-0.5, 0, -0.55] }, 0);
    dogCurled(S, T, { ears: 1, wag: T * 20, head: [-0.1, 0, 0.1 + Math.sin(T * 10) * 0.12] }); S.dog.setFace2('happy', Math.sin(T * 10) > 0 ? 'lick' : 'happy');
    S.word('LICK!', S.headAt(S.mePJ, 1.0, 0.6), T, w('l11', 8), { size: 0.5, dur: 0.6, rise: 0.3 });
    S.emo('💛', dogHead(S.dog, 1.1, 0.1), T, w('l11', 9), { size: 0.6, dur: 1.2, rise: 1.0 });
    cam(C, T, u, [BED.x + 2.8, 8.8, PILLOW[1] + 5.6], [BED.x + 2.6, 8.6, PILLOW[1] + 5.2], [BED.x - 0.9, 3.9, PILLOW[1] + 2.0], null, 38, 0.005);
  }, { chip: 'I KNOW WHAT HE’S SAYING ❤️' });

  // ======================= THE NEXT DAY =======================
  // 41. "Oh, and Lily? The next day,": the school's front, a sunny morning; me and Biscuit walk up; Lily by the steps
  add(ls('l12') - 0.12, 'town', DAY, (T, t, u, S, C) => {
    R(S, T); S.light(SX, SZ + 6, 1);
    const z = -15.5 - t * 2.2;
    S.put(S.me, SX - 0.9, z, Math.PI, walkP(T, 8, 0.45), 'nervous'); S.myBag.visible = true;
    dog(S, SX + 1.2, z - 1.0, Math.PI, { walk: T * 11, wag: T * 16, ears: 0.9 }); S.dog.setFace('happy');
    S.leash(S.hand(S.me, 'R'), dogHead(S.dog, -0.55, -0.1), 0.4);
    S.put(S.lily, SX + 2.6, -24.6, 0.1, {}, 'smile', 0.5); S.lilyBag.visible = true;
    [[-6, -26.5, 0.3], [6.8, -26, -0.4]].forEach(([dx, zz, ry], i) => { S.put(S.kids[i + 4], SX + dx, zz, ry, {}, 'happy', 0.5); });
    cam(C, T, u, [SX + 1.0, 3.4, -4.0], [SX + 0.8, 3.5, -6.0], [SX + 1.0, 3.0, -22], null, 46, 0.012);
  }, { chip: 'THE NEXT DAY ☀️', hud: pin('MAPLE ELEMENTARY', ls('l12')) });
  // 42. "she said hi first.": Lily waves to me; I go starry
  add(w('l12', 6) - 0.1, 'town', DAY, (T, t, u, S, C) => {
    R(S, T); S.light(SX, SZ + 6, 1);
    S.put(S.me, SX - 0.9, -20.2, Math.PI - 0.25, { armR: [-0.7, 0, 0.2] }, T > w('l12', 8) ? 'starry' : 'nervous'); S.myBag.visible = true;
    dog(S, SX + 0.6, -21.4, Math.PI - 0.4, { sit: true, wag: T * 18, ears: 1 }); S.dog.setFace('happy');
    S.leash(S.hand(S.me, 'R'), dogHead(S.dog, -0.55, -0.1), 0.4);
    S.put(S.lily, SX + 2.6, -24.6, face(SX + 2.6, -24.6, SX - 0.9, -20.2), WAVE(T), 'sweet', 0.5); S.lilyBag.visible = true;
    cam(C, T, u, [SX - 0.4, 5.0, -15.2], [SX - 0.2, 4.9, -16.0], [SX + 1.3, 3.4, -24.0], null, 48, 0.01);
  }, { chip: 'SHE SAID HI FIRST 👋' });
  // 43. "Hi!": Lily close, waving, a little shy
  add(ls('y0') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    R(S, T); S.light(SX, SZ + 6, 1);
    S.put(S.lily, SX + 2.6, -24.6, face(SX + 2.6, -24.6, SX - 0.9, -20.2), WAVE(T, { bob: 0.05 }), talk(T, 'y0', 'happy', 'sweet'), 0.5); S.lilyBag.visible = true;
    S.emo('💖', S.headAt(S.lily, 1.6, 0.2), T, ls('y0') + 0.2, { size: 0.6, dur: 1.2, rise: 0.8 });
    const h = S.headAt(S.lily, 0.4, 0.3);
    cam(C, T, u, [h[0] - 2.6, h[1] + 0.2, h[2] + 4.4], [h[0] - 2.2, h[1] + 0.15, h[2] + 3.8], [h[0], h[1] - 0.2, h[2]], null, 40, 0.006);
  }, { chip: '“HI!” 💖' });
  // 44. "And every night, I tell him back. You're my favorite too.": my room, night: me whispering to him, Mister Snuggles
  //     between his paws; the camera rises to the window and the moon
  add(ls('l13') - 0.15, 'home', NITE, (T, t, u, S, C) => {
    R(S, T); nightRoom(S, 5); S.setClock(9, 0);
    lieInBed(S, S.mePJ, T > w('l13', 7) ? 'sweet' : 'smile', { head: [0, 0.2, 0], armL: [-0.5, 0, -0.55] }, 0);
    dogCurled(S, T, { ears: 0.4, head: [0.3, 0, 0.15], wag: T * 3 }); S.dog.setFace(T > w('l13', 9) ? 'sleep' : 'love');
    S.teddy.visible = true; S.teddy.scale.setScalar(0.6); const th = dogHead(S.dog, -0.6, 1.0); S.teddy.position.set(th[0] - 0.3, BTOP + 0.05, th[2] + 0.4); S.teddy.rotation.set(-0.2, -1.2, 0);
    S.emo('❤️', S.headAt(S.mePJ, 0.8, 0.6), T, w('l13', 8), { size: 0.6, dur: 1.6, rise: 1.2 });
    const kq = (q) => ease(clamp((q - 0.3) / 0.7));
    cam(C, T, u, [BED.x + 3.6, 10.0, PILLOW[1] + 6.8], [WIN[0] - 3.0, 9.4, 4.0], [BED.x - 0.9, 3.8, PILLOW[1] + 2.2], [WIN[0], WIN[1], -14], 44, 0.004, kq);
  }, { chip: 'YOU’RE MY FAVORITE TOO ❤️' });

  return { shots };
}
