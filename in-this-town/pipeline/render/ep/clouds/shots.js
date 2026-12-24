// Shot list for "In This Town - The Name in the Clouds" (Part 39). Bright Roblox style, cuts every 1-2.5 s, label chips,
// a location pin. On your birthday morning the clouds write your name across the sky and the whole town waves. Lily got
// a heart; Jake's was seen from the next town. Mine: THEA, then TOE ("Happy birthday, Toe!"), and a whole year of Toe;
// even the dog looked at my feet. On my tenth I didn't look up, until Grandpa tapped my shoulder: the clouds were
// drawing a giant picture of me blowing out ten candles with everyone I love around me. Then: this year Jake got JAEK.
import * as THREE from 'three';
import { lerp, lerpV, ease, easeOut, easeIn, clamp, noise1 } from '/src/lib.js';
import { makeTown, MY_H, MAILBOX, SKY, SKY_MIA, SKY_JAKE, SKY_PIC } from './sets.js';

export const makers = { town: () => makeTown() };
export const captionStyle = { size: 92, weight: 800, stroke: 0.13, shadow: 0.5, y: 0.72, color: '#ffffff', voiceColor: '#ffd23f', voiceScale: 1.35,
  emoji: { birthday: '🎂', morning: '🌅', clouds: '☁️', name: '✍️', sky: '☁️', waves: '👋', lily: '💗', heart: '💗', big: '😎', town: '🏘️',
    theo: '👋', eighth: '🎂', thea: '😐', laughed: '😂', ninth: '🎂', outside: '🏃', toe: '🦶', year: '📅', dog: '🐶', feet: '🦶',
    tenth: '🎂', grandpa: '👴', shoulder: '👆', drawing: '🎨', picture: '🖼️', candles: '🕯️', love: '❤️', quiet: '🤫',
    practising: '😉', jake: '😏', jaek: '😂' } };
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
  const WAVE = (T, ph = 0, x = {}) => ({ armR: [-2.6, 0, 0.35 + Math.sin(T * 10 + ph) * 0.35], ...x });
  const SIT = (x = {}) => ({ sit: true, armL: [-0.55, 0, 0.12], armR: [-0.55, 0, -0.12], ...x });
  const UP = (x = {}) => ({ head: [-0.55, 0, 0], ...x });          // looking up at the sky
  const HIPS = (x = {}) => ({ armL: [-0.3, 0, -0.62], armR: [-0.3, 0, 0.62], ...x });   // fists on hips
  const SHOUT = (x = {}) => ({ armL: [-2.2, 0, -0.5], armR: [-2.2, 0, 0.5], lean: -0.1, ...x });   // hands cupped round the mouth
  const LAUGHP = (T, x = {}) => ({ armL: [-0.6, 0, 0.5], armR: [-0.6, 0, -0.5], bob: Math.abs(Math.sin(T * 10)) * 0.2, lean: -0.15 + Math.sin(T * 10) * 0.05, ...x });
  const POINTUP = (x = {}) => ({ armR: [-2.9, 0, 0.1], ...x });
  const POINT = (x = {}) => ({ armR: [-1.55, 0, 0.0], ...x });
  const blink = (T, ph = 0) => (((T + ph) % 2.6) < 0.12 ? 1 : 0);
  const add3 = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  const shots = [];
  const add = (start, set, fx, run, extra = {}) => shots.push({ start, set, fx, run, ...extra });
  const DAY = { exposure: 1.02, bloom: [0.35, 0.5, 0.86], vignette: 0.2, sat: 1.2 };
  const SKYFX = { exposure: 1.0, bloom: [0.4, 0.55, 0.82], vignette: 0.16, sat: 1.25 };
  const RULE = 'BIRTHDAY 🎂 = YOUR NAME IN THE CLOUDS ☁️';
  const R = (S, x = 0, z = 0, mood = 0) => { S.reset(); S.setMood(mood); S.light(x, z, 1.2); };
  const HX = MY_H[0], LAWN = -2, PORCH = -18.6, SY = 1.25, GATE = -11.2;   // PORCH/SY: standing on the porch floor   // where we stand on the road; the porch edge (seat height); our gate
  const JX = 40;                                             // Jake's house
  const form = (T, t0, dur) => clamp((T - t0) / dur);
  // neighbours on the sidewalks and the road, all facing the sky over our house (or a point)
  const town = (S, T, n, { mode = 'idle', face = 'happy', look = [HX, -170], cx = HX, rows = 3, z0 = -6, scale = 0.9, faceMix = null } = {}) =>
    S.place(S.fol, T, n, (p) => {
      const per = Math.ceil(n / rows), row = Math.floor(p.i / per), col = p.i % per;
      const x = cx - per * 1.6 + col * 3.2 + (row % 2) * 1.5 + Math.sin(p.i * 7.1) * 0.6, z = z0 + row * 3.2 + Math.cos(p.i * 3.3) * 0.6;
      return [x, z, Math.atan2(look[0] - x, look[1] - z) + Math.sin(p.i * 2.3) * 0.15];
    }, { mode, face, look, scale, faceMix });

  // ======================= THE RULE =======================
  // 1. "In this town, on your birthday morning": Mia on Grandma's front lawn in her pyjamas-yellow tee, bouncing on her
  //    toes and looking up; the camera low on the sidewalk
  const tMia = 0.5;
  add(0, 'town', DAY, (T, t, u, S, C) => {
    R(S, -40, -12);
    S.put(S.mia, -40, -2, Math.PI + 0.25, UP(CHEER(T, 0, { bob: Math.abs(Math.sin(T * 6)) * 0.35 })), 'starry');
    S.put(S.mom2, -43.5, -0.5, Math.PI - 0.3, UP(WAVE(T)), 'happy');
    S.sky2.show('MIA', form(T, tMia, 3.0), T, SKY_MIA);
    cam(C, T, u, [-38.6, 2.0, -7.6], [-38.9, 1.7, -7.0], [-40.6, 3.0, -1], [-40.8, 3.4, 0], 44, 0.012);
  }, { chip: RULE, hud: pin('OUR STREET', 0.2) });
  // 2. "the clouds write your name across the sky": looking straight up over Grandma's roof: the clouds join up into
  //    MIA, left to right, like handwriting
  add(w('l01', 7) - 0.1, 'town', SKYFX, (T, t, u, S, C) => {
    R(S, -40, -12);
    S.put(S.mia, -40, -2, Math.PI + 0.25, UP(CHEER(T)), 'starry');
    S.sky2.show('MIA', form(T, tMia, 3.0), T, SKY_MIA);
    cam(C, T, u, [-38.8, 1.6, 4.5], [-39.2, 1.4, 4.0], [-40, 130, -150], [-40, 165, -180], 58, 0.01);
  });
  // 3. "And the whole town looks up and waves.": the neighbours in the street, faces up, every hand waving at the sky
  add(ls('l02') - 0.12, 'town', DAY, (T, t, u, S, C) => {
    R(S, -36, 0);
    town(S, T, 36, { mode: 'cheer', face: 'happy', look: [-40, -200], cx: -36, z0: -2.5, scale: 0.85 });
    S.put(S.mia, -40, -5.6, Math.PI + 0.25, UP(CHEER(T)), 'starry');
    cam(C, T, u, [-27, 8.5, -14.5], [-28, 8.0, -14.0], [-37, 2.4, 1], [-37.5, 2.6, 2], 44, 0.015);
  }, { chip: 'THE WHOLE TOWN WAVES 👋' });

  // ======================= LILY, JAKE =======================
  // 4. "My sister's said Lily, with a little heart.": Lily on our lawn, hands clasped, LILY and a heart over our roof
  const tLily = ls('l03') - 0.4;
  add(ls('l03') - 0.12, 'town', SKYFX, (T, t, u, S, C) => {
    R(S, HX, LAWN);
    S.put(S.lily, HX - 0.3, LAWN, Math.PI + 0.3, UP(CHEER(T, 1, { bob: Math.abs(Math.sin(T * 7)) * 0.4 })), 'starry');
    S.sky2.show('LILY', form(T, tLily, 2.6), T, SKY);
    cam(C, T, u, [HX + 0.5, 0.6, LAWN + 7.4], [HX + 0.4, 0.7, LAWN + 6.8], [HX - 1, 105, -120], [HX - 1, 125, -140], 62, 0.012);
  }, { chip: 'MY SISTER: LILY 💗', hud: pin('OUR HOUSE', ls('l03')) });
  // 5. "Jake's was so big": Jake next door, fists on hips, chest out; JAKE across half the sky
  add(w('l03', 8) - 0.1, 'town', SKYFX, (T, t, u, S, C) => {
    R(S, JX, LAWN);
    S.put(S.jake, JX + 0.6, LAWN, Math.PI * 0.85, HIPS({ lean: -0.08, head: [-0.3, 0, 0] }), 'smug');
    S.sky2.show('JAKE', form(T, w('l03', 8) - 0.6, 1.4), T, SKY_JAKE);
    cam(C, T, u, [JX - 0.3, 0.6, LAWN + 7.6], [JX - 0.2, 0.7, LAWN + 7.0], [JX + 2, 125, -130], [JX + 2, 150, -150], 64, 0.012);
  }, { chip: 'JAKE NEXT DOOR 😎', hud: pin('JAKE\'S HOUSE') });
  // 6. "they saw it in the next town": far away over the fields: the whole town is tiny and JAKE fills the sky
  add(w('l03', 12) - 0.1, 'town', SKYFX, (T, t, u, S, C) => {
    R(S, JX, 0);
    S.sky2.show('JAKE', 1, T, SKY_JAKE, { puff: 1.2 });
    cam(C, T, u, [JX + 30, 9, 330], [JX + 24, 10, 300], [JX, 100, -180], [JX, 106, -180], 42, 0.01);
  }, { chip: 'THEY SAW IT IN THE NEXT TOWN 🔭' });

  // ======================= THEA =======================
  // 7. "My name is Theo.": me on our lawn, a big wave to the camera
  add(ls('l04') - 0.12, 'town', DAY, (T, t, u, S, C) => {
    R(S, HX, LAWN);
    S.put(S.theo, HX - 1, LAWN, 0.15, WAVE(T), talk(T, 'l04', 'happy', 'smile'));
    S.put(S.lily, HX + 3.2, LAWN - 2.5, -0.3, {}, 'smile');
    cam(C, T, u, [HX - 0.4, 2.6, LAWN + 9.6], [HX - 0.7, 2.5, LAWN + 8.4], [HX - 0.2, 2.6, LAWN - 1], null, 42, 0.012);
  }, { chip: 'ME: THEO 👋', hud: pin('OUR HOUSE') });
  // 8. "And on my eighth birthday, the sky wrote...": over my shoulder, everyone on the lawn looking up; the clouds start
  //    to gather over the roof
  const tThea = w('l04', 9) - 0.3;
  add(w('l04', 4) - 0.1, 'town', SKYFX, (T, t, u, S, C) => {
    R(S, HX, LAWN);
    S.put(S.theo, HX - 1, LAWN, Math.PI, UP(CHEER(T, 0.5, { bob: Math.abs(Math.sin(T * 6)) * 0.25 })), 'starry');
    S.put(S.lily, HX + 2.5, LAWN - 0.6, Math.PI - 0.2, UP(), 'happy');
    S.put(S.mom2, HX - 4.5, LAWN + 1.2, Math.PI + 0.2, UP(), 'happy');
    S.put(S.dad, HX + 5.5, LAWN + 1.6, Math.PI - 0.15, UP(), 'happy');
    S.sky2.show('THEA', form(T, tThea, 2.6) * 0.92, T, SKY);
    cam(C, T, u, [HX + 0.6, 1.2, LAWN + 10.5], [HX + 0.4, 1.1, LAWN + 9.6], [HX - 1, 80, -90], [HX - 1, 100, -110], 58, 0.012);
  }, { chip: 'MY 8TH BIRTHDAY 🎂' });
  // 9. "Thea.": the clouds finish: THEA
  add(ls('m0') - 0.2, 'town', SKYFX, (T, t, u, S, C) => {
    R(S, HX, LAWN);
    S.sky2.show('THEA', Math.max(0.92, form(T, tThea, 2.6)), T, SKY);
    cam(C, T, u, [HX, 2.2, LAWN + 4], [HX, 2.2, LAWN + 3.5], [HX, 175, -170], [HX, 185, -180], 50, 0.008);
  }, { chip: '"THEA" 😐' });
  // 10. "Everybody laughed.": my deadpan face, then the street laughing
  add(le('m0') + 0.05, 'town', DAY, (T, t, u, S, C) => {
    R(S, HX, LAWN);
    S.put(S.theo, HX - 1, LAWN, Math.PI, { head: [-0.2, 0, 0] }, blink(T) ? 'shut' : 'stare');
    cam(C, T, u, [HX - 1, 2.7, LAWN - 3.6], [HX - 1, 2.7, LAWN - 3.1], [HX - 1, 3.0, LAWN], null, 40, 0.006);
  });
  add(ls('l05') - 0.05, 'town', DAY, (T, t, u, S, C) => {
    R(S, HX, 0);
    town(S, T, 30, { mode: 'laugh', face: 'laugh', look: [HX - 1, LAWN], cx: HX + 1, z0: 4.5, rows: 2 });
    S.put(S.jake, HX + 2.5, 2.2, face(HX + 2.5, 2.2, HX - 1, LAWN), POINT(LAUGHP(T)), 'laugh');
    cam(C, T, u, [HX - 2.2, 3.2, LAWN - 1.5], [HX - 2.0, 3.4, LAWN - 2.2], [HX + 1.5, 2.6, 4], null, 50, 0.015);
  }, { chip: 'EVERYBODY LAUGHED 😂' });

  // ======================= TOE =======================
  // 11. "On my ninth birthday, I ran outside": out of the front door, down the porch steps, onto the lawn
  const tRun = ls('l06') - 0.1;
  add(tRun, 'town', DAY, (T, t, u, S, C) => {
    R(S, HX, LAWN);
    const k = clamp((T - tRun) / 2.4), z = lerp(-20.5, LAWN, k), y = z < -17 ? 1.25 : z < -16 ? 0.5 : 0;
    S.put(S.theo, HX, z, 0, k < 1 ? RUN(T) : CHEER(T), 'happy', y);
    cam(C, T, u, [HX + 3.2, 2.4, LAWN + 7], [HX + 2.4, 2.4, LAWN + 6], [HX, 3.4, -19], [HX, 3.0, LAWN], 46, 0.02);
  }, { chip: 'MY 9TH BIRTHDAY 🎂' });
  // 12. "and the sky wrote...": up at the roof: the clouds gather
  const tToe = w('l06', 8) - 0.3;
  add(w('l06', 7) - 0.1, 'town', SKYFX, (T, t, u, S, C) => {
    R(S, HX, LAWN);
    S.put(S.theo, HX, LAWN, Math.PI, UP({ armL: [-0.3, 0, -0.2], armR: [-0.3, 0, 0.2] }), 'starry');
    S.sky2.show('TOE', form(T, tToe, 2.0) * 0.9, T, SKY);
    cam(C, T, u, [HX + 0.9, 1.9, LAWN + 5.5], [HX + 0.6, 1.8, LAWN + 4.8], [HX, 90, -95], [HX, 110, -115], 60, 0.01);
  });
  // 13. "Toe.": TOE
  add(ls('m1') - 0.2, 'town', SKYFX, (T, t, u, S, C) => {
    R(S, HX, LAWN);
    S.sky2.show('TOE', Math.max(0.9, form(T, tToe, 2.0)), T, SKY);
    cam(C, T, u, [HX, 2.2, LAWN + 4], [HX, 2.2, LAWN + 3.2], [HX, 175, -170], [HX, 185, -180], 48, 0.008);
  }, { chip: '"TOE" 🦶' });
  // 14. "Happy birthday, Toe!": Jake on the sidewalk, hands round his mouth, shouting it at the whole street
  add(ls('k0') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    R(S, HX + 6, 8);
    const sh = T < le('k0') - 0.3;
    S.put(S.jake, HX + 6, 8.6, face(HX + 6, 8.6, HX - 1, LAWN), sh ? POINT({ bob: Math.abs(Math.sin(T * 9)) * 0.12, lean: -0.12 }) : POINT(LAUGHP(T)), sh ? 'yell' : 'laugh');
    town(S, T, 14, { mode: 'laugh', face: 'laugh', look: [HX - 1, LAWN], cx: HX + 15, z0: 11, rows: 2 });
    cam(C, T, u, [HX + 3.0, 2.7, 2.6], [HX + 3.4, 2.7, 3.4], [HX + 6.2, 3.0, 8.6], null, 40, 0.02);
  }, { chip: 'JAKE 😂' });
  // 15. "For a whole year, everybody called me Toe.": me walking to school along the sidewalk; kids point and laugh
  add(ls('l07') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    const x = lerp(22, 30, clamp(t / 2.6));
    R(S, x, 9.6);
    S.put(S.theo, x, 9.4, Math.PI / 2, walkP(T, 7, 0.45, { head: [0.25, 0, 0] }), 'annoyed');
    S.place(S.fol, T, 3, (p) => [x + 1.8 + p.i * 1.3, 11.4 + (p.i % 2) * 0.8, -Math.PI / 2 - 0.5], { mode: 'point', face: 'laugh', look: [x, 9.4], scale: 0.72 });
    cam(C, T, u, [x + 0.9, 2.8, 2.4], [x + 0.9, 2.8, 2.6], [x + 0.9, 2.5, 10.2], null, 54, 0.012);
  }, { chip: 'A WHOLE YEAR OF "TOE" 🦶' });
  // 16. "Even the dog looked at my feet.": low on the grass: the dog sits and stares at my sneakers, head tilted
  add(w('l07', 8) - 0.1, 'town', DAY, (T, t, u, S, C) => {
    R(S, HX, LAWN);
    S.put(S.theo, HX, LAWN, 0, { head: [0.45, 0, 0] }, 'annoyed');
    S.dog.root.visible = true; S.dog.at(HX + 0.2, 0, LAWN + 2.4, Math.PI); S.dog.pose({ sit: 1 }); S.dog.setFace('happy');
    S.dog.root.rotation.z = Math.sin(T * 2.2) * 0.12;
    cam(C, T, u, [HX + 3.6, 1.1, LAWN + 5.0], [HX + 3.2, 1.0, LAWN + 4.5], [HX, 1.0, LAWN + 1.4], null, 44, 0.008);
  }, { chip: 'EVEN THE DOG 🐶👀🦶' });

  // ======================= THE TENTH BIRTHDAY =======================
  // 17. "So on my tenth birthday, I didn't even look up.": on the porch steps, hood on, head down
  add(ls('l08') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    R(S, HX, PORCH, 0.15);
    S.put(S.theo, HX, PORCH, 0, { head: [0.55, 0, 0], lean: 0.08, armL: [0.05, 0, 0.12], armR: [0.05, 0, -0.12] }, blink(T) ? 'shut' : 'tired', SY);
    cam(C, T, u, [HX + 4.2, 3.2, PORCH + 8.5], [HX + 3.2, 3.2, PORCH + 6.8], [HX, 3.4, PORCH], null, 40, 0.008);
  }, { chip: 'MY 10TH BIRTHDAY 😔', hud: pin('OUR PORCH', ls('l08')) });
  // 18. "Then Grandpa tapped me on the shoulder.": Grandpa leans down and taps
  const tTap = w('l09', 3);
  add(ls('l09') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    R(S, HX, PORCH, 0.15);
    const tap = Math.max(0, Math.sin(clamp((T - tTap) / 0.5) * Math.PI * 2)) * 0.25;
    S.put(S.theo, HX, PORCH, T > tTap + 0.2 ? 0.6 : 0, { head: [T > tTap + 0.2 ? 0.1 : 0.55, 0, 0], lean: 0.08, armL: [0.05, 0, 0.12], armR: [0.05, 0, -0.12] }, T > tTap + 0.2 ? 'neutral' : 'tired', SY);
    S.put(S.gpa, HX + 2.3, PORCH - 0.6, -1.2, { lean: 0.12, armR: [-1.35 - tap, 0, 0.05] }, 'smile', SY);
    cam(C, T, u, [HX - 4.2, 3.4, PORCH + 7.2], [HX - 3.4, 3.4, PORCH + 6.4], [HX + 1.0, 3.6, PORCH - 0.3], null, 42, 0.01);
  });
  // 19. "Theo. You need to see this.": Grandpa, eyes wide, pointing past me at the sky
  add(ls('g0') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    R(S, HX, PORCH, 0.15);
    S.put(S.gpa, HX + 2.1, PORCH - 1.4, 0.35, POINTUP({ lean: 0.1, head: [-0.15, 0, 0] }), talk(T, 'g0', 'shock', 'gasp'), SY);
    S.put(S.theo, HX - 0.4, PORCH + 0.6, 0.6, { head: [0.05, 0, 0] }, 'neutral', SY);
    cam(C, T, u, [HX + 1.4, 3.8, PORCH + 11.0], [HX + 1.5, 3.8, PORCH + 10.0], [HX + 1.6, 5.4, PORCH - 1.4], null, 42, 0.01);
  }, { chip: 'GRANDPA 👴' });

  // ======================= THE PICTURE =======================
  const tPic = ls('l10') - 0.2;
  const pic = (T, S, sc = 1) => S.sky2.show('PICTURE', form(T, tPic, 5.2), T, SKY_PIC, { puff: sc });
  // 20. "The clouds weren't writing anything.": I lift my head; over my shoulder, the clouds over the street are moving
  add(ls('l10') - 0.1, 'town', SKYFX, (T, t, u, S, C) => {
    R(S, HX, PORCH, 0.15);
    const up = clamp((T - ls('l10')) / 1.2);
    S.put(S.theo, HX, PORCH, 0, { head: [lerp(0.55, -0.6, ease(up)), 0, 0], armL: [lerp(0.05, -0.4, up), 0, 0.12], armR: [lerp(0.05, -0.4, up), 0, -0.12] }, up > 0.5 ? 'shock' : 'neutral', SY);
    S.put(S.gpa, HX + 2.1, PORCH - 1.4, 0.2, POINTUP({ head: [-0.5, 0, 0] }), 'starry', SY);
    cam(C, T, u, [HX + 1.2, 2.6, PORCH + 4.2], [HX + 0.9, 2.5, PORCH + 3.6], [HX, 3.7, PORCH], [HX, 4.0, PORCH], 40, 0.008);
  }, { chip: 'THE CLOUDS WEREN\'T WRITING... 🤔' });
  // 21. "They were drawing.": wide from the road: the two of us on the porch, the picture coming together over the street
  add(w('l10', 5) - 0.1, 'town', SKYFX, (T, t, u, S, C) => {
    R(S, HX, 0, 0.15);
    S.put(S.theo, HX - 0.6, -6.6, 0, UP({ armL: [-0.3, 0, -0.3], armR: [-0.3, 0, 0.3] }), 'starry');
    S.put(S.gpa, HX + 1.8, -7.0, -0.1, UP({ armR: [-2.6, 0, -0.3] }), 'starry');
    pic(T, S);
    cam(C, T, u, [HX + 0.8, 1.0, -16.2], [HX + 0.7, 1.0, -15.6], [HX + 0.5, 105, 110], [HX + 0.5, 125, 130], 62, 0.01);
  }, { chip: 'THEY WERE DRAWING ☁️🎨' });
  // 22. "A giant picture of me, blowing out ten candles": the whole picture, finishing; the camera floats up
  add(ls('l11') - 0.1, 'town', SKYFX, (T, t, u, S, C) => {
    R(S, HX, 0, 0.15);
    pic(T, S);
    cam(C, T, u, [HX, 14, 0], [HX, 26, 14], [HX, 210, 200], [HX, 212, 200], 54, 0.01);
  }, { chip: 'A GIANT PICTURE OF ME 🎂🕯️' });
  // 23. "with everyone I love all around me": the family on the lawn, all looking up; the picture above the street
  add(w('l11', 9) - 0.1, 'town', SKYFX, (T, t, u, S, C) => {
    R(S, HX, LAWN, 0.15);
    const ppl = [[S.theo, 0, 0, 'starry'], [S.gpa, 2.4, -0.6, 'teary'], [S.lily, -2.0, 0.6, 'starry'], [S.mom2, -4.2, -0.8, 'teary'], [S.dad, 4.6, -1.0, 'happy']];
    for (const [c, dx, dz, f] of ppl) S.put(c, HX + dx, GATE + 1.8 + dz, Math.sin(dx) * 0.08, UP(), f);
    S.dog.root.visible = true; S.dog.at(HX - 0.9, 0, GATE + 3.4, 0.2); S.dog.pose({ sit: 1 }); S.dog.setFace('happy');
    cam(C, T, u, [HX + 0.3, 1.8, GATE + 16.5], [HX + 0.3, 1.8, GATE + 15.0], [HX + 0.2, 3.6, GATE + 1.8], [HX + 0.2, 4.2, GATE + 1.8], 46, 0.01);
  }, { chip: 'EVERYONE I LOVE ❤️' });
  // 24. "The whole town went quiet.": the street, everyone still, faces up; the camera cranes up to the picture
  add(ls('l12') - 0.1, 'town', SKYFX, (T, t, u, S, C) => {
    R(S, HX, 0, 0.15);
    town(S, T, 48, { mode: 'gasp', face: 'starry', look: [HX, 210], cx: HX, z0: -6, rows: 3 });
    pic(T, S);
    cam(C, T, u, [HX + 3, 3, -13.5], [HX + 2, 7, -15.5], [HX, 3.5, 0], [HX, 130, 150], 56, 0.008, ease);
  }, { chip: 'THE WHOLE TOWN WENT QUIET 🤫' });
  // 25. "Nobody had ever got a picture before.": Jake, jaw on the floor
  add(w('l12', 5) - 0.1, 'town', DAY, (T, t, u, S, C) => {
    R(S, JX - 8, -8, 0.15);
    S.put(S.jake, JX - 8, -1, Math.PI * 0.05, UP({ armL: [-0.2, 0, 0.3], armR: [-0.2, 0, -0.3] }), 'shock');
    cam(C, T, u, [JX - 7.6, 3.2, 2.6], [JX - 7.7, 3.1, 2.0], [JX - 8, 3.3, -1], null, 40, 0.01);
  }, { chip: 'NOBODY HAD EVER GOT A PICTURE 🤯' });
  // 26. "Names are easy, kiddo. The sky's been practising.": the two of us on the porch steps, his arm round me; a wink
  add(ls('g1') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    R(S, HX, PORCH, 0.2);
    const wk = T > w('g1', 5) && T < w('g1', 7) + 0.3;
    S.put(S.theo, HX - 0.6, -6.6, 0.15, { head: [-0.15, 0.35, 0] }, 'happy');
    S.put(S.gpa, HX + 1.3, -7.0, -0.2, { armR: [-1.25, 0, -0.95], head: [0, -0.35, 0] }, wk ? 'wink' : talk(T, 'g1', 'happy', 'smile'));
    cam(C, T, u, [HX + 0.4, 3.2, 1.2], [HX + 0.4, 3.1, 0.0], [HX + 0.4, 3.4, -6.8], null, 40, 0.008);
  }, { chip: '"THE SKY\'S BEEN PRACTISING" 😉' });

  // ======================= THE END: JAEK =======================
  // 27. "Nobody calls me Toe any more.": walking down the sidewalk, the kids wave and cheer "THEO!"
  add(ls('l13') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    const x = lerp(24, 30, clamp(t / 2));
    R(S, x, 9.6, 0.1);
    S.put(S.theo, x, 9.4, Math.PI / 2, walkP(T, 7, 0.5, { head: [-0.1, 0, 0] }), 'proud');
    S.place(S.fol, T, 3, (p) => [x + 1.8 + p.i * 1.3, 11.4 + (p.i % 2) * 0.8, -Math.PI / 2 - 0.5], { mode: 'cheer', face: 'happy', look: [x, 9.4], scale: 0.72 });
    cam(C, T, u, [x + 0.9, 2.8, 2.4], [x + 0.9, 2.8, 2.6], [x + 0.9, 2.5, 10.2], null, 54, 0.012);
  }, { chip: 'NOBODY CALLS ME TOE 😎' });
  // 28. "Well, except Jake.": Jake on his lawn on his birthday, party smile, arms out to the sky
  add(ls('l14') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    R(S, JX, LAWN, 0.1);
    S.put(S.jake, JX, LAWN, Math.PI * 0.1, HIPS(), 'smug');
    cam(C, T, u, [JX + 0.5, 2.6, LAWN + 6.5], [JX + 0.5, 2.4, LAWN + 5.5], [JX, 2.9, LAWN], null, 42, 0.01);
  }, { chip: 'EXCEPT JAKE 😏', hud: pin('JAKE\'S BIRTHDAY 🎂', ls('l14')) });
  // 29. "And this year, the sky spelled his name...": Jake, arms up, the clouds gathering over his roof
  const tJaek = w('l14', 6) - 0.3;
  add(w('l14', 3) - 0.1, 'town', SKYFX, (T, t, u, S, C) => {
    R(S, JX, LAWN, 0.1);
    S.put(S.jake, JX + 0.6, LAWN, Math.PI, UP(CHEER(T)), 'happy');
    S.sky2.show('JAEK', form(T, tJaek, 2.6) * 0.9, T, SKY_JAKE);
    cam(C, T, u, [JX - 0.3, 0.6, LAWN + 7.6], [JX - 0.2, 0.7, LAWN + 7.0], [JX + 2, 125, -130], [JX + 2, 150, -150], 64, 0.012);
  });
  // 30. "Jaek.": JAEK across the sky
  add(ls('m2') - 0.2, 'town', SKYFX, (T, t, u, S, C) => {
    R(S, JX, LAWN, 0.1);
    S.sky2.show('JAEK', Math.max(0.9, form(T, tJaek, 2.6)), T, SKY_JAKE);
    cam(C, T, u, [JX, 2.2, LAWN + 4], [JX, 2.2, LAWN + 3], [JX, 195, -200], [JX, 205, -210], 56, 0.008);
  }, { chip: '"JAEK" 😂' });
  // 31. Jake's face; me and Lily behind him, laughing our heads off
  add(le('m2') + 0.1, 'town', DAY, (T, t, u, S, C) => {
    R(S, JX, LAWN, 0.1);
    S.put(S.jake, JX, LAWN, Math.PI - 0.15, { armL: [-0.4, 0, 0.6], armR: [-0.4, 0, -0.6], head: [-0.1, 0, 0] }, T < le('m2') + 0.9 ? 'shock' : 'furious');
    S.put(S.theo, JX - 2.8, LAWN + 2.6, Math.PI - 0.5, LAUGHP(T), 'laugh');
    S.put(S.lily, JX - 4.4, LAWN + 3.6, Math.PI - 0.4, LAUGHP(T + 0.3), 'laugh');
    cam(C, T, u, [JX + 0.6, 2.8, LAWN - 6.8], [JX + 0.4, 2.7, LAWN - 5.8], [JX - 0.9, 2.7, LAWN + 1.0], null, 46, 0.012);
  }, { chip: '"JAEK" 😂' });
  return { shots };
}
