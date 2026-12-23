// Sets for "POV #1: The Pause Remote" (new POV series, Dec 23). First person: the camera is my eyes; my arms (blocky,
// blue hoodie sleeves) and whatever I hold are drawn in camera space every frame (S.fpSync).
// 'living': our living room: the TV on its cabinet, a big blue couch (the remote under the cushion), Chloe's pink
//           armchair (the OTHER remote under its cushion), the doorway to the hall where Mom comes in, the window.
// The shared helpers (cast, lights, puffs, stars, emoji sprites, bubbles, textures) are from the Biscuit Talks sets.
import * as THREE from 'three';
import { box, mat, rng, clamp, lerp, canvasTex, glowSprite, geo, rbox } from '/src/lib.js';
import { Character } from '/src/char.js';
import { Pet } from '/src/animals.js';
import * as K from '/src/kit.js';
const TXC = {};
const once = (k, f) => (TXC[k] ??= f());
const V0 = new THREE.Vector3();
const EMOJI = "'Noto Color Emoji'";
const wordW = (text) => Math.max(720, Math.round(text.length * 108 + 120));
const wordTex = (text, fill, stroke) => once('w' + text + fill, () => canvasTex(wordW(text), 220, (g, w, h) => {
  g.clearRect(0, 0, w, h);
  g.font = '900 140px Montserrat, Arial Black, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineJoin = 'round'; g.lineWidth = 30; g.strokeStyle = '#ffffff'; g.strokeText(text, w / 2, h / 2 + 6);
  g.lineWidth = 14; g.strokeStyle = stroke; g.strokeText(text, w / 2, h / 2 + 6);
  g.fillStyle = fill; g.fillText(text, w / 2, h / 2 + 6);
}));
const puffT = () => once('puff', () => canvasTex(128, 128, (g, w, h) => {
  g.clearRect(0, 0, w, h);
  for (const [x, y, r] of [[64, 70, 40], [40, 76, 28], [88, 76, 30], [56, 50, 30], [78, 52, 26]]) {
    const gr = g.createRadialGradient(x - r * 0.3, y - r * 0.4, r * 0.1, x, y, r);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.75, 'rgba(235,238,242,0.95)'); gr.addColorStop(1, 'rgba(220,224,230,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
  }
}));
const starT = () => once('star', () => canvasTex(128, 128, (g, w, h) => {
  g.clearRect(0, 0, w, h); g.fillStyle = '#ffffff'; g.beginPath();
  for (let k = 0; k < 10; k++) { const a = (k / 10) * Math.PI * 2 - Math.PI / 2, r = k % 2 ? 22 : 60; g.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); }
  g.closePath(); g.fill();
}));
const emojiTex = (e) => once('e' + e, () => canvasTex(128, 128, (g, w, h) => {
  g.clearRect(0, 0, w, h); g.font = `100px ${EMOJI}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(e, 64, 70);
}));
// the NO! wave: a pale blue ring with a bright rim (the giggle wave is the same, in warm yellow)
const ringTex = () => once('ring', () => canvasTex(256, 256, (g, w, h) => {
  g.clearRect(0, 0, w, h);
  const gr = g.createRadialGradient(128, 128, 50, 128, 128, 126);
  gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.7, 'rgba(255,255,255,0.18)'); gr.addColorStop(0.9, 'rgba(255,255,255,0.95)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
}));
function puffs(scene, cap = 40) {
  const pool = [];
  for (let i = 0; i < cap; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffT(), transparent: true, depthWrite: false, opacity: 0 })); s.visible = false; scene.add(s); pool.push(s); }
  let n = 0;
  const f = (p, T, t0, { cnt = 9, dur = 0.7, rise = 0.6, size = 1.4, spread = 1.4, color = 0xf2e8ff, op = 0.95, seed = 1 } = {}) => {
    const a = T - t0; if (a < 0 || a > dur) return;
    const r = rng(seed);
    for (let k = 0; k < cnt && n < cap; k++) {
      const ang = (k / cnt) * Math.PI * 2 + r() * 0.6, sp = spread * (0.7 + r() * 0.6), u = a / dur;
      const s = pool[n++]; s.visible = true; s.material.color.setHex(color);
      const out = 1 - Math.pow(1 - u, 2.4);
      s.position.set(p[0] + Math.cos(ang) * sp * out, p[1] + (r() - 0.4) * spread * out + rise * u, p[2] + Math.sin(ang) * sp * out);
      const sz = size * (0.55 + 0.6 * out) * (0.8 + r() * 0.4); s.scale.set(sz, sz, 1);
      s.material.opacity = op * (1 - u) ** 1.3;
    }
  };
  f.clear = () => { n = 0; for (const s of pool) s.visible = false; };
  return f;
}
function starsFx(scene, cap = 24) {
  const pool = [];
  for (let i = 0; i < cap; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: starT(), transparent: true, depthWrite: false })); s.visible = false; scene.add(s); pool.push(s); }
  let n = 0;
  const cols = [0xffe066, 0xff8fd0, 0x8fe0ff, 0xffffff];
  const f = (p, T, t0, { cnt = 8, dur = 0.7, spread = 2.4, size = 0.7, seed = 3, colors = cols } = {}) => {
    const a = T - t0; if (a < 0 || a > dur) return;
    const r = rng(seed);
    for (let k = 0; k < cnt && n < cap; k++) {
      const ang = (k / cnt) * Math.PI * 2 + r(), el = (r() - 0.3) * 1.2, u = a / dur, out = 1 - (1 - u) ** 2;
      const s = pool[n++]; s.visible = true; s.material.color.setHex(colors[k % colors.length]);
      s.position.set(p[0] + Math.cos(ang) * spread * out, p[1] + el * spread * out, p[2] + Math.sin(ang) * spread * out);
      const z = size * (1 - u * 0.6) * (0.7 + r() * 0.6); s.scale.set(z, z, 1); s.material.rotation = a * 6 + k; s.material.opacity = 1 - u ** 2;
    }
  };
  f.clear = () => { n = 0; for (const s of pool) s.visible = false; };
  return f;
}
function words(scene, cap = 6) {
  const pool = [];
  for (let i = 0; i < cap; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthWrite: false, depthTest: false })); s.renderOrder = 20; s.visible = false; scene.add(s); pool.push(s); }
  let n = 0;
  const STY = { 'MMMRRGH!': ['#ffffff', '#5a2a6a'], 'MMMMRRRGH!!': ['#ffffff', '#5a2a6a'], 'CHOMP!': ['#ffd34d', '#c0303a'], 'NOM NOM': ['#ffd34d', '#c0303a'],
    'YIP!': ['#ffffff', '#e0453a'], 'AAAH!': ['#ffffff', '#c0303a'], 'SCRIBBLE': ['#ffffff', '#2b2b3a'], 'THUNK!': ['#ffffff', '#2b2b3a'], 'CHIRP...': ['#ffffff', '#2b9142'],
    'CLAP!': ['#ffd34d', '#c0303a'], 'WOO!': ['#ffd34d', '#ff5c8a'], 'WOW!': ['#ffd34d', '#2b3a67'], 'SQUEAK!': ['#ffd34d', '#e0453a'], 'SHHH!': ['#ffffff', '#2f6ad6'],
    'GULP!': ['#ffd34d', '#2b9142'], 'TA-DA!': ['#ffd34d', '#ff5c8a'], '?!': ['#ffd34d', '#e0453a'], 'BIG': ['#ffffff', '#e0453a'], 'WILD': ['#ffffff', '#8e44ad'],
    'RIDICULOUS': ['#ffffff', '#2f8fd6'], 'BAWK!': ['#ffd34d', '#e0453a'], 'STRUM!': ['#ffffff', '#2b2b3a'], 'CRUNCH': ['#ffffff', '#3a8a3a'] };
  const f = (text, p, T, t0, { size = 1.6, dur = 0.9, rise = 0.8, tilt = 0.12 } = {}) => {
    const a = T - t0; if (a < 0 || a > dur || n >= cap) return;
    const s = pool[n++]; const [fill, st] = STY[text] ?? ['#ffffff', '#2b2b3a'];
    const tex = wordTex(text, fill, st); if (s.material.map !== tex) { s.material.map = tex; s.material.needsUpdate = true; }
    const pop = a < 0.12 ? 0.3 + 0.95 * (a / 0.12) : a < 0.26 ? 1.25 - 0.25 * ((a - 0.12) / 0.14) : 1;
    s.visible = true; s.position.set(p[0], p[1] + rise * Math.min(1, a / dur) ** 0.6, p[2]);
    s.scale.set(size * (wordW(text) / 220) * pop, size * pop, 1); s.material.rotation = tilt * Math.sin(a * 20) * Math.exp(-a * 5) + tilt * 0.5;
    s.material.opacity = a > dur - 0.25 ? (dur - a) / 0.25 : 1;
  };
  f.clear = () => { n = 0; for (const s of pool) s.visible = false; };
  return f;
}
function sprite(scene, tex, { additive = false, depthTest = true } = {}) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, depthTest, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending }));
  s.visible = false; scene.add(s);
  const f = (p, size, op = 1, rot = 0, color = 0xffffff) => { s.visible = op > 0.01; s.position.set(...p); s.scale.set(size, size, 1); s.material.opacity = clamp(op); s.material.rotation = rot; s.material.color.setHex(color); };
  f.sprite = s; f.hide = () => { s.visible = false; };
  return f;
}
function emojis(scene, cap = 16) {
  const pool = [];
  for (let i = 0; i < cap; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthWrite: false })); s.visible = false; scene.add(s); pool.push(s); }
  let n = 0;
  const f = (e, p, T, t0, { dur = 1.4, size = 1.1, rise = 2.4, wob = 0.5, seed = 1 } = {}) => {
    const a = T - t0; if (a < 0 || a > dur || n >= cap) return;
    const s = pool[n++]; const tex = emojiTex(e); if (s.material.map !== tex) { s.material.map = tex; s.material.needsUpdate = true; }
    const u = a / dur; s.visible = true;
    s.position.set(p[0] + Math.sin(a * 5 + seed) * wob, p[1] + rise * u, p[2]);
    const z = size * Math.min(1, a / 0.15); s.scale.set(z, z, 1); s.material.rotation = Math.sin(a * 7 + seed) * 0.3; s.material.opacity = u > 0.7 ? (1 - u) / 0.3 : 1;
  };
  f.clear = () => { n = 0; for (const s of pool) s.visible = false; };
  return f;
}
// a pool of little meshes thrown out from p (spit, leaves, feathers, bolts); `at` freezes them at a moment (for the NO!)
function debris(scene, make, cap = 24) {
  const pool = Array.from({ length: cap }, (_, i) => { const m = make(i); m.visible = false; scene.add(m); return m; });
  let n = 0;
  const f = (p, T, t0, { cnt = 12, dur = 1.0, speed = 6, up = 6, g = 18, size = 1, seed = 4, spin = 6, floor = -99, flat = false, dir = null, drag = 0 } = {}) => {
    const a = T - t0; if (a < 0 || a > dur) return;
    const r = rng(seed);
    for (let k = 0; k < cnt && n < cap; k++) {
      const ang = r() * Math.PI * 2, sp = speed * (0.4 + r() * 0.8), vu = up * (0.5 + r() * 0.8);
      const vx = dir ? dir[0] * sp + Math.cos(ang) * sp * 0.4 : Math.cos(ang) * sp, vz = dir ? dir[2] * sp + Math.sin(ang) * sp * 0.4 : Math.sin(ang) * sp;
      const m = pool[n++]; m.visible = true;
      const ta = drag ? (1 - Math.exp(-drag * a)) / drag : a;
      const y = Math.max(floor, p[1] + vu * ta - 0.5 * g * a * a);
      m.position.set(p[0] + vx * ta + (drag ? Math.sin(a * 4 + k) * 0.4 : 0), y, p[2] + vz * ta);
      m.rotation.set(flat ? 0 : a * spin * (r() - 0.5) * 2, a * spin * (r() - 0.5) * 2, a * spin * (r() - 0.5));
      m.scale.setScalar(size * (0.6 + r() * 0.6));
    }
  };
  f.clear = () => { n = 0; for (const m of pool) m.visible = false; };
  return f;
}
function holdIn(c, obj, side = 'R', off = [0, -2.1, 0.25], rot = [0, 0, 0]) {
  const sh = side === 'R' ? c.shR : c.shL;
  obj.position.set(...off); obj.rotation.set(...rot); sh.add(obj); obj.visible = false; return obj;
}
function cast(scene, S, list) {
  const mk = (k, look) => { const c = new Character(look); c.root.visible = false; scene.add(c.root); S.chars[k] = c; return c; };
  for (const [k, look] of list) S[k] = mk(k, look);
  S.put = (c, x, z, ry, pose = {}, face = 'neutral', y = 0) => { c.root.visible = true; c.at(x, y, z, ry); c.root.rotation.order = 'XYZ'; c.root.scale.setScalar(c.o.scale ?? 1); c.pose(pose); if (face) c.setFace(face); return c; };
  S.hand = (c, side = 'R', off = 2.05) => { c.root.updateMatrixWorld(true); const v = (side === 'R' ? c.shR : c.shL).localToWorld(V0.set(0, -off, 0)); return [v.x, v.y, v.z]; };
  S.headTop = (c, up = 1.6) => { c.root.updateMatrixWorld(true); const v = c.head.localToWorld(V0.set(0, up, 0)); return [v.x, v.y, v.z]; };
  S.headAt = (c, up = 0.6, fwd = 0) => { c.root.updateMatrixWorld(true); const v = c.head.localToWorld(V0.set(0, up, fwd)); return [v.x, v.y, v.z]; };
  S.props = [];
  const keepAll = (o) => { o.traverse((q) => (q.userData.keep = true)); return o; };
  S.hold = (c, obj, side, off, rot) => { const o = holdIn(c, keepAll(obj), side, off, rot); S.props.push(o); return o; };
  S.onHead = (c, obj, off = [0, 0, 0]) => { c.head.add(keepAll(obj)); obj.position.set(...off); obj.visible = false; S.props.push(obj); return obj; };
  S.onTorso = (c, obj, off = [0, 0, 0], rot = [0, 0, 0]) => { c.torso.add(keepAll(obj)); obj.position.set(...off); obj.rotation.set(...rot); obj.visible = false; S.props.push(obj); return obj; };
  S.pets = [];
  S.pet = (p) => { scene.add(p.root); p.root.visible = false; S.pets.push(p); return p; };
  S.putPet = (p, x, z, ry, pose = {}, face = 'neutral', y = 0) => { p.root.visible = true; p.at(x, y, z, ry); p.pose(pose); if (face) p.setFace(face); return p; };
  S.shades = [];
  S.hideCast = () => {
    for (const c of Object.values(S.chars)) { c.root.visible = false; c.root.scale.setScalar(c.o.scale ?? 1); c.root.rotation.set(0, 0, 0); }
    for (const p of S.props) p.visible = false;
    for (const p of S.pets) { p.root.visible = false; p.root.rotation.set(0, 0, 0); p.root.scale.setScalar(p.o.scale); p.setFace('neutral'); }
    for (const h of S.shades) h.hide();
  };
}
const winTex = (kind) => once('win' + kind, () => canvasTex(256, 256, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h);
  if (kind === 'night') { gr.addColorStop(0, '#0b1238'); gr.addColorStop(1, '#2a2a6a'); }
  else if (kind === 'dawn') { gr.addColorStop(0, '#6a8ae0'); gr.addColorStop(0.6, '#ffb88a'); gr.addColorStop(1, '#ffe0a0'); }
  else { gr.addColorStop(0, '#4a9ae8'); gr.addColorStop(1, '#cfe8ff'); }
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  if (kind === 'night') { g.fillStyle = '#ffffff'; const r = rng(9); for (let k = 0; k < 40; k++) g.fillRect(r() * w, r() * h * 0.6, 2, 2); g.fillStyle = '#fff6d0'; g.beginPath(); g.arc(150, 70, 26, 0, 6.3); g.fill(); }
  else if (kind === 'dawn') { g.fillStyle = '#fff4c0'; g.beginPath(); g.arc(190, 190, 30, 0, 6.3); g.fill(); }
  else { g.fillStyle = '#ffffff'; for (const [x, y, r] of [[60, 50, 20], [82, 44, 24], [104, 52, 18], [190, 80, 14]]) { g.beginPath(); g.arc(x, y, r, 0, 6.3); g.fill(); } }
  g.fillStyle = kind === 'night' ? '#1d3a2a' : '#5dbb4f'; g.beginPath(); g.moveTo(0, h); g.lineTo(0, 190); g.quadraticCurveTo(80, 160, 140, 200); g.quadraticCurveTo(200, 170, 256, 190); g.lineTo(256, h); g.fill();
  g.fillStyle = kind === 'night' ? '#ffd890' : '#ffffff'; for (const x of [40, 200]) g.fillRect(x, 200, 14, 14);
}));



function room6(scene, cx, cz, { W, D, H, wall = 0xfff1d6, wallMat = null, floor = 'wood', floorColor = 0xffffff, recv = {}, ceiling = 0xfbfbf8 }) {
  const g = new THREE.Group(); g.position.set(cx, 0, cz); scene.add(g);
  const wm = wallMat ?? new THREE.MeshStandardMaterial({ color: wall, roughness: 0.92 });
  const add = (w, h, d, x, y, z, m = wm, rc = true) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = false; b.receiveShadow = rc; g.add(b); return b; };
  const fm = floor === 'wood' ? new THREE.MeshStandardMaterial({ map: K.woodTex(), color: floorColor, roughness: 0.6 })
    : floor === 'tile' ? new THREE.MeshStandardMaterial({ map: K.tileTex(10), color: floorColor, roughness: 0.5 })
      : new THREE.MeshStandardMaterial({ map: K.carpetTex(floor), roughness: 0.95 });
  const fl = add(W, 0.4, D, 0, -0.2, 0, fm);
  add(W, 0.6, D, 0, H + 0.3, 0, mat(ceiling));
  const L = add(0.6, H, D, -W / 2, H / 2, 0, wm, recv.left ?? true), R = add(0.6, H, D, W / 2, H / 2, 0, wm, recv.right ?? true);
  const F = add(W, H, 0.6, 0, H / 2, D / 2, wm, recv.front ?? true), B = add(W, H, 0.6, 0, H / 2, -D / 2, wm, recv.back ?? true);
  for (const [w, d, x, z] of [[W - 0.6, 0.3, 0, -D / 2 + 0.4], [W - 0.6, 0.3, 0, D / 2 - 0.4], [0.3, D - 0.6, -W / 2 + 0.4, 0], [0.3, D - 0.6, W / 2 - 0.4, 0]])
    box(g, w, 0.8, d, 0xffffff, x, 0.4, z, { r: 0.03, receive: false, cast: false });
  return { g, floor: fl, L, R, F, B };
}
// a window drawn on a wall (frame + sky): (x, y) on a wall facing ry
function fakeWindow(p, x, y, z, ry, w, h, sky = 'day') {
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; p.add(g);
  const s = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: winTex(sky), toneMapped: false })); s.position.z = 0.05; g.add(s);
  for (const [bw, bh, bx, by] of [[w + 0.6, 0.4, 0, h / 2], [w + 0.6, 0.4, 0, -h / 2], [0.35, h, -w / 2, 0], [0.35, h, w / 2, 0], [0.18, h, 0, 0], [w, 0.18, 0, 0]])
    box(g, bw, bh, 0.3, 0xffffff, bx, by, 0.15, { r: 0.03, cast: false });
  box(g, w + 1.0, 0.3, 0.9, 0xffffff, 0, -h / 2 - 0.25, 0.4, { r: 0.05, cast: false });
  return g;
}
function indoorLights(scene, S, { hemi = 1.05, sun = 1.5, sky = 0xfff4e0, ground = 0x8a7a6a } = {}) {
  S.hemi = new THREE.HemisphereLight(sky, ground, hemi); scene.add(S.hemi); S._hemi0 = hemi;
  S.sun = new THREE.DirectionalLight(0xfff0d6, sun); S.sun.castShadow = true; S.sun.shadow.mapSize.set(2048, 2048);
  S.sun.shadow.bias = -0.0004; S.sun.shadow.normalBias = 0.03;
  Object.assign(S.sun.shadow.camera, { left: -32, right: 32, top: 32, bottom: -32, near: 1, far: 220 }); scene.add(S.sun); scene.add(S.sun.target);
  S._sun0 = sun;
  // the light comes in from (dx, dz) (a window side), high
  S.light = (x, z, dx = 50, dz = 20, k = 1) => { S.sun.position.set(x + dx, 55, z + dz); S.sun.target.position.set(x, 0, z); S.sun.intensity = S._sun0 * k; S.sun.shadow.camera.updateProjectionMatrix(); };
}
function fxInto(scene, S) {
  S.puff = puffs(scene, 50); S.stars = starsFx(scene, 40); S.word = words(scene, 8); S.emo = emojis(scene, 24);
  S.burst = K.sparkle(scene, 0xfff1b0);
  S.glow = sprite(scene, glowSprite(), { additive: true });
  const conf = [0xff5c8a, 0xffd34d, 0x2f8fd6, 0x3ecf8e, 0xb68cf0, 0xff9a2e];
  S.confetti = debris(scene, (i) => new THREE.Mesh(geo('conf', () => new THREE.PlaneGeometry(0.34, 0.22)), new THREE.MeshStandardMaterial({ color: conf[i % 6], side: THREE.DoubleSide, roughness: 0.6, emissive: conf[i % 6], emissiveIntensity: 0.35 })), 90);
  S.fxClear = () => { S.puff.clear(); S.stars.clear(); S.word.clear(); S.emo.clear(); S.burst([0, 0, 0], 1, 0); S.glow.hide(); S.confetti.clear(); };
}

// ======================= looks for this episode =======================
// a comic speech bubble (white, a dark outline, a tail at the bottom left); \n splits lines
const bubbleLines = (text) => {
  if (text.includes('\n')) return text.split('\n');
  const w = text.split(' '), out = []; let cur = '';
  for (const x of w) { if ((cur + ' ' + x).trim().length > 13 && cur) { out.push(cur); cur = x; } else cur = (cur + ' ' + x).trim(); }
  if (cur) out.push(cur); return out;
};
const bubbleTex = (text) => once('bub' + text, () => {
  const L = bubbleLines(text), W = 1024, LH = 118, H = 120 + L.length * LH + 120;
  return canvasTex(W, H, (g) => {
    g.clearRect(0, 0, W, H);
    const bw = Math.min(980, 160 + Math.max(...L.map((l) => l.length)) * 62), x0 = (W - bw) / 2, y0 = 20, bh = H - 150;
    const rr = (x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
    g.lineJoin = 'round';
    const tail = () => { g.beginPath(); g.moveTo(x0 + bw * 0.22, y0 + bh - 6); g.lineTo(x0 + bw * 0.12, H - 14); g.lineTo(x0 + bw * 0.38, y0 + bh - 6); g.closePath(); };
    g.fillStyle = '#1c1a24'; rr(x0 - 10, y0 - 10, bw + 20, bh + 20, 70); g.fill(); tail(); g.lineWidth = 22; g.strokeStyle = '#1c1a24'; g.stroke(); g.fill();
    g.fillStyle = '#ffffff'; rr(x0, y0, bw, bh, 62); g.fill(); tail(); g.fill();
    g.fillStyle = '#1c1a24'; g.font = `900 100px Montserrat, ${EMOJI}`; g.textAlign = 'center'; g.textBaseline = 'middle';
    L.forEach((l, k) => g.fillText(l, W / 2, y0 + 60 + LH / 2 + k * LH - 4));
  });
});
function bubbles(scene, cap = 6) {
  const pool = [];
  for (let i = 0; i < cap; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthWrite: false, depthTest: false })); s.renderOrder = 22; s.visible = false; s.center.set(0.2, 0); scene.add(s); pool.push(s); }
  let n = 0;
  // p: where the tail points (a mouth); the bubble sits up and to the right of it
  const f = (text, p, T, t0, { size = 1.6, dur = 1.6, wob = 0.03 } = {}) => {
    const a = T - t0; if (a < 0 || a > dur || n >= cap) return;
    const s = pool[n++]; const tex = bubbleTex(text); if (s.material.map !== tex) { s.material.map = tex; s.material.needsUpdate = true; }
    const asp = tex.image.width / tex.image.height;
    const pop = a < 0.1 ? 0.4 + 0.75 * (a / 0.1) : a < 0.22 ? 1.15 - 0.15 * ((a - 0.1) / 0.12) : 1;
    const sh = size * (tex.image.height / 380);
    s.visible = true; s.position.set(p[0], p[1], p[2]); s.scale.set(sh * asp * pop, sh * pop, 1);
    s.material.rotation = Math.sin(a * 3) * wob; s.material.opacity = a > dur - 0.2 ? (dur - a) / 0.2 : 1;
  };
  f.clear = () => { n = 0; for (const s of pool) s.visible = false; };
  return f;
}
// the bedside alarm clock: red digits
const digitsTex = (h, m) => once('dig' + h + ':' + m, () => canvasTex(256, 112, (g, w, hh) => {
  g.fillStyle = '#120808'; g.fillRect(0, 0, w, hh);
  const t = `${h}:${String(m).padStart(2, '0')}`;
  g.font = '900 86px "DejaVu Sans Mono", monospace'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = 'rgba(255,40,40,0.12)'; g.fillText('88:88', w / 2, hh / 2 + 4);
  g.shadowColor = '#ff2a2a'; g.shadowBlur = 18; g.fillStyle = '#ff3a3a'; g.fillText(t, w / 2, hh / 2 + 4);
}));
// a round wall clock at h:m
const wallClockTex = (h, m) => once('wc' + h + ':' + m, () => canvasTex(256, 256, (g, w) => {
  g.fillStyle = '#ffffff'; g.beginPath(); g.arc(128, 128, 124, 0, 6.3); g.fill();
  g.strokeStyle = '#2b2b3a'; g.lineWidth = 12; g.beginPath(); g.arc(128, 128, 118, 0, 6.3); g.stroke();
  g.fillStyle = '#2b2b3a'; g.font = '800 34px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'middle';
  for (let k = 1; k <= 12; k++) { const a = k / 12 * 6.283 - 1.5708; g.fillText(String(k), 128 + Math.cos(a) * 92, 128 + Math.sin(a) * 92); }
  g.lineCap = 'round';
  const hand = (a, L, lw, c) => { g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.cos(a - 1.5708) * L, 128 + Math.sin(a - 1.5708) * L); g.stroke(); };
  hand(((h % 12) + m / 60) / 12 * 6.283, 56, 12, '#2b2b3a'); hand(m / 60 * 6.283, 84, 8, '#2b2b3a'); hand(m / 60 * 6.283 + 0.3, 90, 3, '#e0453a');
  g.fillStyle = '#e0453a'; g.beginPath(); g.arc(128, 128, 9, 0, 6.3); g.fill();
}));
const posterTex = (lines, bg, fg, w = 320, h = 400) => once('poster' + lines.join('|') + bg, () => canvasTex(w, h, (g) => {
  g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,255,255,0.25)'; g.fillRect(14, 14, w - 28, h - 28);
  g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
  lines.forEach((t, k) => { g.font = `${k ? 700 : 900} ${k ? 40 : 64}px Montserrat, ${EMOJI}`; g.fillText(t, w / 2, h * (0.28 + k * 0.22)); });
}));
const stripeTex = (a, b) => once('str' + a + b, () => canvasTex(128, 128, (g, w, h) => {
  g.fillStyle = a; g.fillRect(0, 0, w, h); g.fillStyle = b; for (let k = -4; k < 8; k++) { g.beginPath(); g.moveTo(k * 32, 0); g.lineTo(k * 32 + 16, 0); g.lineTo(k * 32 + 16 + 64, h); g.lineTo(k * 32 + 64, h); g.fill(); }
  g.fillStyle = '#ffffff'; for (let k = 0; k < 9; k++) { g.beginPath(); g.arc((k * 37) % w, (k * 53) % h, 6, 0, 6.3); g.fill(); }
}));
function plane(p, w, h, tex, x, y, z, ry = 0, emiss = 0.1) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: emiss }));
  m.position.set(x, y, z); m.rotation.y = ry; p.add(m); return m;
}

// ---------- props ----------
// Mister Snuggles: a blocky teddy bear (about 1.9 tall), a blue bow tie; faces +z
function teddy(s = 1) {
  const g = new THREE.Group(); g.scale.setScalar(s);
  const fur = 0xb07a48, lite = 0xf0d2a8;
  box(g, 1.2, 1.1, 0.9, fur, 0, 0.6, 0, { r: 0.4 }); box(g, 0.8, 0.7, 0.2, lite, 0, 0.55, 0.42, { r: 0.25 });
  for (const sx of [-1, 1]) { box(g, 0.42, 0.42, 0.7, fur, sx * 0.42, 0.2, 0.3, { r: 0.2 }); box(g, 0.36, 0.7, 0.36, fur, sx * 0.72, 0.8, 0.05, { r: 0.17 }).rotation.z = sx * 0.5; }
  const h = new THREE.Group(); h.position.set(0, 1.45, 0.05); g.add(h); g.userData.head = h;
  box(h, 1.15, 1.0, 0.95, fur, 0, 0, 0, { r: 0.42 });
  box(h, 0.55, 0.38, 0.3, lite, 0, -0.18, 0.48, { r: 0.15 });
  box(h, 0.2, 0.13, 0.1, 0x2b1a10, 0, -0.08, 0.64, { r: 0.05 });
  for (const sx of [-1, 1]) {
    const e = new THREE.Mesh(geo('tedEar', () => new THREE.SphereGeometry(0.24, 12, 8)), mat(fur)); e.position.set(sx * 0.46, 0.48, 0); e.scale.z = 0.6; h.add(e);
    const ei = new THREE.Mesh(geo('tedEarI', () => new THREE.SphereGeometry(0.13, 10, 6)), mat(lite)); ei.position.set(sx * 0.46, 0.48, 0.12); ei.scale.z = 0.4; h.add(ei);
    const ey = new THREE.Mesh(geo('tedEye', () => new THREE.SphereGeometry(0.075, 10, 8)), mat(0x1a1210, { roughness: 0.2 })); ey.position.set(sx * 0.22, 0.12, 0.47); h.add(ey);
  }
  box(g, 0.25, 0.2, 0.12, 0x2f8fd6, 0, 1.0, 0.45, { r: 0.05 }); for (const sx of [-1, 1]) box(g, 0.34, 0.3, 0.1, 0x2f8fd6, sx * 0.25, 1.0, 0.44, { r: 0.08 }).rotation.z = sx * 0.3;
  g.traverse((m) => { if (m.isMesh) { m.castShadow = true; } });
  return g;
}
// a party hat (a striped cone with a pompom); sits on a head at y 0
function partyHat(a = '#ff5c8a', b = '#ffd34d') {
  const g = new THREE.Group();
  const c = new THREE.Mesh(new THREE.ConeGeometry(0.55, 1.5, 20, 1, true), new THREE.MeshStandardMaterial({ map: stripeTex(a, b), roughness: 0.6, side: THREE.DoubleSide }));
  c.position.y = 0.75; g.add(c);
  const pm = new THREE.Mesh(geo('pom', () => new THREE.SphereGeometry(0.2, 10, 8)), mat(0xffffff)); pm.position.y = 1.52; g.add(pm);
  return g;
}
// Mom's birthday breakfast: a tray, a pancake stack with a candle, and bacon
function pancakeTray() {
  const g = new THREE.Group();
  box(g, 3.0, 0.16, 2.0, 0xffffff, 0, 0, 0, { r: 0.06 });
  const pl = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.8, 0.08, 24), mat(0xf4f4f4)); pl.position.set(-0.5, 0.12, 0); g.add(pl);
  for (let k = 0; k < 4; k++) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.66, 0.18, 22), mat(0xe8a850, { roughness: 0.7 })); p.position.set(-0.5, 0.24 + k * 0.17, 0); g.add(p); }
  const syr = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 0.06, 22), mat(0x9a4a10, { roughness: 0.2 })); syr.position.set(-0.5, 0.92, 0); g.add(syr);
  box(g, 0.3, 0.12, 0.3, 0xfff3a0, -0.45, 0.99, 0.05, { r: 0.04 });
  box(g, 0.09, 0.55, 0.09, 0x6ac8ff, -0.6, 1.2, -0.15, { r: 0.03 });
  const fl = new THREE.Mesh(geo('flame', () => new THREE.SphereGeometry(0.1, 8, 6)), new THREE.MeshBasicMaterial({ color: 0xffd060 })); fl.scale.y = 1.7; fl.position.set(-0.6, 1.58, -0.15); g.add(fl);
  for (let k = 0; k < 3; k++) { const b = new THREE.Group(); b.position.set(0.75, 0.14, -0.55 + k * 0.42); g.add(b);
    for (let j = 0; j < 4; j++) { const sgm = box(b, 0.36, 0.07, 0.22, j % 2 ? 0xb8442a : 0xd8603a, -0.5 + j * 0.33, 0.04 + (j % 2) * 0.05, 0, { r: 0.03 }); sgm.rotation.z = (j % 2 ? -0.3 : 0.3); } }
  g.userData.flame = fl;
  return g;
}
function ball(color = 0xe0453a) {
  const g = new THREE.Group();
  const b = new THREE.Mesh(geo('ballS', () => new THREE.SphereGeometry(0.42, 18, 14)), mat(color, { roughness: 0.4 })); g.add(b);
  const st = new THREE.Mesh(geo('ballT', () => new THREE.TorusGeometry(0.42, 0.06, 6, 24)), mat(0xffd34d)); st.rotation.x = 0.4; g.add(st);
  return g;
}
function backpack(color = 0xe0453a) {
  const g = new THREE.Group();
  box(g, 1.7, 2.0, 0.8, color, 0, 0, 0, { r: 0.25 }); box(g, 1.3, 0.9, 0.3, shade(color), 0, -0.45, 0.5, { r: 0.15 });
  for (const sx of [-0.55, 0.55]) box(g, 0.2, 1.9, 0.1, 0x2b2b3a, sx, 0.1, -0.45, { r: 0.05 });
  return g;
}
const shade = (c) => { const x = new THREE.Color(c); x.multiplyScalar(0.78); return x.getHex(); };
function paper(text = 'HOMEWORK') {
  const t = once('paper' + text, () => canvasTex(200, 260, (g, w, h) => {
    g.fillStyle = '#fbfaf4'; g.fillRect(0, 0, w, h); g.strokeStyle = '#9ec0e8'; g.lineWidth = 2; for (let k = 0; k < 9; k++) { g.beginPath(); g.moveTo(10, 60 + k * 22); g.lineTo(w - 10, 60 + k * 22); g.stroke(); }
    g.fillStyle = '#2b2b3a'; g.font = '900 28px Montserrat'; g.textAlign = 'center'; g.fillText(text, w / 2, 38);
    g.strokeStyle = '#e0453a'; g.lineWidth = 4; g.beginPath(); g.moveTo(30, 100); g.quadraticCurveTo(80, 70, 120, 110); g.stroke();
  }));
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.3), new THREE.MeshStandardMaterial({ map: t, side: THREE.DoubleSide, roughness: 0.9 }));
  const g = new THREE.Group(); g.add(m); return g;
}
// a leash: a sagging chain of short segments from a to b (call S.leash(a, b) each frame)
function leashFx(scene, n = 14) {
  const segs = Array.from({ length: n }, () => { const m = new THREE.Mesh(geo('lseg', () => new THREE.CylinderGeometry(0.06, 0.06, 1, 6)), mat(0xe0453a, { roughness: 0.5 })); m.visible = false; m.castShadow = true; scene.add(m); return m; });
  const A = new THREE.Vector3(), B = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0), D = new THREE.Vector3();
  const pt = (u, a, b, sag) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u) - sag * 4 * u * (1 - u), lerp(a[2], b[2], u)];
  const f = (a, b, sag = 0.8) => {
    for (let k = 0; k < n; k++) {
      const p0 = pt(k / n, a, b, sag), p1 = pt((k + 1) / n, a, b, sag);
      A.set(...p0); B.set(...p1); D.subVectors(B, A); const L = D.length();
      const m = segs[k]; m.visible = true; m.position.addVectors(A, B).multiplyScalar(0.5); m.scale.set(1, L, 1); m.quaternion.setFromUnitVectors(Y, D.normalize());
    }
  };
  f.hide = () => { for (const m of segs) m.visible = false; };
  return f;
}
// a glass fishbowl with water, gravel and a plant; returns { g, fish }
function fishbowl(p, x, y, z) {
  const g = new THREE.Group(); g.position.set(x, y, z); p.add(g);
  const water = new THREE.Mesh(new THREE.SphereGeometry(1.25, 28, 20, 0, Math.PI * 2, 0.55, Math.PI - 0.55), new THREE.MeshStandardMaterial({ color: 0x7fd0ff, transparent: true, opacity: 0.35, roughness: 0.1, depthWrite: false }));
  water.position.y = 1.25; g.add(water);
  const glass = new THREE.Mesh(new THREE.SphereGeometry(1.35, 28, 20, 0, Math.PI * 2, 0.35, Math.PI - 0.5), new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.18, roughness: 0.05, metalness: 0.1, depthWrite: false, side: THREE.DoubleSide }));
  glass.position.y = 1.3; g.add(glass);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.06, 6, 24), mat(0xe8f4ff, { roughness: 0.1 })); rim.rotation.x = Math.PI / 2; rim.position.y = 2.55; g.add(rim);
  for (let k = 0; k < 14; k++) { const s = new THREE.Mesh(geo('pebble', () => new THREE.SphereGeometry(0.16, 6, 4)), mat([0xff8fc0, 0x6ac8ff, 0xffd34d, 0xffffff][k % 4])); const a = k * 2.4; s.position.set(Math.cos(a) * 0.4 * (k % 3) * 0.7, 0.2, Math.sin(a) * 0.3 * (k % 3) * 0.7); g.add(s); }
  for (let k = 0; k < 3; k++) { const l = box(g, 0.12, 0.9 + k * 0.2, 0.12, 0x3ecf8e, -0.5 + k * 0.18, 0.6 + k * 0.1, -0.3, { r: 0.05 }); l.rotation.z = -0.2 + k * 0.2; }
  const fish = new Goldfish({ color: 0xff8a1f, scale: 0.55 }); fish.root.position.set(0, 1.3, 0); g.add(fish.root);
  return { g, fish };
}

// ======================= HOME: my bedroom (and its mirror twin), Grandpa's kitchen =======================
const wallTex = () => once('wallpaper', () => canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#cfe4fa'; g.fillRect(0, 0, w, h);
  const r = rng(5);
  for (let k = 0; k < 18; k++) {
    const x = r() * w, y = r() * h, s = 5 + r() * 7; g.fillStyle = r() < 0.5 ? 'rgba(255,255,255,0.9)' : 'rgba(255,214,90,0.9)';
    g.beginPath(); for (let j = 0; j < 10; j++) { const a = (j / 10) * 6.283 - 1.57, rr = j % 2 ? s * 0.45 : s; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.fill();
  }
}, { repeat: [4, 2] }));
const photoTex = () => once('photo', () => canvasTex(256, 200, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#8fd0ff'); gr.addColorStop(1, '#d8f4c0'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = '#5dbb4f'; g.fillRect(0, 150, w, 50);
  g.font = `120px ${EMOJI}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('🧒', 90, 110); g.fillText('🐶', 176, 128);
  g.font = `40px ${EMOJI}`; g.fillText('❤️', 134, 40);
}));

// ======================= POV #1: the living room, and me (first person) =======================
// The room: x -16..16, z -12..12, H 15 (inner faces x ±15.7, z ±11.7). The TV on the back wall (z -11.7), the couch at
// z +7.5 facing it (-z), the armchair on the left, the doorway to the hall in the left wall, the window on the back wall.
export const RW = 32, RD = 24, RH = 15;
export const COUCH = { x: 0, z: 7.6, w: 13, d: 4.4, seat: 2.3 };   // the seat top is at y = COUCH.seat
export const MYSEAT = [1.0, 7.2];                                    // where I sit (x, z)
export const EYE_SIT = 4.35;                                         // my eye height, sitting
export const EYE_STAND = 4.9;                                        // my eye height, standing (a kid)
export const ARM = { x: -5.6, z: -7.0, ry: 0.4, seat: 2.2 };          // the armchair (left of the TV, facing the couch)
export const STAGE = [0.2, -2.6];                                    // where Chloe sings (on the rug)
export const DOOR = { z: -4.0, w: 5.2, h: 10.4 };                    // the doorway in the left wall (x -16)
export const TABLE = { x: 1.4, z: 2.4, w: 4.6, d: 3.0, h: 1.7 };     // the coffee table (where my feet go)
export const TVP = [0, 6.0, -11.1];                                  // the TV screen centre

export const CHLOE = { roblox: true, hoodie: true, skin: 0xf6d2b0, hair: 0x5a3018, hairStyle: 'long', shirt: 0xb68cf0, pants: 0x3c3a5c,
  jeans: true, sneakers: 0xffffff, sole: 0xe8e8ee, scale: 0.86 };
export const MOMP = { roblox: true, skin: 0xf3c9a2, hair: 0x6a3a1a, hairStyle: 'ponytail', shirt: 0xff8fb0, jacket: 0xffffff, pants: 0x3c3a5c,
  shoes: 0xffffff, sole: 0xff8fb0, scale: 0.98 };
export const MESKIN = 0xf3c9a2, MESLEEVE = 0x2f8fd6;
export const PUP = { kind: 'dog', fur: 0xd99a4e, belly: 0xfff3dc, ear: 0x9a5a2a, collar: 0xe0453a, tag: 0xf5c542, scale: 0.5 };

const lrWallTex = () => once('lrwall', () => canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#bfe3d6'; g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(255,255,255,0.35)'; for (let x = 0; x < w; x += 32) g.fillRect(x, 0, 12, h);
  K.grain(g, w, h, 5, 0.03);
}));
const tvTex = (kind) => once('tv' + kind, () => canvasTex(512, 288, (g, w, h) => {
  if (kind === 'off') { g.fillStyle = '#10141c'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,255,255,0.06)'; g.fillRect(40, 20, 120, h - 40); return; }
  // a cartoon on: a blue sky, green hills, a big sun with a face, a bunny hopping
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#4fb0ff'); gr.addColorStop(1, '#bfe8ff'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = '#ffd34d'; g.beginPath(); g.arc(410, 70, 42, 0, 6.3); g.fill();
  g.fillStyle = '#3a2a10'; g.beginPath(); g.arc(398, 64, 5, 0, 6.3); g.arc(422, 64, 5, 0, 6.3); g.fill();
  g.strokeStyle = '#3a2a10'; g.lineWidth = 4; g.beginPath(); g.arc(410, 76, 14, 0.2, Math.PI - 0.2); g.stroke();
  g.fillStyle = '#5dbb4f'; g.beginPath(); g.moveTo(0, h); g.lineTo(0, 200); g.quadraticCurveTo(140, 140, 280, 210); g.quadraticCurveTo(400, 170, w, 200); g.lineTo(w, h); g.fill();
  g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(170, 196, 34, 26, 0, 0, 6.3); g.fill(); g.beginPath(); g.ellipse(160, 160, 8, 26, -0.2, 0, 6.3); g.ellipse(182, 158, 8, 26, 0.2, 0, 6.3); g.fill();
  g.fillStyle = '#222'; g.beginPath(); g.arc(160, 192, 4, 0, 6.3); g.arc(180, 192, 4, 0, 6.3); g.fill();
}));
const frameArt = (k) => once('art' + k, () => canvasTex(200, 160, (g, w, h) => {
  const bg = ['#ffe9a8', '#bfe8ff', '#ffd0e0', '#d8f5c8'][k % 4]; g.fillStyle = bg; g.fillRect(0, 0, w, h);
  // a blocky family snapshot: little heads in a row
  const cols = ['#f3c9a2', '#f6d2b0', '#e8b890', '#f3c9a2'];
  for (let i = 0; i < 3 + (k % 2); i++) { const x = 30 + i * 46; g.fillStyle = ['#2f8fd6', '#b68cf0', '#ff8fb0', '#3ecf8e'][i % 4]; g.fillRect(x - 14, 90, 30, 60); g.fillStyle = cols[i % 4]; g.fillRect(x - 12, 56, 26, 28); g.fillStyle = '#5a3018'; g.fillRect(x - 13, 52, 28, 8); }
}));
const clockTex = () => once('lrclock', () => canvasTex(256, 256, (g, w) => {
  g.fillStyle = '#ffffff'; g.beginPath(); g.arc(128, 128, 120, 0, 6.3); g.fill();
  g.strokeStyle = '#2f8fd6'; g.lineWidth = 14; g.stroke();
  g.fillStyle = '#333'; g.font = '700 34px Montserrat, Arial'; g.textAlign = 'center'; g.textBaseline = 'middle';
  for (let k = 1; k <= 12; k++) { const a = k / 12 * Math.PI * 2; g.fillText(String(k), 128 + Math.sin(a) * 88, 128 - Math.cos(a) * 88); }
  g.strokeStyle = '#333'; g.lineCap = 'round'; g.lineWidth = 9; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + 50, 128 - 20); g.stroke();
  g.lineWidth = 6; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 - 6, 128 - 82); g.stroke();
}));

function livingRoom(scene, S) {
  const g = new THREE.Group(); scene.add(g); S.roomG = g;
  const W = RW, D = RD, H = RH;
  const wm = new THREE.MeshStandardMaterial({ map: lrWallTex(), roughness: 0.92 });
  const add = (w, h, d, x, y, z, m = wm) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.receiveShadow = true; g.add(b); return b; };
  add(W, 0.4, D, 0, -0.2, 0, new THREE.MeshStandardMaterial({ map: K.woodTex(), color: 0xffffff, roughness: 0.6 }));
  add(W, 0.6, D, 0, H + 0.3, 0, mat(0xfbfbf8));
  add(0.6, H, D, W / 2, H / 2, 0);
  add(W, H, 0.6, 0, H / 2, D / 2);
  // the back wall, with a window on the right
  const wx = 10.2, wy = 8.4, ww = 6.4, wh = 5.6, bz = -D / 2;
  add(wx - ww / 2 + W / 2, H, 0.6, (-W / 2 + wx - ww / 2) / 2, H / 2, bz);
  add(W / 2 - wx - ww / 2, H, 0.6, (wx + ww / 2 + W / 2) / 2, H / 2, bz);
  add(ww, wy - wh / 2, 0.6, wx, (wy - wh / 2) / 2, bz);
  add(ww, H - wy - wh / 2, 0.6, wx, (H + wy + wh / 2) / 2, bz);
  for (const [w, h, x, y] of [[ww + 0.6, 0.4, wx, wy + wh / 2], [ww + 0.6, 0.4, wx, wy - wh / 2], [0.35, wh, wx - ww / 2, wy], [0.35, wh, wx + ww / 2, wy], [0.18, wh, wx, wy], [ww, 0.18, wx, wy]])
    box(g, w, h, 0.5, 0xffffff, x, y, bz + 0.05, { r: 0.03 });
  box(g, ww + 1.2, 0.3, 1.0, 0xffffff, wx, wy - wh / 2 - 0.25, bz + 0.5, { r: 0.05 });
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(ww * 2.4, wh * 2.4), new THREE.MeshBasicMaterial({ map: winTex('day'), toneMapped: false }));
  sky.position.set(wx, wy, bz - 3); g.add(sky);
  for (const sx of [-1, 1]) box(g, 1.6, wh + 1.6, 0.4, 0xff8fb0, wx + sx * (ww / 2 + 0.9), wy + 0.1, bz + 0.6, { r: 0.15, matOpts: { map: K.carpetTex('#ff8fb0') } });
  box(g, ww + 5, 0.2, 0.2, 0xffffff, wx, wy + wh / 2 + 1.0, bz + 0.7, { r: 0.05 });
  // the left wall, with the doorway to the hall (a bright hall beyond, a runner, a coat hook)
  const dz0 = DOOR.z - DOOR.w / 2, dz1 = DOOR.z + DOOR.w / 2, lx = -W / 2;
  add(0.6, H, dz0 + D / 2, lx, H / 2, (-D / 2 + dz0) / 2);
  add(0.6, H, D / 2 - dz1, lx, H / 2, (dz1 + D / 2) / 2);
  add(0.6, H - DOOR.h, DOOR.w, lx, (H + DOOR.h) / 2, DOOR.z);
  for (const [h, w, y, z] of [[DOOR.h, 0.4, DOOR.h / 2, dz0], [DOOR.h, 0.4, DOOR.h / 2, dz1], [0.4, DOOR.w + 0.8, DOOR.h, DOOR.z]]) box(g, 0.9, h, w, 0xffffff, lx + 0.1, y, z, { r: 0.05 });
  const hall = new THREE.Group(); hall.position.set(lx - 7, 0, DOOR.z); g.add(hall);
  box(hall, 14, 0.4, 10, 0, 0, -0.2, 0, { material: new THREE.MeshStandardMaterial({ map: K.woodTex(), color: 0xe8d8c0, roughness: 0.6 }) });
  box(hall, 0.6, H, 10, 0xfff1d6, -6.8, H / 2, 0);
  box(hall, 14, H, 0.6, 0xfff1d6, 0, H / 2, -5);
  box(hall, 14, H, 0.6, 0xfff1d6, 0, H / 2, 5);
  box(hall, 9, 0.06, 3.2, 0xe0453a, -1, 0.03, 0, { r: 0.02, cast: false });
  const hl = new THREE.PointLight(0xfff0d0, 40, 30, 1.6); hl.position.set(-2, 11, 0); hall.add(hl);
  // baseboards
  for (const [w, d, x, z] of [[W - 0.6, 0.3, 0, -D / 2 + 0.4], [W - 0.6, 0.3, 0, D / 2 - 0.4], [0.3, D - 0.6, W / 2 - 0.4, 0]]) box(g, w, 0.8, d, 0xffffff, x, 0.4, z, { r: 0.03, cast: false });
  // the rug
  box(g, 15, 0.08, 9.5, 0, 0, 0.04, -2.2, { r: 0.02, cast: false, matOpts: { map: K.carpetTex('#ffd34d') } });
  box(g, 13, 0.1, 7.5, 0, 0, 0.06, -2.2, { r: 0.02, cast: false, matOpts: { map: K.carpetTex('#ff8a5c') } });
  // the TV on its cabinet
  const wood = new THREE.MeshStandardMaterial({ map: K.woodTex(), color: 0xc8905a, roughness: 0.6 });
  box(g, 13, 2.4, 2.4, 0, 0, 1.2, -10.4, { r: 0.1, material: wood });
  for (const x of [-4.2, 0, 4.2]) box(g, 3.8, 1.6, 0.12, 0xb07a48, x, 1.2, -9.17, { r: 0.04 });
  box(g, 10.4, 6.0, 0.5, 0x1a1c22, 0, TVP[1], -11.3, { r: 0.12 });
  S.tvM = new THREE.MeshBasicMaterial({ map: tvTex('on'), toneMapped: false });
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(9.8, 5.4), S.tvM); scr.position.set(0, TVP[1], -11.03); g.add(scr);
  S.tv = (k) => { const t = tvTex(k); if (S.tvM.map !== t) { S.tvM.map = t; S.tvM.needsUpdate = true; } };
  box(g, 1.2, 1.4, 1.0, 0x2a2a30, -5.2, 2.4 + 0.7, -10.4, { r: 0.1 });   // a speaker
  box(g, 1.2, 1.4, 1.0, 0x2a2a30, 5.2, 2.4 + 0.7, -10.4, { r: 0.1 });
  // a plant, a floor lamp, a bookshelf, photos, the clock
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 0.8, 1.8, 16), mat(0xe0703a)); pot.position.set(-9.2, 0.9, -10.0); g.add(pot);
  for (let k = 0; k < 7; k++) { const l = box(g, 0.5, 3.4, 0.12, 0x3ecf8e, -9.2 + Math.sin(k * 2.1) * 0.6, 3.4, -10.0 + Math.cos(k * 2.1) * 0.5, { r: 0.1 }); l.rotation.set(Math.cos(k * 2.1) * 0.5, k, Math.sin(k * 2.1) * 0.5); }
  box(g, 0.3, 8.5, 0.3, 0x333333, 14.2, 4.25, -9.8, { r: 0.05 });
  const shade0 = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.4, 1.6, 16, 1, true), new THREE.MeshStandardMaterial({ color: 0xfff1c8, emissive: 0xffd890, emissiveIntensity: 0.4, side: THREE.DoubleSide }));
  shade0.position.set(14.2, 8.9, -9.8); g.add(shade0);
  K.shelf(g, -12.6, 6.4, -11.2, 5, 5, 4); K.shelf(g, -12.6, 9.0, -11.2, 5, 4, 9);
  for (const [k, x, y] of [[0, -4.2, 11.0], [1, 0, 11.6], [2, 4.2, 11.0]]) plane(g, 2.6, 2.1, frameArt(k), x, y, -11.64, 0, 0.12);
  for (const [x, y] of [[-4.2, 11.0], [0, 11.6], [4.2, 11.0]]) box(g, 2.9, 2.4, 0.12, 0xffffff, x, y, -11.72, { r: 0.04, cast: false });
  const ck = new THREE.Mesh(new THREE.CircleGeometry(1.4, 32), new THREE.MeshStandardMaterial({ map: clockTex(), roughness: 0.6 })); ck.position.set(15.66, 11.2, 4.0); ck.rotation.y = -Math.PI / 2; g.add(ck);
  // the couch (blue, chunky, three cushions), facing the TV
  const { x: cx, z: cz, w: cw, d: cd, seat } = COUCH;
  const blue = new THREE.MeshStandardMaterial({ map: K.carpetTex('#3a7bd5'), roughness: 0.95 });
  box(g, cw, seat - 0.7, cd, 0, cx, (seat - 0.7) / 2, cz, { r: 0.25, material: blue });
  S.cushions = [];
  for (const k of [-1, 0, 1]) S.cushions.push(box(scene, cw / 3 - 0.2, 0.8, cd - 1.2, 0, cx + k * cw / 3, seat - 0.4, cz - 0.4, { r: 0.3, material: blue }));
  box(g, cw, 3.6, 1.1, 0, cx, seat + 1.4, cz + cd / 2 - 0.3, { r: 0.4, material: blue });
  for (const sx of [-1, 1]) box(g, 1.2, 2.0, cd, 0, cx + sx * (cw / 2 + 0.4), seat + 0.1, cz, { r: 0.45, material: blue });
  box(g, 2.0, 1.6, 0.7, 0xffd34d, cx - cw / 2 + 1.6, seat + 1.0, cz + cd / 2 - 1.1, { r: 0.35 });   // a throw pillow
  // the armchair (pink), on the left
  S.armchair = new THREE.Group(); S.armchair.position.set(ARM.x, 0, ARM.z); S.armchair.rotation.y = ARM.ry; g.add(S.armchair);
  const pink = new THREE.MeshStandardMaterial({ map: K.carpetTex('#ff8fb0'), roughness: 0.95 });
  box(S.armchair, 4.6, ARM.seat - 0.7, 4.2, 0, 0, (ARM.seat - 0.7) / 2, 0, { r: 0.25, material: pink });
  S.armCushion = box(S.armchair, 4.0, 0.8, 3.4, 0, 0, ARM.seat - 0.4, 0.2, { r: 0.3, material: pink });
  box(S.armchair, 4.6, 3.6, 1.0, 0, 0, ARM.seat + 1.3, -1.7, { r: 0.4, material: pink });
  for (const sx of [-1, 1]) box(S.armchair, 0.9, 1.9, 4.2, 0, sx * 2.6, ARM.seat + 0.1, 0, { r: 0.4, material: pink });
  // the coffee table, a bowl of fruit
  const { x: tx, z: tz, w: tw, d: td, h: th } = TABLE;
  box(g, tw, 0.35, td, 0, tx, th, tz, { r: 0.08, material: wood });
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) box(g, 0.35, th, 0.35, 0, tx + sx * (tw / 2 - 0.4), th / 2, tz + sz * (td / 2 - 0.4), { r: 0.05, material: wood });
}

// ---------- first person: my arms (camera space), the remotes, the marker, the popcorn, my legs ----------
const remoteTex = (pink) => once('remote' + pink, () => canvasTex(128, 384, (g, w, h) => {
  g.fillStyle = pink ? '#ff6fa8' : '#262a33'; g.fillRect(0, 0, w, h);
  const btn = (x, y, r, c, draw) => { g.fillStyle = 'rgba(0,0,0,0.35)'; g.beginPath(); g.arc(x, y + 4, r, 0, 6.3); g.fill(); g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 6.3); g.fill(); g.fillStyle = '#fff'; draw(x, y); };
  // a little screen at the top that says REAL LIFE
  g.fillStyle = '#9ff3ff'; g.fillRect(16, 18, w - 32, 44); g.fillStyle = '#0b3a4a'; g.font = '900 20px Montserrat, Arial'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('REAL', w / 2, 32); g.fillText('LIFE', w / 2, 52);
  btn(64, 112, 30, '#ff3b4e', (x, y) => { g.fillRect(x - 12, y - 13, 8, 26); g.fillRect(x + 4, y - 13, 8, 26); });          // pause
  btn(36, 186, 22, '#3ecf8e', (x, y) => { g.beginPath(); g.moveTo(x - 7, y - 11); g.lineTo(x + 11, y); g.lineTo(x - 7, y + 11); g.fill(); });   // play
  btn(92, 186, 22, '#ffd34d', (x, y) => { g.fillRect(x - 11, y - 5, 7, 10); g.beginPath(); g.moveTo(x - 6, y - 5); g.lineTo(x + 3, y - 12); g.lineTo(x + 3, y + 12); g.lineTo(x - 6, y + 5); g.fill(); g.fillStyle = '#ff3b4e'; g.fillRect(x + 4, y - 2, 9, 4); });   // mute
  btn(36, 250, 22, '#2f8bff', (x, y) => { for (const dx of [-9, 1]) { g.beginPath(); g.moveTo(x + dx + 9, y - 9); g.lineTo(x + dx, y); g.lineTo(x + dx + 9, y + 9); g.fill(); } });   // rewind
  btn(92, 250, 22, '#2f8bff', (x, y) => { for (const dx of [-9, 1]) { g.beginPath(); g.moveTo(x + dx, y - 9); g.lineTo(x + dx + 9, y); g.lineTo(x + dx, y + 9); g.fill(); } });   // fast-forward
  g.fillStyle = 'rgba(255,255,255,0.16)'; for (let k = 0; k < 6; k++) { g.beginPath(); g.arc(28 + (k % 3) * 36, 310 + Math.floor(k / 3) * 34, 11, 0, 6.3); g.fill(); }
}));
// a remote: long axis along -z (the IR tip at the front), the buttons on top (+y); `S.remoteBtn` lights one button
function remote(pink = false) {
  const o = new THREE.Group();
  const body = new THREE.Mesh(rbox(0.42, 0.16, 1.26, 0.07), new THREE.MeshStandardMaterial({ color: pink ? 0xff6fa8 : 0x262a33, roughness: 0.45 })); o.add(body);
  const top = new THREE.Mesh(new THREE.PlaneGeometry(0.38, 1.14), new THREE.MeshStandardMaterial({ map: remoteTex(pink), roughness: 0.4, emissive: 0xffffff, emissiveMap: remoteTex(pink), emissiveIntensity: 0.12 }));
  top.rotation.x = -Math.PI / 2; top.position.y = 0.081; o.add(top);
  const tip = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), new THREE.MeshStandardMaterial({ color: 0xff3b4e, emissive: 0xff3b4e, emissiveIntensity: 0.6 }));
  tip.position.set(0, 0.03, -0.64); o.add(tip); o.userData.tip = tip;
  // the light on a pressed button (moved over the button pressed)
  const press = new THREE.Mesh(new THREE.CircleGeometry(0.07, 18), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, toneMapped: false, depthWrite: false }));
  press.rotation.x = -Math.PI / 2; press.position.set(0, 0.086, 0); o.add(press); o.userData.press = press;
  return o;
}
const BTN = { pause: [0, -0.2], play: [-0.085, 0.03], mute: [0.085, 0.03], rew: [-0.085, 0.22] };   // button (x, z) on the remote's top
function marker() {
  const o = new THREE.Group();
  const b = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.9, 14), mat(0xf4f4f4)); b.rotation.x = Math.PI / 2; o.add(b);
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.078, 0.24, 14), mat(0x1a1a1a)); band.rotation.x = Math.PI / 2; band.position.z = 0.2; o.add(band);
  const nib = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.18, 12), mat(0x111111)); nib.rotation.x = -Math.PI / 2; nib.position.z = -0.54; o.add(nib);
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.3, 14), mat(0x1a1a1a)); cap.rotation.x = Math.PI / 2; cap.position.z = -0.52; o.add(cap); o.userData.cap = cap;
  return o;
}
function popcorn() {
  const o = new THREE.Group();
  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.42, 0.5, 20, 1, true), new THREE.MeshStandardMaterial({ map: stripeTex('#e0453a', '#ffffff'), roughness: 0.6, side: THREE.DoubleSide }));
  o.add(bowl);
  const r = rng(5);
  for (let k = 0; k < 26; k++) { const p = new THREE.Mesh(geo('pop', () => new THREE.IcosahedronGeometry(0.11, 0)), mat(0xfff4d6)); const a = r() * 6.3, d = r() * 0.5; p.position.set(Math.cos(a) * d, 0.22 + r() * 0.18 - d * 0.2, Math.sin(a) * d); p.rotation.set(r() * 3, r() * 3, 0); o.add(p); }
  return o;
}
function hairbrush() {
  const o = new THREE.Group();
  box(o, 0.22, 0.9, 0.22, 0xff5c8a, 0, -0.1, 0, { r: 0.08 });
  const h = new THREE.Mesh(new THREE.SphereGeometry(0.34, 16, 12), mat(0xff5c8a)); h.scale.set(1, 1.2, 0.55); h.position.y = 0.55; o.add(h);
  const bristle = new THREE.Mesh(new THREE.SphereGeometry(0.3, 14, 10), mat(0x2a2a30)); bristle.scale.set(1, 1.15, 0.4); bristle.position.set(0, 0.55, 0.12); o.add(bristle);
  return o;
}
// the mustache I draw on Chloe: a marker-drawn curly mustache, revealed stroke by stroke (k 0..1)
const stacheTex = (k) => once('stache' + k, () => canvasTex(512, 200, (g, w, h) => {
  g.clearRect(0, 0, w, h);
  g.strokeStyle = '#141414'; g.lineCap = 'round'; g.lineJoin = 'round'; g.lineWidth = 34;
  const side = (sx) => {
    const a = [];
    for (let i = 0; i <= 30; i++) { const u = i / 30; a.push([256 + sx * (12 + u * 150), 86 + Math.sin(u * Math.PI) * 24 - u * 8]); }
    const cx = 256 + sx * 162, cy = 52, r = 26;
    for (let i = 1; i <= 26; i++) { const u = i / 26, ang = Math.PI / 2 - u * Math.PI * 1.55; a.push([cx + sx * r * Math.cos(ang), cy + r * Math.sin(ang)]); }
    return a;
  };
  const L = side(-1), R = side(1);
  const n = Math.round(k * (L.length + R.length));
  const draw = (P, m) => { if (m < 2) return; g.beginPath(); g.moveTo(...P[0]); for (let i = 1; i < m; i++) g.lineTo(...P[i]); g.stroke(); };
  draw(L, Math.min(n, L.length)); draw(R, Math.max(0, n - L.length));
}));

function firstPerson(scene, S) {
  const fp = new THREE.Group(); scene.add(fp); S.fp = fp;
  const sleeve = new THREE.MeshStandardMaterial({ color: MESLEEVE, roughness: 0.8 }), skin = new THREE.MeshStandardMaterial({ color: MESKIN, roughness: 0.6 });
  const arm = (sx) => {
    const a = new THREE.Group(); fp.add(a);
    const s = new THREE.Mesh(rbox(0.36, 0.36, 1.7, 0.09), sleeve); s.position.z = -0.85; a.add(s);
    const cuff = new THREE.Mesh(rbox(0.39, 0.39, 0.12, 0.04), mat(0xffffff)); cuff.position.z = -1.66; a.add(cuff);
    const hnd = new THREE.Group(); hnd.position.z = -1.88; a.add(hnd);
    const hm = new THREE.Mesh(rbox(0.34, 0.34, 0.34, 0.1), skin); hnd.add(hm);
    const thumb = new THREE.Mesh(rbox(0.11, 0.11, 0.2, 0.04), skin); thumb.position.set(-sx * 0.16, 0.13, -0.09); hnd.add(thumb); a.userData.thumb = thumb;
    a.userData.hand = hnd; a.castShadow = false;
    return a;
  };
  S.armR = arm(1); S.armL = arm(-1);
  S.remote = remote(false); S.armR.userData.hand.add(S.remote); S.remote.position.set(0, 0.2, -0.2); S.remote.scale.setScalar(0.7);
  S.remoteL = remote(false); S.armL.userData.hand.add(S.remoteL); S.remoteL.position.set(0, 0.2, -0.2); S.remoteL.scale.setScalar(0.7);
  S.markerR = marker(); S.armR.userData.hand.add(S.markerR); S.markerR.position.set(0, 0.08, -0.3); S.markerR.scale.setScalar(0.75);
  S.popcorn = popcorn(); S.armL.userData.hand.add(S.popcorn); S.popcorn.position.set(0.05, 0.28, -0.15); S.popcorn.scale.setScalar(0.8);
  // place an arm: from a shoulder point (camera space), pointing along (pitch up, yaw left) with the hand `ext` out
  S.arm = (a, on, sh = [0.8, -1.0, 0.3], pitch = 0.2, yaw = 0, roll = 0, ext = 1) => {
    a.visible = on; if (!on) return;
    a.position.set(...sh); a.rotation.set(pitch, yaw, roll, 'YXZ'); a.scale.set(1, 1, ext);
    a.userData.hand.scale.set(1, 1, 1 / ext);
  };
  // press a button: lights it, dips the thumb
  S.press = (rm, btn, k) => { const p = rm.userData.press; const [bx, bz] = BTN[btn] || BTN.pause; p.position.set(bx, 0.086, bz); p.material.opacity = clamp(k) * 0.9; p.scale.setScalar(1 + clamp(k) * 0.6); };
  S.fpSync = (C) => { C.updateMatrixWorld(true); fp.position.copy(C.position); fp.quaternion.copy(C.quaternion); };
  // my legs (world space): from the couch out onto the coffee table, the sneakers up
  const legs = new THREE.Group(); scene.add(legs); S.myLegs = legs; legs.visible = false;
  const jean = new THREE.MeshStandardMaterial({ color: 0x2a3a5a, roughness: 0.85 });
  for (const sx of [-1, 1]) {
    const L = new THREE.Group(); L.position.set(sx * 0.55, 0, 0); legs.add(L);
    const thigh = new THREE.Mesh(rbox(0.9, 0.9, 4.6, 0.15), jean); thigh.position.z = -2.3; L.add(thigh);
    const shoe = new THREE.Mesh(rbox(0.95, 1.1, 1.3, 0.25), mat(0xffffff)); shoe.position.set(0, 0.25, -4.9); L.add(shoe);
    const sole = new THREE.Mesh(rbox(0.98, 0.3, 1.34, 0.1), mat(0xe0453a)); sole.position.set(0, -0.28, -4.9); L.add(sole);
  }
  S.stache = new THREE.Mesh(new THREE.PlaneGeometry(1.08, 0.42), new THREE.MeshBasicMaterial({ map: stacheTex(0), transparent: true, depthWrite: false, alphaTest: 0.05 }));
  S.setStache = (k) => { const q = Math.round(clamp(k) * 16) / 16; const t = stacheTex(q); if (S.stache.material.map !== t) { S.stache.material.map = t; S.stache.material.needsUpdate = true; } S.stache.visible = q > 0; };
}

export function makeLiving() {
  const scene = new THREE.Scene();
  const S = { scene, chars: {} };
  scene.background = new THREE.Color(0x2a2620);
  indoorLights(scene, S, { hemi: 1.15, sun: 1.4 });
  livingRoom(scene, S);
  cast(scene, S, [['chloe', CHLOE], ['mom', MOMP]]);
  S.dog = S.pet(new Pet(PUP));
  firstPerson(scene, S);
  S.brush = S.hold(S.chloe, hairbrush(), 'R', [0, -2.15, 0.3], [0.2, 0, 0]);
  S.pinkRemote = S.hold(S.chloe, remote(true), 'R', [0, -2.2, 0.3], [-1.5, 0, 0]);
  S.pinkSeat = remote(true); S.pinkSeat.visible = false; scene.add(S.pinkSeat); S.props.push(S.pinkSeat);
  S.couchRemote = remote(false); S.couchRemote.visible = false; scene.add(S.couchRemote); S.props.push(S.couchRemote);
  S.markerC = S.hold(S.chloe, marker(), 'R', [0, -2.2, 0.3], [-1.5, 0, 0]);
  S.mug = S.hold(S.mom, (() => { const o = new THREE.Group(); const c = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.3, 0.7, 14), mat(0xffd34d)); o.add(c); return o; })(), 'R', [0, -2.1, 0.45], [0, 0, 0]);
  S.chloe.head.add(S.stache); S.stache.position.set(0, 0.4, 0.625); S.stache.visible = false;
  fxInto(scene, S);
  S.say = bubbles(scene, 4);
  S.light(0, 0, 30, 40);
  S.tick = () => {};
  S.reset = () => {
    S.hideCast(); S.fxClear(); S.say.clear?.();
    for (const a of [S.armR, S.armL]) a.visible = false;
    for (const o of [S.remote, S.remoteL, S.markerR, S.popcorn]) o.visible = false;
    S.press(S.remote, 'pause', 0); S.press(S.remoteL, 'pause', 0);
    S.myLegs.visible = false; S.setStache(0); S.stache.visible = false;
    S.markerR.userData.cap.visible = true;
    S.cushions.forEach((c) => { c.position.y = COUCH.seat - 0.4; c.rotation.set(0, 0, 0); });
    S.tv('on');
  };
  return S;
}
