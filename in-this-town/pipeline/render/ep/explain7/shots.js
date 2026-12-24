// Shot list for "Explained #7: Why do you get hiccups?". Story in the living room (Lily downs a can of fizzy lemonade in
// five seconds; Max is amazed; the hiccups start; Max's BOO! cure does nothing; slow sips of ice water; six minutes later
// they stop; then Dad tries it in three seconds), the science in the dioramas (the x-ray Lily: the diaphragm dome under
// the lungs pulling down like a plunger; the stomach blowing up with fizz right under it; the nerves zapping; the
// diaphragm twitching and yanking in air; the giant vocal cords snapping shut; question marks; an ultrasound of a baby
// with hiccups), labels drawn over the picture, and an end card.
import * as THREE from 'three';
import { lerp, lerpV, ease, easeOut, easeIn, smooth, clamp, noise1 } from '/src/lib.js';
import { makeHome, SPOT, COUCH, XR, VC, US, DIA_Y, MOUTH } from './sets.js';

export const makers = { home: () => makeHome() };
export const captionStyle = { size: 96, weight: 900, stroke: 0.16, shadow: 0.5, y: 0.73, color: '#ffffff', voiceColor: '#ffe11f', voiceScale: 1.2 };
export const style = { roblox: true };

const EXTRA = [];   // per-shot 2D extras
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
  const HOME = { exposure: 1.02, bloom: [0.28, 0.5, 0.88], vignette: 0.3, sat: 1.12 };
  const DIO = { exposure: 1.0, bloom: [0.55, 0.5, 0.78], vignette: 0.42, sat: 1.15 };
  const X = (x, y, z) => [XR[0] + x, y, XR[1] + z];
  const talk = (T, id, open = 'yell', shut = 'smile') => { const l = line(id); if (T < l.s || T > l.e) return shut; return l.words.some((q) => T >= q.s && T <= q.e + 0.04) && Math.sin(T * 26) > -0.3 ? open : shut; };
  const room = (S, T, scr = 'game') => { S.reset(); S.xr.on(false); S.screen(scr, T); };
  const xray = (S, T) => { S.reset(); S.inside(true); S.xr.on(true); S.xr.beat(T); };

  // the hiccups: a sharp little jump of the whole body at each hic (Lily's are heard at these times; Dad's at the end)
  const HIC_L = [w('l1', 2), ls('l2') - 0.17, w('l2', 3), 37.72, w('l3', 0)];
  const HIC_D = [w('d1', 0)];
  const jolt = (T, list) => list.reduce((a, t) => { const x = T - t; return Math.max(a, x < 0 ? Math.exp(-((x / 0.04) ** 2)) : Math.exp(-x / 0.09)); }, 0);
  const lastHic = (T, list) => list.filter((t) => t <= T + 0.02).pop();
  const hicPose = (pose, j, k = 1) => ({ ...pose, bob: (pose.bob || 0) + 0.5 * j * k, head: [(pose.head ? pose.head[0] : 0) - 0.35 * j, pose.head ? pose.head[1] : 0, pose.head ? pose.head[2] : 0],
    armL: [(pose.armL ? pose.armL[0] : 0) - 0.3 * j, 0, (pose.armL ? pose.armL[2] : 0) - 0.5 * j], armR: [(pose.armR ? pose.armR[0] : 0) - 0.3 * j, 0, (pose.armR ? pose.armR[2] : 0) + 0.5 * j] });
  // the HIC! bubble over someone's head after their latest hic
  const hicBubble = (S, i, c, T, list, text = 'HIC!', size = 1.7, dx = 0.9, up = 1.6) => {
    const t = lastHic(T, list); if (t === undefined || T - t > 1.1) { S.say(i, text, new THREE.Vector3(), 0); return; }
    const h = S.headPos(c, up); h.x += dx * c.root.scale.y; S.say(i, text, h, clamp((T - t) / 0.22), size, 1 - clamp((T - t - 0.75) / 0.3));
  };
  // a twitch of the diaphragm: snaps down, then eases back
  const twitch = (T, list) => list.reduce((a, [t, amp]) => { const x = T - t; return Math.max(a, amp * (x < 0 ? Math.exp(-((x / 0.03) ** 2)) : Math.exp(-x / 0.13))); }, 0);

  // Lily on the rug (SPOT), facing the room; Max beside her
  const [LX, LZ] = SPOT;
  const chug = (k = 1) => ({ armR: [-2.05, 0, -0.45], armL: [-0.25, 0, 0.25], head: [-0.45 * k, 0, 0] });

  // 1. "Lily just drank a whole can of fizzy lemonade": Lily chugging a can on the rug; Max next to her, watching
  add(0, HOME, (T, t, u, S, C) => {
    room(S, T);
    S.put(S.lily, LX, LZ, 0.25, chug(), 'sleep'); S.grip(S.lily, S.can, 2.0 + 0.2 * Math.sin(T * 3));
    S.put(S.max, LX + 2.6, LZ + 0.9, -0.85, { armL: [-1.2, 0, -0.55], armR: [-1.2, 0, 0.55], head: [-0.1, 0, 0] }, T > 1.6 ? 'gasp' : 'smile');
    cam(C, T, u, [LX + 1.8, 3.9, LZ + 11.0], [LX + 1.5, 3.6, LZ + 9.0], [LX + 1.2, 2.5, LZ + 0.3], [LX + 1.1, 2.6, LZ + 0.3], 44, 0.012);
  }, { labels: [{ text: '🍋 FIZZY LEMONADE', x: 0.5, y: 0.14, t0: w('n01', 7) - 0.05, color: '#ffe11f' }], chip: 'EXPLAINED #7' });
  // 2. "in five seconds.": close on her, the can tipped right up; GLUG
  add(w('n01', 9) - 0.15, HOME, (T, t, u, S, C) => {
    room(S, T);
    S.put(S.lily, LX, LZ, 0.25, chug(1.2), 'sleep'); S.grip(S.lily, S.can, 2.3 + 0.1 * Math.sin(T * 9));
    S.put(S.max, LX + 2.6, LZ + 0.9, -0.85, { armL: [-1.3, 0, -0.6], armR: [-1.3, 0, 0.6] }, 'gasp');
    const h = S.headPos(S.lily, 1.5); h.x += 1.0; S.say(0, 'GLUG', h, clamp((T - w('n01', 10)) / 0.25), 1.3);
    cam(C, T, u, [LX + 1.2, 3.4, LZ + 6.4], [LX + 1.0, 3.5, LZ + 5.6], [LX + 0.3, 3.3, LZ], null, 42, 0.01);
  }, { labels: [{ text: '⏱ 5 SECONDS', x: 0.5, y: 0.14, t0: w('n01', 10) - 0.05, color: '#ffffff' }] });
  // 3. "No way! You did it!": Max cheering, Lily lowering the can, proud
  add(ls('m1') - 0.1, HOME, (T, t, u, S, C) => {
    room(S, T); const dn = easeOut(clamp((T - ls('m1')) / 0.5));
    S.put(S.lily, LX, LZ, 0.25, { armR: [lerp(-2.05, -0.6, dn), 0, lerp(-0.45, -0.1, dn)], armL: [-0.25, 0, 0.25] }, 'proud'); S.grip(S.lily, S.can, lerp(2.0, 0, dn));
    const jmp = Math.abs(Math.sin((T - ls('m1')) * 7)) * 0.35;
    S.put(S.max, LX + 2.6, LZ + 0.9, -0.85, { armL: [-2.7, 0, -0.75 - Math.sin(T * 14) * 0.15], armR: [-2.7, 0, 0.75 + Math.sin(T * 14) * 0.15], bob: jmp }, talk(T, 'm1', 'starry', 'hugeGrin'));
    cam(C, T, u, [LX + 1.6, 3.6, LZ + 10.0], [LX + 1.6, 3.4, LZ + 9.0], [LX + 2.0, 2.5, LZ + 0.9], null, 42, 0.01);
  });
  // 4. "Told you. Hic!": Lily, smug, crushes the can... and HIC
  add(ls('l1') - 0.1, HOME, (T, t, u, S, C) => {
    room(S, T); const j = jolt(T, HIC_L); const hic = T > HIC_L[0] - 0.02;
    const cr = smooth(w('l1', 0) + 0.1, w('l1', 1) + 0.2, T);
    S.put(S.lily, LX, LZ, 0.25, hicPose({ armR: [-1.25, 0, -0.35], armL: [-0.25, 0, 0.4] }, j), hic ? (T - HIC_L[0] < 0.6 ? 'shock' : 'worried') : talk(T, 'l1', 'smug', 'smug'));
    S.grip(S.lily, S.can, 0.2, cr);
    hicBubble(S, 0, S.lily, T, HIC_L, 'HIC!', 1.4, 0.9, 1.7);
    cam(C, T, u, [LX + 0.9, 3.4, LZ + 7.8], [LX + 0.8, 3.4, LZ + 6.8], [LX + 0.3, 2.8, LZ], null, 42, 0.01);
  });
  // 5. "And now... she has the hiccups.": the two of them; she covers her mouth; another hic
  add(ls('n02') - 0.1, HOME, (T, t, u, S, C) => {
    room(S, T); const j = jolt(T, HIC_L);
    S.put(S.lily, LX, LZ, 0.25, hicPose({ armR: [-0.7, 0, -0.45], armL: [-0.7, 0, 0.45], head: [0.25, 0, 0] }, j), j > 0.25 ? 'shock' : 'worried');
    S.grip(S.lily, S.can, 0, 1);
    S.put(S.max, LX + 2.6, LZ + 0.9, -0.85, { armL: [-1.6, 0, 0.6], armR: [-0.5, 0, -0.2], bob: Math.abs(Math.sin(T * 9)) * 0.06 }, 'laugh');
    hicBubble(S, 0, S.lily, T, HIC_L, 'HIC!', 1.5, 0.9, 1.7);
    cam(C, T, u, [LX + 2.0, 4.4, LZ + 12.0], [LX + 1.6, 4.2, LZ + 10.6], [LX + 1.2, 2.5, LZ + 0.4], null, 44, 0.01);
  }, { labels: [{ text: '😖 HICCUPS!', x: 0.5, y: 0.14, t0: w('n02', 5) - 0.05, color: '#ff8a8a' }] });
  // 6. "Make it stop! Hic!": close on Lily, fed up, fists down... HIC
  add(ls('l2') + 0.1, HOME, (T, t, u, S, C) => {
    room(S, T); const j = jolt(T, HIC_L);
    const shake = T < w('l2', 3) - 0.1 ? Math.sin(T * 16) * 0.25 : 0;
    S.put(S.lily, LX, LZ, 0.1, hicPose({ armR: [-0.3 + shake, 0, -0.5], armL: [-0.3 - shake, 0, 0.5], head: [-0.15, 0, Math.sin(T * 8) * 0.08] }, j), j > 0.25 ? 'shock' : talk(T, 'l2', 'furious', 'annoyed'));
    hicBubble(S, 0, S.lily, T, HIC_L, 'HIC!', 1.15, 0.3, 2.0);
    cam(C, T, u, [LX + 0.4, 3.5, LZ + 6.0], [LX + 0.3, 3.4, LZ + 4.8], [LX, 3.1, LZ], null, 42, 0.012);
  });

  // ======== the x-ray Lily ========
  const calmBreath = (T) => 0.5 + 0.5 * Math.sin(T * 1.6);
  // 7. "Hiccups start with a muscle called the diaphragm.": into the x-ray body; on "diaphragm" the dome lights up
  const tDia = w('n03', 7);
  add(ls('n03') - 0.1, DIO, (T, t, u, S, C) => {
    xray(S, T); S.xr.face('calm'); const b = calmBreath(T); S.xr.breathe(b * 0.4); S.xr.setDia(b * 0.4, b * 0.2, 0);
    S.xr.diaGlow(smooth(tDia, tDia + 0.25, T) * (0.6 + 0.4 * Math.sin(T * 7)));
    cam(C, T, u, X(0, 30, 82), X(0, 27, 44), X(0, 27, 0), X(0, 26, 0), 44, 0.01);
  }, { labels: [{ text: '💪 THE DIAPHRAGM', x: 0.5, y: 0.14, t0: tDia - 0.05, color: '#ff8a9a' }] });
  // 8. "It's a big dome right under your lungs.": low and close, looking up at the dome under the lungs
  add(w('n03', 8) - 0.1, DIO, (T, t, u, S, C) => {
    xray(S, T); S.xr.face('calm'); const b = calmBreath(T); S.xr.breathe(b * 0.4); S.xr.setDia(b * 0.4, b * 0.2, 0); S.xr.diaGlow(0.35);
    cam(C, T, u, X(10, 20.5, 26), X(8, 21.5, 23), X(0, 27.5, 0), X(0, 28, 0), 44, 0.01);
  }, { labels: [{ text: '⛺ A BIG DOME', x: 0.5, y: 0.14, t0: w('n03', 11) - 0.05, color: '#ff8a9a' }, { text: '🫁 LUNGS', x: 0.5, y: 0.22, t0: w('n03', 15) - 0.05, color: '#ffb0d0' }] });
  // 9. "When you breathe in, it pulls down like a plunger, and air rushes into your lungs.": down it goes, in comes the air
  const tPull = w('n04', 5) - 0.05, tAir = w('n04', 10);
  add(ls('n04') - 0.1, DIO, (T, t, u, S, C) => {
    xray(S, T); S.xr.face('calm');
    const pd = easeOut(clamp((T - tPull) / 0.7)); S.xr.setDia(1.6 * pd, 0.6 * pd, 0); S.xr.breathe(pd); S.xr.diaGlow(0.4 * pd);
    if (T > tAir - 0.4) S.xr.air('in', T, { n: 16, speed: 0.55, t0: tAir - 0.4, size: 1.5 });
    cam(C, T, u, X(-12, 30, 34), X(-10, 29, 30), X(0, 31, 0), X(0, 30, 0), 44, 0.01);
  }, { labels: [{ text: '🪠 LIKE A PLUNGER', x: 0.5, y: 0.14, t0: w('n04', 9) - 0.05, color: '#ffffff' }, { text: '💨 AIR IN', x: 0.5, y: 0.22, t0: tAir - 0.05, color: '#9fe8ff' }] });
  // 10. "But gulping a fizzy drink blows up your stomach like a balloon,": fizz down the food pipe; the stomach swells
  const tGulp = w('n05', 1), tBlow = w('n05', 5) - 0.05;
  add(ls('n05') - 0.1, DIO, (T, t, u, S, C) => {
    xray(S, T); S.xr.face('happy'); S.xr.breathe(0.2); S.xr.setDia(0.2, 0.1, 0);
    S.xr.fizz(smooth(tGulp, tGulp + 0.4, T), smooth(tGulp + 0.8, tBlow + 0.6, T), T);
    const bl = easeOut(clamp((T - tBlow) / 1.0)); const wob = bl > 0 ? Math.sin((T - tBlow) * 14) * 0.06 * Math.exp(-(T - tBlow) * 2) : 0;
    S.xr.stomach(bl + wob); S.xr.stomachGlow(bl * 0.5);
    cam(C, T, u, X(12, 30, 34), X(10, 26, 27), X(1.5, 30, 0), X(2.5, 24, 0), 44, 0.01);
  }, { labels: [{ text: '🥤 FIZZY DRINK', x: 0.5, y: 0.14, t0: w('n05', 3) - 0.05, color: '#ffe11f' }, { text: '🎈 LIKE A BALLOON', x: 0.5, y: 0.22, t0: w('n05', 11) - 0.05, color: '#ffb070' }] });
  // 11. "and your stomach is right underneath it.": low, from the side: the stomach pushes the dome up
  const tPush = w('n05', 14);
  add(w('n05', 12) - 0.1, DIO, (T, t, u, S, C) => {
    xray(S, T); S.xr.face('happy'); S.xr.breathe(0.2);
    const ps = easeOut(clamp((T - tPush) / 0.5)); S.xr.setDia(0.2, 0.1, ps); S.xr.stomach(1 + 0.04 * Math.sin(T * 6)); S.xr.stomachGlow(0.5); S.xr.fizz(0.3, 1, T);
    S.xr.diaGlow(0.3 * ps);
    cam(C, T, u, X(15, 23, 15), X(13.5, 23.5, 13), X(2.5, 24.5, 0), null, 44, 0.01);
  }, { labels: [{ text: '⬆️ RIGHT UNDER IT', x: 0.5, y: 0.14, t0: w('n05', 17) - 0.05, color: '#ffb070' }] });
  // 12. "That bugs the nerves that control the diaphragm,": the two nerves fizz with angry sparks
  const tBug = w('n06', 1);
  add(ls('n06') - 0.1, DIO, (T, t, u, S, C) => {
    xray(S, T); S.xr.face('huh'); S.xr.breathe(0.2); S.xr.setDia(0.2, 0.1, 1); S.xr.stomach(1); S.xr.stomachGlow(0.5); S.xr.fizz(0.2, 1, T);
    S.xr.zap(smooth(tBug, tBug + 0.4, T), T, { speed: 1.4, n: 8 });
    cam(C, T, u, X(-6, 33, 22), X(-4.5, 31, 19), X(0, 31, 1), X(0, 29, 1), 44, 0.01);
  }, { labels: [{ text: '⚡ NERVES', x: 0.5, y: 0.14, t0: w('n06', 3) - 0.05, color: '#ffe11f' }] });
  // 13. "so it twitches. A sudden little jump that yanks in a gulp of air.": the dome snaps down; air whooshes in
  const tTw = w('n06', 10), tJump = w('n06', 14), TW = [[tTw, 1], [tJump, 1.1]];
  add(w('n06', 8) - 0.1, DIO, (T, t, u, S, C) => {
    xray(S, T); const tw = twitch(T, TW);
    S.xr.face(tw > 0.3 ? 'hic' : 'huh'); S.xr.setDia(0.2 + 1.8 * tw, 0.1 + 0.5 * tw, 1 - 0.6 * tw); S.xr.breathe(0.2 + 0.8 * tw); S.xr.stomach(1); S.xr.stomachGlow(0.4); S.xr.fizz(0, 1, T);
    S.xr.zap(0.5 + 0.5 * tw, T, { speed: 1.6, n: 8 }); S.xr.diaGlow(tw);
    S.xr.air('gulp', T, { n: 24, speed: 1.1, t0: tJump - 0.02, size: 1.6 });
    cam(C, T, u, X(8, 32, 31), X(7, 32, 29), X(0, 31.5, 0), null, 44, 0.015 + 0.25 * tw);
  }, { stamp: { text: 'TWITCH!', t0: tTw + 0.02, y: 0.24, color: '#ffe11f' }, labels: [{ text: '💨 GULP OF AIR', x: 0.5, y: 0.14, t0: w('n06', 19) - 0.05, color: '#9fe8ff' }] });

  // ======== the vocal cords ========
  const Vc = (x, y, z) => X(VC + x, y, z);
  // 14. "A split second later, your vocal cords snap shut to stop the air.": the open folds, air falling in... SNAP
  const tSnap = w('n07', 7);
  add(ls('n07') - 0.1, DIO, (T, t, u, S, C) => {
    xray(S, T); const sh = easeIn(clamp((T - tSnap) / 0.08)); S.xr.vcOpen(1 - sh);
    if (T < tSnap) S.xr.vcAir('in', T); else S.xr.vcAir('stop', T, { t0: tSnap });
    const kick = T > tSnap ? Math.exp(-(T - tSnap) / 0.12) : 0;
    cam(C, T, u, Vc(0, 33, -15), Vc(0, 28, -11.5), Vc(0, 10, -0.2), null, 42, 0.01 + 0.3 * kick);
  }, { labels: [{ text: '🎤 VOCAL CORDS', x: 0.5, y: 0.14, t0: w('n07', 5) - 0.05, color: '#ffffff' }], stamp: { text: 'SNAP!', t0: tSnap + 0.02, y: 0.24, color: '#ff5a8a' } });
  // 15. "That snap... is the hic.": they open again... and snap: HIC!
  const tSnap2 = w('n08', 4) - 0.02;
  add(ls('n08') - 0.1, DIO, (T, t, u, S, C) => {
    xray(S, T); const op = easeOut(clamp((T - ls('n08') + 0.1) / 0.35)), sh = easeIn(clamp((T - tSnap2) / 0.07));
    S.xr.vcOpen(op * (1 - sh));
    if (T < tSnap2) S.xr.vcAir('in', T); else S.xr.vcAir('stop', T, { t0: tSnap2 });
    S.xr.bubbles([{ text: 'HIC!', k: clamp((T - tSnap2) / 0.2), x: VC + 0.3, y: 13.4, z: 1.6, size: 4.2 }], T);
    const kick = T > tSnap2 ? Math.exp(-(T - tSnap2) / 0.12) : 0;
    cam(C, T, u, Vc(1.5, 26, -13), Vc(1.2, 24, -11), Vc(0, 10.8, 0), null, 42, 0.01 + 0.3 * kick);
  });

  // ======== Max's cure ========
  // 16. "Max had a cure.": Lily, arms folded, hics; behind her Max tiptoes in with a sneaky grin
  const tSneak = ls('n09') - 0.4;
  add(le('n08') - 0.02, HOME, (T, t, u, S, C) => {
    room(S, T); const j = jolt(T, HIC_L);
    S.put(S.lily, LX, LZ, 0.1, hicPose({ armL: [-1.45, 0, 0.8], armR: [-1.45, 0, -0.8] }, j), j > 0.25 ? 'shock' : 'annoyed');
    hicBubble(S, 0, S.lily, T, HIC_L, 'HIC!', 1.3, 0, 2.3);
    const k = clamp((T - tSneak) / 1.5); const mx = lerp(LX + 5.6, LX + 2.0, easeOut(k));
    S.put(S.max, mx, LZ - 1.6, -Math.PI / 2 + 0.5, { walk: T * 5, walkAmp: 0.3, armL: [-2.2, 0, -0.35], armR: [-2.2, 0, 0.35], lean: 0.15 }, 'smirk', Math.abs(Math.sin(T * 5)) * 0.1);
    cam(C, T, u, [LX + 3.0, 4.0, LZ + 11.2], [LX + 2.7, 3.9, LZ + 10.4], [LX + 1.3, 2.4, LZ - 0.5], null, 42, 0.01);
  });
  // 17. "BOO!": Max pops up behind her
  add(ls('m2') - 0.08, HOME, (T, t, u, S, C) => {
    room(S, T); const up = easeOut(clamp((T - ls('m2')) / 0.15));
    S.put(S.lily, LX, LZ, 0.1, { armL: [-1.45, 0, 0.8], armR: [-1.45, 0, -0.8] }, 'annoyed');
    S.put(S.max, LX + 1.5, LZ - 1.3, -0.35, { armL: [-2.7, 0, -0.8], armR: [-2.7, 0, 0.8], bob: up * 0.35 }, talk(T, 'm2', 'stareYell', 'yell'));
    const h = S.headPos(S.max, 1.6); h.x += 0.5; S.say(1, 'BOO!', h, clamp((T - w('m2', 0)) / 0.15), 1.4);
    cam(C, T, u, [LX + 2.6, 3.3, LZ + 5.8], [LX + 2.5, 3.3, LZ + 5.2], [LX + 1.4, 3.0, LZ - 1.0], null, 44, 0.02 + 0.12 * clamp(1 - (T - ls('m2')) / 0.4));
  });
  // 18. "Hic.": Lily doesn't even blink
  add(le('m2') + 0.08, HOME, (T, t, u, S, C) => {
    room(S, T); const j = jolt(T, HIC_L) * 0.35;
    S.put(S.lily, LX, LZ, 0.1, hicPose({ armL: [-1.45, 0, 0.8], armR: [-1.45, 0, -0.8] }, j), 'annoyed');
    S.put(S.max, LX + 1.5, LZ - 1.3, -0.35, { armL: [-2.7, 0, -0.8], armR: [-2.7, 0, 0.8] }, 'stare');
    const t3 = HIC_L[4]; const h = S.headPos(S.lily, 1.2); h.x += 0.55; S.say(0, 'hic.', h, clamp((T - t3) / 0.2), 0.8);
    cam(C, T, u, [LX + 0.3, 3.5, LZ + 4.6], [LX + 0.3, 3.5, LZ + 4.2], [LX + 0.2, 3.2, LZ], null, 40, 0.008);
  });
  // 19. "There's no proof that a scare works.": Max deflates
  add(ls('n10') + 0.1, HOME, (T, t, u, S, C) => {
    room(S, T); const dn = easeOut(clamp((T - ls('n10') - 0.1) / 0.5));
    S.put(S.lily, LX, LZ, 0.1, { armL: [-1.45, 0, 0.8], armR: [-1.45, 0, -0.8] }, 'smug');
    S.put(S.max, LX + 1.7, LZ - 1.3, -0.35, { armL: [lerp(-2.7, -0.1, dn), 0, lerp(-0.8, 0.1, dn)], armR: [lerp(-2.7, -0.1, dn), 0, lerp(0.8, -0.1, dn)], head: [0.45 * dn, 0, 0], lean: 0.2 * dn }, dn > 0.5 ? 'sob' : 'stare');
    cam(C, T, u, [LX + 2.2, 4.0, LZ + 9.4], [LX + 1.9, 3.9, LZ + 8.6], [LX + 0.8, 2.5, LZ - 0.2], null, 42, 0.01);
  }, { labels: [{ text: '❌ NO PROOF', x: 0.5, y: 0.14, t0: w('n10', 2) - 0.05, color: '#ff8a8a' }] });
  // 20. "But hiccups almost always stop on their own": the x-ray: the twitches get smaller and stop; she relaxes
  const TW2 = [[w('n10', 8), 0.9], [w('n10', 9) + 0.2, 0.55], [w('n10', 11) - 0.1, 0.25]];
  add(w('n10', 7) - 0.1, DIO, (T, t, u, S, C) => {
    xray(S, T); const tw = twitch(T, TW2);
    S.xr.face(tw > 0.15 ? 'hic' : T > w('n10', 11) + 0.2 ? 'happy' : 'calm');
    const b = calmBreath(T) * 0.4; S.xr.setDia(b + 1.8 * tw, b * 0.5 + 0.5 * tw, 0.5); S.xr.breathe(b + 0.8 * tw); S.xr.stomach(0.5); S.xr.diaGlow(tw);
    cam(C, T, u, X(9, 36, 42), X(7, 35, 38), X(0, 33, 0), null, 44, 0.01 + 0.15 * tw);
  }, { labels: [{ text: '✅ THEY STOP ON THEIR OWN', x: 0.5, y: 0.14, t0: w('n10', 11) - 0.05, color: '#3ecf8e' }] });
  // 21. "in a few minutes,": the wall clock, the minute hand whizzing on
  const tFew = w('n10', 15) - 0.1;
  add(tFew, HOME, (T, t, u, S, C) => {
    room(S, T); const k = smooth(tFew, tFew + 0.9, T); S.setClock(4, 4 * k);
    cam(C, T, u, [1.8, 10.1, -3.8], [1.8, 10.1, -4.6], [1.8, 10.2, -10.5], null, 40, 0.006);
  }, { labels: [{ text: '⏳ A FEW MINUTES', x: 0.5, y: 0.14, t0: w('n10', 17) - 0.05, color: '#ffe11f' }] });
  // 22. "and slow sips of cold water might help.": Lily on the couch, slowly sipping ice water
  const CL = [COUCH[0] - 0.3, COUCH[1] + 2.6], SITY = (c) => 2.75 - 2 * c.root.scale.y + 0.1;
  add(w('n10', 19) - 0.1, HOME, (T, t, u, S, C) => {
    room(S, T); S.setClock(4, 4);
    const sip = 0.5 + 0.5 * Math.sin((T - w('n10', 20)) * 2.2 - 1.2);
    S.put(S.lily, CL[0], CL[1], -Math.PI / 2, { sit: true, armR: [lerp(-1.2, -1.9, sip), 0, -0.45], armL: [-1.0, 0, 0.3], head: [-0.2 * sip, 0, 0] }, sip > 0.5 ? 'sleep' : 'sweet', SITY(S.lily));
    S.grip(S.lily, S.glass, 1.4 * sip);
    cam(C, T, u, [CL[0] - 8.0, 4.8, CL[1] - 4.6], [CL[0] - 7.2, 4.6, CL[1] - 4.0], [CL[0], 3.0, CL[1] + 0.2], null, 42, 0.008);
  }, { labels: [{ text: '🧊 SLOW SIPS OF COLD WATER', x: 0.5, y: 0.14, t0: w('n10', 20) - 0.05, color: '#9fe8ff' }] });

  // ======== the mystery ========
  // 23. "The weirdest part? Scientists still aren't sure why we get hiccups at all.": question marks pop up round x-ray Lily
  add(ls('n11') - 0.1, DIO, (T, t, u, S, C) => {
    xray(S, T); S.xr.face('huh'); const b = calmBreath(T) * 0.4; S.xr.setDia(b, b * 0.5, 0); S.xr.breathe(b);
    const Q = [['?', -8.5, 51, w('n11', 3)], ['??', 8.5, 49.5, w('n11', 5) + 0.1], ['?', 9.5, 41, w('n11', 7)], ['?', -9.5, 42, w('n11', 10)]];
    S.xr.bubbles(Q.map(([text, x, y, t0]) => ({ text, x, y, z: 6, k: clamp((T - t0) / 0.25), size: 6.2 })), T);
    cam(C, T, u, X(-14, 38, 66), X(-4, 38, 58), X(0, 37, 0), X(0, 37.5, 0), 44, 0.01);
  }, { labels: [{ text: '🔬 SCIENTISTS: ???', x: 0.5, y: 0.14, t0: w('n11', 3) - 0.05, color: '#ffffff' }, { text: '🤷 NOBODY KNOWS WHY', x: 0.5, y: 0.22, t0: w('n11', 7) - 0.05, color: '#ffe11f' }] });
  // 24. "Babies even get them before they're born.": the ultrasound, and a tiny baby going hic
  const BH = [w('n11', 14), w('n11', 16) + 0.2, w('n11', 18) + 0.1];
  add(w('n11', 13) - 0.1, DIO, (T, t, u, S, C) => {
    xray(S, T); const j = jolt(T, BH); const t0 = lastHic(T, BH);
    S.xr.baby(j, t0 === undefined ? 0 : clamp((T - t0) / 0.2) * (1 - clamp((T - t0 - 0.55) / 0.2)));
    cam(C, T, u, X(US + 1.0, 24, 47), X(US + 0.6, 23.5, 40), X(US, 23.5, 0), null, 44, 0.008);
  }, { labels: [{ text: '👶 EVEN BEFORE THEY\'RE BORN', x: 0.5, y: 0.14, t0: w('n11', 17) - 0.05, color: '#ffb0d0' }] });

  // ======== the end ========
  // 25. "Lily's hiccups stopped after six minutes.": on the couch, arms up, so relieved
  add(ls('n12') - 0.1, HOME, (T, t, u, S, C) => {
    room(S, T); S.setClock(4, 6); const yay = easeOut(clamp((T - w('n12', 2)) / 0.4));
    S.put(S.lily, CL[0], CL[1], -Math.PI / 2, { sit: true, armR: [lerp(-0.9, -2.8, yay), 0, -0.4], armL: [lerp(-0.9, -2.8, yay), 0, 0.4], head: [-0.1 * yay, 0, 0] }, yay > 0.3 ? 'laugh' : 'smile', SITY(S.lily));
    S.put(S.max, CL[0], CL[1] - 2.6, -Math.PI / 2, { sit: true, armR: [-1.2, 0, -0.3], armL: [-1.2, 0, 0.3] }, 'happy', SITY(S.max));
    cam(C, T, u, [CL[0] - 9.6, 5.0, CL[1] + 4.6], [CL[0] - 8.8, 4.8, CL[1] + 4.0], [CL[0], 2.9, CL[1] - 1.3], null, 42, 0.008);
  }, { labels: [{ text: '✅ 6 MINUTES', x: 0.5, y: 0.14, t0: w('n12', 4) - 0.05, color: '#3ecf8e' }] });
  // 26. "Then Dad said he could do it in three seconds.": Dad, can held high; the kids on the couch, doubtful
  const DX = 1.6, DZ = 2.4, tDrink = w('n13', 8) - 0.2;
  const dadAt = (S, T, extra) => {
    const dr = smooth(tDrink, tDrink + 0.3, T);
    S.put(S.dad, DX, DZ, -0.35, extra || { armR: [lerp(-2.6, -2.05, dr), 0, lerp(0.55, -0.45, dr)], armL: [-0.3, 0, -0.2 + 0.4 * dr], head: [-0.45 * dr, 0, 0] }, dr > 0.5 ? 'sleep' : talk(T, 'n13', 'dare', 'dare'));
    return dr;
  };
  const kidsCouch = (S, T, fL = 'worried', fM = 'worried') => {
    S.put(S.lily, CL[0], CL[1], -Math.PI / 2 - 0.3, { sit: true, armR: [-1.0, 0, -0.2], armL: [-1.0, 0, 0.2] }, fL, SITY(S.lily));
    S.put(S.max, CL[0], CL[1] - 2.6, -Math.PI / 2 - 0.3, { sit: true, armR: [-1.0, 0, -0.2], armL: [-1.0, 0, 0.2] }, fM, SITY(S.max));
  };
  add(ls('n13') - 0.1, HOME, (T, t, u, S, C) => {
    room(S, T); S.setClock(4, 10); kidsCouch(S, T, 'annoyed', 'worried');
    const dr = dadAt(S, T); S.grip(S.dad, S.dadCan, 2.0 * dr);
    cam(C, T, u, [DX + 2.2, 5.4, DZ + 14.4], [DX + 2.0, 5.2, DZ + 13.2], [DX + 1.8, 3.6, DZ - 1.2], null, 44, 0.01);
  }, { labels: [{ text: '⏱ 3 SECONDS?', x: 0.5, y: 0.14, t0: w('n13', 9) - 0.05, color: '#ffe11f' }] });
  // 27. "HIC!": Dad chugs... and the biggest hiccup in the world launches him off the floor; the can flies
  END = le('d1') + 0.25;
  const tDH = HIC_D[0];
  add(w('n13', 9) + 0.05, HOME, (T, t, u, S, C, fx) => {
    room(S, T); S.setClock(4, 10); const after = T > tDH;
    kidsCouch(S, T, T > tDH + 0.35 ? 'laugh' : 'shock', T > tDH + 0.35 ? 'laugh' : 'shock');
    const air = after ? Math.max(0, Math.sin(clamp((T - tDH) / 0.55) * Math.PI)) * 1.6 : 0;
    const j = jolt(T, HIC_D);
    S.put(S.dad, DX, DZ, -0.35, hicPose(after ? { armR: [-2.8, 0, 0.9], armL: [-2.8, 0, -0.9], legL: [-0.5 * air, 0, 0], legR: [0.4 * air, 0, 0] } : { ...{ armR: [-2.05, 0, -0.45], armL: [-0.3, 0, 0.3], head: [-0.5, 0, 0] } }, j, 1.5),
      after ? (T > tDH + 0.6 ? 'dizzy' : 'stareYell') : 'sleep', air);
    if (!after) S.grip(S.dad, S.dadCan, 2.3);
    else { const f = T - tDH; const h = S.headPos(S.dad); S.flyCan.visible = true; S.flyCan.position.set(DX + 0.6 + f * 2.0, h.y + 1.0 + f * 5 - f * f * 6, DZ + 0.8 + f * 0.8); S.flyCan.rotation.set(f * 9, 0, f * 6); }
    fx.fade = 0.45 * smooth(END, END + 0.6, T);
    cam(C, T, u, [DX + 2.0, 4.8, DZ + 11.6], [DX + 1.8, 5.0, DZ + 12.6], [DX + 1.4, 4.0, DZ - 0.6], [DX + 1.5, 4.6, DZ - 0.6], 44, 0.01 + 0.25 * j);
  }, { stamp: { text: 'HIC!!!', t0: tDH + 0.02, y: 0.13, color: '#ff5a5a' }, card: true });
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
  if (x.chip) pill(ctx, '🫁 ' + x.chip, W / 2, H * 0.06, 50, '#ffe11f', T);
  if (x.labels) for (const l of x.labels) {
    if (T < l.t0 || (l.until && T > l.until)) continue;
    pill(ctx, l.text, W * l.x, H * l.y, 58, l.color || '#ffffff', T - l.t0);
  }
  if (x.stamp && T >= x.stamp.t0) {
    const a = T - x.stamp.t0, s = a < 0.1 ? 2.2 - 1.2 * (a / 0.1) : 1, op = 1 - clamp((a - 1.2) / 0.3);
    if (op > 0) {
      ctx.save(); ctx.globalAlpha = op; ctx.translate(W / 2, H * x.stamp.y); ctx.rotate(-0.08); ctx.scale(s, s);
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      bigText(ctx, x.stamp.text, 0, 0, 150, x.stamp.color, W * 0.86);
      ctx.restore();
    }
  }
  if (x.card) {
    const a = clamp((T - END) / 0.35);
    ctx.save(); ctx.globalAlpha = a; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    bigText(ctx, '🫁 EXPLAINED #7', W / 2, H * 0.34, 84, '#9fe8ff', W * 0.86);
    bigText(ctx, 'WHY DO YOU GET', W / 2, H * 0.43, 96, '#ffffff', W * 0.88);
    bigText(ctx, 'HICCUPS?', W / 2, H * 0.51, 140, '#ffe11f', W * 0.88);
    pill(ctx, 'FOLLOW FOR #8 👆', W / 2, H * 0.62, 60, '#ffffff', 1);
    ctx.restore();
  }
}
