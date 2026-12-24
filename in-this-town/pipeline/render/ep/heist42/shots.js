// Shot list for "In This Town - The Cookie Heist" (Part 42). Bright Roblox style, fast cuts, label chips, a location
// pin, and a countdown timer during the heist. Mrs. Crumb's bakery leaves a cookie jar out every night ("TAKE ONE...
// IF YOU CAN"); in forty years nobody has, because of Captain (THIEF! THIEF!), who screams the whole town awake. The
// plan (behind the hedge across the street, Lily's blueprint); the crew (Lily the brains, Jake the muscle, Max small
// enough for the cat flap); three o'clock, Captain falls asleep for four minutes. GO. Max through the cat flap, click,
// we're in. The squeaky board; Jake steps on it; Captain opens one eye; nobody breathes; he closes it again. Ten
// seconds left: the jar, the lid... empty. Crumbs and a green feather. Captain burps. Forty years (a black-and-white
// flashback): he's been eating them all himself. The lights come on: Mrs. Crumb (curlers, dressing gown). The first
// ones who ever got this far. The oven: four warm cookies with our names on them. "I'm getting a second parrot."
import * as THREE from 'three';
import { lerp, lerpV, ease, easeOut, easeIn, clamp, noise1 } from '/src/lib.js';
import { makeBakery, JAR, TOP, PERCH, PERCH_Y, DOORX, FRONT, BOARD, OVEN, KDOOR, HEDGE, LAMP } from './sets.js';

export const makers = { bakery: () => makeBakery() };
export const captionStyle = { size: 92, weight: 800, stroke: 0.13, shadow: 0.5, y: 0.72, color: '#ffffff', voiceColor: '#ffd23f', voiceScale: 1.35,
  emoji: { cookie: '🍪', jar: '🫙', night: '🌙', lock: '🔓', sign: '🪧', forty: '4️⃣0️⃣', nobody: '🚫', captain: '🦜', thief: '🚨', everything: '👀',
    screams: '😱', awake: '🏘️', plan: '🧠', brains: '🧠', muscle: '💪', max: '🧒', flap: '🐱', three: '🕒', asleep: '😴', minutes: '⏱️', go: '🏃',
    click: '🔓', squeaky: '⚠️', eye: '👁️', breathed: '🤐', again: '😮‍💨', ten: '⏱️', lid: '✨', empty: '😨', crumbs: '🍪', feather: '🪶',
    burped: '😳', himself: '😤', lights: '💡', well: '😏', far: '🏆', oven: '🔥', names: '🍪', parrot: '🦜' } };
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
  const speaking = (T, id) => { const L = line(id); if (T < L.s || T > L.e) return 0;
    for (let i = 0; i < L.words.length; i++) { const s = L.words[i].s, e = we(id, i); if (T >= s && T < e) return Math.sin(clamp((T - s) / Math.max(0.08, e - s)) * Math.PI); } return 0; };
  const cam = (C, T, u, a, b, la, lb, fov = 45, shake = 0.02, e = ease) => {
    const k = e(clamp(u)), p = lerpV(a, b ?? a, k), l = lerpV(la, lb ?? la, k);
    C.position.set(p[0] + noise1(T * 0.9, 1) * shake, p[1] + noise1(T * 0.8, 2) * shake, p[2] + noise1(T * 0.7, 3) * shake);
    C.up.set(0, 1, 0); C.lookAt(l[0], l[1], l[2]); C.fov = fov; C.near = 0.1; C.far = 3000; C.updateProjectionMatrix();
  };
  const faceP = (c) => { c.root.updateMatrixWorld(true); const v = new THREE.Vector3(0, 0.64, 0); c.head.localToWorld(v); return [v.x, v.y, v.z]; };
  const cu = (C, T, u, c, ang = 0, dist = 5.4, dy = 0.1, fov = 36, push = 0.08) => {
    const f = faceP(c), ry = c.root.rotation.y + ang, dx = Math.sin(ry), dz = Math.cos(ry);
    cam(C, T, u, [f[0] + dx * dist, f[1] + dy, f[2] + dz * dist], [f[0] + dx * dist * (1 - push), f[1] + dy, f[2] + dz * dist * (1 - push)], [f[0], f[1] - 0.25, f[2]], null, fov, 0.006);
  };
  // Captain's head (world): the middle of his face
  const capFace = (S) => { S.cap.root.updateMatrixWorld(true); const v = new THREE.Vector3(0, 0.4, 0.45); S.cap.head.localToWorld(v); return [v.x, v.y, v.z]; };
  const pin = (text, t0 = null) => (T) => ({ icon: '📍', text, pop: t0 != null && T >= t0 && T - t0 < 1 ? T - t0 : null });
  const shots = [];
  const DAY = { exposure: 1.0, bloom: [0.3, 0.5, 0.88], vignette: 0.2, sat: 1.15 };
  const DUSK = { exposure: 1.0, bloom: [0.4, 0.5, 0.85], vignette: 0.25, sat: 1.15 };
  const NIGHT = { exposure: 1.12, bloom: [0.45, 0.5, 0.82], vignette: 0.36, sat: 1.12 };
  const LIGHTS = { exposure: 1.0, bloom: [0.3, 0.45, 0.9], vignette: 0.22, sat: 1.15 };
  const OLD = { exposure: 1.1, bloom: [0.25, 0.5, 0.9], vignette: 0.5, sat: 0.0 };
  const add = (start, run, extra = {}, fx = NIGHT) => shots.push({ start, set: 'bakery', fx, ...extra,
    run: fx === NIGHT ? (T, t, u, S, C) => { run(T, t, u, S, C); S.key.position.copy(C.position); S.key.position.y += 0.6; S.key.intensity = 9; } : run });

  // the countdown: 4:00 from "Go", fast-forwarded to 0:10 at "Ten seconds left", then real time to 0:00
  const tGo = w('l09', 2), tTen = w('l15', 0), tLights = w('l19', 2) + 0.05;
  const secsAt = (T) => T < tGo ? 240 : T < tTen ? 240 - (T - tGo) / (tTen - tGo) * 230 : Math.max(0, 10 - (T - tTen));
  const timer = (T) => { if (T >= tLights) return null; const s = Math.ceil(secsAt(T) - 1e-6), red = s <= 10;
    const pop = [tGo, tTen, w('l08', 9)].find((t0) => T >= t0 && T - t0 < 0.8);
    return { icon: '⏱️', text: `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`, color: red ? '#ff5a5a' : '#ffffff', border: red ? '#ff5a5a' : '#ffd23f', pop: pop != null ? T - pop : null }; };

  // poses
  const IDLE = (T, ph = 0) => ({ armL: [0.1, 0, -0.12], armR: [0.1, 0, 0.12], bob: Math.abs(Math.sin(T * 2 + ph)) * 0.03 });
  const SNEAK = (T, ph = 0, sp = 6) => ({ walk: T * sp + ph, walkAmp: 0.55, lean: 0.25, armR: [-0.7 + Math.sin(T * sp + ph) * 0.2, 0, 0.35], armL: [-0.7 - Math.sin(T * sp + ph) * 0.2, 0, -0.35] });
  const CROUCH = (T, ph = 0) => ({ sit: 0.55, lean: 0.35, armL: [-0.6, 0, -0.2], armR: [-0.6, 0, 0.2], bob: Math.abs(Math.sin(T * 1.6 + ph)) * 0.02 });
  const RUN = (T, ph = 0) => ({ walk: T * 12 + ph, walkAmp: 1.0, lean: 0.25, armR: [-1.2 + Math.sin(T * 12 + ph) * 0.7, 0, 0.2], armL: [-1.2 - Math.sin(T * 12 + ph) * 0.7, 0, -0.2] });
  const FREEZE = (k = 1) => ({ walk: 0.6, walkAmp: 0.6 * k, lean: 0.15, armR: [-0.9, 0, 0.5], armL: [-0.5, 0, -0.6] });
  const HOLD = { armR: [-0.85, 0, -0.4], armL: [-0.85, 0, 0.4] };
  const CROSS = { armR: [-1.0, 0, -0.75], armL: [-1.0, 0, 0.75] };
  const FLEX = (T) => ({ armR: [-0.2, 0, 1.75 + Math.sin(T * 6) * 0.08], armL: [-0.2, 0, -1.75 - Math.sin(T * 6) * 0.08], lean: -0.08 });
  const BRAIN = { armR: [-2.75, 0, -0.35], armL: [-1.1, 0, 0.3], head: [0, -0.15, 0.1] };
  const CHEER = (T, ph = 0) => ({ armR: [-2.7 + Math.sin(T * 9 + ph) * 0.2, 0, 0.45], armL: [-2.7 + Math.sin(T * 9 + ph + 1) * 0.2, 0, -0.45], bob: Math.abs(Math.sin(T * 9 + ph)) * 0.25 });
  const N = Math.PI;      // facing -z (into the shop, toward the counter)
  const faceTo = (c, x, z, off = 0) => { c.root.rotation.y = Math.atan2(x - c.root.position.x, z - c.root.position.z) + off; };
  // Captain on his perch: asleep / awake / screaming
  const capP = (S, o = {}) => S.capAt(PERCH[0], PERCH_Y, PERCH[1], o.ry ?? 0, o);
  const ASLEEP = (T, k = 1) => ({ eyeL: 1 - k, eyeR: 1 - k, head: [0.3 * k, 0, 0.14 * k], lean: 0.1 * k, puff: 0.06 * Math.sin(T * 2.2) * k });
  const R = (S, m) => { S.reset(m); };
  // our crew at the counter, facing the jar
  const AT = { me: [-1, 1.0], lily: [-3.3, 1.9], jake: [1.6, 2.1], max: [0.3, 2.9] };
  const crew = (S, T, faces = {}, poses = {}) => {
    for (const [k, [x, z]] of Object.entries(AT)) S.put(S[k], x, z, N + (k === 'lily' ? -0.25 : k === 'jake' ? 0.25 : 0), poses[k] ?? IDLE(T, x), faces[k] ?? 'nervous');
  };
  const torches = (S, pitch = 0.35) => { if (S.me.root.visible) S.torch(0, S.me, pitch); if (S.max.root.visible) S.torch(1, S.max, pitch - 0.1); };

  // ======================= THE RULE =======================
  // 1. "In this town, Mrs. Crumb's bakery": dusk, across the street, rising to the sign
  add(0, (T, t, u, S, C) => {
    R(S, 'dusk'); S.put(S.shopper, -14, 15.5, Math.PI / 2, { walk: T * 5, walkAmp: 0.6 }, 'happy'); S.shopper.root.position.x = -16 + T * 2.2;
    S.put(S.man, 18, 16, -Math.PI / 2, { walk: T * 5 + 1, walkAmp: 0.6 }, 'smile'); S.man.root.position.x = 20 - T * 1.8;
    cam(C, T, u, [3, 5.0, 46], [3, 7.5, 39], [3, 7.0, 12], [3, 9.6, 12], 44, 0.02);
  }, { chip: "MRS. CRUMB'S BAKERY 🧁", hud: pin('MAIN STREET', 0.2) }, DUSK);
  // 2. "leaves a cookie jar out": inside at closing time, Mrs. Crumb sets the full jar on the counter
  add(w('l01', 6) - 0.1, (T, t, u, S, C) => {
    R(S, 'dusk'); capP(S, { look: [0, -0.4] });
    const k = clamp(t / 0.9);
    S.put(S.crumb, JAR[0] - 2.6, JAR[1] - 2.2, 0.45, { armR: [-0.3, 0, 0.1], armL: [-1.4 + k * 0.3, 0, 0.45], lean: 0.1 }, 'smile');
    S.jarAt([JAR[0], TOP + (1 - easeOut(k)) * 0.6, JAR[1]], 0, true, 0);
    cam(C, T, u, [JAR[0] - 3.6, TOP + 2.7, JAR[1] + 7.6], [JAR[0] - 3.3, TOP + 2.4, JAR[1] + 6.6], [JAR[0] - 1.3, TOP + 1.6, JAR[1] - 1.1], null, 42, 0.008);
  }, { chip: 'A COOKIE JAR 🍪' }, DUSK);
  // 3. "every single night.": the window from outside as it gets dark: the jar and the sign in the empty shop
  add(w('l01', 11) - 0.1, (T, t, u, S, C) => {
    R(S, 'night'); capP(S, ASLEEP(T, 0.0)); S.cap.set({ look: [0, -0.2] });
    cam(C, T, u, [6, 5.5, 22], [4.5, 5.2, 19.5], [JAR[0] + 0.5, TOP + 1.2, JAR[1]], null, 36, 0.01);
  }, { chip: 'EVERY. SINGLE. NIGHT. 🌙' });
  // 4. "No lock.": the lid, very close
  add(ls('l02') - 0.05, (T, t, u, S, C) => {
    R(S, 'night'); capP(S, { look: [0, -0.3] });
    cam(C, T, u, [JAR[0] - 0.8, TOP + 3.6, JAR[1] + 6.4], [JAR[0] - 0.7, TOP + 3.3, JAR[1] + 5.6], [JAR[0] + 0.2, TOP + 1.3, JAR[1]], null, 38, 0.006);
  }, { chip: 'NO LOCK 🔓' });
  // 5. "Just a sign. Take one, if you can.": the sign
  add(w('l02', 2) - 0.1, (T, t, u, S, C) => {
    R(S, 'night'); capP(S, { look: [0.4, -0.3] });
    const sp = [JAR[0] + 1.9, TOP + 0.66, JAR[1] + 0.7];
    cam(C, T, u, [sp[0] - 0.6, sp[1] + 1.0, sp[2] + 6.6], [sp[0] - 0.5, sp[1] + 0.85, sp[2] + 5.8], [sp[0] + 0.05, sp[1] + 0.05, sp[2]], null, 38, 0.006);
  }, { chip: 'TAKE ONE... IF YOU CAN 😏' });
  // 6. "In forty years, nobody has.": a sneak tiptoes up to the jar in the dark, flashlight in hand
  add(ls('l03') - 0.1, (T, t, u, S, C) => {
    R(S, 'night'); capP(S, { look: [0.3, -0.5], head: [0.15, 0.25, 0] });
    S.put(S.sneak, JAR[0] - 0.6 + t * 0.4, 1.4 - t * 0.5, N + 0.1, SNEAK(T), 'smirk'); S.torch(0, S.sneak, 0.4);
    cam(C, T, u, [-0.6, 6.6, 7.6], [-0.6, 6.4, 6.6], [-2.4, 4.4, -3], null, 44, 0.01);
  }, { chip: '40 YEARS. NOBODY HAS. 🚫' });
  // 7. "Because of Captain.": slow push up to Captain on his perch, staring down
  add(ls('l04') - 0.1, (T, t, u, S, C) => {
    R(S, 'night'); capP(S, { look: [0, -0.6], head: [0.25, 0, 0] });
    const f = capFace(S);
    cam(C, T, u, [f[0] + 1.2, f[1] - 2.6, f[2] + 6.5], [f[0] + 0.6, f[1] - 1.4, f[2] + 3.6], [f[0], f[1] - 0.3, f[2]], [f[0], f[1], f[2]], 40, 0.006, easeIn);
  }, { chip: 'CAPTAIN 🦜' });
  // 8. "THIEF!": Captain screams, wings up, the camera shakes
  add(ls('c0') - 0.05, (T, t, u, S, C) => {
    R(S, 'night'); const sp = speaking(T, 'c0');
    capP(S, { beak: 0.25 + sp * 0.75, wings: 0.7 + Math.sin(T * 30) * 0.3, look: [0, -0.2], head: [-0.2 - sp * 0.1, 0, 0], hop: Math.abs(Math.sin(T * 16)) * 0.12 });
    const f = capFace(S);
    cam(C, T, u, [f[0] + 0.4, f[1] - 0.2, f[2] + 3.6], [f[0] + 0.3, f[1] - 0.2, f[2] + 3.0], [f[0], f[1] - 0.2, f[2]], null, 40, 0.12);
  }, { chip: '🚨 THIEF! THIEF! 🚨' });
  // 9. "THIEF!" (2): the sneak runs for the door, Captain screaming behind him
  add(w('c0', 1) - 0.05, (T, t, u, S, C) => {
    R(S, 'night'); const sp = speaking(T, 'c0');
    capP(S, { beak: 0.3 + sp * 0.7, wings: 0.8 + Math.sin(T * 30) * 0.2, look: [0.5, -0.3], ry: 0.5 });
    S.put(S.sneak, -4 - t * 5, 3 + t * 5, -0.7, RUN(T), 'scream');
    cam(C, T, u, [6, 6.5, 9.5], [6.5, 6.3, 10], [-4, 4.5, 2], [-6, 4.5, 5], 44, 0.08);
  }, { chip: '🚨 THIEF! THIEF! 🚨' });
  // 10. "Captain sees everything.": his eye, very close, the pupil darting
  add(ls('l05') - 0.05, (T, t, u, S, C) => {
    R(S, 'night'); const dart = [[-0.9, 0], [0.9, 0.2], [0, -0.6], [-0.7, 0.4]][Math.floor(t * 4) % 4];
    capP(S, { look: dart });
    const f = capFace(S);
    cam(C, T, u, [f[0] + 0.5, f[1] + 0.15, f[2] + 1.7], [f[0] + 0.45, f[1] + 0.15, f[2] + 1.45], [f[0] + 0.25, f[1] + 0.1, f[2]], null, 34, 0.004);
  }, { chip: 'HE SEES EVERYTHING 👀' });
  // 11. "And when he sees you, he screams the whole town awake.": the street at night, the windows light up one by one
  add(w('l05', 3) - 0.1, (T, t, u, S, C) => {
    R(S, 'night'); S.wake(clamp((T - w('l05', 9)) / 1.4));
    S.put(S.sneak, -10 - t * 7, 23, -Math.PI / 2, RUN(T), 'scream');
    cam(C, T, u, [36, 15, 27], [33, 14, 26], [-12, 6, 14], [-14, 6.5, 15], 46, 0.02);
  }, { chip: (T) => T > w('l05', 9) ? 'THE WHOLE TOWN WAKES UP 😱' : 'WHEN HE SEES YOU... 👀' });

  // ======================= THE PLAN =======================
  // 12. "So we made a plan.": behind the hedge across the street, the four of us crouched; Lily unrolls the blueprint
  const hideout = (S, T, faces = {}) => {
    const hz = HEDGE[1] + 1.6;
    S.put(S.lily, HEDGE[0] - 0.7, hz, N, CROUCH(T, 1), faces.lily ?? 'smug'); S.put(S.me, HEDGE[0] + 0.9, hz + 0.2, N + 0.1, CROUCH(T), faces.me ?? 'determined');
    S.put(S.jake, HEDGE[0] + 2.6, hz + 0.4, N + 0.15, CROUCH(T, 2), faces.jake ?? 'serious'); S.put(S.max, HEDGE[0] - 2.2, hz + 0.1, N - 0.15, CROUCH(T, 3), faces.max ?? 'grin');
  };
  add(ls('l06') - 0.1, (T, t, u, S, C) => {
    R(S, 'night'); hideout(S, T);
    cam(C, T, u, [HEDGE[0] + 0.6, 3.4, HEDGE[1] - 8.0], [HEDGE[0] + 0.5, 3.5, HEDGE[1] - 6.8], [HEDGE[0] + 0.2, 3.1, HEDGE[1] + 1.6], null, 48, 0.012);
  }, { chip: 'SO WE MADE A PLAN 🧠', hud: pin('ACROSS THE STREET', ls('l06')) });
  // 13. the blueprint, from above
  add(w('l06', 4) - 0.25, (T, t, u, S, C) => {
    R(S, 'night'); hideout(S, T);
    S.plan.visible = true; S.plan.scale.setScalar(1); S.plan.position.set(HEDGE[0], 2.2, HEDGE[1] + 2.4); S.plan.rotation.set(-Math.PI / 2, 0, 0);
    cam(C, T, u, [HEDGE[0] + 0.1, 5.4, HEDGE[1] + 2.9], [HEDGE[0] + 0.1, 4.6, HEDGE[1] + 2.7], [HEDGE[0], 2.2, HEDGE[1] + 2.4], null, 40, 0.006);
  }, { chip: 'OPERATION COOKIE 🍪' });
  // the crew, one by one, walking up the sidewalk in front of the bakery (heist-movie slow motion)
  const lineup = (S, T, t, who) => {
    const sl = T * 0.35;
    S.put(S.lily, -3.2, 15.2 + t * 0.15, 0.1, { walk: sl * 6, walkAmp: 0.5 }, 'smug'); S.put(S.jake, 1.4, 15.0 + t * 0.15, -0.05, { walk: sl * 6 + 1, walkAmp: 0.5 }, 'serious');
    S.put(S.me, -0.9, 14.4 + t * 0.15, 0, { walk: sl * 6 + 2, walkAmp: 0.5 }, 'determined'); S.put(S.max, 3.4, 15.6 + t * 0.15, -0.1, { walk: sl * 8 + 3, walkAmp: 0.5 }, 'grin');
    if (who === 'lily') { S.lily.pose(BRAIN); S.lily.setFace('smug'); }
    if (who === 'jake') { S.jake.pose(FLEX(T)); S.jake.setFace('proud'); }
    if (who === 'max') { S.max.pose({ armR: [-2.6 + Math.sin(T * 10) * 0.3, 0, 0.4], armL: [0.1, 0, -0.1] }); S.max.setFace('grin'); }
  };
  // 14. "Lily, the brains."
  add(ls('l07') - 0.1, (T, t, u, S, C) => {
    R(S, 'night'); lineup(S, T, t, 'lily'); cu(C, T, u, S.lily, 0.25, 5.6, 0.2, 38, 0.1);
  }, { chip: 'LILY: THE BRAINS 🧠' });
  // 15. "Jake, the muscle."
  add(w('l07', 3) - 0.1, (T, t, u, S, C) => {
    R(S, 'night'); lineup(S, T, t, 'jake');
    const f = faceP(S.jake); cam(C, T, u, [f[0] - 1.2, f[1] - 2.2, f[2] + 8.5], [f[0] - 1.0, f[1] - 2.0, f[2] + 7.8], [f[0], f[1] - 1.4, f[2]], null, 44, 0.008);
  }, { chip: 'JAKE: THE MUSCLE 💪' });
  // 16. "And my little brother Max,": the camera tilts down... and down... to Max
  add(w('l07', 6) - 0.1, (T, t, u, S, C) => {
    R(S, 'night'); lineup(S, T, t, 'max');
    const f = faceP(S.max); cam(C, T, u, [f[0], f[1] + 3.2, f[2] + 5.6], [f[0], f[1] + 0.3, f[2] + 4.6], [f[0], f[1] + 3.0, f[2]], [f[0], f[1] - 0.2, f[2]], 40, 0.006, easeOut);
  }, { chip: 'MAX (AGE 6) 🧒' });
  // 17. "small enough for the cat flap.": Max next to the flap in the front door
  add(w('l07', 11) - 0.1, (T, t, u, S, C) => {
    R(S, 'night'); S.put(S.max, DOORX + 2.1, FRONT + 1.0, 0.4, { armR: [-1.3, 0, -0.9], armL: [0.1, 0, -0.1] }, 'grin');
    S.flap.rotation.x = Math.sin(clamp(t / 0.8) * Math.PI) * 0.35;
    cam(C, T, u, [DOORX + 1.3, 2.3, FRONT + 7.6], [DOORX + 1.2, 2.1, FRONT + 6.8], [DOORX + 1.1, 1.7, FRONT + 0.6], null, 40, 0.006);
  }, { chip: 'FITS THE CAT FLAP 🐱' });
  // 18. "Every night at three, Captain falls asleep.": the clock at three, Captain's eyes droop and close
  add(ls('l08') - 0.1, (T, t, u, S, C) => {
    R(S, 'night'); const k = clamp((T - w('l08', 5)) / 0.9);
    capP(S, ASLEEP(T, easeIn(k))); if (k > 0.7) S.zzz([PERCH[0] + 0.5, PERCH_Y + 3.0, PERCH[1] + 0.4], T, (k - 0.7) / 0.3);
    cam(C, T, u, [PERCH[0] + 1.3, PERCH_Y + 0.6, PERCH[1] + 9.5], [PERCH[0] + 1.1, PERCH_Y + 0.7, PERCH[1] + 8.4], [PERCH[0], PERCH_Y + 3.0, PERCH[1] - 2], null, 40, 0.006);
  }, { chip: (T) => T > w('l08', 4) ? 'CAPTAIN FALLS ASLEEP 😴' : 'EVERY NIGHT AT 3:00 ⏰' });
  // 19. "For exactly four minutes.": the timer pops; Captain snoring
  add(w('l08', 7) - 0.1, (T, t, u, S, C) => {
    R(S, 'night'); capP(S, ASLEEP(T)); S.zzz([PERCH[0] + 0.5, PERCH_Y + 3.0, PERCH[1] + 0.4], T, 1);
    const f = capFace(S); cam(C, T, u, [f[0] + 2.2, f[1] + 0.4, f[2] + 4.2], [f[0] + 1.6, f[1] + 0.3, f[2] + 3.2], [f[0], f[1], f[2]], null, 38, 0.005);
  }, { chip: 'FOR EXACTLY 4 MINUTES ⏱️', hud: timer });

  // ======================= THE HEIST =======================
  // 20. "Three o'clock.": by the front door, flat against the wall; I hold up three fingers
  const atDoor = (S, T, go = 0) => {
    S.put(S.max, DOORX + 3.0, FRONT + 1.0, -Math.PI / 2 + 0.2, CROUCH(T, 3), 'determined'); S.put(S.lily, DOORX + 4.6, FRONT + 1.2, -Math.PI / 2, CROUCH(T, 1), 'nervous');
    S.put(S.me, DOORX + 6.4, FRONT + 1.3, -Math.PI / 2 + 0.3, go ? { armR: [-1.6 - go * 0.6, 0, 0.1], armL: [0.1, 0, -0.1], lean: 0.1 } : { armR: [-2.6, 0, 0.2], armL: [0.1, 0, -0.1] }, 'determined');
    S.put(S.jake, DOORX + 8.4, FRONT + 1.4, -Math.PI / 2 + 0.2, CROUCH(T, 2), 'serious');
  };
  add(ls('l09') - 0.1, (T, t, u, S, C) => {
    R(S, 'night'); atDoor(S, T); S.torch(0, S.me, 0.9);
    cu(C, T, u, S.me, 0.6, 5.2, 0.3, 40, 0.06);
  }, { chip: '3:00 AM 🕒', hud: timer });
  // 21. "Go.": snap zoom on Max, who goes
  add(tGo - 0.08, (T, t, u, S, C) => {
    R(S, 'night'); atDoor(S, T, 1); S.max.root.position.x -= t * 2.5; S.max.pose(SNEAK(T, 0, 9)); const mx = S.max.root.position.x;
    cam(C, T, u, [mx + 2.2, 3.6, FRONT + 8.5], [mx + 1.6, 2.8, FRONT + 6.0], [mx, 2.0, FRONT + 1.0], null, 44, 0.03, easeOut);
  }, { chip: 'GO! 🏃', hud: timer });
  // 22. "Max crawled through the cat flap.": low and outside: he crawls in, the flap swings
  add(ls('l10') - 0.05, (T, t, u, S, C) => {
    R(S, 'night');
    const k = clamp(t / 0.85), z = FRONT + 5.8 - k * 4.0;
    S.put(S.max, DOORX, z, N, { armR: [-2.9 + Math.sin(T * 14) * 0.3, 0, 0.1], armL: [-2.9 - Math.sin(T * 14) * 0.3, 0, -0.1], walk: T * 14, walkAmp: 0.4 }, 'determined', 0.35); S.max.root.rotation.x = 1.25;
    S.flap.rotation.x = z < FRONT + 3.9 ? Math.min(1.1, (FRONT + 3.9 - z) * 0.9) : 0;
    if (k >= 1) { S.max.root.visible = false; S.flap.rotation.x = Math.sin((t - 0.85) * 9) * 0.5 * Math.exp(-(t - 0.85) * 3); }
    cam(C, T, u, [DOORX + 0.9, 4.4, FRONT + 8.0], [DOORX + 0.8, 3.9, FRONT + 7.0], [DOORX, 0.7, FRONT + 0.6], null, 42, 0.008);
  }, { chip: 'THROUGH THE CAT FLAP 🐱', hud: timer });
  // 23. "Click.": inside, Max on tiptoe turns the lock
  add(w('l10', 6) - 0.12, (T, t, u, S, C) => {
    R(S, 'night'); S.put(S.max, DOORX + 1.4, FRONT - 1.1, 0.3, { armR: [-3.0, 0, 0.2], armL: [0.1, 0, -0.1], bob: 0.25 }, 'determined');
    S.lock.rotation.z = T > w('l10', 6) ? -Math.PI / 2 : 0; S.max.at(-8.0, 0, FRONT - 1.0, 0.1);
    cam(C, T, u, [-5.8, 5.0, FRONT - 4.6], [-6.0, 5.0, FRONT - 4.0], [-7.9, 4.2, FRONT - 0.3], null, 40, 0.006);
  }, { chip: (T) => T > w('l10', 6) ? 'CLICK 🔓' : 'THROUGH THE CAT FLAP 🐱', hud: timer });
  // 24. "We were in.": from the counter, the door swings open; three of us in the moonlight
  add(w('l10', 7) - 0.1, (T, t, u, S, C) => {
    R(S, 'night'); S.door.rotation.y = 1.35 * easeOut(clamp(t / 0.6));
    S.put(S.max, DOORX + 1.8, FRONT - 1.6, N - 0.4, IDLE(T), 'grin');
    S.put(S.me, DOORX, FRONT - 0.5 - t * 1.2, N, SNEAK(T), 'determined'); S.put(S.lily, DOORX - 1.3, FRONT + 0.8 - t * 1.2, N, SNEAK(T, 1), 'nervous'); S.put(S.jake, DOORX + 1.0, FRONT + 1.8 - t * 1.2, N, SNEAK(T, 2), 'serious');
    torches(S, 0.2);
    cam(C, T, u, [-4.5, 5.2, -0.2], [-5, 5.0, 0.6], [DOORX, 3.8, FRONT], null, 44, 0.01);
  }, { chip: 'WE WERE IN 🌙', hud: timer });
  // 25. Lily: "Don't step on the squeaky board.": whispering, pointing at the floor
  const inside = (S, T, t, { faces = {}, z0 = 6.8 } = {}) => {
    S.put(S.lily, BOARD[0] - 1.6, z0 + 0.6, N + 0.3, { armR: [-1.0, 0, 0.1], armL: [0.1, 0, -0.1] }, faces.lily ?? 'hush');
    S.put(S.me, BOARD[0] + 1.5, z0 - 0.6, N - 0.2, IDLE(T), faces.me ?? 'nervous');
    S.put(S.max, BOARD[0] + 2.6, z0 + 1.4, N - 0.3, IDLE(T, 2), faces.max ?? 'nervous');
    S.put(S.jake, BOARD[0], z0 + 3.0, N, IDLE(T, 1), faces.jake ?? 'serious');
    torches(S, 0.5);
  };
  add(ls('y0') - 0.08, (T, t, u, S, C) => {
    R(S, 'night'); inside(S, T, t, { faces: { lily: talk(T, 'y0', 'hush', 'worried') } });
    cu(C, T, u, S.lily, -0.2, 4.8, 0.1, 38, 0.06);
  }, { chip: '🤫', hud: timer });
  // 26. the board (from above): a red ring on it
  add(w('y0', 4) - 0.1, (T, t, u, S, C) => {
    R(S, 'night'); inside(S, T, t);
    S.burst([BOARD[0], 0.4, BOARD[1]], 3.5, 0.4 + Math.sin(T * 12) * 0.2);
    cam(C, T, u, [BOARD[0] + 0.8, 8.6, BOARD[1] - 3.4], [BOARD[0] + 0.7, 7.8, BOARD[1] - 2.9], [BOARD[0], 0.6, BOARD[1] + 1.2], null, 44, 0.006);
  }, { chip: 'THE SQUEAKY BOARD ⚠️', hud: timer });
  // 27. "Jake stepped on the squeaky board.": his big foot comes down on it; it dips
  add(ls('l11') - 0.08, (T, t, u, S, C) => {
    R(S, 'night'); inside(S, T, t, { faces: { lily: 'shock', me: 'shock', max: 'shock', jake: T > w('l11', 5) ? 'nervous' : 'serious' } });
    const k = clamp((T - ls('l11')) / (w('l11', 5) - ls('l11')));
    S.put(S.jake, BOARD[0], BOARD[1] + 2.6 - k * 2.4, N, { walk: k * 3.2, walkAmp: 0.7, lean: 0.1 }, T > w('l11', 5) ? 'nervous' : 'serious');
    if (T > w('l11', 5)) { S.board.position.y = 0.0; S.board.rotation.z = 0.04; S.jake.pose(FREEZE()); }
    cam(C, T, u, [BOARD[0] - 3.0, 0.8, BOARD[1] - 3.6], [BOARD[0] - 2.8, 0.85, BOARD[1] - 3.2], [BOARD[0], 1.4, BOARD[1] + 0.8], null, 46, T > w('l11', 5) ? 0.05 : 0.008);
  }, { chip: (T) => T > w('l11', 5) ? '*SQUEEEAK* 😬' : 'JAKE... 😬', hud: timer });
  // 28. "Captain opened one eye.": extreme close-up; one eye opens, slowly
  add(ls('l12') - 0.1, (T, t, u, S, C) => {
    R(S, 'night'); const k = clamp((T - w('l12', 1)) / 0.9);
    capP(S, { ...ASLEEP(T), eyeR: easeOut(k) * 0.8, look: [-0.5 * k, -0.4 * k] });
    const f = capFace(S); cam(C, T, u, [f[0] - 0.7, f[1] + 0.1, f[2] + 2.0], [f[0] - 0.6, f[1] + 0.1, f[2] + 1.6], [f[0] - 0.15, f[1] + 0.05, f[2]], null, 36, 0.003);
  }, { chip: 'CAPTAIN OPENED ONE EYE 👁️', hud: timer });
  // 29. "Nobody breathed.": all of us frozen mid-step in the flashlight beams
  add(ls('l13') - 0.08, (T, t, u, S, C) => {
    R(S, 'night'); inside(S, T, t, { faces: { lily: 'scared', me: 'scared', max: 'scared', jake: 'scared' } });
    S.jake.at(BOARD[0], 0, BOARD[1] + 0.2, N); S.jake.pose(FREEZE()); S.board.position.y = 0.0; S.board.rotation.z = 0.04;
    for (const c of [S.lily, S.me, S.max]) c.pose(FREEZE(0.6));
    capP(S, { ...ASLEEP(T), eyeR: 0.8, look: [-0.5, -0.4] });
    cam(C, T, u, [BOARD[0] + 0.5, 8.8, -0.6], [BOARD[0] + 0.5, 8.6, 0.0], [BOARD[0] + 0.5, 3.4, BOARD[1] + 2.6], null, 52, 0.004);
  }, { chip: 'NOBODY BREATHED 🤐', hud: timer });
  // 30. "Then he closed it again.": the eye closes; then, behind him, we breathe out
  add(ls('l14') - 0.1, (T, t, u, S, C) => {
    R(S, 'night'); const k = clamp((T - w('l14', 2)) / 0.5), relief = T > w('l14', 3) + 0.2;
    capP(S, { ...ASLEEP(T), eyeR: 0.8 * (1 - easeIn(k)), look: [-0.5, -0.4] });
    inside(S, T, t, { faces: relief ? { lily: 'happy', me: 'happy', max: 'grin', jake: 'nervous' } : { lily: 'scared', me: 'scared', max: 'scared', jake: 'scared' } });
    if (relief) { for (const c of [S.lily, S.me, S.max, S.jake]) c.pose({ armL: [0.2, 0, -0.3], armR: [0.2, 0, 0.3], lean: -0.1, bob: 0.05 });
      cam(C, T, u, [BOARD[0] + 0.4, 5.6, -0.4], null, [BOARD[0] + 0.3, 4.0, 7.4], null, 50, 0.006); }
    else { const f = capFace(S); cam(C, T, u, [f[0] - 0.9, f[1] + 0.3, f[2] + 2.2], [f[0] - 0.8, f[1] + 0.3, f[2] + 1.9], [f[0] - 0.15, f[1], f[2]], null, 36, 0.003); }
  }, { chip: (T) => T > w('l14', 3) + 0.2 ? 'PHEW 😮‍💨' : 'THEN HE CLOSED IT AGAIN 😴', hud: timer });
  // 31. "Ten seconds left.": I run for the counter, the timer goes red
  add(ls('l15') - 0.08, (T, t, u, S, C) => {
    R(S, 'night'); capP(S, ASLEEP(T)); const k = clamp(t / 0.8);
    S.put(S.me, lerp(-5, AT.me[0], k), lerp(6.2, AT.me[1], k), N + 0.6 * (1 - k), RUN(T), 'determined'); torches(S, 0.4);
    S.jarAt([JAR[0], TOP, JAR[1]], 0, false, 0);
    cam(C, T, u, [JAR[0] + 0.7, TOP + 2.9, JAR[1] - 2.6], [JAR[0] + 0.5, TOP + 2.8, JAR[1] - 2.2], [-4.4, 4.0, 5.4], [AT.me[0] - 0.4, 4.0, AT.me[1]], 44, 0.03);
  }, { chip: '10 SECONDS LEFT ⏱️', hud: timer });
  // 32. "I grabbed the jar.": both hands on it, up off the counter
  const holdJar = (S, lid = 0) => { const a = S.hand(S.me, true), b = S.hand(S.me, false); S.jarAt([(a.x + b.x) / 2, (a.y + b.y) / 2 - 0.85, (a.z + b.z) / 2 - 0.2], 0, false, lid); };
  add(w('l15', 3) - 0.1, (T, t, u, S, C) => {
    R(S, 'night'); capP(S, ASLEEP(T)); crew(S, T, { me: 'determined', lily: 'nervous', jake: 'nervous', max: 'grin' });
    const k = clamp(t / 0.4); S.me.pose({ armR: [lerp(-1.7, -0.85, k), 0, -0.4], armL: [lerp(-1.7, -0.85, k), 0, 0.4] });
    holdJar(S); const hp = S.jar.position.clone(); S.jarAt([lerp(JAR[0], hp.x, easeOut(k)), lerp(TOP, hp.y, easeOut(k)), lerp(JAR[1], hp.z, easeOut(k))], 0, false, 0);
    torches(S, 0.4); S.torches[0].g.visible = false; S.torches[0].sp.intensity = 0;
    cam(C, T, u, [JAR[0] - 2.4, 6.0, JAR[1] - 3.8], [JAR[0] - 2.1, 5.9, JAR[1] - 3.4], [JAR[0], 4.0, AT.me[1] - 0.6], null, 42, 0.01);
  }, { chip: 'I GRABBED THE JAR 🫙', hud: timer });
  // 33. "I lifted the lid.": close on the lid coming up, a glow (we think...)
  add(w('l15', 7) - 0.1, (T, t, u, S, C) => {
    R(S, 'night'); capP(S, ASLEEP(T)); crew(S, T, { me: 'starry' }); S.me.pose(HOLD);
    const k = clamp((T - w('l15', 8)) / 0.6); holdJar(S, easeOut(k) * 0.8);
    const j = S.jar.position; S.burst([j.x, j.y + 1.8, j.z], 1.1 + k * 0.4, k * 0.3);
    cam(C, T, u, [j.x - 2.2, j.y + 3.2, j.z - 3.9], [j.x - 1.9, j.y + 3.0, j.z - 3.4], [j.x, j.y + 1.6, j.z], null, 40, 0.006);
  }, { chip: 'I LIFTED THE LID... ✨', hud: timer });
  // 34. "Empty. Just crumbs.": looking straight down into the jar
  add(ls('l16') - 0.05, (T, t, u, S, C) => {
    R(S, 'night'); capP(S, ASLEEP(T)); crew(S, T, { me: 'shock' }); S.me.pose(HOLD); holdJar(S, 2);
    const j = S.jar.position; S.torches[1].g.visible = false;
    cam(C, T, u, [j.x + 0.02, j.y + 3.6, j.z - 0.25], [j.x + 0.02, j.y + 2.9, j.z - 0.2], [j.x, j.y + 0.1, j.z], null, 40, 0.004);
  }, { chip: (T) => T > w('l16', 1) ? 'JUST CRUMBS 🍪' : 'EMPTY?! 😨', hud: timer });
  // 35. "And one green feather.": the feather; my face; I turn, slowly, to Captain
  add(w('l16', 3) - 0.1, (T, t, u, S, C) => {
    R(S, 'night'); capP(S, ASLEEP(T)); crew(S, T, { me: 'annoyed', lily: 'shock', jake: 'shock', max: 'shock' }); S.me.pose(HOLD); holdJar(S, 2);
    const k = clamp((T - w('l16', 5)) / 0.6); S.me.pose({ ...HOLD, head: [0, 0.75 * easeOut(k), 0] });
    cu(C, T, u, S.me, 0.3, 5.6, 0.2, 42, 0.06);
  }, { chip: 'ONE GREEN FEATHER 🪶', hud: timer });
  // 36. "Captain burped.": his belly puffs, a burp, crumbs fly out; we all turn to look
  add(ls('l17') - 0.1, (T, t, u, S, C) => {
    R(S, 'night'); const tb = w('l17', 1) + 0.05, k = clamp((T - tb) / 0.45);
    const bp = k > 0 && k < 1 ? Math.sin(k * Math.PI) : 0;
    capP(S, { ...ASLEEP(T), puff: 0.06 + bp * 0.9, beak: bp });
    const f = capFace(S);
    S.crumbs.forEach((c, i) => { const a = (T - tb - i * 0.03); if (a < 0 || a > 1.2) return; c.visible = true; c.position.set(f[0] + (i - 2.5) * 0.25 * a, f[1] - 0.4 + 1.5 * a - 4.9 * a * a, f[2] + 0.4 + a * 2.2); c.rotation.set(a * 9, a * 7, 0); });
    crew(S, T, { me: 'annoyed', lily: 'shock', jake: 'shock', max: 'laugh' }); for (const c of [S.me, S.lily, S.jake, S.max]) faceTo(c, PERCH[0], PERCH[1]);
    S.me.pose(HOLD); holdJar(S, 2);
    cam(C, T, u, [PERCH[0] + 3.5, PERCH_Y + 1.6, PERCH[1] + 5.2], [PERCH[0] + 3.0, PERCH_Y + 1.6, PERCH[1] + 4.5], [PERCH[0] + 0.6, PERCH_Y + 1.6, PERCH[1]], null, 40, k > 0 && k < 1 ? 0.06 : 0.006);
  }, { chip: (T) => T > w('l17', 1) ? '*BURP* 😳' : 'CAPTAIN... 😳', hud: timer });
  // 37. "Forty years.": black and white: Captain hops off his perch at night, lifts the lid with his beak
  add(ls('l18') - 0.08, (T, t, u, S, C) => {
    R(S, 'night'); const k = clamp(t / 0.8);
    const x = lerp(PERCH[0], JAR[0] - 1.6, easeOut(k)), y = lerp(PERCH_Y, TOP, k) + Math.sin(k * Math.PI) * 1.4;
    S.capAt(x, y, JAR[1], Math.PI / 2, { wings: k < 1 ? 0.8 + Math.sin(T * 30) * 0.2 : 0, look: [0.5, -0.4], head: [k >= 1 ? 0.4 : 0, 0, 0] });
    S.jarAt([JAR[0], TOP, JAR[1]], 0, true, k >= 1 ? clamp((t - 0.8) / 0.4) * 0.7 : 0);
    cam(C, T, u, [JAR[0] + 0.5, TOP + 2.6, JAR[1] + 7.2], [JAR[0] + 0.2, TOP + 2.4, JAR[1] + 6.4], [x + 0.6, y + 1.2, JAR[1]], null, 40, 0.008);
  }, { chip: '40 YEARS... 🦜🍪', hud: () => ({ icon: '🎞️', text: 'FLASHBACK' }) }, OLD);
  // 38. "He'd been eating them all himself.": a cookie in his beak, crumbs everywhere; back on the perch, "asleep"
  add(w('l18', 2) - 0.1, (T, t, u, S, C) => {
    R(S, 'night');
    if (t < 0.9) { const ch = Math.abs(Math.sin(T * 14));
      S.capAt(JAR[0] - 1.6, TOP, JAR[1], Math.PI / 2, { beak: ch * 0.8, puff: 0.4, look: [0.2, 0.2], head: [0.2, 0, 0] });
      S.jarAt([JAR[0], TOP, JAR[1]], 0, true, 0.7); S.handCookies[0].visible = true; const f = capFace(S); S.handCookies[0].position.set(f[0] + 0.45, f[1] - 0.3, f[2]); S.handCookies[0].rotation.set(0, -0.3, 0.3);
      cam(C, T, u, [JAR[0] - 0.4, TOP + 2.6, JAR[1] + 3.6], [JAR[0] - 0.5, TOP + 2.5, JAR[1] + 3.1], [JAR[0] - 1.2, TOP + 1.8, JAR[1]], null, 38, 0.006);
    } else { capP(S, { ...ASLEEP(T), puff: 0.35 }); S.jarAt([JAR[0], TOP, JAR[1]], 0, false, 0); const f = capFace(S);
      cam(C, T, u, [f[0] + 2.0, f[1] - 0.6, f[2] + 5.0], [f[0] + 1.8, f[1] - 0.6, f[2] + 4.5], [f[0], f[1] - 0.8, f[2]], null, 42, 0.004); }
  }, { chip: 'HE ATE THEM ALL HIMSELF 😤', hud: () => ({ icon: '🎞️', text: 'FLASHBACK' }) }, OLD);
  // 39. "Then the lights came on.": from behind us, the dark shop; the switch; the lights blaze on
  add(ls('l19') - 0.08, (T, t, u, S, C) => {
    const on = T >= tLights; R(S, on ? 'lights' : 'night');
    capP(S, on ? { eyeL: 1, eyeR: 1, look: [0, -0.2], head: [0, 0.2, 0] } : ASLEEP(T));
    crew(S, T, on ? { me: 'shock', lily: 'shock', jake: 'scared', max: 'shock' } : { me: 'annoyed', lily: 'nervous', jake: 'nervous', max: 'nervous' });
    for (const c of [S.me, S.lily, S.jake, S.max]) { if (on) faceTo(c, KDOOR[0], KDOOR[1] + 2.6); else c.root.rotation.y = N; }
    S.me.pose(HOLD); holdJar(S, 2); if (!on) torches(S, 0.3);
    S.switch.rotation.x = on ? 0.6 : 0;
    cam(C, T, u, [3.2, 6.2, 11.5], [3.0, 6.1, 10.9], [-1.2, 3.8, 1.4], null, 46, on && T - tLights < 0.3 ? 0.08 : 0.008);
  }, { chip: (T) => T >= tLights ? '💡 THE LIGHTS CAME ON 💡' : 'THEN... 😳' }, LIGHTS);
  // 40. "Well, well.": Mrs. Crumb in the kitchen doorway: curlers, dressing gown, arms crossed
  const crumbAt = (S, T, face, pose = CROSS) => S.put(S.crumbN, KDOOR[0] + 1.2, KDOOR[1] + 2.6, 0.75, pose, face);
  add(ls('m0') - 0.08, (T, t, u, S, C) => {
    R(S, 'lights'); S.kdoor.rotation.y = -1.2; crumbAt(S, T, talk(T, 'm0', 'smirk', 'smug'));
    capP(S, { look: [-0.6, 0], head: [0, -0.5, 0] });
    cu(C, T, u, S.crumbN, 0.3, 8.5, -0.6, 40, 0.12);
  }, { chip: 'MRS. CRUMB 😏', hud: pin('3:04 AM') }, LIGHTS);
  // 41. "Forty years,": the four of us, caught: me with the jar, the feather
  add(w('m0', 2) - 0.08, (T, t, u, S, C) => {
    R(S, 'lights'); capP(S, { look: [0.6, -0.3], head: [0, 0.3, 0] });
    crew(S, T, { me: 'nervous', lily: 'shy', jake: 'nervous', max: 'grin' }); for (const c of [S.me, S.lily, S.jake, S.max]) faceTo(c, KDOOR[0] + 1.2, KDOOR[1] + 2.6);
    S.me.pose(HOLD); holdJar(S, 2);
    cam(C, T, u, [-12.0, 8.4, -5.5], [-11.4, 8.1, -5.0], [-0.8, 3.9, 2.0], null, 46, 0.006);
  }, { chip: 'CAUGHT 😬' }, LIGHTS);
  // 42. "and you're the first ones who ever got this far.": her warm smile, close
  add(w('m0', 4) - 0.08, (T, t, u, S, C) => {
    R(S, 'lights'); S.kdoor.rotation.y = -1.2; crumbAt(S, T, talk(T, 'm0', 'happy', 'smile'), { armR: [-0.5, 0, 0.3], armL: [-0.5, 0, -0.3] });
    cu(C, T, u, S.crumbN, 0.15, 5.0, 0.1, 36, 0.06);
  }, { chip: 'THE FIRST ONES EVER 🏆' }, LIGHTS);
  // 43. "She opened the oven.": the oven door comes down, warm light, the tray slides out
  add(ls('l20') - 0.08, (T, t, u, S, C) => {
    R(S, 'lights'); const k = clamp(t / 0.7);
    S.put(S.crumbN, OVEN[0] + 2.0, OVEN[1] + 2.0, -2.33, { armR: [-1.2, 0, 0.2], armL: [-0.4, 0, -0.2] }, 'smile');
    S.ovenSet(easeOut(k), 0.6 + k * 0.4, clamp((t - 0.6) / 0.6));
    cam(C, T, u, [OVEN[0] - 0.8, 4.6, OVEN[1] + 10.6], [OVEN[0] - 0.7, 4.3, OVEN[1] + 9.6], [OVEN[0] + 0.1, 2.4, OVEN[1]], null, 48, 0.006);
  }, { chip: 'THE OVEN 🔥' }, LIGHTS);
  // 44. "Four warm cookies, with our names on them.": the tray from above, steam sparkle; then our faces
  add(w('l20', 4) - 0.1, (T, t, u, S, C) => {
    R(S, 'lights'); S.ovenSet(1, 1, 1);
    const tp = new THREE.Vector3(); S.tray.getWorldPosition(tp);
    S.burst([tp.x, tp.y + 0.9, tp.z], 2.6, 0.25 + Math.sin(T * 6) * 0.1);
    cam(C, T, u, [tp.x + 2.1, tp.y + 4.4, tp.z + 0.02], [tp.x + 1.8, tp.y + 3.8, tp.z + 0.02], [tp.x, tp.y, tp.z], null, 42, 0.004);
  }, { chip: (T) => T > w('l20', 7) ? 'WITH OUR NAMES ON THEM 🍪' : 'FOUR WARM COOKIES 🍪' }, LIGHTS);
  // 45. "Same time next year?": all of us with a cookie each; she winks
  add(ls('m1') - 0.1, (T, t, u, S, C) => {
    R(S, 'lights'); capP(S, { look: [0.4, -0.2], head: [0, 0.4, 0] });
    const ARM = { armR: [-1.45, 0, 0], armL: [0.1, 0, -0.1] };
    S.put(S.me, -0.6, 2.2, 0.1, { ...ARM, bob: Math.abs(Math.sin(T * 3)) * 0.04 }, 'happy'); S.put(S.lily, -2.4, 2.9, 0.3, ARM, 'starry');
    S.put(S.jake, 1.4, 2.5, -0.2, ARM, 'laugh'); S.put(S.max, 0.5, 3.6, -0.05, { armR: [-1.7, 0, 0], armL: [0.1, 0, -0.1] }, 'chew');
    ['me', 'lily', 'jake', 'max'].forEach((k, i) => S.giveCookie(i, S[k]));
    S.put(S.crumbN, -0.8, -0.3, 0.05, { armR: [-0.4, 0, 0.3], armL: [-0.4, 0, -0.3] }, T > w('m1', 3) ? 'wink' : talk(T, 'm1', 'happy', 'smile'));
    cam(C, T, u, [0.2, 5.6, 12.0], [0.1, 5.4, 11.0], [-0.6, 4.4, 1.2], null, 46, 0.006);
  }, { chip: 'SAME TIME NEXT YEAR? 😉' }, LIGHTS);
  // 46. "I'm getting a second parrot.": Captain, offended; he sneaks a crumb at the very end
  add(w('m1', 4) - 0.08, (T, t, u, S, C) => {
    R(S, 'lights'); const k = clamp((T - w('m1', 8)) / 0.4), sneakT = le('m1') + 1.0;
    capP(S, T < sneakT ? { eyeL: 0.45, eyeR: 0.45, look: [0.6, 0], head: [-0.15, 0.4, -0.2], lean: -0.1 } : { eyeL: 1, eyeR: 1, look: [0.9, -0.5], head: [0.35, 0.6, 0], beak: Math.abs(Math.sin(T * 14)) * 0.6 });
    S.put(S.me, -0.6, 2.2, 0.1, { armR: [-1.45, 0, 0], armL: [0.1, 0, -0.1] }, 'laugh');
    const f = capFace(S);
    cam(C, T, u, [f[0] + 2.2, f[1] - 0.2, f[2] + 4.0], [f[0] + 1.8, f[1] - 0.2, f[2] + 3.4], [f[0] + 0.3, f[1] - 0.3, f[2]], null, 40, 0.004);
  }, { chip: (T) => T > le('m1') + 1.0 ? '🦜🍪 ...' : 'A SECOND PARROT?! 🦜🦜' }, LIGHTS);
  return { shots };
}
