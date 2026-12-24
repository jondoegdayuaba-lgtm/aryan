// Shot list for "Explained #6: Why does your foot fall asleep?". Story in the living room (Max gaming for two hours,
// sitting on his feet; Dad calls him for dinner; he stands up and his foot gives way; Lily pokes it; the wiggle break;
// Dad at the end), the science in the dioramas (the x-ray leg, its nerve and blood vessel; the giant green bottom that
// squashes them; message pulses that pile up, then rush up all at once to the brain; pins and needles; a garden hose
// someone steps on), labels drawn over the picture, and an end card.
import * as THREE from 'three';
import { lerp, lerpV, ease, easeOut, easeIn, smooth, clamp, noise1 } from '/src/lib.js';
import { makeHome, TV, SPOT, COUCH, DOOR, XR, HOSE, BRAIN, PRESS_X } from './sets.js';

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
  const YARD = { exposure: 1.02, bloom: [0.3, 0.5, 0.86], vignette: 0.3, sat: 1.12 };
  const X = (x, y, z) => [XR[0] + x, y, XR[1] + z];
  const Hs = (x, y, z) => [HOSE[0] + x, y, HOSE[1] + z];
  const V = (a) => new THREE.Vector3(a[0], a[1], a[2]);
  const talk = (T, id, open = 'yell', shut = 'smile') => { const l = line(id); if (T < l.s || T > l.e) return shut; return l.words.some((q) => T >= q.s && T <= q.e + 0.04) && Math.sin(T * 26) > -0.3 ? open : shut; };
  const KY = (c) => -1.9 * c.root.scale.y;   // sitting on his feet: legs folded back
  const kneel = () => ({ legL: [Math.PI / 2, 0, 0], legR: [Math.PI / 2, 0, 0] });
  const game = (T, k = 1) => ({ armL: [-1.15 + Math.sin(T * 11) * 0.05 * k, 0, 0.42], armR: [-1.15 + Math.sin(T * 13 + 1) * 0.05 * k, 0, -0.42], head: [0.05, 0, 0] });
  // Max on his feet in front of the TV, gaming
  const MX = SPOT[0], MZ = SPOT[1], MRY = -Math.PI / 2;
  const maxGame = (S, T, f = 'determined', k = 1) => { S.put(S.max, MX, MZ, MRY, { ...kneel(), ...game(T, k), lean: 0.08 }, f, KY(S.max)); S.padAt(S.max); };
  const lilyCouch = (S, T, f = 'smile', pose = {}) => S.put(S.lily, COUCH[0] - 0.3, COUCH[1] + 2.6, -Math.PI / 2, { sit: true, armL: [-1.2, 0, 0.3], armR: [-1.2, 0, -0.3], head: [0.15, 0, 0], ...pose }, f, S.couchSeat - 2 * 0.74 + 0.1);
  const room = (S, T, scr = 'game') => { S.reset(); S.xr.on(false); S.screen(scr, T); };
  const xray = (S) => { S.reset(); S.inside(true); S.xr.on(true); };

  // 1. "This kid has been playing video games for two hours.": the living room; Max on his feet in front of the TV;
  //    on "for two hours" the clock spins round twice and the window goes to sunset
  const tLapse = w('n01', 7) - 0.05;
  add(0, HOME, (T, t, u, S, C) => {
    room(S, T); const lap = smooth(tLapse, tLapse + 0.9, T);
    S.setClock(5 + 2 * lap, (120 * lap) % 60); S.sunset(lap);
    maxGame(S, T, lap > 0.5 ? 'tired' : 'determined'); lilyCouch(S, T, 'smile');
    cam(C, T, u, [2.0, 6.4, 12.5], [0.2, 5.2, 9.4], [-8.0, 3.0, -1.8], [-7.4, 2.2, -1.2], 44, 0.012);
  }, { labels: [{ text: '🎮 2 HOURS', x: 0.5, y: 0.13, t0: tLapse + 0.25, color: '#ffe11f' }], chip: 'EXPLAINED #6' });
  // 2. "Sitting on his foot.": low and close on his feet folded under him
  add(ls('n02') - 0.1, HOME, (T, t, u, S, C) => {
    room(S, T); S.setClock(7, 0); S.sunset(1); maxGame(S, T, 'determined');
    cam(C, T, u, [MX + 3.4, 1.8, MZ + 6.2], [MX + 3.0, 1.6, MZ + 5.4], [MX + 0.6, 1.2, MZ], null, 40, 0.008);
  }, { labels: [{ text: '🦶 SITTING ON HIS FOOT', x: 0.5, y: 0.2, t0: w('n02', 3) - 0.1, color: '#ffffff' }] });
  // 3. "Max! Dinner!": Dad in the kitchen doorway, calling
  add(ls('d1') - 0.1, HOME, (T, t, u, S, C) => {
    room(S, T); S.setClock(7, 0); S.sunset(1); maxGame(S, T);
    S.put(S.dad, DOOR[0], DOOR[1] - 0.5, -0.35, { armL: [-2.2, 0, -0.5], armR: [-0.6, 0, 0.2], head: [-0.1, 0, 0] }, talk(T, 'd1', 'yell', 'smile'));
    cam(C, T, u, [DOOR[0] + 4.4, 6.0, DOOR[1] + 12.0], [DOOR[0] + 3.8, 5.8, DOOR[1] + 10.6], [DOOR[0], 4.6, DOOR[1]], null, 42, 0.01);
  });
  // 4. "Coming!": Max, cheerful, already dropping the controller
  add(ls('m1') - 0.1, HOME, (T, t, u, S, C) => {
    room(S, T); S.setClock(7, 0); S.sunset(1);
    S.put(S.max, MX, MZ, MRY + 0.7, { ...kneel(), armL: [-0.4, 0, 0.3], armR: [-2.4, 0, -0.3], head: [-0.05, 0.4, 0] }, talk(T, 'm1', 'hugeGrin', 'happy'), KY(S.max));
    S.pad.visible = true; S.pad.position.set(MX - 1.2, 0.18, MZ + 0.4); S.pad.rotation.set(0, 0.4, 0);
    cam(C, T, u, [MX - 4.4, 2.8, MZ + 6.6], [MX - 3.8, 2.7, MZ + 5.8], [MX - 0.3, 1.6, MZ], null, 42, 0.01);
  });
  // 5. "But his foot had other plans.": he stands; the foot goes to jelly; he wobbles... and topples over like a tree
  const tUp = ls('n03') - 0.05, tTip = w('n03', 3) + 0.05;
  add(ls('n03') - 0.1, HOME, (T, t, u, S, C) => {
    room(S, T); S.setClock(7, 0); S.sunset(1); lilyCouch(S, T, T > tTip + 0.3 ? 'shock' : 'smile');
    S.pad.visible = true; S.pad.position.set(MX - 1.2, 0.18, MZ + 0.4); S.pad.rotation.set(0, 0.4, 0);
    const up = easeOut(clamp((T - tUp) / 0.45)), jel = smooth(tUp + 0.35, tUp + 0.6, T), tip = easeIn(clamp((T - tTip) / 0.55));
    const lk = Math.PI / 2 * (1 - up);
    S.put(S.max, MX, MZ, lerp(MRY, -0.25, up), { legL: [lk, 0, 0], legR: [lk + jel * Math.sin(T * 17) * 0.45, 0, jel * (0.35 + Math.sin(T * 13) * 0.3)],
      armL: [-0.4 - jel * 1.6, 0, 0.3 + jel * 0.6 * Math.sin(T * 9)], armR: [-0.4 - jel * 1.8, 0, -0.3 - jel * 0.6 * Math.sin(T * 8)], lean: jel * Math.sin(T * 7) * 0.15 },
      tip > 0 ? 'scream' : jel > 0.2 ? 'shock' : 'happy', KY(S.max) * (1 - up));
    S.max.root.rotation.z = -tip * 1.45 + jel * Math.sin(T * 9) * 0.08 * (1 - tip);
    if (tip >= 1) S.max.root.position.y = 0.1;
    cam(C, T, u, [MX + 1.0, 4.6, MZ + 12.4], [MX + 0.6, 4.0, MZ + 11.0], [MX, 2.4, MZ], [MX, 1.6, MZ + 1], 42, 0.012);
  }, { stamp: { text: 'BOING!', t0: tTip + 0.55, y: 0.24, color: '#ffe11f' } });
  // 6. "My foot's gone! I can't feel it!": flat on his back on the rug, holding up his leg; Lily peeks over the couch
  add(ls('m2') - 0.1, HOME, (T, t, u, S, C) => {
    room(S, T); S.setClock(7, 0); S.sunset(1);
    S.put(S.max, MX + 0.2, MZ + 3.2, 0, { legR: [-1.2, 0, 0.05], legL: [-0.15, 0, -0.05], armL: [-2.6, 0, 0.4], armR: [-2.6, 0, -0.4], head: [-0.2, Math.sin(T * 9) * 0.15, 0] }, talk(T, 'm2', 'stareYell', 'panic'));
    S.max.root.rotation.x = -Math.PI / 2; S.max.root.position.y = 0.62 * 0.62;
    S.put(S.lily, MX + 4.4, MZ + 0.6, -Math.PI / 2 - 0.4, { armL: [-1.4, 0, 0.2], armR: [-0.9, 0, -0.2], lean: 0.3, head: [0.3, 0, 0] }, 'nervous');
    cam(C, T, u, [MX + 0.8, 9.6, MZ + 8.6], [MX + 0.6, 9.0, MZ + 7.6], [MX + 0.4, 0.6, MZ + 1.4], null, 42, 0.01);
  });
  // 7. "His foot hasn't gone anywhere. It's just asleep.": close on the foot; on "asleep" a nightcap pops on and the Zzz float up
  const tCap = w('n04', 7) - 0.1;
  add(ls('n04') - 0.1, HOME, (T, t, u, S, C) => {
    room(S, T); S.setClock(7, 0); S.sunset(1);
    S.put(S.max, MX + 0.2, MZ + 3.2, 0, { legR: [-1.2, 0, 0.05], legL: [-0.15, 0, -0.05], armL: [-2.2, 0, 0.3], armR: [-2.2, 0, -0.3], head: [-0.2, 0, 0] }, 'worried');
    S.max.root.rotation.x = -Math.PI / 2; S.max.root.position.y = 0.62 * 0.62;
    const cp = clamp((T - tCap) / 0.25); S.nightcap.visible = cp > 0; S.nightcap.scale.setScalar(cp > 0 ? 0.3 + 0.7 * easeOut(cp) : 1);
    const ft = S.foot(S.max, true); S.zzz(smooth(tCap + 0.1, tCap + 0.4, T), T, ft.clone().add(new THREE.Vector3(0.6, 0.5, 0.3)), 0.9);
    cam(C, T, u, [ft.x + 3.6, ft.y + 1.4, ft.z + 4.6], [ft.x + 3.0, ft.y + 1.3, ft.z + 3.8], [ft.x, ft.y + 0.4, ft.z], null, 40, 0.008);
  }, { labels: [{ text: '😴 IT\'S JUST ASLEEP', x: 0.5, y: 0.16, t0: tCap + 0.1, color: '#9fe8ff' }] });

  // ======== the x-ray leg ========
  // 8. "Your body is full of nerves, like long wires that carry messages from your foot...": into the x-ray; pulses run
  add(ls('n05') - 0.1, DIO, (T, t, u, S, C) => {
    xray(S); S.xr.pulse('flow', T, { n: 10, speed: 0.09 }); S.xr.cells(true, T);
    cam(C, T, u, X(-14.5, 5.5, 9.5), X(-6.0, 9.5, 21.0), X(-9.5, 1.8, 0.4), X(-0.5, 3.0, 0.4), 44, 0.01);
  }, { labels: [{ text: '⚡ NERVES', x: 0.5, y: 0.14, t0: w('n05', 5) - 0.05, color: '#ffe11f' }, { text: '📨 MESSAGES', x: 0.5, y: 0.22, t0: w('n05', 11) - 0.05, color: '#ffffff' }] });
  // 8b. "...all the way up to your brain.": up the nerve to the brain, which smiles at every message
  const tUpB = w('n05', 15) - 0.1;
  add(tUpB, DIO, (T, t, u, S, C) => {
    xray(S); S.xr.pulse('flow', T, { n: 10, speed: 0.09 }); S.xr.cells(true, T);
    S.xr.brain.scale.setScalar(1 + 0.04 * Math.max(0, Math.sin(T * 8)));
    cam(C, T, u, X(10.5, 9.0, 24.0), X(12.0, 33.0, 22.0), X(16.5, 5.0, 0), X(17.4, 36.0, 0), 46, 0.01);
  }, { labels: [{ text: '🧠 BRAIN', x: 0.5, y: 0.14, t0: w('n05', 21) - 0.05, color: '#ffb0d0' }] });
  // 9. "But when you sit on your foot, you squash them,": the giant green bottom comes down on the ankle and squashes it
  const tSit = w('n06', 3), tSq = w('n06', 8);
  add(ls('n06') - 0.1, DIO, (T, t, u, S, C) => {
    xray(S); const p = easeIn(clamp((T - tSit) / 0.35)), sqz = easeOut(clamp((T - tSq) / 0.3));
    S.xr.bot.visible = true;
    if (p < 1) { S.xr.setPress(0); S.xr.botAt(lerp(16, 3.75, p)); } else S.xr.setPress(0.25 + 0.75 * sqz);
    S.xr.pulse(sqz > 0.5 ? 'block' : 'flow', T, { n: 10, speed: 0.09, t0: tSq });
    cam(C, T, u, X(PRESS_X + 9.5, 11.0, 25.0), X(PRESS_X + 8.0, 9.5, 22.0), X(PRESS_X + 1.0, 3.6, 0), X(PRESS_X + 0.6, 2.6, 0), 44, 0.012);
  }, { stamp: { text: 'SQUASH!', t0: tSq + 0.05, y: 0.22, color: '#3ecf8e' } });
  // 10. "like stepping on a garden hose.": the backyard; a yellow boot steps on the hose and the spray stops
  const tStep = w('n06', 11) + 0.05;
  add(w('n06', 10) - 0.1, YARD, (T, t, u, S, C) => {
    S.reset(); S.xr.on(false);
    const st = easeIn(clamp((T - tStep) / 0.25));
    S.yard.step(st); S.yard.flow(st > 0.6 ? lerp(1, 0.04, clamp((T - tStep - 0.2) / 0.3)) : 1, T);
    S.put(S.lilyB, HOSE[0] - 0.1, HOSE[1] + 3.1, 0.25, { legR: [lerp(-0.9, -0.1, st), 0, 0.05], armL: [-0.5, 0, 0.3], armR: [-0.5, 0, -0.3], head: [0.45, 0, 0] }, st > 0.5 ? 'smirk' : 'grin', 0);
    cam(C, T, u, Hs(1.1, 3.4, 14.6), Hs(1.1, 3.2, 13.9), Hs(1.1, 1.9, 2.4), null, 54, 0.01);
  }, { labels: [{ text: '🚿 LIKE A GARDEN HOSE', x: 0.5, y: 0.14, t0: tStep - 0.1, color: '#9fe8ff' }] });
  // 11. "You also squeeze the tiny blood vessels that keep those nerves working.": close on the squeeze; red cells stop
  add(ls('n07') - 0.1, DIO, (T, t, u, S, C) => {
    xray(S); S.xr.bot.visible = true; S.xr.setPress(1); S.xr.pulse('block', T, { n: 10, speed: 0.09, t0: tSq });
    S.xr.cells(true, T, 1, 0.05);
    cam(C, T, u, X(PRESS_X + 9.5, 2.8, 8.5), X(PRESS_X + 8.6, 2.6, 7.6), X(PRESS_X + 3.0, 1.0, -0.8), X(PRESS_X + 2.4, 1.0, -0.8), 42, 0.008);
  }, { labels: [{ text: '🩸 BLOOD VESSELS', x: 0.5, y: 0.14, t0: w('n07', 5) - 0.05, color: '#ff8a9a' }] });
  // 12. "So the messages can't get through.": the pulses pile up at the squeeze
  add(ls('n08') - 0.1, DIO, (T, t, u, S, C) => {
    xray(S); S.xr.bot.visible = true; S.xr.setPress(1); S.xr.pulse('block', T, { n: 12, speed: 0.12, t0: ls('n08') - 1.2, size: 1.2 }); S.xr.cells(true, T, 1, 0.05);
    cam(C, T, u, X(PRESS_X - 8.0, 3.2, 10.0), X(PRESS_X - 7.2, 3.0, 9.0), X(PRESS_X - 2.4, 1.6, 0.6), null, 42, 0.008);
  }, { stamp: { text: 'BLOCKED!', t0: w('n08', 3), y: 0.22, color: '#ff5a5a' } });
  // 13. "Your brain stops hearing from your foot,": the brain, puzzled
  add(w('n08', 6) - 0.1, DIO, (T, t, u, S, C) => {
    xray(S); S.xr.bot.visible = true; S.xr.setPress(1); S.xr.face('huh'); S.xr.pulse('block', T, { n: 12, speed: 0.12, t0: 0 });
    S.xr.bubbles([{ text: '?', k: clamp((T - w('n08', 9)) / 0.3), x: 4.2, y: 3.4, size: 3.0 }], T);
    cam(C, T, u, X(BRAIN[0] + 1.5, BRAIN[1] - 1.0, 17.0), X(BRAIN[0] + 1.2, BRAIN[1] - 0.6, 14.5), X(BRAIN[0] + 0.8, BRAIN[1], 0), null, 44, 0.01);
  });
  // 14. "and it goes numb.": the leg goes grey-blue and the Zzz float up off the foot
  const tNumb = w('n08', 15) - 0.1;
  add(w('n08', 13) - 0.1, DIO, (T, t, u, S, C) => {
    xray(S); S.xr.bot.visible = true; S.xr.setPress(1); S.xr.face('huh'); S.xr.pulse('block', T, { n: 12, speed: 0.12, t0: 0 });
    S.xr.numb(smooth(tNumb, tNumb + 0.5, T));
    S.zzz(smooth(tNumb + 0.2, tNumb + 0.5, T), T, V(X(-10.5, 3.4, 1.0)), 2.2);
    cam(C, T, u, X(-8.0, 10.0, 22.0), X(-8.6, 9.0, 20.0), X(-7.0, 2.0, 0), null, 44, 0.01);
  }, { labels: [{ text: '🥶 NUMB', x: 0.5, y: 0.14, t0: w('n08', 16) - 0.05, color: '#9fe8ff' }] });
  // 15. "Then you stand up.": Max hauls himself up by the couch, on one leg
  add(ls('n09') - 0.1, HOME, (T, t, u, S, C) => {
    room(S, T); S.setClock(7, 0); S.sunset(1); const up = easeOut(clamp((T - ls('n09')) / 0.5));
    S.put(S.max, COUCH[0] - 3.4, COUCH[1] + 4.0, Math.PI / 2 - 0.6, { legR: [-0.5 * up, 0, 0.1], armR: [lerp(-1.6, -1.1, up), 0, -0.2], armL: [-1.8, 0, 0.6], lean: (1 - up) * 0.5 }, 'nervous', -1.2 * (1 - up));
    cam(C, T, u, [COUCH[0] - 9.0, 3.8, COUCH[1] + 9.5], [COUCH[0] - 8.4, 3.6, COUCH[1] + 8.6], [COUCH[0] - 3.4, 2.2, COUCH[1] + 4.0], null, 42, 0.01);
  });
  // 16. "The squeeze is gone,": the bottom lifts away and the leg springs back
  const tLift = w('n09', 4);
  add(w('n09', 4) - 0.1, DIO, (T, t, u, S, C) => {
    xray(S); S.xr.bot.visible = true; const lf = easeOut(clamp((T - tLift) / 0.35));
    const spring = lf >= 1 ? Math.sin((T - tLift - 0.35) * 18) * Math.exp(-(T - tLift - 0.35) * 5) * 0.25 : 0;
    S.xr.setPress(1 - lf, spring); S.xr.botAt(lerp(3.8 * 0.4, 20, lf)); S.xr.numb(1 - smooth(tLift + 0.3, tLift + 1.0, T)); S.xr.face('huh');
    cam(C, T, u, X(PRESS_X + 6.0, 6.4, 15.0), X(PRESS_X + 5.4, 5.8, 13.6), X(PRESS_X + 0.4, 3.0, 0), null, 44, 0.012);
  }, { stamp: { text: 'POP!', t0: tLift + 0.15, y: 0.22, color: '#ffe11f' } });
  // 17. "and every nerve wakes up at once,": a flood of bright pulses races up the nerve
  const tRush = w('n09', 8) - 0.1;
  add(tRush, DIO, (T, t, u, S, C) => {
    xray(S); S.xr.pulse('rush', T, { n: 40, speed: 0.3, t0: tRush, size: 0.8 });
    S.pinsOn(0.6, T, V(X(-9.0, 0.3, 0)), [3.2, 3.0, 2.2], 0.7);
    cam(C, T, u, X(-12.5, 3.0, 4.2), X(3.0, 4.0, 6.0), X(-4.0, 2.2, 0.4), X(12.0, 3.6, 0.4), 50, 0.02);
  });
  // 18. "all shouting at your brain at the same time.": the brain, mobbed by messages
  const tShout = w('n09', 15) - 0.1;
  add(tShout, DIO, (T, t, u, S, C) => {
    xray(S); S.xr.pulse('rush', T, { n: 40, speed: 0.3, t0: tShout - 1.5, size: 0.8 }); S.xr.face('shock');
    S.xr.brain.position.x = BRAIN[0] + Math.sin(T * 40) * 0.12; S.xr.brain.rotation.z = Math.sin(T * 31) * 0.05;
    const B = [['HEY!', -4.6, 3.8], ['!!!', 4.8, 2.6], ['OUCH!', -5.2, -1.4], ['TINGLE!', 5.0, -2.0], ['HEY!', 0.6, 5.6], ['!!!', -2.4, 6.2], ['FOOT HERE!', 3.6, 5.8]];
    S.xr.bubbles(B.map(([text, x, y], i) => ({ text, x, y, k: clamp((T - tShout - 0.1 - i * 0.16) / 0.25), size: 3.0 })), T);
    cam(C, T, u, X(BRAIN[0], BRAIN[1] + 0.5, 20.0), X(BRAIN[0], BRAIN[1] + 0.4, 17.5), X(BRAIN[0], BRAIN[1] + 1.2, 0), null, 46, 0.03);
  });
  // 19. "That's the pins and needles.": the foot, twinkling with tiny sparks
  add(ls('n10') - 0.1, DIO, (T, t, u, S, C) => {
    xray(S); S.xr.pulse('flow', T, { n: 8, speed: 0.2, size: 0.45 });
    S.pinsOn(1, T, V(X(-9.0, 0.2, 0)), [3.4, 3.2, 2.4], 0.9);
    S.fizz(0.7, T, V(X(-9.0, 1.4, 0)), [2.8, 1.4, 1.8], 0.16);
    cam(C, T, u, X(-6.4, 6.0, 10.5), X(-7.2, 5.2, 9.2), X(-9.2, 1.6, 0), null, 42, 0.01);
  }, { labels: [{ text: '📌 PINS AND NEEDLES', x: 0.5, y: 0.14, t0: w('n10', 2) - 0.05, color: '#ffe11f' }] });
  // 20. "Like your foot is full of fizzy soda.": Max on one leg by the couch, his foot fizzing, squirming
  add(w('n10', 5) - 0.1, HOME, (T, t, u, S, C) => {
    room(S, T); S.setClock(7, 0); S.sunset(1);
    S.put(S.max, COUCH[0] - 3.4, COUCH[1] + 4.0, 0.2, { legR: [-0.45 + Math.sin(T * 14) * 0.08, 0, 0.15], armR: [-1.4, 0, -0.6], armL: [-1.2, 0, 0.8 + Math.sin(T * 9) * 0.2], bob: Math.abs(Math.sin(T * 10)) * 0.08 }, 'nervousGrin');
    const ft = S.foot(S.max, true); S.fizz(1, T, ft.clone().add(new THREE.Vector3(0, 0.1, 0)), [0.45, 0.6, 0.45], 0.08); S.pinsOn(0.5, T, ft.clone(), [0.6, 0.6, 0.6], 0.35);
    cam(C, T, u, [ft.x + 0.8, 3.2, ft.z + 7.6], [ft.x + 0.6, 3.0, ft.z + 6.6], [ft.x, 1.9, ft.z], null, 42, 0.01);
  }, { labels: [{ text: '🥤 FIZZY SODA', x: 0.5, y: 0.14, t0: w('n10', 11) - 0.05, color: '#9fe8ff' }] });
  // 21. "Does this hurt?": Lily crouches and pokes his foot, very pleased with herself
  const tPoke = w('l1', 2);
  const MQ = [COUCH[0] - 3.4, COUCH[1] + 4.0];
  add(ls('l1') - 0.1, HOME, (T, t, u, S, C) => {
    room(S, T); S.setClock(7, 0); S.sunset(1);
    S.put(S.max, MQ[0], MQ[1], 0.2, { legR: [-0.45, 0, 0.15], armR: [-1.4, 0, -0.6], armL: [-1.2, 0, 0.8] }, T > tPoke ? 'shock' : 'nervous');
    const ft = S.foot(S.max, true);
    const pk = smooth(tPoke - 0.3, tPoke, T);
    S.put(S.lily, MQ[0] - 2.2, MQ[1] + 2.0, 0.9, { ...kneel(), armR: [lerp(-0.8, -1.35, pk), 0, -0.1], lean: 0.25, head: [0.3, 0, 0] }, talk(T, 'l1', 'smirk', 'smirk'), KY(S.lily));
    if (T > tPoke) S.glint([ft.x, ft.y + 0.2, ft.z + 0.3], 1.4, 0.9 * Math.max(0, 1 - (T - tPoke) / 0.3), T * 4);
    cam(C, T, u, [MQ[0] + 0.4, 3.4, MQ[1] + 11.2], [MQ[0] + 0.2, 3.2, MQ[1] + 10.2], [MQ[0] - 1.1, 2.0, MQ[1] + 0.9], null, 42, 0.01);
  });
  // 22. "Don't touch it!": he shrieks with laughter and hops away on one leg
  add(ls('m3') - 0.1, HOME, (T, t, u, S, C) => {
    room(S, T); S.setClock(7, 0); S.sunset(1);
    const hp = Math.abs(Math.sin(T * 7.5)); const t0 = ls('m3') - 0.1;
    const x = MQ[0] - 1.2 * (T - t0), z = MQ[1] + 0.6 * (T - t0);
    S.put(S.max, x, z, -0.6, { legR: [-0.8, 0, 0.2], legL: [0.15 * hp, 0, 0], armL: [-1.7, 0, 1.0], armR: [-1.7, 0, -1.0], head: [-0.15, 0, Math.sin(T * 8) * 0.15] }, talk(T, 'm3', 'scream', 'laugh'), hp * 0.9);
    S.put(S.lily, MQ[0] - 2.2, MQ[1] + 2.0, 0.2, { ...kneel(), armL: [-1.4, 0, 0.9], armR: [-1.4, 0, -0.9], head: [-0.1, 0, Math.sin(T * 7) * 0.1] }, 'laugh', KY(S.lily));
    const ft = S.foot(S.max, true); S.pinsOn(0.6, T, ft, [0.6, 0.6, 0.6], 0.4);
    cam(C, T, u, [MQ[0] - 1.0, 5.0, MQ[1] + 14.5], [MQ[0] - 2.2, 4.8, MQ[1] + 13.5], [MQ[0] - 1.4, 2.6, MQ[1] + 1.0], [MQ[0] - 2.8, 2.6, MQ[1] + 1.6], 42, 0.012);
  });
  // 23. "Don't worry, it's harmless. It's just your body telling you to move.": the x-ray, calm again; the brain smiles
  add(ls('n11') - 0.1, DIO, (T, t, u, S, C) => {
    xray(S); S.xr.pulse('flow', T, { n: 10, speed: 0.09 }); S.xr.cells(true, T); S.xr.face('happy');
    S.xr.bubbles([{ text: 'MOVE!', k: clamp((T - w('n11', 11) + 0.1) / 0.25), x: 4.6, y: 3.6, size: 3.2 }], T);
    cam(C, T, u, X(BRAIN[0] - 3.0, BRAIN[1] - 6.0, 22.0), X(BRAIN[0] - 2.0, BRAIN[1] - 2.0, 19.0), X(BRAIN[0], BRAIN[1] - 4.0, 0), X(BRAIN[0] + 0.5, BRAIN[1], 0), 46, 0.01);
  }, { labels: [{ text: '✅ HARMLESS', x: 0.5, y: 0.14, t0: w('n11', 3) - 0.05, color: '#3ecf8e' }] });
  // 24. "Wiggle your toes,": close on his foot, wiggling
  add(w('n11', 12) - 0.1, HOME, (T, t, u, S, C) => {
    room(S, T); S.setClock(7, 0); S.sunset(1);
    S.put(S.max, -2.0, 2.0, 0.3, { legR: [-0.35 + Math.sin(T * 12) * 0.18, 0, Math.sin(T * 9) * 0.15], armL: [-0.3, 0, 0.5], armR: [-0.3, 0, -0.5], head: [0.4, 0, 0] }, 'grin');
    const ft = S.foot(S.max, true);
    cam(C, T, u, [ft.x + 2.2, 2.2, ft.z + 6.4], [ft.x + 1.9, 2.1, ft.z + 5.6], [ft.x - 0.2, 1.4, ft.z], null, 40, 0.008);
  });
  // 25. "walk it off,": he marches across the room toward the kitchen, swinging his arms
  add(w('n11', 15) - 0.1, HOME, (T, t, u, S, C) => {
    room(S, T); S.setClock(7, 0); S.sunset(1); const t0 = w('n11', 15) - 0.1;
    const x = -2.0 + (T - t0) * 3.6, z = 2.0 - (T - t0) * 1.4;
    S.put(S.max, x, z, Math.atan2(3.6, -1.4), { walk: T * 9, walkAmp: 0.75 }, 'hugeGrin');
    cam(C, T, u, [x - 3.0, 4.0, z + 9.5], [x - 1.6, 3.8, z + 8.6], [x, 2.2, z], null, 42, 0.01);
  });
  // 26. "and it wakes right up.": the nightcap flies off his foot with a sparkle
  const tWake = w('n11', 20);
  add(w('n11', 18) - 0.1, HOME, (T, t, u, S, C) => {
    room(S, T); S.setClock(7, 0); S.sunset(1);
    S.put(S.max, -1.0, 2.0, -0.3, { legR: [-0.5, 0, 0.1], armL: [-2.4, 0, 0.5], armR: [-2.4, 0, -0.5], head: [0.2, 0, 0] }, T > tWake ? 'starry' : 'happy');
    const ft = S.foot(S.max, true);
    if (T < tWake) { S.nightcap.visible = true; S.nightcap.scale.setScalar(1); }
    else { const f = T - tWake; S.flyCap.visible = true; S.flyCap.position.set(ft.x + f * 1.5, ft.y + 0.4 + f * 4.5 - f * f * 3, ft.z + 0.6 + f * 0.6); S.flyCap.rotation.set(f * 6, 0, f * 4); S.glint([ft.x, ft.y + 0.4, ft.z + 0.5], 2.2, Math.max(0, 1 - f / 0.4), T * 3); }
    cam(C, T, u, [ft.x - 2.6, 3.0, ft.z + 7.4], [ft.x - 2.2, 3.0, ft.z + 6.6], [ft.x + 0.2, 2.0, ft.z], null, 42, 0.01);
  }, { stamp: { text: 'AWAKE!', t0: tWake + 0.1, y: 0.22, color: '#3ecf8e' } });
  // 27. "Max learned his lesson. Now he takes a wiggle break every twenty minutes.": the TV flashes WIGGLE BREAK and he dances
  const tWig = w('n12', 8) - 0.15;
  add(ls('n12') - 0.1, HOME, (T, t, u, S, C) => {
    S.reset(); S.xr.on(false); S.screen(T > tWig ? 'wiggle' : 'game', T); S.setClock(4, 20); S.sunset(0);
    if (T < tWig) maxGame(S, T, 'smile');
    else { const d = T - tWig; const up = easeOut(clamp(d / 0.3));
      S.put(S.max, MX, MZ - 1.8 * up, -Math.PI / 2 + (Math.PI - 0.25) * up, { legL: [Math.PI / 2 * (1 - up), 0, 0], legR: [Math.PI / 2 * (1 - up), 0, 0], armL: [-1.7 + Math.sin(T * 10) * 0.6, 0, -1.1], armR: [-1.7 - Math.sin(T * 10) * 0.6, 0, 1.1],
        tilt: Math.sin(T * 10) * 0.25 * up, twist: Math.sin(T * 5) * 0.22 * up, bob: Math.abs(Math.sin(T * 10)) * 0.25 * up, head: [0, 0, Math.sin(T * 10) * 0.2] }, 'hugeGrin', KY(S.max) * (1 - up));
      S.pad.visible = true; S.pad.position.set(MX - 1.0, 0.18, MZ + 0.2); }
    lilyCouch(S, T, T > tWig + 0.4 ? 'laugh' : 'smile');
    cam(C, T, u, [2.4, 4.0, -2.0], [1.8, 3.9, -2.0], [-14.2, 3.9, -2.0], [-14.2, 3.8, -2.0], 54, 0.012);
  }, { labels: [{ text: '⏰ EVERY 20 MINUTES', x: 0.5, y: 0.14, t0: w('n12', 10) - 0.05, color: '#ffe11f' }] });
  // 28. "Dad did not learn the lesson.": Dad's been gaming on his feet too; he stands... and goes over like a tree
  END = le('n13') + 0.25;
  const tDad = w('n13', 2), tFall = w('n13', 4);
  add(ls('n13') - 0.1, HOME, (T, t, u, S, C, fx) => {
    room(S, T); S.setClock(9, 10); S.sunset(1);
    const up = easeOut(clamp((T - tDad) / 0.4)), tip = easeIn(clamp((T - tFall) / 0.6)), jel = smooth(tDad + 0.3, tDad + 0.5, T);
    const DX = MX + 0.5, DZ = MZ + 1.4;
    S.put(S.dad, DX, DZ, lerp(-Math.PI / 2, -0.2, up), { legL: [Math.PI / 2 * (1 - up), 0, 0], legR: [Math.PI / 2 * (1 - up) + jel * Math.sin(T * 16) * 0.35, 0, jel * 0.3],
      armL: up < 0.2 ? [-1.15, 0, 0.42] : [-0.4 - jel * 1.4, 0, 0.4], armR: up < 0.2 ? [-1.15, 0, -0.42] : [-0.4 - jel * 1.6, 0, -0.4] }, tip > 0 ? 'scream' : jel > 0.3 ? 'shock' : 'determined', KY(S.dad) * (1 - up));
    S.dad.root.rotation.z = -tip * 1.45; if (tip >= 1) S.dad.root.position.y = 0.15;
    if (up < 0.2) S.padAt(S.dad); else { S.pad.visible = true; S.pad.position.set(DX - 1.6, 0.18, DZ + 0.3); S.pad.rotation.set(0, 0.4, 0); }
    S.put(S.max, MX + 4.6, MZ + 4.6, -0.9, { armL: [-1.4, 0, 0.9], armR: [-1.4, 0, -0.9], head: [-0.1, 0, Math.sin(T * 7) * 0.1], bob: Math.abs(Math.sin(T * 8)) * 0.1 }, T > tFall + 0.4 ? 'laugh' : 'smile');
    fx.fade = 0.45 * smooth(END, END + 0.6, T);
    cam(C, T, u, [DX + 1.6, 5.4, DZ + 14.5], [DX + 1.2, 4.8, DZ + 13.0], [DX + 0.4, 3.0, DZ + 0.6], [DX + 0.6, 2.0, DZ + 2.0], 44, 0.012);
  }, { stamp: { text: 'TIMBER!', t0: tFall + 0.45, y: 0.24, color: '#ffe11f' }, card: true });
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
  if (x.chip) pill(ctx, '🦶 ' + x.chip, W / 2, H * 0.06, 50, '#ffe11f', T);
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
    bigText(ctx, '🦶 EXPLAINED #6', W / 2, H * 0.34, 84, '#9fe8ff', W * 0.86);
    bigText(ctx, 'WHY DOES YOUR FOOT', W / 2, H * 0.43, 92, '#ffffff', W * 0.88);
    bigText(ctx, 'FALL ASLEEP?', W / 2, H * 0.5, 120, '#ffe11f', W * 0.88);
    pill(ctx, 'FOLLOW FOR #7 👆', W / 2, H * 0.61, 60, '#ffffff', 1);
    ctx.restore();
  }
}
