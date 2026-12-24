// Sets for "Explained #14: Why can't you tickle yourself?".
// The family's house from #9 to #13 (imported from #13's sets: the kitchen, Max, Lily, Dad, Pepper, and #9's giant
// see-through head), plus:
//  - in the giant head: THE GUESSER (the cerebellum, a striped lobe under the back of the brain, which glows when it
//    guesses), the nerve up the neck (a glowing cord), touch signals racing up it (pink sparks: small when the guess turns
//    them down, huge at full blast), the guesser's blue guesses, the brain's new faces (calm, think, confused, laugh), and a
//    thought bubble over the guesser;
//  - the tickle lab (ROBO): a white room with a table, a stool, the handle robot (a joystick) and the tickle robot (an arm
//    with a soft yellow sponge that strokes Max's other hand), and a big screen showing the DELAY;
//  - the Tickle-Tron 3000 (Max's own machine, cardboard, googly eyes, a big red button, a feather on a stick), and the
//    remote Lily holds;
//  - speech bubbles of our own (HA HA!, ?, ..., STOP!, IT'S ME, ???, TOO LATE!, WOOF!).
import * as THREE from 'three';
import { box, mat, canvasTex, rng, clamp, lerp, smooth, easeOut, glowSprite } from '/src/lib.js';
import * as K from '/src/kit.js';
import { makeHome as makeHome13, TABLE, TTOP, SEATS, DADP, DOGP } from '../explain13/sets.js';
import { HEAD } from '../explain9/sets.js';
export { TABLE, TTOP, SEATS, DADP, DOGP, HEAD };

export const ROBO = [-2600, 2600];   // the tickle lab (Max sits at its centre facing +z; the table in front of him)
export const TRON = [4.5, 2.3];      // the Tickle-Tron on the kitchen table (to Max's right)

const GLOW = glowSprite();
const sprite = (parent, map, color = 0xffffff, additive = false, opacity = 0) => {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, color, transparent: true, opacity, depthWrite: false, fog: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending }));
  parent.add(s); return s;
};
const bubbleTex = (text, bg = '#ffffff', fg = '#1a1a2a', px = 92, W = 320) => { const t = canvasTex(W, 220, (g, w, h) => {
  g.clearRect(0, 0, w, h);
  g.fillStyle = bg; g.strokeStyle = '#1a1a2a'; g.lineWidth = 10;
  g.beginPath(); g.roundRect(14, 14, w - 28, h - 70, 46); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(w * 0.42, h - 60); g.lineTo(w * 0.36, h - 14); g.lineTo(w * 0.56, h - 60); g.closePath(); g.fill();
  g.beginPath(); g.moveTo(w * 0.42, h - 58); g.lineTo(w * 0.36, h - 14); g.lineTo(w * 0.56, h - 58); g.stroke();
  g.fillStyle = bg; g.fillRect(w * 0.4, h - 66, w * 0.18, 12);
  let p = px; g.font = `900 ${p}px Montserrat, 'Noto Color Emoji'`;
  while (g.measureText(text).width > w - 70 && p > 30) { p -= 2; g.font = `900 ${p}px Montserrat, 'Noto Color Emoji'`; }
  g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, w / 2, (h - 56) / 2 + 10);
}); t.userData = { aspect: 220 / W, wide: W / 320 }; return t; };
const burstTex = (text, bg = '#ffe11f', fg = '#e0453a', px = 84) => { const t = canvasTex(360, 260, (g, w, h) => {
  g.clearRect(0, 0, w, h); g.save(); g.translate(w / 2, h / 2);
  g.beginPath(); for (let i = 0; i < 28; i++) { const a = i / 28 * Math.PI * 2, r = i % 2 ? 0.62 : 1; g.lineTo(Math.cos(a) * r * w * 0.47, Math.sin(a) * r * h * 0.47); } g.closePath();
  g.fillStyle = bg; g.fill(); g.lineWidth = 9; g.strokeStyle = '#1a1a2a'; g.stroke();
  g.rotate(-0.12); let p = px; g.font = `900 ${p}px Montserrat`; while (g.measureText(text).width > w * 0.66 && p > 30) { p -= 2; g.font = `900 ${p}px Montserrat`; }
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineWidth = 12; g.strokeStyle = '#1a1a2a'; g.strokeText(text, 0, 4); g.fillStyle = fg; g.fillText(text, 0, 4); g.restore();
}); t.userData = { aspect: 260 / 360, wide: 1.125 }; return t; };
// the brain's faces (drawn like #9's)
const brainFace = (kind) => canvasTex(256, 160, (g, w, h) => {
  g.clearRect(0, 0, w, h); g.lineCap = 'round'; g.strokeStyle = '#3a1020'; g.fillStyle = '#3a1020';
  const eye = (x, y = 70, look = 0) => { g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(x, y, 26, 30, 0, 0, 6.3); g.fill(); g.lineWidth = 6; g.stroke(); g.fillStyle = '#3a1020'; g.beginPath(); g.arc(x + look * 8, y + 6 - Math.abs(look) * 10, 13, 0, 6.3); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x - 5 + look * 8, y - Math.abs(look) * 10, 4, 0, 6.3); g.fill(); };
  const happyEye = (x) => { g.lineWidth = 9; g.beginPath(); g.arc(x, 76, 22, 1.1 * Math.PI, 1.9 * Math.PI); g.stroke(); };
  const lid = (x) => { g.fillStyle = '#e88aa8'; g.fillRect(x - 30, 36, 60, 30); g.lineWidth = 7; g.beginPath(); g.moveTo(x - 28, 66); g.lineTo(x + 28, 66); g.stroke(); };
  if (kind === 'calm') { eye(84); eye(172); lid(84); lid(172); g.lineWidth = 7; g.beginPath(); g.arc(128, 112, 22, 0.2 * Math.PI, 0.8 * Math.PI); g.stroke(); }
  if (kind === 'think') { eye(84, 70, 0.8); eye(172, 70, 0.8); g.lineWidth = 7; g.beginPath(); g.moveTo(108, 128); g.lineTo(150, 122); g.stroke(); }
  if (kind === 'confused') { eye(84); eye(172); g.lineWidth = 7; g.beginPath(); g.moveTo(56, 28); g.lineTo(108, 38); g.stroke(); g.beginPath(); g.moveTo(150, 22); g.quadraticCurveTo(176, 8, 200, 26); g.stroke();
    g.beginPath(); g.moveTo(100, 130); for (let k = 0; k < 6; k++) g.lineTo(108 + k * 9, 124 + (k % 2) * 12); g.stroke(); }
  if (kind === 'laugh') { happyEye(84); happyEye(172); g.fillStyle = '#7a1030'; g.beginPath(); g.moveTo(84, 106); g.quadraticCurveTo(128, 104, 172, 106); g.quadraticCurveTo(168, 156, 128, 156); g.quadraticCurveTo(88, 156, 84, 106); g.fill(); g.lineWidth = 6; g.stroke();
    g.fillStyle = '#ff6a8a'; g.beginPath(); g.ellipse(128, 144, 20, 9, 0, 0, 6.3); g.fill();
    g.fillStyle = '#6ac8ff'; for (const x of [44, 212]) { g.beginPath(); g.moveTo(x, 84); g.quadraticCurveTo(x + 12, 104, x, 110); g.quadraticCurveTo(x - 12, 104, x, 84); g.fill(); } }
  if (kind === 'shock') { eye(84); eye(172); g.lineWidth = 7; g.beginPath(); g.ellipse(128, 128, 14, 18, 0, 0, 6.3); g.stroke(); }
});
const tagTex = (text, color = '#ffffff') => { const t = canvasTex(512, 128, (g, w, h) => {
  g.clearRect(0, 0, w, h); let px = 60; g.font = `900 ${px}px Montserrat, 'Noto Color Emoji'`; g.textAlign = 'center'; g.textBaseline = 'middle';
  while (g.measureText(text).width > w - 76 && px > 24) { px -= 2; g.font = `900 ${px}px Montserrat, 'Noto Color Emoji'`; }
  const tw = Math.min(w - 12, g.measureText(text).width + 56);
  g.fillStyle = 'rgba(10,14,30,0.82)'; g.beginPath(); g.roundRect((w - tw) / 2, 18, tw, h - 36, (h - 36) / 2); g.fill();
  g.lineWidth = 6; g.strokeStyle = color; g.stroke(); g.fillStyle = color; g.fillText(text, w / 2, h / 2 + 3);
}); return t; };
const easeBack = (k) => { const c = 1.9; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };

export function makeHome() {
  const S = makeHome13();
  const scene = S.scene;

  // ---- speech bubbles and bursts (world space) ----
  const BT = { 'HA HA!': bubbleTex('HA HA!', '#ffe11f', '#e0453a', 88, 360), 'HA!': bubbleTex('HA!', '#ffffff', '#e0453a', 96), '?': bubbleTex('?', '#ffffff', '#3a5aff', 130),
    '...': bubbleTex('...', '#ffffff', '#7a7a8a', 110), 'STOP!': bubbleTex('STOP!', '#ffffff', '#e0453a', 92), '!': bubbleTex('!', '#ffe11f', '#e0453a', 130),
    'OFF!': bubbleTex('TURN IT OFF!', '#ffffff', '#e0453a', 80, 520), 'NOPE.': bubbleTex('NOPE. 😏', '#ffffff', '#7a3aff', 84, 420),
    'WOOF!': bubbleTex('WOOF!', '#ffffff', '#c0602a', 88), 'ME': bubbleTex("IT'S JUST ME 🙄", '#dff4ff', '#1a3a7a', 74, 560), 'FEEL': bubbleTex('GUESSING... 🤔', '#dff4ff', '#1a3a7a', 80, 520),
    '???': bubbleTex('??? 😵', '#ffffff', '#e0453a', 96, 380), 'LATE': bubbleTex('TOO LATE! 😵', '#ffffff', '#e0453a', 80, 480),
    'CLICK!': burstTex('CLICK!', '#ff5a5a', '#ffffff', 80), 'BEEP!': burstTex('BEEP!', '#7aff8a', '#1a3a1a', 84), 'TICKLE!': burstTex('TICKLE!', '#ff8ad0', '#ffffff', 70) };
  const bubs = Array.from({ length: 6 }, () => { const s = sprite(scene, BT['?'], 0xd8d8d8, false, 0); s.renderOrder = 9; s.material.depthTest = false; return s; });
  S.say5 = (i, text, pos, k, size = 1.6, op = 1, rot = 0) => {
    const s = bubs[i]; if (k <= 0 || op <= 0) { s.visible = false; return; }
    const tx = BT[text] || BT['?']; s.material.map = tx; s.visible = true; s.position.copy(pos);
    const sc = size * easeBack(clamp(k)); const wide = tx.userData.wide || 1; s.scale.set(sc * wide, sc * wide * (tx.userData.aspect || 0.69), 1);
    s.material.opacity = clamp(op); s.material.rotation = rot;
  };
  S.say5Off = () => bubs.forEach((s) => { s.visible = false; });

  // ---- the giant head: THE GUESSER, the nerve, the signals, the brain's faces ----
  const HX = S.head.X;
  const Hp = (x, y, z) => new THREE.Vector3(x, y, z);
  // the brain-face plane from #9 (we swap its picture)
  let bfMesh = null;
  HX.traverse((o) => { if (!bfMesh && o.isMesh && o.geometry?.parameters?.width === 5.2 && o.geometry?.parameters?.height === 3.25) bfMesh = o; });
  const BF = {}; for (const k of ['calm', 'think', 'confused', 'laugh', 'shock']) BF[k] = brainFace(k);
  const OLD = HX.children.filter((o) => (o.isSprite && o.renderOrder === 6) || (o.isMesh && o.geometry?.type === 'TubeGeometry'));
  // the guesser (cerebellum): a striped lobe under the back of the brain
  const stripeTex = canvasTex(256, 128, (g, w, h) => { g.fillStyle = '#ffb27a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#d0703a'; g.lineWidth = 7; for (let y = 10; y < h; y += 16) { g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= w; x += 16) g.lineTo(x, y + Math.sin(x * 0.08) * 3); g.stroke(); } });
  const gM = new THREE.MeshStandardMaterial({ map: stripeTex, roughness: 0.5, emissive: new THREE.Color(0xff8a3a), emissiveIntensity: 0.15 });
  const guesser = new THREE.Group(); guesser.position.set(0, 19.2, -3.9); HX.add(guesser);
  for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 18), gM); m.scale.set(2.0, 1.25, 1.7); m.position.set(s * 1.55, 0, 0); guesser.add(m); }
  const gGlow = sprite(HX, GLOW, 0xffa040, true, 0); gGlow.position.set(0, 19.2, -3.2); gGlow.renderOrder = 7; gGlow.material.depthTest = false;
  // the nerve (spinal cord) up the neck into the brain stem
  const NERVE = new THREE.CatmullRomCurve3([Hp(0, 2.6, -1.6), Hp(0, 7, -1.8), Hp(0, 12, -1.9), Hp(0, 16, -2.2), Hp(0, 18.6, -2.0), Hp(0, 20.4, -1.2)]);
  const nM = new THREE.MeshStandardMaterial({ color: 0xfff0a0, roughness: 0.4, emissive: new THREE.Color(0xffc040), emissiveIntensity: 0.35, transparent: true, opacity: 0.9 });
  const nerve = new THREE.Mesh(new THREE.TubeGeometry(NERVE, 60, 0.45, 12, false), nM); HX.add(nerve);
  // the guess path: from the guesser down to where it meets the signals
  const GPATH = new THREE.CatmullRomCurve3([Hp(0, 19.0, -3.2), Hp(0, 17.4, -2.9), Hp(0, 15.4, -2.4)]);
  const SIG = Array.from({ length: 6 }, (_, i) => { const s = sprite(HX, GLOW, 0xff5aa0, true, 0); s.renderOrder = 8; s.material.depthTest = false; return [s, i / 6]; });
  const GUE = Array.from({ length: 6 }, (_, i) => { const s = sprite(HX, GLOW, 0x5ab8ff, true, 0); s.renderOrder = 8; s.material.depthTest = false; return [s, i / 6]; });
  const bGlow = sprite(HX, GLOW, 0xff70c0, true, 0); bGlow.position.set(0, 22.4, 0); bGlow.renderOrder = 7; bGlow.material.depthTest = false;
  const TMP = new THREE.Vector3();
  const tags = Array.from({ length: 4 }, () => { const s = sprite(HX, null, 0xffffff, false, 0); s.renderOrder = 10; s.material.depthTest = false; s.visible = false; return s; });
  const tagCache = {};
  S.htag = (i, text, pos, k, color = '#ffffff', size = 4) => {
    const s = tags[i]; if (k <= 0) { s.visible = false; return; }
    const key = text + color; if (!tagCache[key]) tagCache[key] = tagTex(text, color);
    s.material.map = tagCache[key]; s.material.needsUpdate = true; s.visible = true; s.position.set(...pos);
    const sc = size * easeBack(clamp(k)); s.scale.set(sc, sc / 4, 1); s.material.opacity = clamp(k * 3);
  };
  const thought = sprite(HX, BT.ME, 0xbcbcbc, false, 0); thought.renderOrder = 10; thought.material.depthTest = false;
  // T: time; sig: 0..1 how many signals flow; size: their size; dim: 0..1 how much the guess turns them down (they shrink
  // where the guess meets them); guess: 0..1 blue guesses flowing; late: 0..1 the guesses come too late (they meet the
  // signals only after they've passed); gl: 0..1 the guesser glows; face: the brain's face; blast: 0..1 the brain flashes;
  // shake: the head shakes; think: [bubble key, k]; jaw / shut: the big face laughing
  S.brain = (T, { sig = 0, size = 1, dim = 0, guess = 0, late = 0, gl = 0, face = 'calm', blast = 0, shake = 0, think = null, jaw = 0, shut = false, rate = 0.55 } = {}) => {
    S.head.set(T, { face: 'awake', open: jaw, shut, rush: 0.25, glow: 0.2 + 0.6 * blast });
    if (bfMesh) { bfMesh.material.map = BF[face] || BF.calm; bfMesh.material.needsUpdate = true; }
    OLD.forEach((o) => { o.visible = false; });
    HX.position.set(HEAD[0] + Math.sin(T * 41) * 0.35 * shake, Math.sin(T * 53) * 0.25 * shake, HEAD[1]);
    HX.rotation.z = Math.sin(T * 37) * 0.025 * shake;
    gM.emissiveIntensity = 0.15 + 1.1 * gl * (0.85 + 0.15 * Math.sin(T * 8));
    gGlow.visible = gl > 0.01; gGlow.scale.set(9 * gl, 6 * gl, 1); gGlow.material.opacity = 0.55 * gl;
    nM.emissiveIntensity = 0.35 + 0.8 * blast;
    SIG.forEach(([s, ph]) => { const u = (ph + T * rate) % 1; s.visible = sig > 0.01; if (!s.visible) return; NERVE.getPointAt(u, TMP); s.position.copy(TMP); s.position.z += 0.7;
      const meet = clamp((u - 0.62) / 0.12), shrink = lerp(1, 0.22, dim * meet); const sc = 2.3 * size * shrink * (0.85 + 0.15 * Math.sin(T * 14 + ph * 9));
      s.scale.set(sc, sc, 1); s.material.opacity = sig * 0.95 * clamp(u / 0.08) * clamp((1 - u) / 0.08); });
    GUE.forEach(([s, ph]) => { const u = (ph + T * rate + 0.62 - late * 0.45) % 1; s.visible = guess > 0.01; if (!s.visible) return;
      // the guesses follow the signals' timing: each leaves the guesser so it meets its signal (late: it arrives after)
      const g = clamp(u * 1.6); GPATH.getPointAt(g, TMP); s.position.copy(TMP); s.position.z += 0.8; const sc = 1.7 * (0.8 + 0.2 * Math.sin(T * 12 + ph * 7));
      s.scale.set(sc, sc, 1); s.material.opacity = guess * 0.9 * clamp(u / 0.06) * (u < 0.62 ? 1 : clamp((0.75 - u) / 0.13)); });
    bGlow.visible = blast > 0.01; bGlow.scale.set(20 * blast, 15 * blast, 1); bGlow.material.opacity = 0.45 * blast;
    if (think && think[1] > 0) { const tx = BT[think[0]]; thought.material.map = tx; thought.visible = true; const sc = 3.0 * easeBack(clamp(think[1])), wd = tx.userData.wide;
      thought.position.set(think[2] ?? -2.6, think[3] ?? 18.3, think[4] ?? -0.2); thought.scale.set(sc * wd, sc * wd * tx.userData.aspect, 1); thought.material.opacity = clamp(think[1] * 3); }
    else thought.visible = false;
  };
  S.brainOff = () => { SIG.forEach(([s]) => { s.visible = false; }); GUE.forEach(([s]) => { s.visible = false; }); gGlow.visible = false; bGlow.visible = false; thought.visible = false; tags.forEach((s) => { s.visible = false; });
    HX.position.set(HEAD[0], 0, HEAD[1]); HX.rotation.z = 0; gM.emissiveIntensity = 0.15; nM.emissiveIntensity = 0.35; };

  // ---- the tickle lab ----
  const R = K.room(scene, ROBO[0], ROBO[1], { W: 24, D: 18, H: 13, wall: 0xcfe6f6, floor: 'wood', floorColor: 0xd8dde4, window: false });
  // the table, its legs, a stool
  box(R, 9.0, 0.3, 3.4, 0xffffff, 0, 3.15, 2.7, { r: 0.08 });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(R, 0.3, 3.0, 0.3, 0x9aa8b8, sx * 4.1, 1.5, 2.7 + sz * 1.3, { r: 0.05 });
  box(R, 2.0, 0.35, 2.0, 0x3a7ad8, 0, 1.75, 0.0, { r: 0.12 }); box(R, 0.4, 1.6, 0.4, 0x9aa8b8, 0, 0.8, 0.0, { r: 0.05 });
  // the handle robot (a joystick box) and the tickle robot (base, column, boom, finger, sponge)
  const hb = new THREE.Group(); R.add(hb);
  box(hb, 1.2, 0.5, 1.2, 0x5a6a80, 0, 0.25, 0, { r: 0.15 }); box(hb, 0.8, 0.08, 0.8, 0x7aff8a, 0, 0.52, 0, { r: 0.04 });
  const stick = new THREE.Group(); stick.position.y = 0.52; hb.add(stick);
  { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 0.7, 12), mat(0x2a2a3a)); c.position.y = 0.35; stick.add(c);
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.2, 20, 14), mat(0xe0453a, { roughness: 0.3 })); b.position.y = 0.75; stick.add(b); }
  const tb = new THREE.Group(); R.add(tb);
  box(tb, 1.3, 0.5, 1.3, 0x5a6a80, 0, 0.25, 0, { r: 0.15 }); box(tb, 0.45, 2.0, 0.45, 0xf2f2f6, 0, 1.4, 0, { r: 0.1 });
  const jnt = new THREE.Mesh(new THREE.SphereGeometry(0.36, 20, 14), mat(0xffb020, { roughness: 0.3 })); jnt.position.y = 2.4; tb.add(jnt);
  const boom = new THREE.Group(); boom.position.y = 2.4; tb.add(boom);
  const boomM = box(boom, 1, 0.38, 0.38, 0xf2f2f6, 0.5, 0, 0, { r: 0.1 });
  const fing = new THREE.Group(); boom.add(fing);
  box(fing, 0.34, 1.8, 0.34, 0xf2f2f6, 0, -0.7, 0, { r: 0.08 });
  const sponge = box(fing, 0.9, 0.45, 0.7, 0xffe14a, 0, -1.75, 0, { r: 0.18 });
  for (let k = 0; k < 6; k++) { const d = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), mat(0xd8b020)); d.position.set(-0.3 + (k % 3) * 0.3, -1.97, -0.15 + Math.floor(k / 3) * 0.3); fing.add(d); }
  // the screen on the back wall: DELAY
  const scv = document.createElement('canvas'); scv.width = 512; scv.height = 256; const sx_ = scv.getContext('2d'); const stex = new THREE.CanvasTexture(scv); stex.colorSpace = THREE.SRGBColorSpace;
  box(R, 7.0, 3.9, 0.4, 0x2a2a3a, -2.4, 7.0, -8.5, { r: 0.15 });
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(6.5, 3.25), new THREE.MeshBasicMaterial({ map: stex, toneMapped: false })); scr.position.set(-2.4, 7.0, -8.28); R.add(scr);
  let lastD = null;
  S.roboDelay = (txt, hot = false) => { const key = txt + hot; if (key === lastD) return; lastD = key;
    sx_.fillStyle = hot ? '#2a0a1a' : '#0d1d3a'; sx_.fillRect(0, 0, 512, 256); sx_.textAlign = 'center';
    sx_.fillStyle = '#7af0ff'; sx_.font = '900 58px Montserrat'; sx_.fillText('⏱ DELAY', 256, 74);
    sx_.fillStyle = hot ? '#ff7ab0' : '#ffffff'; sx_.font = '900 120px Montserrat'; sx_.fillText(txt, 256, 205); stex.needsUpdate = true; };
  S.roboDelay('0.0 s');
  // a sign and some lab things: shelves with bottles, a poster of a hand
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 1.4), new THREE.MeshBasicMaterial({ map: canvasTex(640, 140, (g, w, h) => { g.fillStyle = '#ffe11f'; g.beginPath(); g.roundRect(4, 4, w - 8, h - 8, 30); g.fill(); g.fillStyle = '#1a1a2a'; g.font = "900 80px Montserrat, 'Noto Color Emoji'"; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('🤖 TICKLE LAB', w / 2, h / 2 + 4); }), transparent: true }));
  sign.position.set(-2.4, 10.0, -8.25); R.add(sign);
  for (const s of [-1, 1]) { box(R, 4.0, 0.25, 1.2, 0xffffff, s * 8.2, 6.0, -8.0, { r: 0.05 }); box(R, 4.0, 0.25, 1.2, 0xffffff, s * 8.2, 8.6, -8.0, { r: 0.05 });
    const r = rng(s > 0 ? 3 : 7); for (let k = 0; k < 4; k++) { const c = [0x7ad8ff, 0xff7ab0, 0x7aff8a, 0xffe14a][(k + (s > 0 ? 1 : 0)) % 4];
      const b = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 0.9 + r() * 0.5, 14), new THREE.MeshStandardMaterial({ color: c, transparent: true, opacity: 0.8, roughness: 0.1, emissive: new THREE.Color(c), emissiveIntensity: 0.2 }));
      b.position.set(s * 8.2 - 1.4 + k * 0.95, 6.6 + (k % 2) * 2.6, -7.9); R.add(b); } }
  // place the robots around Max's hands: the handle under his left hand, the sponge over his right palm
  // T: time; lag: the delay in seconds; amp: how much he moves the handle
  S.robo = (T, lag = 0, amp = 1) => {
    const hl = S.hand(S.max, false, 1.85), hr = S.hand(S.max, true, 1.85);
    R.worldToLocal(hl); R.worldToLocal(hr);
    const ph = (t) => Math.sin(t * 2 * Math.PI * 1.4) * amp;
    hb.position.set(hl.x + 0.15, 3.3, hl.z + 0.35); stick.rotation.z = -0.35 * ph(T); stick.rotation.x = 0.15;
    const sp = ph(T - lag);
    tb.position.set(hr.x + 1.9, 3.3, hr.z - 0.2); boom.rotation.y = Math.PI;
    const dx = tb.position.x - (hr.x + 0.3 * sp), len = Math.max(0.6, dx);
    boomM.scale.x = len; boomM.position.x = len / 2; fing.position.x = len;
    fing.position.y = (hr.y + 0.45) + 1.97 - (3.3 + 2.4); fing.position.z = 0.2;
    return { left: hl, right: hr, sp };
  };
  S.places.robo = R;

  // ---- the Tickle-Tron 3000 (on the kitchen table, to Max's right) and Lily's remote ----
  const TT = new THREE.Group(); TT.position.set(TRON[0], TTOP, TRON[1]); scene.add(TT);
  const CARD = 0xc89a5a;
  box(TT, 1.9, 1.6, 1.6, CARD, 0, 0.8, 0, { r: 0.06 });
  box(TT, 1.95, 0.08, 1.65, 0xa87a40, 0, 1.6, 0, { r: 0.02 });
  const lab = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 0.6), new THREE.MeshBasicMaterial({ map: canvasTex(340, 120, (g, w, h) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); g.strokeStyle = '#1a1a2a'; g.lineWidth = 6; g.strokeRect(3, 3, w - 6, h - 6);
    g.fillStyle = '#e0453a'; g.font = '900 44px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('TICKLE-TRON', w / 2, 44); g.fillStyle = '#3a5aff'; g.font = '900 34px Montserrat'; g.fillText('3000', w / 2, 92); }), transparent: true }));
  lab.position.set(0, 0.5, 0.81); TT.add(lab);
  const EYES = [];
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.28, 18, 12), mat(0xffffff, { roughness: 0.3 })); e.scale.z = 0.5; e.position.set(s * 0.45, 1.2, 0.82); TT.add(e);
    const p = new THREE.Mesh(new THREE.SphereGeometry(0.13, 14, 10), mat(0x1a1a2a)); p.position.set(s * 0.45, 1.2, 0.95); TT.add(p); EYES.push(p); }
  const btnBase = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.46, 0.18, 20), mat(0x2a2a3a)); btnBase.position.set(0.35, 1.72, 0.1); TT.add(btnBase);
  const btn = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.22, 20), mat(0xe0453a, { roughness: 0.3, emissive: new THREE.Color(0xe0453a), emissiveIntensity: 0.1 })); btn.position.set(0.35, 1.88, 0.1); TT.add(btn);
  const ant = box(TT, 0.08, 1.0, 0.08, 0x9aa8b8, -0.55, 2.1, -0.3, { r: 0.02 });
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.17, 14, 10), new THREE.MeshStandardMaterial({ color: 0x7aff8a, emissive: new THREE.Color(0x7aff8a), emissiveIntensity: 0.2 })); bulb.position.set(-0.55, 2.65, -0.3); TT.add(bulb);
  // the feather arm: a dowel out of the box's right side (toward Max), a pink feather on its end
  const arm = new THREE.Group(); arm.position.set(0.95, 0.75, -0.45); TT.add(arm);
  const dowel = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1, 8), mat(0xe8c890)); dowel.rotation.z = Math.PI / 2; arm.add(dowel);
  const fth = new THREE.Group(); arm.add(fth);
  const fM = new THREE.MeshStandardMaterial({ color: 0xff7ac8, roughness: 0.8, emissive: new THREE.Color(0xff4aa0), emissiveIntensity: 0.15 });
  { const v = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 10), fM); v.scale.set(0.55, 0.18, 0.08); v.position.x = 0.5; fth.add(v);
    const q = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.2, 6), mat(0xffffff)); q.rotation.z = Math.PI / 2; q.position.x = 0.45; fth.add(q);
    for (let k = 0; k < 7; k++) { const b = new THREE.Mesh(new THREE.SphereGeometry(1, 8, 6), fM); b.scale.set(0.2, 0.08, 0.05); b.position.set(0.15 + k * 0.13, (k % 2 ? 1 : -1) * 0.14, 0); b.rotation.z = (k % 2 ? 1 : -1) * 0.5; fth.add(b); } }
  // the remote (Lily's)
  const RM = new THREE.Group(); scene.add(RM);
  box(RM, 0.5, 0.9, 0.22, 0x2a2a3a, 0, 0, 0, { r: 0.08 });
  { const b1 = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.08, 14), mat(0xe0453a)); b1.rotation.x = Math.PI / 2; b1.position.set(0, 0.2, 0.13); RM.add(b1);
    const b2 = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.08, 14), mat(0x7aff8a)); b2.rotation.x = Math.PI / 2; b2.position.set(0, -0.12, 0.13); RM.add(b2); }
  // on: shows it; press: 0..1 the button pushed; live: 0..1 the bulb and eyes lit; reach: 0..1 the arm swings out to
  // Max's side; wig: the feather wiggles (0..1); T
  S.tron = (on, T = 0, { press = 0, live = 0, reach = 0, wig = 0, len = 0.6 } = {}) => {
    TT.visible = on; if (!on) return;
    btn.position.y = 1.88 - 0.12 * press; btn.material.emissiveIntensity = 0.1 + 1.2 * live;
    bulb.material.emissiveIntensity = 0.2 + 1.8 * live * (0.6 + 0.4 * Math.sin(T * 18));
    EYES.forEach((p, i) => { p.position.x = (i ? 0.45 : -0.45) + 0.08 * Math.sin(T * 9 * live + i); });
    arm.rotation.y = lerp(-1.1, 1.45, reach); arm.rotation.z = -0.08 * reach;
    dowel.scale.y = len; dowel.position.x = len / 2; fth.position.x = len;
    fth.rotation.x = wig * Math.sin(T * 38) * 0.6; fth.rotation.y = wig * Math.sin(T * 29) * 0.4; fth.rotation.z = -0.2 + wig * Math.sin(T * 33) * 0.35;
  };
  S.remote = (pos, on = true) => { RM.visible = on; if (on) { RM.position.copy(pos); RM.rotation.set(0, 0, -0.2); } };

  const reset0 = S.reset;
  S.reset = () => { reset0(); S.say5Off(); S.brainOff(); S.tron(false); S.remote(null, false); };
  S.reset();
  return S;
}
