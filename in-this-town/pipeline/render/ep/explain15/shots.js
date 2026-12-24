// Shot list for "Explained #15: Why does your voice sound weird in recordings?".
// The hook: the giant head talks, its voice reaching its ears two ways at once; then Max, horrified by a phone: "Is that MY
// voice?!" The story: Max makes his very first video ("What's up everybody... it's MAX!"), plays it back (his own line,
// thinner and higher, out of the phone) and: "That's NOT what I sound like!" Lily: "Yes it is." The science, in the giant
// head: through the AIR (rings out of the mouth and round into the ear) and through your HEAD (your voice shakes the bones
// of your skull, all the way to the inner ear); the bones add the deep, low sounds, so to you your voice sounds deeper; a
// microphone only catches the sound in the air, so the recording is the voice everyone else hears. Every. Single. Day.
// "So I've ALWAYS sounded like this?" "Yep!" The end: Max tries a deeper voice ("Hello. I... am... Max.") and Lily cracks up.
import * as THREE from 'three';
import { lerp, lerpV, ease, easeOut, easeIn, smooth, clamp, noise1 } from '/src/lib.js';
import { makeHome, TABLE, TTOP, SEATS, DADP, DOGP, HEAD, PHONE } from './sets.js';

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
  const H = (x, y, z) => [HEAD[0] + x, y, HEAD[1] + z];          // in the giant head
  const talk = (T, id, open = 'yell', shut = 'smile') => { const l = line(id); if (T < l.s || T > l.e) return shut; return l.words.some((q) => T >= q.s && T <= q.e + 0.04) && Math.sin(T * 26) > -0.3 ? open : shut; };
  const talking = (T, id) => { const l = line(id); return T >= l.s && T <= l.e ? 1 : 0; };
  const home = (S, where = null) => { S.reset(); S.cat.root.scale.setScalar(0.5); S.show(where); };
  const head = (S) => { home(S, 'head'); S.light('dio'); };

  // ----- the kitchen table -----
  const SITY = (sc) => 2.475 - 2 * sc + 0.1;
  const REST = { armL: [-1.2, 0, 0.12], armR: [-1.2, 0, -0.12] };
  const maxSeat = (S, pose = {}, face = 'smile') => S.put(S.max, SEATS.max[0], SEATS.max[1], 0, { sit: true, ...REST, ...pose }, face, SITY(0.62) + 0.6);
  const lilySeat = (S, pose = {}, face = 'smile') => S.put(S.lily, SEATS.lily[0], SEATS.lily[1], 0, { sit: true, ...REST, ...pose }, face, SITY(0.74) + 0.6);
  const DREST = { armL: [-0.25, 0, 0.12], armR: [-0.25, 0, -0.12] };
  const dadAt = (S, pose = {}, face = 'smile', at = DADP, ry = 0) => S.put(S.dad, at[0], at[1], ry, { ...DREST, ...pose }, face);
  const dogBed = (S, pose = {}, face = 'happy', ry = 0) => S.pet(S.dog, DOGP[0], DOGP[1], ry, { lie: true, ...pose }, face, 0.22);
  // Max's head, close (head at ~0.42 of the frame)
  const closeMax = (S, C, T, u, d = 6.2, dx = 0.4, shake = 0.006) => { const h = S.headPos(S.max, 0); cam(C, T, u, [h.x + dx, h.y + 0.3, h.z + d], [h.x + dx * 0.8, h.y + 0.25, h.z + d - 0.6], [h.x, h.y - 0.45, h.z], null, 42, shake); };
  const HANDS_HEAD = { armL: [-0.3, 0, -2.4], armR: [-0.3, 0, 2.4] };   // arms flung up in a V (freaking out)

  // ===== 1. THE HOOK =====
  const tCut = w('n01', 7) - 0.1;
  add(0, DIO, (T, t, u, S, C) => {
    head(S);
    S.voice(T, { air: 1, bone: 1, talk: 1, face: 'calm' });
    cam(C, T, u, H(24, 19, 34), H(20, 19, 28), H(3, 18, 3), null, 42, 0.01);
  }, { chip: 'EXPLAINED #15' });
  add(tCut, HOME, (T, t, u, S, C) => {
    home(S); S.phone(true, T, { playing: true });
    maxSeat(S, { ...HANDS_HEAD, lean: 0.1 }, 'scream');
    lilySeat(S, { head: [0.05, -0.4, 0] }, 'smirk');
    S.say5(0, '!', S.headPos(S.max, 1.2).add(new THREE.Vector3(0.9, 0.2, 0.4)), clamp((T - tCut - 0.1) / 0.15), 0.9);
    closeMax(S, C, T, u, 6.8, -0.2, 0.02);
  }, { chip: 'EXPLAINED #15', labels: [{ text: '😱 IS THAT MY VOICE?!', x: 0.5, y: 0.14, t0: w('n01', 11), color: '#ffe11f' }] });

  // ===== THE STORY =====
  // 3. "Max was making his very first video.": the phone on its tripod; Max sets it up; Lily eats
  add(ls('n02') - 0.1, HOME, (T, t, u, S, C) => {
    home(S); S.phone(true, T, {});
    maxSeat(S, { armL: [-1.5, 0, 0.12], armR: [-1.5, 0, -0.12], lean: 0.1, head: [0.15, 0, 0] }, 'grin');
    lilySeat(S, { head: [0.05, -0.4, 0] }, 'neutral');
    dadAt(S, { armL: [-1.3, 0, 0.3], armR: [-1.3, 0, -0.3], head: [0.25, 0, 0] }, 'neutral');
    dogBed(S, { ears: 0.5 }, 'happy', -0.3);
    cam(C, T, u, [TABLE[0] - 0.6, 6.0, TABLE[1] + 11.5], [TABLE[0] - 0.9, 5.4, TABLE[1] + 9.6], [TABLE[0] - 0.8, 3.8, SEATS.max[1] + 0.8], null, 42, 0.008);
  }, { labels: [{ text: "🎬 MAX'S FIRST VIDEO", x: 0.5, y: 0.14, t0: w('n02', 5), color: '#ffffff' }] });
  // 4. "What's up everybody... it's MAX!": from behind the phone (the red REC light), Max waves
  add(ls('m1') - 0.1, HOME, (T, t, u, S, C) => {
    home(S); S.phone(true, T, { recording: true });
    const wave = Math.sin(T * 9);
    maxSeat(S, { armR: [0.1, 0, 2.5 + 0.25 * wave], armL: [-1.2, 0, 0.12], head: [-0.05, 0.12 * wave, 0], lean: -0.05 }, talk(T, 'm1', 'hugeGrin', 'grin'));
    lilySeat(S, { head: [0.05, -0.45, 0] }, 'stare');
    cam(C, T, u, [PHONE[0] - 1.0, TTOP + 2.2, PHONE[1] + 3.0], [PHONE[0] - 0.8, TTOP + 2.1, PHONE[1] + 2.5], [SEATS.max[0] - 0.5, TTOP + 1.3, SEATS.max[1] + 0.5], null, 44, 0.008);
  }, { labels: [{ text: '🔴 REC', x: 0.5, y: 0.14, t0: ls('m1'), color: '#ff5a5a' }] });
  // 5. "Then he played it back.": he taps play and leans in; the phone plays his voice (thin and high)
  const tPlay = le('n03') + 0.25, tPlayEnd = ls('m2') - 0.6;
  add(ls('n03') - 0.1, HOME, (T, t, u, S, C) => {
    home(S); const on = T > tPlay - 0.2; S.phone(true, T, { playing: on });
    const tap = smooth(w('n03', 2), w('n03', 2) + 0.2, T) * (1 - smooth(w('n03', 2) + 0.3, w('n03', 2) + 0.5, T));
    const lis = smooth(tPlay, tPlay + 0.4, T);
    maxSeat(S, { armL: [-1.3 - 0.35 * tap, 0, 0.1], armR: [-1.2, 0, -0.12], lean: 0.08 + 0.12 * lis, head: [0.2 * lis, 0, 0.12 * lis] }, T > tPlay + 0.5 ? 'stare' : T > tPlay ? 'nervousGrin' : 'grin');
    lilySeat(S, { head: [0.05, -0.45, 0] }, T > tPlay + 0.3 ? 'smirk' : 'neutral');
    closeMax(S, C, T, u, lerp(7.2, 5.4, smooth(tPlay, tPlayEnd, T)), 0.5);
  }, { phone: { t0: tPlay - 0.15, t1: tPlayEnd + 0.4, text: "\"What's up everybody... it's Max!\"" } });
  // 6. "That's NOT what I sound like!": hands on his head; "!"
  add(ls('m2') - 0.15, HOME, (T, t, u, S, C) => {
    home(S); S.phone(true, T, {});
    const k = smooth(ls('m2') - 0.15, ls('m2') + 0.1, T);
    maxSeat(S, { armL: [lerp(-1.2, -0.3, k), 0, lerp(0.12, -2.4, k)], armR: [lerp(-1.2, -0.3, k), 0, lerp(-0.12, 2.4, k)], lean: -0.1, head: [-0.1, 0.1 * Math.sin(T * 18) * (T < w('m2', 2) ? 1 : 0), 0] }, talk(T, 'm2', 'scream', 'shock'));
    lilySeat(S, { head: [0.05, -0.45, 0] }, 'stare');
    S.say5(0, '!', S.headPos(S.max, 1.2).add(new THREE.Vector3(0.9, 0.2, 0.4)), clamp((T - w('m2', 1)) / 0.15), 0.9);
    closeMax(S, C, T, u, 6.4, 0.5, 0.02);
  });
  // 7. "Yes it is.": Lily, deadpan, not even looking up
  add(ls('l1') - 0.1, HOME, (T, t, u, S, C) => {
    home(S); S.phone(true, T, {});
    lilySeat(S, { head: [0.1, -0.2, 0], armL: [-1.4, 0, 0.3], armR: [-1.1, 0, -0.1] }, talk(T, 'l1', 'smug', 'stare'));
    maxSeat(S, HANDS_HEAD, 'shock');
    const h = S.headPos(S.lily, 0);
    cam(C, T, u, [h.x - 0.3, h.y + 0.5, h.z + 7.0], [h.x - 0.3, h.y + 0.45, h.z + 6.4], [h.x - 0.4, h.y - 0.5, h.z], null, 42, 0.006);
  });
  // 8. "Here's why. When you talk...": a push into Max's head, a flash
  const tPush = w('n04', 1), tIn = w('n04', 4) + 0.15;
  add(ls('n04') - 0.1, HOME, (T, t, u, S, C) => {
    home(S); S.phone(true, T, {});
    maxSeat(S, { armL: [-1.4, 0, 0.3], armR: [-1.4, 0, -0.3] }, 'worried');
    lilySeat(S, { head: [0.05, -0.4, 0] }, 'smirk');
    const h = S.headPos(S.max, 0), p = easeIn(smooth(tPush, tIn, T));
    cam(C, T, u, [lerp(h.x + 0.4, h.x, p), lerp(h.y + 0.3, h.y + 0.1, p), lerp(h.z + 6.4, h.z + 0.9, p)], null, [h.x, h.y - 0.45 * (1 - p), h.z], null, lerp(42, 30, p), 0.008);
  }, { flash: tIn });

  // ===== INSIDE THE GIANT HEAD =====
  // 9. "...your voice reaches your ears... two ways.": the head talks
  add(tIn, DIO, (T, t, u, S, C) => {
    head(S);
    S.voice(T, { talk: 1, face: 'calm' });
    cam(C, T, u, H(10, 19, 50), H(14, 19, 38), H(1, 18, 0), H(2, 18, 2), 42, 0.01, easeOut);
  }, { labels: [{ text: '1️⃣ 🌬️  +  2️⃣ ❓', x: 0.5, y: 0.14, t0: w('n04', 10), color: '#ffe11f' }] });
  // 10. "One way is through the air: out of your mouth, and into your ears.": rings out and round into the ear
  add(ls('n05') - 0.1, DIO, (T, t, u, S, C) => {
    head(S);
    S.voice(T, { talk: 1, air: smooth(w('n05', 3) - 0.2, w('n05', 5) + 0.2, T), face: 'calm' });
    S.vtag(0, '🌬️ THROUGH THE AIR', [8.0, 23.2, 9.5], clamp((T - w('n05', 5)) / 0.2), '#9fe8ff', 7.5);
    cam(C, T, u, H(22, 21, 32), H(20, 20.5, 29), H(4.5, 18, 4), null, 42, 0.01);
  });
  // 11. "The other way is through your HEAD...": orange pulses through the skull to the inner ear
  const tIE = w('n06', 20) - 0.1;
  add(ls('n06') - 0.1, DIO, (T, t, u, S, C) => {
    head(S);
    S.voice(T, { talk: 1, air: 0.25, bone: smooth(w('n06', 6) - 0.2, w('n06', 9) + 0.2, T), ie: smooth(tIE - 0.2, tIE + 0.2, T), face: 'calm', shake: 0.12 * smooth(w('n06', 9), w('n06', 9) + 0.3, T) });
    S.vtag(0, '🦴 THROUGH YOUR SKULL', [2.5, 25.6, 4.0], clamp((T - w('n06', 9)) / 0.2), '#ffb050', 8.0);
    S.vtag(1, '🐌 INNER EAR', [6.5, 23.2, 2.0], clamp((T - tIE) / 0.2), '#ff8ad0', 6.0);
    cam(C, T, u, H(22, 19, 32), H(20, 19, 28), H(3.5, 17.5, 2), null, 42, 0.01);
  });
  // 12. "And those bones add the deep, low sounds. So to you, your voice sounds deeper.": both, and the waves (2D)
  add(ls('n07') - 0.1, DIO, (T, t, u, S, C) => {
    head(S);
    S.voice(T, { talk: 1, air: 1, bone: 1, ie: 1, face: T > w('n07', 14) ? 'laugh' : 'calm', shake: 0.08 });
    cam(C, T, u, H(20, 22, 31), H(22, 22.5, 35), H(3, 23.5, 2), null, 42, 0.01);
  }, { waves: { t0: w('n07', 2), tDeep: w('n07', 5), tSum: w('n07', 14) - 0.1 } });
  // 13. "But a microphone only catches the sound in the air.": the mic pops up; the rings go into it; no bone for it
  const tMic = w('n08', 2) - 0.15;
  add(ls('n08') - 0.1, DIO, (T, t, u, S, C) => {
    head(S);
    const m = easeOut(smooth(tMic, tMic + 0.35, T));
    S.voice(T, { talk: 1, air: 1, bone: 1, ie: 1, mic: m, toMic: m > 0.5 ? 1 : 0, face: 'calm' });
    S.vtag(0, '🎤 AIR ONLY', [8.0, 22.6, 12.5], clamp((T - w('n08', 3)) / 0.2), '#9fe8ff', 6.0);
    cam(C, T, u, H(14, 17.5, 41), H(13, 17.5, 37), H(4, 16.5, 6), null, 42, 0.01);
  });
  // 14. "So the recording is the voice everyone else hears. Every. Single. Day.": the family looks at Max
  const tEvery = w('n09', 9) - 0.1;
  add(ls('n09') - 0.1, HOME, (T, t, u, S, C) => {
    home(S); S.phone(true, T, {});
    maxSeat(S, { armL: [-1.4, 0, 0.3], armR: [-1.4, 0, -0.3] }, 'worried');
    lilySeat(S, { head: [0.1, 0.55, 0] }, 'smirk');
    dadAt(S, { armL: [-1.3, 0, 0.3], armR: [-1.3, 0, -0.3], head: [0.15, 0.3, 0] }, 'smile', [SEATS.max[0] - 0.8, SEATS.max[1] - 4.0], 0.2);
    S.pet(S.dog, SEATS.max[0] - 2.6, SEATS.max[1] + 2.0, 1.2, { sit: true, ears: 1, head: [0, 0.2, 0] }, 'happy', 0);
    cam(C, T, u, [TABLE[0] - 1.4, 6.0, TABLE[1] + 11.0], [TABLE[0] - 1.6, 5.6, TABLE[1] + 9.4], [SEATS.max[0] + 0.2, 3.6, SEATS.max[1] + 0.4], null, 42, 0.008);
  }, { labels: [{ text: '👂 EVERYONE ELSE HEARS THIS ONE', x: 0.5, y: 0.14, t0: w('n09', 6), until: tEvery - 0.05, color: '#ffffff' }, { text: '📅 EVERY. SINGLE. DAY.', x: 0.5, y: 0.14, t0: tEvery + 0.05, color: '#ffe11f' }] });
  // 15. "So I've ALWAYS sounded like this?": face on the table
  add(ls('m3') - 0.1, HOME, (T, t, u, S, C) => {
    home(S); S.phone(true, T, {});
    const k = smooth(ls('m3'), ls('m3') + 0.5, T);
    maxSeat(S, { armL: [-1.0, 0, lerp(0.12, -0.5, k)], armR: [-1.0, 0, lerp(-0.12, 0.5, k)], lean: 0.06 * k, head: [0.12 * k, 0, 0.18 * k] }, talk(T, 'm3', 'scream', 'worried'));
    lilySeat(S, { head: [0.05, -0.45, 0] }, 'smirk');
    closeMax(S, C, T, u, 6.6, 0.4);
  });
  // 16. "Yep!": Lily, cheerful
  add(ls('l2') - 0.15, HOME, (T, t, u, S, C) => {
    home(S); S.phone(true, T, {});
    lilySeat(S, { head: [-0.05, -0.35, 0.1], armL: [-1.4, 0, 0.3], armR: [-1.4, 0, -0.3] }, 'hugeGrin');
    maxSeat(S, { armL: [-1.0, 0, -0.5], armR: [-1.0, 0, 0.5], lean: 0.06, head: [0.12, 0, 0.18] }, 'worried');
    const h = S.headPos(S.lily, 0);
    cam(C, T, u, [h.x - 0.3, h.y + 0.5, h.z + 6.6], [h.x - 0.3, h.y + 0.45, h.z + 6.0], [h.x - 0.4, h.y - 0.5, h.z], null, 42, 0.006);
  });
  // 17. "So Max tried a deeper voice.": he sits up straight, clears his throat, chin down
  add(ls('n10') - 0.1, HOME, (T, t, u, S, C) => {
    home(S); S.phone(true, T, { recording: T > w('n10', 4) });
    const k = smooth(ls('n10'), ls('n10') + 0.6, T);
    maxSeat(S, { armL: [lerp(-1.0, -0.4, k), 0, lerp(-0.5, -0.2, k)], armR: [lerp(-1.0, -0.4, k), 0, lerp(0.5, 0.2, k)], lean: lerp(0.06, -0.12, k), head: [0.18 * k, 0, 0] }, k > 0.5 ? 'determined' : 'worried');
    lilySeat(S, { head: [0.05, -0.45, 0] }, 'stare');
    closeMax(S, C, T, u, 7.0, 0.6);
  }, { labels: [{ text: '🗣️ DEEP VOICE MODE', x: 0.5, y: 0.14, t0: w('n10', 4), color: '#ffb050' }] });
  // 18. "Hello. I... am... Max.": chin down, very serious; the phone records; Lily trying not to laugh
  add(ls('m4') - 0.1, HOME, (T, t, u, S, C) => {
    home(S); S.phone(true, T, { recording: true });
    maxSeat(S, { armL: [-0.4, 0, -0.2], armR: [-0.4, 0, 0.2], lean: -0.12, head: [0.2, 0, 0] }, talk(T, 'm4', 'yell', 'determined'));
    lilySeat(S, { head: [0.05, -0.45, 0.05 * Math.sin(T * 14)] }, 'nervousGrin');
    closeMax(S, C, T, u, lerp(6.6, 5.2, u), 0.9, 0.004);
  });
  // 19. "Ha ha! Do it again!": Lily cracks up; Max, deadpan; the end card
  END = le('l3') + 0.25;
  add(ls('l3') - 0.1, HOME, (T, t, u, S, C, fx) => {
    home(S); S.phone(true, T, {});
    lilySeat(S, { head: [-0.2, 0.15 * Math.sin(T * 9), 0.1 * Math.sin(T * 7)], armL: [-0.7 + 0.25 * Math.sin(T * 10), 0, -0.9], armR: [-0.7 + 0.25 * Math.sin(T * 11), 0, 0.9], lean: -0.15 + 0.1 * Math.sin(T * 8) }, 'laugh');
    maxSeat(S, { armL: [-1.2, 0, 0.12], armR: [-1.2, 0, -0.12], head: [0.1, 0.4, 0] }, 'stare');
    S.say5(0, 'HA HA!', S.headPos(S.lily, 1.3).add(new THREE.Vector3(-0.5, 0.3, 0.5)), clamp((T - ls('l3')) / 0.15) * (1 - smooth(END - 0.15, END + 0.1, T)), 1.2, 1, 0.1);
    fx.fade = 0.45 * smooth(END, END + 0.6, T);
    cam(C, T, u, [TABLE[0] + 0.5, 5.3, TABLE[1] + 9.6], [TABLE[0] + 0.6, 5.5, TABLE[1] + 11.0], [TABLE[0] + 0.4, 4.1, SEATS.max[1] + 0.4], null, 42, 0.008);
  }, { card: true });
  return { shots };
}

// ================= 2D: labels, the phone playback, the waves, the end card =================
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
// the phone playing back: a phone frame, a play button, a jumpy waveform while it plays, the line it says
function phoneInset(ctx, W, H, T, e) {
  const a = clamp((T - e.t0) / 0.2); if (a <= 0) return;
  const cx = W * 0.5, cy = H * 0.17, pw = W * 0.3, ph = H * 0.2, s = a < 1 ? 0.7 + 0.3 * easeOut(a) : 1;
  const playing = T > e.t0 + 0.15 && T < e.t1;
  ctx.save(); ctx.globalAlpha = a; ctx.translate(cx, cy); ctx.scale(s, s);
  ctx.fillStyle = '#1a1a24'; ctx.beginPath(); ctx.roundRect(-pw / 2, -ph / 2, pw, ph, 36); ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = '#ffe11f'; ctx.stroke();
  ctx.fillStyle = '#0d1d3a'; ctx.beginPath(); ctx.roundRect(-pw / 2 + 16, -ph / 2 + 30, pw - 32, ph - 60, 20); ctx.fill();
  if (playing) { for (let i = 0; i < 15; i++) { const x = -pw / 2 + 40 + i * (pw - 80) / 14, hh = 18 + 70 * Math.abs(Math.sin(T * 23 + i * 1.7) * Math.sin(T * 7 + i)); ctx.fillStyle = '#7ad8ff'; ctx.fillRect(x - 6, -hh / 2 + 20, 12, hh); } }
  else { ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.moveTo(-26, -36 + 20); ctx.lineTo(-26, 36 + 20); ctx.lineTo(34, 20); ctx.closePath(); ctx.fill(); }
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  bigText(ctx, playing ? '🔊 PLAYING...' : '▶️ PLAY', 0, -ph / 2 + 70, 40, '#ffffff', pw - 50);
  ctx.restore();
  if (playing) { ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; bigText(ctx, e.text, W / 2, H * 0.66, 56, '#9fe8ff', W * 0.92); ctx.restore(); }
}
// the waves: AIR (thin, fast) + BONE (deep, slow) = what YOU hear (deeper)
function waves(ctx, W, H, T, e) {
  const a = clamp((T - e.t0) / 0.25); if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a;
  const x0 = W * 0.1, x1 = W * 0.9;
  ctx.fillStyle = 'rgba(12,18,40,0.86)'; ctx.beginPath(); ctx.roundRect(x0 - 30, H * 0.07, x1 - x0 + 60, H * 0.3, 30); ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = '#ffe11f'; ctx.stroke();
  const row = (y, amp, freq, color, label, k) => { if (k <= 0) return;
    ctx.save(); ctx.globalAlpha = a * clamp(k); ctx.strokeStyle = color; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.beginPath();
    for (let i = 0; i <= 80; i++) { const x = lerp(x0 + 230, x1 - 10, i / 80), ph = i / 80 * Math.PI * 2 * freq - T * 7; const v = Math.sin(ph) * amp; i ? ctx.lineTo(x, y + v) : ctx.moveTo(x, y + v); } ctx.stroke();
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; bigText(ctx, label, x0, y, 44, color, 220); ctx.restore(); };
  row(H * 0.115, 14, 7, '#9fe8ff', '🌬️ AIR', 1);
  row(H * 0.195, 40, 2, '#ffb050', '🦴 BONE', clamp((T - e.tDeep) / 0.2));
  if (T > e.tSum) { ctx.save(); ctx.globalAlpha = a * clamp((T - e.tSum) / 0.2); ctx.strokeStyle = '#ff8ad0'; ctx.lineWidth = 11; ctx.lineCap = 'round'; ctx.beginPath();
    for (let i = 0; i <= 120; i++) { const x = lerp(x0 + 230, x1 - 10, i / 120), ph = i / 120 * Math.PI * 2; const v = Math.sin(ph * 7 - T * 7) * 12 + Math.sin(ph * 2 - T * 7) * 38; i ? ctx.lineTo(x, H * 0.31 + v) : ctx.moveTo(x, H * 0.31 + v); } ctx.stroke();
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; bigText(ctx, '👂 YOU', x0, H * 0.31, 44, '#ff8ad0', 220); ctx.restore(); }
  ctx.restore();
}
export function overlay(ctx, T, W, H, i) {
  const x = EXTRA[i];
  if (!x) return;
  if (x.flash !== undefined) { const a = 1 - Math.abs(T - x.flash) / 0.25; if (a > 0) { ctx.save(); ctx.globalAlpha = clamp(a) * 0.9; ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, W, H); ctx.restore(); } }
  if (x.chip) pill(ctx, '🗣️ ' + x.chip, W / 2, H * 0.06, 50, '#ffb050', T);
  if (x.phone) phoneInset(ctx, W, H, T, x.phone);
  if (x.waves) waves(ctx, W, H, T, x.waves);
  if (x.labels) for (const l of x.labels) {
    if (T < l.t0 || (l.until && T > l.until)) continue;
    pill(ctx, l.text, W * l.x, H * l.y, 58, l.color || '#ffffff', T - l.t0);
  }
  if (x.card) {
    const a = clamp((T - END) / 0.35);
    ctx.save(); ctx.globalAlpha = a; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    bigText(ctx, '🗣️ EXPLAINED #15', W / 2, H * 0.3, 84, '#ffb050', W * 0.86);
    bigText(ctx, 'WHY DOES YOUR VOICE', W / 2, H * 0.39, 80, '#ffffff', W * 0.88);
    bigText(ctx, 'SOUND WEIRD RECORDED?', W / 2, H * 0.47, 92, '#ffe11f', W * 0.9);
    pill(ctx, 'FOLLOW FOR #16 👆', W / 2, H * 0.58, 60, '#ffffff', 1);
    ctx.restore();
  }
}
