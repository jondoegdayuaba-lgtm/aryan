// Sets for "Explained #9: Why do we yawn?".
// The sunny kitchen from #5 at breakfast (the table with cereal bowls, milk, juice and toast, the counter, the fridge)
// with Max, his big sister Lily, their dad and the family dog, Pepper; and far away the other places: a little science lab
// (a man breathing extra oxygen from a green tank through a mask, a scientist with a clipboard, a yawn counter on the
// wall); the "zoom in" diorama, a giant see-through head on a glowing grid (the brain inside with a little face, a jaw
// that drops open for the yawn, cool air flowing in, two blood vessels with blood cells rushing up the neck, a cartoon
// desk fan blowing on the brain, a thermometer that drops from hot to cool); a wall of nine video-call tiles where a
// yawn spreads from face to face; Max's bedroom at night; and a sunny running track with a start line.
import * as THREE from 'three';
import { box, mat, geo, canvasTex, rng, clamp, lerp, rbox, glowSprite } from '/src/lib.js';
import { Character } from '/src/char.js';
import { Pet } from '/src/animals.js';
import * as K from '/src/kit.js';

export const TABLE = [7.6, 3.6];    // the breakfast table (top at y 3.3)
export const TTOP = 3.3;
export const FRIDGE = [-11.2, -7.6];
export const SEATS = { max: [6.1, 0.9], lily: [9.1, 0.9] };  // the kids' chairs (they face +z)
export const DADP = [7.6, -5.8];     // Dad stands at the counter behind them, facing +z
export const DOGP = [7.6, 8.6];      // Pepper's bed on the rug in front of the table      // Pepper's spot on the floor by the table
export const LAB = [0, -2600];
export const HEAD = [400, -2600];    // the giant head (head centre at y 19)
export const GRID = [800, -2600];    // the wall of video-call tiles
export const BED = [0, 700];         // Max's bedroom
export const RACE = [700, 700];      // the running track

const LOOK = {
  dad: { roblox: true, skin: 0xe8b894, hair: 0x5a3a24, hairStyle: 'short', beard: 0x5a3a24, shirt: 0x3a7ad9, tee: true,
    pants: 0x34405e, jeans: true, sneakers: 0x2a2a2a, sole: 0xffffff, scale: 1.0 },
  lily: { roblox: true, skin: 0xf3c9a6, hair: 0xd9572b, hairStyle: 'pigtails', shirt: 0x58c8f0, tee: true, pants: 0x6a4ad9,
    sneakers: 0xffffff, sole: 0xff5a8a, scale: 0.74 },
  max: { roblox: true, skin: 0xf3c9a6, hair: 0xd9572b, hairStyle: 'messy', shirt: 0xffd34d, tee: true, pants: 0x3a7a4a,
    sneakers: 0xffffff, sole: 0x2a2a2a, scale: 0.62 },
  maxPJ: { roblox: true, skin: 0xf3c9a6, hair: 0xd9572b, hairStyle: 'messy', shirt: 0x7ab0ff, pants: 0x7ab0ff, buttons: 0xffffff,
    slippers: 0xffffff, scale: 0.62 },
  maxRun: { roblox: true, skin: 0xf3c9a6, hair: 0xd9572b, hairStyle: 'messy', shirt: 0xe0453a, tee: true, pants: 0x2a2a3a,
    sneakers: 0xffffff, sole: 0xe0453a, hat: 'headband', hatColor: 0xffffff, scale: 0.62 },
  man: { roblox: true, skin: 0xc68a5a, hair: 0x2a1a12, hairStyle: 'short', shirt: 0xff8a3a, tee: true, pants: 0x34405e,
    jeans: true, sneakers: 0x2a2a2a, sole: 0x2a2a2a, scale: 0.95 },
  doc: { roblox: true, skin: 0x8a5a3a, hair: 0x1f1a18, hairStyle: 'short', shirt: 0x6ac8ff, jacket: 0xffffff, pants: 0x3a3a48,
    sneakers: 0x2a2a2a, sole: 0xffffff, glasses: 0x2a2a2a, scale: 1.0 },
  // the video call
  g1: { roblox: true, skin: 0x9c6a45, hair: 0x1f1a18, hairStyle: 'curly', shirt: 0x3ecf8e, tee: true, scale: 0.8 },
  g2: { roblox: true, skin: 0xf3c9a6, hair: 0xf0d060, hairStyle: 'long', shirt: 0xff6f91, tee: true, scale: 0.8 },
  g3: { roblox: true, skin: 0xe0b08a, hair: 0x6a4a2a, hairStyle: 'spiky', shirt: 0x8e5ad0, tee: true, hat: 'cap', hatColor: 0x2f8fd6, scale: 0.8 },
  g4: { roblox: true, skin: 0xc68a5a, hair: 0xdcdcdc, hairStyle: 'bun', shirt: 0xd9303d, tee: true, glasses: 0x2a2a2a, scale: 0.8 },
  g5: { roblox: true, skin: 0xf3c9a6, hair: 0x5a3a24, hairStyle: 'ponytail', shirt: 0xffd34d, tee: true, scale: 0.8 },
  g6: { roblox: true, skin: 0x6a4a32, hair: 0x1f1a18, hairStyle: 'short', shirt: 0x2f5d8a, tee: true, beard: 0x1f1a18, scale: 0.8 },
};

const gradTex = (top, bottom) => canvasTex(16, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, top); gr.addColorStop(1, bottom); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
const backdrop = (g, r, top, bottom) => {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 48, 24), new THREE.MeshBasicMaterial({ map: gradTex(top, bottom), side: THREE.BackSide, fog: false }));
  g.add(m); return m;
};
const GLOW = glowSprite();
const sprite = (parent, map, color = 0xffffff, additive = false, opacity = 0) => {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, color, transparent: true, opacity, depthWrite: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending }));
  parent.add(s); return s;
};
// a speech bubble with a word in it
const bubbleTex = (text, bg = '#ffffff', fg = '#1a1a2a', px = 92, W = 320) => { const t = canvasTex(W, 220, (g, w, h) => {
  g.clearRect(0, 0, w, h);
  g.fillStyle = bg; g.strokeStyle = '#1a1a2a'; g.lineWidth = 10;
  g.beginPath(); g.roundRect(14, 14, w - 28, h - 70, 46); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(w * 0.42, h - 60); g.lineTo(w * 0.36, h - 14); g.lineTo(w * 0.56, h - 60); g.closePath(); g.fill();
  g.beginPath(); g.moveTo(w * 0.42, h - 58); g.lineTo(w * 0.36, h - 14); g.lineTo(w * 0.56, h - 58); g.stroke();
  g.fillStyle = bg; g.fillRect(w * 0.4, h - 66, w * 0.18, 12);
  g.fillStyle = fg; g.font = `900 ${px}px Montserrat, 'Noto Color Emoji'`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, w / 2, (h - 56) / 2 + 10);
}); t.userData = { aspect: 220 / W, wide: W / 320 }; return t; };
const easeBack = (k) => { const c = 1.9; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
const gridTex = () => canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#0d1d3a'; g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(90,200,255,0.35)'; g.lineWidth = 2;
  for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * 32, 0); g.lineTo(i * 32, h); g.stroke(); g.beginPath(); g.moveTo(0, i * 32); g.lineTo(w, i * 32); g.stroke(); }
}, { repeat: [14, 14] });
const brainTex = () => canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#ffa8c4'; g.fillRect(0, 0, w, h);
  const r = rng(11); g.strokeStyle = 'rgba(200,70,120,0.55)'; g.lineWidth = 5; g.lineCap = 'round';
  for (let k = 0; k < 34; k++) { let x = r() * w, y = r() * h; g.beginPath(); g.moveTo(x, y); for (let j = 0; j < 5; j++) { x += (r() - 0.5) * 50; y += (r() - 0.5) * 50; g.quadraticCurveTo(x + (r() - 0.5) * 30, y + (r() - 0.5) * 30, x, y); } g.stroke(); }
});
const signTex = (lines, bg, fg, w = 512, h = 256, px = 80) => canvasTex(w, h, (g) => {
  g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = fg; g.font = `900 ${px}px Montserrat, 'Noto Color Emoji'`; g.textAlign = 'center'; g.textBaseline = 'middle';
  lines.forEach((t, i) => g.fillText(t, w / 2, h / 2 + (i - (lines.length - 1) / 2) * px * 1.1 + 4));
});
// the brain's little face: 'sleepy' (heavy lids, a Zzz), 'hot' (frazzled, sweat), 'awake' (wide eyes, a grin)
const brainFace = (kind) => canvasTex(256, 160, (g, w, h) => {
  g.clearRect(0, 0, w, h); g.lineCap = 'round'; g.strokeStyle = '#3a1020'; g.fillStyle = '#3a1020';
  const eye = (x, open) => {
    if (open > 0.5) { g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(x, 70, 26, 30, 0, 0, 6.3); g.fill(); g.lineWidth = 6; g.stroke(); g.fillStyle = '#3a1020'; g.beginPath(); g.arc(x, 76, 13, 0, 6.3); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x - 5, 70, 4, 0, 6.3); g.fill(); }
    else { g.lineWidth = 8; g.beginPath(); g.arc(x, 66, 22, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke(); g.beginPath(); g.moveTo(x - 24, 60); g.lineTo(x + 24, 60); g.stroke(); }
  };
  if (kind === 'sleepy') { eye(84, 0); eye(172, 0); g.lineWidth = 7; g.beginPath(); g.ellipse(128, 128, 16, 10, 0, 0, 6.3); g.stroke(); }
  if (kind === 'hot') { eye(84, 1); eye(172, 1); g.lineWidth = 7; g.beginPath(); g.moveTo(100, 132); for (let k = 0; k < 6; k++) g.lineTo(108 + k * 9, 124 + (k % 2) * 14); g.stroke();
    g.fillStyle = '#6ac8ff'; g.beginPath(); g.moveTo(222, 30); g.quadraticCurveTo(238, 58, 222, 66); g.quadraticCurveTo(206, 58, 222, 30); g.fill(); }
  if (kind === 'awake') { eye(84, 1); eye(172, 1); g.lineWidth = 8; g.beginPath(); g.arc(128, 104, 34, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke(); }
});
const BFACE = {};
// the giant head's face (on the front of the see-through head): eyes and brows, open or squeezed shut for the yawn
const headFace = (shut) => canvasTex(512, 256, (g, w, h) => {
  g.clearRect(0, 0, w, h); g.lineCap = 'round'; g.strokeStyle = '#1a1a1a';
  for (const x of [150, 362]) {
    if (!shut) { g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(x, 130, 46, 54, 0, 0, 6.3); g.fill(); g.lineWidth = 10; g.stroke(); g.fillStyle = '#1a1a1a'; g.beginPath(); g.arc(x, 140, 24, 0, 6.3); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x - 8, 130, 7, 0, 6.3); g.fill(); }
    else { g.lineWidth = 14; g.beginPath(); g.moveTo(x - 46, 120); g.lineTo(x + 46, 150); g.moveTo(x - 46, 160); g.lineTo(x + 46, 150); g.stroke(); }
    g.lineWidth = 14; g.beginPath(); g.moveTo(x - 46, shut ? 70 : 52); g.lineTo(x + 46, shut ? 78 : 50); g.stroke();
  }
});
const bookTex = (word) => canvasTex(512, 320, (g, w, h) => {
  g.fillStyle = '#fffaf0'; g.fillRect(0, 0, w, h); g.fillStyle = '#e8dcc4'; g.fillRect(w / 2 - 3, 0, 6, h);
  g.fillStyle = 'rgba(60,60,80,0.45)';
  for (let side = 0; side < 2; side++) for (let k = 0; k < 9; k++) g.fillRect(24 + side * 262, 30 + k * 30, 200 - ((k * 37) % 60), 8);
  if (word) { g.fillStyle = '#1a1a2a'; g.font = '900 96px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fffaf0'; g.fillRect(262, 100, 236, 130); g.fillStyle = '#2a2a3a'; g.fillText(word, 380, 168); }
});

export function makeHome() {
  const scene = new THREE.Scene();
  const S = { scene, chars: {} };
  Object.assign(S, K.daylight(scene, { top: 0x3f8fe0, bottom: 0xcfe8ff, fog: 0xd6ebfb, near: 200, far: 1600, sun: 1.5, hemi: 1.2, shadow: 30 }));
  S.sun.color.setHex(0xfff0dc);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000), mat(0x6cc04a, { roughness: 0.95 })); ground.rotation.x = -Math.PI / 2; ground.position.y = -0.45; scene.add(ground);
  kitchen(scene, S);

  const mk = (k, look) => { const c = new Character(look); c.root.visible = false; scene.add(c.root); S.chars[k] = c; return c; };
  for (const k of Object.keys(LOOK)) S[k] = mk(k, LOOK[k]);
  S.dog = new Pet({ kind: 'dog', fur: 0x9a6a3e, belly: 0xf4e2c8, ear: 0x5a3a24, collar: 0x2f8fd6, tag: 0xf5c542, scale: 0.52 });
  S.dog.root.visible = false; scene.add(S.dog.root);
  S.dog2 = new Pet({ kind: 'dog', fur: 0x9a6a3e, belly: 0xf4e2c8, ear: 0x5a3a24, collar: 0x2f8fd6, tag: 0xf5c542, scale: 0.52 });
  S.dog2.root.visible = false; scene.add(S.dog2.root);
  // a book (held open in two hands): S.book(c, word)
  S.bookG = new THREE.Group(); scene.add(S.bookG);
  const pageM = new THREE.MeshStandardMaterial({ map: bookTex(null), roughness: 0.8 }), pageY = new THREE.MeshStandardMaterial({ map: bookTex('YAWN'), roughness: 0.8 });
  box(S.bookG, 2.5, 1.6, 0.1, 0x2f5d8a, 0, 0, -0.06, { r: 0.04 });
  S.bookPage = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.5), pageM); S.bookPage.position.z = 0.01; S.bookG.add(S.bookPage);
  S.book = (word) => { S.bookPage.material = word ? pageY : pageM; };
  // hold the book in front of a character, open towards its face: S.holdBook(c, fwd, up, tilt)
  S.holdBook = (c, fwd = 1.6, up = 2.9, tilt = -0.55) => { S.bookG.visible = true; c.root.updateMatrixWorld(true);
    const v = new THREE.Vector3(0, up, fwd); c.root.localToWorld(v); S.bookG.position.copy(v); S.bookG.rotation.set(0, c.root.rotation.y + Math.PI, 0); S.bookG.rotateX(tilt); S.bookG.scale.setScalar(c.root.scale.x * 1.6); };
  // speech bubbles
  const BT = { 'HHAAAH!': bubbleTex('HHAAAH!', '#ffffff', '#3a5aff', 64, 420), '?': bubbleTex('?', '#ffffff', '#3a5aff', 130), 'NOPE.': bubbleTex('NOPE.', '#ffe11f', '#1a1a2a', 84),
    'haah...': bubbleTex('haah...', '#ffffff', '#7a7a8a', 72), 'YAWN': bubbleTex('YAWN', '#ffffff', '#3a7ad9', 84), 'Z z z': bubbleTex('Z z z', '#ffffff', '#5a4ad9', 84), '!': bubbleTex('!', '#ffe11f', '#e0453a', 130),
    'GO!': bubbleTex('GO!', '#ffe11f', '#e0453a', 100) };
  const bubs = Array.from({ length: 4 }, () => { const s = sprite(scene, BT['?'], 0xd8d8d8, false, 0); s.renderOrder = 9; s.material.depthTest = false; return s; });
  S.say = (i, text, pos, k, size = 1.6, op = 1) => {
    const s = bubs[i]; s.visible = k > 0.01 && op > 0.01; if (!s.visible) return;
    if (s.material.map !== BT[text]) { s.material.map = BT[text]; s.material.needsUpdate = true; }
    const pop = k < 1 ? easeBack(k) : 1, ud = BT[text].userData; s.scale.set(size * pop * ud.wide, size * pop * ud.wide * ud.aspect, 1); s.position.copy(pos); s.material.opacity = clamp(k * 3) * op;
  };
  S.sayOff = () => { for (let i = 0; i < bubs.length; i++) bubs[i].visible = false; };

  makeLab(scene, S);
  makeHead(scene, S);
  makeGrid(scene, S);
  makeBed(scene, S);
  makeRace(scene, S);

  const SUN0 = S.sun.intensity, HEMI0 = S.hemi.intensity;
  S.light = (m = 'day') => {
    S.sun.intensity = m === 'day' ? SUN0 : m === 'night' ? 0.0 : 0.12; S.hemi.intensity = m === 'day' ? HEMI0 : m === 'night' ? 0.18 : 0.35;
    S.bedLamp.intensity = m === 'night' ? 70 : 0; S.moonFill.intensity = m === 'night' ? 40 : 0;
  };
  S.put = (c, x, z, ry, pose = {}, face = 'neutral', y = 0) => { c.root.visible = true; c.at(x, y, z, ry); c.pose(pose); if (face) c.setFace(face); return c; };
  S.pet = (d, x, z, ry, pose = {}, face = 'happy', y = 0) => { d.root.visible = true; d.at(x, y, z, ry); d.pose(pose); d.setFace(face); return d; };
  S.hand = (c, right = true, along = 1.85) => { c.root.updateMatrixWorld(true); const v = new THREE.Vector3(0, -along, 0.12); (right ? c.shR : c.shL).localToWorld(v); return v; };
  S.headPos = (c, up = 0.8) => { c.root.updateMatrixWorld(true); const v = new THREE.Vector3(0, up, 0); c.head.localToWorld(v); return v; };
  // a yawn: k 0..1 (0 = none, 1 = the widest moment); stretch adds arms up
  S.yawnPose = (k, stretch = false, base = {}) => {
    const p = { ...base, head: [-(0.42 * k), 0, 0], lean: (base.lean || 0) - 0.08 * k };
    if (stretch) { p.armL = [lerp(-0.25, -2.9, k), 0, lerp(0.1, -0.35, k)]; p.armR = [lerp(-0.25, -2.9, k), 0, lerp(-0.1, 0.35, k)]; }
    return p;
  };
  S.yawnFace = (k, rest = 'neutral') => (k > 0.35 ? 'yawn' : k > 0.12 ? 'sleepy' : rest);
  // hearts floating up between two points: S.hearts(k, T, a, b)
  const heartTex = canvasTex(128, 128, (g) => { g.fillStyle = '#ff4a7a'; g.beginPath(); g.moveTo(64, 110); g.bezierCurveTo(10, 70, 10, 20, 44, 20); g.bezierCurveTo(56, 20, 64, 30, 64, 40); g.bezierCurveTo(64, 30, 72, 20, 84, 20); g.bezierCurveTo(118, 20, 118, 70, 64, 110); g.fill(); });
  const HS = Array.from({ length: 8 }, () => sprite(scene, heartTex, 0xffffff, false, 0));
  S.hearts = (k, T = 0, a = null, b = null) => HS.forEach((s, i) => {
    if (!k || !a) { s.visible = false; return; }
    const f = ((T * 0.45 + i / HS.length) % 1); s.visible = true;
    s.position.set(lerp(a.x, b.x, (i % 4) / 3) + Math.sin(T * 2 + i) * 0.2, lerp(a.y, b.y, (i % 4) / 3) + f * 1.8, lerp(a.z, b.z, (i % 4) / 3));
    const sc = 0.55 + 0.25 * Math.sin(i); s.scale.set(sc, sc, 1); s.material.opacity = k * Math.sin(f * Math.PI);
  });
  // sound rings (for "hearing one"): S.rings(k, T, at)
  const ringTex = canvasTex(128, 128, (g) => { g.strokeStyle = '#ffffff'; g.lineWidth = 8; g.beginPath(); g.arc(64, 64, 52, -0.9, 0.9); g.stroke(); });
  const RS = Array.from({ length: 3 }, () => sprite(scene, ringTex, 0xbfe6ff, false, 0));
  S.rings = (k, T = 0, at = null, ry = 0) => RS.forEach((s, i) => {
    if (!k || !at) { s.visible = false; return; }
    const f = (T * 1.2 + i / 3) % 1; s.visible = true; s.position.set(at.x + f * 1.6 * Math.cos(ry), at.y, at.z + f * 1.6 * Math.sin(ry));
    const sc = 0.6 + f * 1.4; s.scale.set(sc, sc, 1); s.material.opacity = k * (1 - f); s.material.rotation = ry;
  });
  S.burst = K.sparkle(scene, 0xfff0a0);
  // little O2 bubbles that drift in towards a point: S.o2(k, T, to, spread)
  const o2Tex = canvasTex(128, 128, (g) => { g.fillStyle = 'rgba(160,225,255,0.92)'; g.beginPath(); g.arc(64, 64, 58, 0, 6.3); g.fill(); g.lineWidth = 6; g.strokeStyle = '#ffffff'; g.stroke();
    g.fillStyle = '#1f6aa8'; g.font = '900 52px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('O₂', 64, 68); });
  const OS = Array.from({ length: 14 }, () => { const s = sprite(scene, o2Tex, 0xffffff, false, 0); s.renderOrder = 8; return s; });
  S.o2 = (k, T = 0, to = null, spread = 2.4, size = 0.5) => OS.forEach((s, i) => {
    if (!k || !to) { s.visible = false; return; }
    const f = (T * 0.55 + i / OS.length) % 1, a = i * 2.39996; s.visible = true;
    const r = spread * (1 - f);
    s.position.set(to.x + Math.cos(a) * r, to.y + Math.sin(a) * r * 0.7 + 0.2, to.z + 0.6 + (1 - f) * 0.8);
    const sc = size * (0.6 + 0.4 * (1 - f)); s.scale.set(sc, sc, 1); s.material.opacity = k * Math.min(1, f * 4) * (1 - Math.pow(f, 4));
  });
  S.places = { lab: S.labG, head: S.head.X, grid: S.gridG, bed: S.bedG, race: S.raceG };
  S.show = (where) => { for (const [k, g] of Object.entries(S.places)) g.visible = k === where; };
  S.reset = () => {
    for (const c of Object.values(S.chars)) c.root.visible = false;
    S.dog.root.visible = false; S.dog2.root.visible = false; S.bookG.visible = false; S.book(null); S.sayOff();
    for (const c of Object.values(S.chars)) c.root.rotation.set(0, 0, 0);
    S.mask.visible = false; S.hose.visible = false; S.hearts(0); S.rings(0); S.o2(0); S.burst([0, 0, 0], 1, 0);
    for (const c of Object.values(S.chars)) { c.hipL.visible = true; c.hipR.visible = true; }
    S.head.reset(); S.gridReset(); S.yawnCount(0);
    S.sunAt(0, 0); S.light('day');
  };
  S.reset();
  return S;
}

// ---------- the kitchen, at breakfast ----------
function kitchen(scene, S) {
  const W = 28, D = 22, H = 14;
  K.room(scene, 0, 0, { W, D, H, wall: 0xfff4dc, floor: 'wood', window: true, wallpaper: '#fff4dc' });
  const cy = 3.4;
  box(scene, W - 1.2, cy - 0.2, 2.8, 0x4cb8a8, 0, (cy - 0.2) / 2, -D / 2 + 1.7, { r: 0.08 });
  box(scene, W - 1.0, 0.3, 3.0, 0xf4f1ea, 0, cy - 0.05, -D / 2 + 1.7, { r: 0.05 });
  for (let k = -6; k <= 6; k++) box(scene, 0.06, 2.4, 0.06, 0x3a9a8a, k * 2.0, 1.6, -D / 2 + 3.12, { r: 0.02 });
  for (let k = -6; k <= 5; k++) box(scene, 0.5, 0.12, 0.12, 0xd0d6dc, k * 2.0 + 1.0, 2.7, -D / 2 + 3.18, { r: 0.05, matOpts: { metalness: 0.7, roughness: 0.3 } });
  box(scene, 4.4, 0.2, 2.2, 0xb0bac4, W * 0.22, cy + 0.02, -D / 2 + 1.7, { r: 0.08, matOpts: { metalness: 0.6, roughness: 0.25 } });
  box(scene, 0.25, 1.4, 0.25, 0xd0d6dc, W * 0.22, cy + 0.7, -D / 2 + 0.7, { r: 0.1, matOpts: { metalness: 0.8, roughness: 0.2 } });
  box(scene, 4.6, 0.2, 2.6, 0x2a2a2e, -3.5, cy + 0.12, -D / 2 + 1.7, { r: 0.05 });
  { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.85, 1.1, 24), mat(0xe0453a, { roughness: 0.35 })); p.position.set(-4.6, cy + 0.8, -9.0); p.castShadow = true; scene.add(p); }
  for (const x of [-10, -6, 1.5, 11]) box(scene, 3.6, 3.2, 1.6, 0x4cb8a8, x, 10.6, -D / 2 + 1.1, { r: 0.08 });
  const sb = new THREE.Mesh(new THREE.PlaneGeometry(W - 1.2, 3.6), new THREE.MeshStandardMaterial({ map: canvasTex(256, 64, (g, w, h) => { for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? '#ffffff' : '#ffe08a'; g.fillRect(i * 16, 0, 16, h); } }, { repeat: [6, 1] }), roughness: 0.4 }));
  sb.position.set(0, cy + 1.9, -D / 2 + 0.32); scene.add(sb);
  // a toaster and a coffee pot on the counter
  box(scene, 1.8, 1.3, 1.1, 0xd0d6dc, 4.2, cy + 0.8, -9.4, { r: 0.25, matOpts: { metalness: 0.6, roughness: 0.25 } });
  { const cp = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.65, 1.5, 18), mat(0x2a2a2e, { roughness: 0.3 })); cp.position.set(-0.6, cy + 0.9, -9.2); scene.add(cp); }
  // the fridge
  const [fx, fz] = FRIDGE;
  box(scene, 4.4, 9.4, 3.6, 0xdde4ea, fx, 4.7, fz, { r: 0.18 });
  box(scene, 0.25, 3.0, 0.3, 0xb0bac4, fx + 1.7, 5.4, fz + 1.9, { r: 0.1, matOpts: { metalness: 0.7, roughness: 0.25 } });
  for (const [x, y, c] of [[0.4, 7.6, 0xffd34d], [-0.8, 6.8, 0xff5a8a], [-0.2, 3.0, 0x4ab0ff]]) box(scene, 0.5, 0.5, 0.1, c, fx + x, y, fz + 1.85, { r: 0.1 });
  // the breakfast table: a cloth, cereal bowls with spoons, milk, juice, toast; three chairs; the rug
  K.table(scene, TABLE[0], TABLE[1], { W: 8, D: 5, H: 3.0, color: 0x9a6a43, cloth: 0xfff0f4 });
  const top = TTOP;
  const cer = rng(5);
  // a cereal bowl, a spoon and a glass of juice in front of each kid (close to the table's near edge, below their chins)
  for (const kx of [SEATS.max[0], SEATS.lily[0]]) {
    const bz = 1.75;
    const bw = new THREE.Mesh(new THREE.SphereGeometry(0.55, 24, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), mat(0xffffff, { roughness: 0.3, side: THREE.DoubleSide })); bw.position.set(kx, top + 0.53, bz); scene.add(bw);
    const milk = new THREE.Mesh(new THREE.CircleGeometry(0.5, 24), mat(0xfdfdf8)); milk.rotation.x = -Math.PI / 2; milk.position.set(kx, top + 0.42, bz); scene.add(milk);
    for (let k = 0; k < 11; k++) { const a = cer() * 6.3, r = cer() * 0.4; box(scene, 0.13, 0.07, 0.13, [0xffc43d, 0xff7a3a, 0xff5a8a][k % 3], kx + Math.cos(a) * r, top + 0.46, bz + Math.sin(a) * r, { r: 0.04 }); }
    box(scene, 0.1, 0.07, 1.1, 0xd0d6dc, kx + 0.42, top + 0.56, bz + 0.15, { r: 0.03, matOpts: { metalness: 0.8, roughness: 0.2 } }).rotation.x = -0.5;
    const gl = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.22, 0.75, 16), new THREE.MeshStandardMaterial({ color: 0xffa020, roughness: 0.1, transparent: true, opacity: 0.85 })); gl.position.set(kx - 1.05, top + 0.38, 1.85); scene.add(gl);
  }
  // the milk carton and the toast down at Dad's end
  box(scene, 0.8, 1.7, 0.8, 0xffffff, TABLE[0] + 2.4, top + 0.85, TABLE[1] + 1.4, { r: 0.08 });
  box(scene, 0.82, 0.45, 0.82, 0x2f8fd6, TABLE[0] + 2.4, top + 1.1, TABLE[1] + 1.4, { r: 0.06 });
  { const pl = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.75, 0.1, 28), mat(0xffffff, { roughness: 0.3 })); pl.position.set(TABLE[0] + 2.2, top + 0.05, TABLE[1] - 0.6); scene.add(pl);
    for (const k of [0, 1]) box(scene, 0.9, 0.2, 0.9, 0xe8b060, TABLE[0] + 2.1 + k * 0.25, top + 0.2 + k * 0.18, TABLE[1] - 0.6 - k * 0.15, { r: 0.12 }); }
  // booster cushions on the kids' chairs
  for (const k of ['max', 'lily']) box(scene, 2.3, 0.6, 2.3, 0xffd34d, SEATS[k][0], 2.475 + 0.3, SEATS[k][1] + 0.1, { r: 0.25 });
  // the kids' chairs: low backs, so whoever stands at the counter behind them shows over the top
  for (const k of ['max', 'lily']) { const [x, z] = SEATS[k]; const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
    box(g, 2.6, 0.35, 2.6, 0xe0453a, 0, 2.3, 0, { r: 0.06 }); box(g, 2.6, 1.7, 0.35, 0xe0453a, 0, 3.25, -1.15, { r: 0.06 });
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(g, 0.3, 2.3, 0.3, 0xb8352c, sx * 1.05, 1.15, sz * 1.05, { r: 0.04 }); }
  K.rug(scene, TABLE[0], TABLE[1] + 1.5, 13, 13, 0x6ac8ff);
  K.frame(scene, -6, 8.4, -D / 2 + 0.45, 3.4, 2.6, 0x8a5a3a, '#ffd34d');
  // a wall clock over the doorway side
  { const ck = new THREE.Mesh(new THREE.CircleGeometry(1.3, 32), new THREE.MeshStandardMaterial({ map: canvasTex(128, 128, (g) => { g.fillStyle = '#fff'; g.beginPath(); g.arc(64, 64, 60, 0, 6.3); g.fill(); g.lineWidth = 7; g.strokeStyle = '#2f8fd6'; g.stroke(); g.strokeStyle = '#2a2a3a'; g.lineWidth = 6; g.beginPath(); g.moveTo(64, 64); g.lineTo(64, 26); g.moveTo(64, 64); g.lineTo(92, 64); g.stroke(); }) }));
    ck.position.set(-1.5, 10.2, -D / 2 + 0.35); scene.add(ck); }
  // the dog bed
  { const db = new THREE.Mesh(new THREE.TorusGeometry(1.5, 0.5, 10, 24), mat(0x8e44ad, { roughness: 0.9 })); db.rotation.x = -Math.PI / 2; db.position.set(DOGP[0], 0.45, DOGP[1]); scene.add(db);
    const cu = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, 0.35, 24), mat(0xd8b8ff)); cu.position.set(DOGP[0], 0.2, DOGP[1]); scene.add(cu); }
  const lamp = new THREE.PointLight(0xfff0d8, 70, 40, 1.4); lamp.position.set(4, 12, 2); scene.add(lamp);
  { const sh = new THREE.Mesh(new THREE.ConeGeometry(1.6, 1.2, 24, 1, true), mat(0xffd34d, { side: THREE.DoubleSide })); sh.position.set(TABLE[0], 12.8, TABLE[1]); scene.add(sh); }
}

// ---------- the lab: does extra oxygen stop yawns? ----------
function makeLab(scene, S) {
  const g = K.room(scene, LAB[0], LAB[1], { W: 26, D: 20, H: 14, wall: 0xe6f4f6, floor: 'wood', floorColor: 0xdfe8ee, window: false });
  // a long bench with glassware
  box(g, 14, 0.4, 3.2, 0xf4f6f8, -2, 3.4, -7.6, { r: 0.06 }); box(g, 13.6, 3.2, 3.0, 0x6ab0c8, -2, 1.6, -7.6, { r: 0.06 });
  for (const [x, c] of [[-7, 0x6aff9a], [-5.4, 0xff6a9a], [-3.8, 0x6ac8ff], [1.6, 0xffd34d]]) {
    const fl = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.7, 1.6, 16), new THREE.MeshStandardMaterial({ color: c, transparent: true, opacity: 0.7, roughness: 0.1 })); fl.position.set(x, 4.4, -7.6); g.add(fl); }
  // the oxygen tank (green, "O2"), its hose, the stool
  const tank = new THREE.Group(); tank.position.set(4.2, 0, -1.4); g.add(tank);
  { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 6.0, 24), mat(0x3ecf6e, { roughness: 0.35 })); c.position.y = 3.0; tank.add(c);
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.9, 20, 12, 0, 6.3, 0, Math.PI / 2), mat(0x3ecf6e, { roughness: 0.35 })); cap.position.y = 6.0; tank.add(cap);
    box(tank, 0.4, 0.8, 0.4, 0xb0bac4, 0, 7.0, 0, { r: 0.1, matOpts: { metalness: 0.8, roughness: 0.25 } });
    const lb = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.3), new THREE.MeshStandardMaterial({ map: signTex(['O₂'], '#ffffff', '#1f8a4a', 256, 220, 130) })); lb.position.set(0, 3.6, 0.92); tank.add(lb); }
  K.signBoard(g, ['YAWN TEST 🔬'], -6.5, 10.4, -9.6, 9, 2.0, { bg: '#2f5d8a', fg: '#ffffff' });
  // the yawn counter on the wall
  const cvs = document.createElement('canvas'); cvs.width = 512; cvs.height = 256; const cx = cvs.getContext('2d');
  const ctex = new THREE.CanvasTexture(cvs); ctex.colorSpace = THREE.SRGBColorSpace;
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(6, 3), new THREE.MeshBasicMaterial({ map: ctex, toneMapped: false })); scr.position.set(5.5, 9.0, -9.6); g.add(scr);
  box(g, 6.5, 3.5, 0.3, 0x2a2a3a, 5.5, 9.0, -9.8, { r: 0.1 });
  let last = -1;
  S.yawnCount = (n) => { if (n === last) return; last = n; cx.fillStyle = '#0d1d3a'; cx.fillRect(0, 0, 512, 256); cx.fillStyle = '#7af0ff'; cx.font = '900 64px Montserrat'; cx.textAlign = 'center'; cx.fillText('YAWNS', 256, 82); cx.font = '900 120px Montserrat'; cx.fillStyle = '#ffffff'; cx.fillText(String(n), 256, 205); ctex.needsUpdate = true; };
  S.yawnCount(0);
  // the mask (on the man's face; a clear cup) and the hose
  S.mask = new THREE.Group(); scene.add(S.mask);
  { const m = new THREE.Mesh(new THREE.SphereGeometry(0.55, 18, 12, 0, 6.3, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xcff4ff, transparent: true, opacity: 0.55, roughness: 0.05 })); m.rotation.x = Math.PI / 2; S.mask.add(m);
    box(S.mask, 2.0, 0.12, 0.12, 0x6ac8ff, 0, 0.05, -0.55, { r: 0.04 }); }
  const hoseM = mat(0x6ac8ff, { roughness: 0.4 });
  S.hose = new THREE.Mesh(new THREE.BufferGeometry(), hoseM); scene.add(S.hose);
  S.hoseTo = (p) => { const a = new THREE.Vector3(LAB[0] + 4.2, 7.2, LAB[1] - 1.4); const c = new THREE.CatmullRomCurve3([a, new THREE.Vector3(a.x + 0.3, 5.0, a.z + 1.2), new THREE.Vector3(p.x + 0.8, p.y - 1.4, p.z + 0.6), p.clone()]);
    S.hose.geometry.dispose(); S.hose.geometry = new THREE.TubeGeometry(c, 30, 0.12, 8, false); S.hose.visible = true; };
  S.labG = g;
}

// ---------- the giant see-through head ----------
function makeHead(scene, S) {
  const X = new THREE.Group(); X.position.set(HEAD[0], 0, HEAD[1]); scene.add(X);
  backdrop(X, 240, '#0b1530', '#14365a');
  const floor = new THREE.Mesh(new THREE.CircleGeometry(170, 64), new THREE.MeshStandardMaterial({ map: gridTex(), roughness: 0.8, emissive: new THREE.Color(0x0a2a4a), emissiveIntensity: 0.6 }));
  floor.rotation.x = -Math.PI / 2; X.add(floor);
  const key = new THREE.PointLight(0xbfe0ff, 90, 170, 1.0); key.position.set(-16, 40, 46); X.add(key);
  const rim = new THREE.PointLight(0x7a9aff, 60, 170, 1.0); rim.position.set(30, 46, -30); X.add(rim);
  const front = new THREE.PointLight(0xffe0e8, 40, 70, 1.0); front.position.set(4, 22, 30); X.add(front);
  const SK = 0xf3c9a6;
  const shellM = new THREE.MeshStandardMaterial({ color: SK, transparent: true, opacity: 0.26, roughness: 0.3, depthWrite: false });
  const edgeM = new THREE.MeshBasicMaterial({ color: 0xffe0c8, transparent: true, opacity: 0.35, wireframe: true });
  const solidM = mat(SK, { roughness: 0.55 });
  // the neck (solid at the bottom, see-through above), the upper head, and the jaw on a hinge at the back
  const neck = new THREE.Mesh(geo('h9neck', () => rbox(7, 8, 7, 0.6)), shellM); neck.position.set(0, 8, -0.5); X.add(neck);
  box(X, 9, 1.2, 9, 0xffd34d, 0, 3.6, -0.5, { r: 0.3 });                               // the yellow collar of his tee
  const upper = new THREE.Mesh(geo('h9up', () => rbox(15, 10, 14, 1.4)), shellM); upper.position.set(0, 21, 0); X.add(upper);
  const upE = new THREE.Mesh(geo('h9upE', () => new THREE.BoxGeometry(15, 10, 14, 2, 2, 2)), edgeM); upE.position.copy(upper.position); X.add(upE);
  const jaw = new THREE.Group(); jaw.position.set(0, 16, -6.8); X.add(jaw);
  const jawM = new THREE.Mesh(geo('h9jaw', () => rbox(15, 4, 14, 1.2)), shellM); jawM.position.set(0, -2, 6.8); jaw.add(jawM);
  // the mouth inside (dark red, opens with the jaw), a tongue
  const mouth = new THREE.Mesh(geo('h9mouth', () => rbox(9, 1, 6, 0.4)), new THREE.MeshStandardMaterial({ color: 0xa02838, roughness: 0.7, transparent: true, opacity: 0.8 })); mouth.position.set(0, 16, 3.5); X.add(mouth);
  const tongue = new THREE.Mesh(geo('h9tng', () => rbox(5, 0.6, 4.5, 0.3)), mat(0xff6a7a, { roughness: 0.5 })); tongue.position.set(0, -0.9, 9.6); jaw.add(tongue);
  // hair on top (solid), ears
  box(X, 15.4, 2.2, 14.4, 0xd9572b, 0, 26.4, 0, { r: 0.8 }); box(X, 4, 2.6, 4, 0xd9572b, -4, 27.2, 2, { r: 0.8 }); box(X, 3, 2.2, 3, 0xd9572b, 3, 27.2, -2, { r: 0.8 });
  for (const s of [-1, 1]) box(X, 1.2, 3.2, 2.4, SK, s * 8.0, 19.5, 0, { r: 0.5, material: solidM });
  // the face (on the front): eyes and brows; a nose
  const fOpen = headFace(false), fShut = headFace(true);
  const faceM = new THREE.MeshBasicMaterial({ map: fOpen, transparent: true, depthWrite: false });
  box(X, 1.4, 1.8, 1.0, SK, 0, 18.6, 7.2, { r: 0.4, material: solidM });
  // the brain (two halves), its little face, its glow
  const brM = new THREE.MeshStandardMaterial({ map: brainTex(), roughness: 0.5, emissive: new THREE.Color(0xff70a0), emissiveIntensity: 0.25 });
  for (const s of [-1, 1]) { const b = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 20), brM); b.scale.set(3.1, 3.0, 4.6); b.position.set(s * 2.9, 22.4, -0.6); X.add(b); }
  for (const k of ['sleepy', 'hot', 'awake']) BFACE[k] = brainFace(k);
  const bfM = new THREE.MeshBasicMaterial({ map: BFACE.sleepy, transparent: true, depthWrite: false });
  const bf = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 3.25), bfM); bf.position.set(0, 22.2, 4.15); X.add(bf);
  const brGlow = sprite(X, GLOW, 0xff6a4a, true, 0); brGlow.position.set(0, 22.4, 1); brGlow.renderOrder = 7; brGlow.material.depthTest = false;
  // Zzz sprites over a sleepy brain
  const zTex = canvasTex(128, 128, (g) => { g.fillStyle = '#ffffff'; g.font = '900 96px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('z', 64, 64); });
  const ZS = Array.from({ length: 3 }, () => { const s = sprite(X, zTex, 0xcfe8ff, false, 0); s.renderOrder = 8; return s; });
  // two blood vessels up the neck to the brain, with cells
  const vM = new THREE.MeshStandardMaterial({ color: 0xd0203a, transparent: true, opacity: 0.85, roughness: 0.4, emissive: new THREE.Color(0x600010), emissiveIntensity: 0.4 });
  const VES = [-1, 1].map((s) => { const c = new THREE.CatmullRomCurve3([[s * 2.0, 3.0, 1.0], [s * 2.2, 9, 1.4], [s * 2.6, 14, 1.4], [s * 4.6, 17.5, 0.6], [s * 4.2, 20.0, -0.4], [s * 2.6, 21.0, -1.0]].map((q) => new THREE.Vector3(...q)));
    const m = new THREE.Mesh(new THREE.TubeGeometry(c, 40, 0.42, 10, false), vM); X.add(m); return c; });
  const cellTex = canvasTex(64, 64, (g) => { g.fillStyle = '#ff3a4a'; g.beginPath(); g.ellipse(32, 32, 26, 18, 0, 0, 6.3); g.fill(); g.fillStyle = '#c01828'; g.beginPath(); g.ellipse(32, 32, 11, 7, 0, 0, 6.3); g.fill(); });
  const CELLS = Array.from({ length: 24 }, (_, i) => { const s = sprite(X, cellTex, 0xffffff, false, 0); s.renderOrder = 6; s.material.depthTest = false; return [s, i % 2, (i * 0.618) % 1]; });
  // cool air: blue puffs in through the mouth and down the throat
  const AIR = new THREE.CatmullRomCurve3([[0, 15.6, 22], [0, 15.8, 12], [0, 16.0, 6], [0, 15.4, 1], [0, 12.5, -1.2], [0, 6.0, -1.2]].map((q) => new THREE.Vector3(...q)));
  const PUFF = K.puffTex();
  const AP = Array.from({ length: 26 }, (_, i) => { const s = sprite(X, PUFF, 0x9adcff, false, 0); s.renderOrder = 6; return [s, (i * 0.381) % 1, i]; });
  // the desk fan beside the brain, blowing; wind streaks
  const fan = new THREE.Group(); fan.position.set(-10.4, 21.5, 4); fan.rotation.y = Math.PI / 2 - 0.35; X.add(fan);
  box(fan, 3.6, 0.5, 3.0, 0x2f8fd6, 0, -6.2, 0, { r: 0.2 }); box(fan, 0.5, 5.8, 0.5, 0xd0d6dc, 0, -3.2, 0, { r: 0.1 });
  const cage = new THREE.Mesh(new THREE.TorusGeometry(2.7, 0.14, 8, 32), mat(0xd0d6dc, { metalness: 0.6, roughness: 0.3 })); fan.add(cage);
  for (let k = 0; k < 4; k++) { const sp = box(fan, 0.08, 5.3, 0.08, 0xd0d6dc, 0, 0, 0.25); sp.rotation.z = k * Math.PI / 4; }
  const blades = new THREE.Group(); blades.position.z = 0.1; fan.add(blades);
  for (let k = 0; k < 3; k++) { const b = box(blades, 1.1, 2.3, 0.12, 0x6ac8ff, 0, 1.25, 0, { r: 0.4 }); const p = new THREE.Group(); p.rotation.z = k * Math.PI * 2 / 3; p.add(b); blades.add(p); b.rotation.y = 0.4; }
  { const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.6, 16), mat(0x2f8fd6)); hub.rotation.x = Math.PI / 2; blades.add(hub); }
  const streakTex = canvasTex(256, 32, (g, w, h) => { const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.5, 'rgba(220,245,255,0.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, h / 2 - 3, w, 6); });
  const WS = Array.from({ length: 9 }, (_, i) => { const s = sprite(X, streakTex, 0xbfeaff, false, 0); s.renderOrder = 6; return [s, (i * 0.37) % 1, i]; });
  // the thermometer
  const th = new THREE.Group(); th.position.set(10.8, 14, 3); X.add(th);
  const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 12, 20), new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.35, roughness: 0.05 })); tube.position.y = 6; th.add(tube);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(1.3, 20, 14), mat(0xe0453a, { roughness: 0.3 })); th.add(bulb);
  const fill = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 1, 16), mat(0xe0453a, { roughness: 0.3 })); th.add(fill);
  for (let k = 0; k < 6; k++) box(th, 0.7, 0.1, 0.1, 0xffffff, -0.9, 2 + k * 1.8, 0.6);
  const thLbl = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 1.4), new THREE.MeshBasicMaterial({ map: signTex(['🌡️'], 'rgba(0,0,0,0)', '#ffffff', 256, 128, 90), transparent: true })); thLbl.position.set(0, 13.4, 0); th.add(thLbl);
  const HOT = new THREE.Color(0xe0453a), COOL = new THREE.Color(0x3aa8ff), TMP = new THREE.Vector3();
  const H = {
    X, fan, th,
    // open: 0..1 the jaw; air: 0..1 cool air in; rush: 0..1 blood rushing; cool: 0..1 (hot -> cool); fanOn: 0..1;
    // face: the brain's face; shut: the big face's eyes squeezed; zzz: 0..1; parts: { fan, th } visibility
    set: (T, { open = 0, air = 0, rush = 0.2, cool = 0, fanOn = 0, face = 'sleepy', shut = false, zzz = 0, showFan = false, showTh = false, glow = 0 } = {}) => {
      jaw.rotation.x = 0.55 * open; mouth.scale.set(1, 1 + 3.0 * open, 1); mouth.position.y = 16 - 1.1 * open;
      faceM.map = shut ? fShut : fOpen;
      bfM.map = BFACE[face] || BFACE.sleepy; bfM.needsUpdate = true;
      brM.color.setHex(0xffffff).lerp(new THREE.Color(0x9ad0ff), cool * 0.85); brM.emissive.copy(HOT).lerp(COOL, cool); brM.emissiveIntensity = 0.25 + 0.35 * (1 - cool) * (face === 'hot' ? 1 : 0.3) + 0.25 * glow;
      brGlow.visible = glow > 0.01 || face === 'hot'; brGlow.material.color.copy(HOT).lerp(COOL, cool); const gk = Math.max(glow, face === 'hot' ? 0.6 : 0); brGlow.scale.set(14 * gk, 11 * gk, 1); brGlow.material.opacity = 0.3 * gk;
      ZS.forEach((s, i) => { const f = (T * 0.5 + i / 3) % 1; s.visible = zzz > 0.01; s.position.set(4 + f * 3, 26.5 + f * 5, 2); const sc = 1.2 + f * 1.4; s.scale.set(sc, sc, 1); s.material.opacity = zzz * Math.sin(f * Math.PI); });
      CELLS.forEach(([s, side, ph]) => { const u = ((ph + T * (0.12 + 0.55 * rush)) % 1); VES[side].getPointAt(u, TMP); s.visible = true; s.position.copy(TMP); s.position.z += 0.5; const sc = 0.75; s.scale.set(sc, sc * 0.8, 1); s.material.opacity = 0.95; s.material.color.copy(new THREE.Color(0xffffff)).lerp(new THREE.Color(0xc8e8ff), cool * 0.5); });
      AP.forEach(([s, ph, i]) => { const u = (ph + T * 0.45) % 1; const show = air > 0.01; s.visible = show; if (!show) return; AIR.getPointAt(u, TMP); s.position.set(TMP.x + Math.sin(i * 2.1 + T * 3) * 0.9 * (1 - u), TMP.y + Math.cos(i * 1.7 + T * 2) * 0.5, TMP.z); const sc = 1.6 * (1 - u * 0.6); s.scale.set(sc, sc, 1); s.material.opacity = air * 0.55 * Math.sin(Math.min(1, u * 1.3) * Math.PI) * (u < 0.75 ? 1 : (1 - u) * 4); });
      fan.visible = showFan; blades.rotation.z = -T * 22 * fanOn;
      WS.forEach(([s, ph, i]) => { const show = showFan && fanOn > 0.01; s.visible = show; if (!show) return; const u = (ph + T * 1.1) % 1;
        s.position.set(-8.6 + u * 6.5, 21.5 + (i % 3 - 1) * 1.4 + Math.sin(T * 4 + i) * 0.2, 4 - u * 2.8 + (i % 2) * 0.6); s.scale.set(4.2, 0.6, 1); s.material.opacity = fanOn * 0.8 * Math.sin(u * Math.PI); });
      th.visible = showTh; const lv = lerp(10.5, 2.2, cool); fill.scale.y = lv; fill.position.y = lv / 2; fill.material.color.copy(HOT).lerp(COOL, cool); bulb.material.color.copy(HOT).lerp(COOL, cool);
    },
    reset: () => H.set(0, {}),
  };
  S.head = H;
}

// ---------- the wall of video-call tiles ----------
// 3 x 3 portrait tiles (5 wide, 6 tall, 0.35 gaps); each person stands behind their tile with their legs hidden, a little desk
// across the bottom of the tile, their own coloured wall behind them.
export const TW = 5.0, TH = 6.0, TG = 0.35;
function makeGrid(scene, S) {
  const G = new THREE.Group(); G.position.set(GRID[0], 0, GRID[1]); scene.add(G);
  backdrop(G, 160, '#1a2440', '#2a3a60');
  const cols = [0xffd8a8, 0xbfe6ff, 0xd8ffc8, 0xffc8e0, 0xe8d8ff, 0xfff0b0, 0xc8f0f0, 0xffd0c0, 0xe0e8f0];
  const order = ['g1', 'g2', 'g3', 'g4', 'lily', 'g5', 'g6', 'dad', 'max'];   // the middle tile is Lily
  const Y0 = 4;   // the grid's bottom edge
  const tiles = [];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
    const i = r * 3 + c, x = (c - 1) * (TW + TG), yb = Y0 + TG + (2 - r) * (TH + TG), ym = yb + TH / 2;
    box(G, TW + 0.2, TH + 0.2, 0.3, cols[i], x, ym, -2.4, { r: 0.05 });
    // a picture frame or a shelf in each little room
    if (i % 3 === 0) box(G, 1.4, 1.1, 0.1, [0x8a5a3a, 0x2f8fd6, 0xe0453a][i % 3], x + 1.4, yb + TH * 0.8, -2.2, { r: 0.05 });
    else if (i % 3 === 1) { box(G, 2.0, 0.15, 0.6, 0x8a5a3a, x - 1.3, yb + TH * 0.72, -2.0, { r: 0.04 }); box(G, 0.5, 0.7, 0.4, 0x3ecf8e, x - 1.6, yb + TH * 0.72 + 0.42, -2.0, { r: 0.15 }); }
    else { const pl = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.28, 0.6, 12), mat(0xe07a3a)); pl.position.set(x + 1.6, yb + TH * 0.7, -2.0); G.add(pl); const lf = new THREE.Mesh(new THREE.SphereGeometry(0.55, 12, 8), mat(0x3ecf6e)); lf.position.set(x + 1.6, yb + TH * 0.7 + 0.65, -2.0); G.add(lf); }
    // the desk across the bottom of the tile
    box(G, TW, 1.1, 1.6, [0xc8935a, 0xffffff, 0x8a8f98][i % 3], x, yb + 0.55, 0.4, { r: 0.08 });
    tiles.push({ key: order[i], x, yb, ym });
  }
  // the dark frame: bars between and round the tiles
  const fm = mat(0x10141e, { roughness: 0.6 }), GW = 3 * TW + 4 * TG, GH = 3 * TH + 4 * TG;
  for (let r = 0; r <= 3; r++) box(G, GW, TG, 0.6, 0x10141e, 0, Y0 + TG / 2 + r * (TH + TG), 1.4, { r: 0.02, material: fm });
  for (let c = 0; c <= 3; c++) box(G, TG, GH, 0.6, 0x10141e, (c - 1.5) * (TW + TG), Y0 + GH / 2, 1.4, { r: 0.02, material: fm });
  // a solid panel below and above the grid (so nothing shows past it), the call's toolbar, a header
  box(G, GW + 4, 30, 0.6, 0x10141e, 0, Y0 - 15, 1.4, { material: fm }); box(G, GW + 4, 30, 0.6, 0x10141e, 0, Y0 + GH + 15, 1.4, { material: fm });
  for (const sx of [-1, 1]) box(G, 20, 80, 0.6, 0x10141e, sx * (GW / 2 + 10), Y0 + GH / 2, 1.4, { material: fm });
  for (const [x, c] of [[-4.2, 0x3a3f4e], [-1.4, 0x3a3f4e], [1.4, 0x3a3f4e], [4.2, 0xe0453a]]) { const b = new THREE.Mesh(new THREE.CircleGeometry(0.9, 24), mat(c, { roughness: 0.5 })); b.position.set(x, Y0 - 1.8, 1.75); G.add(b); }
  const icons = ['🎤', '📷', '💬', '📞'];
  [-4.2, -1.4, 1.4, 4.2].forEach((x, k) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.1), new THREE.MeshBasicMaterial({ map: signTex([icons[k]], 'rgba(0,0,0,0)', '#ffffff', 128, 128, 90), transparent: true })); m.position.set(x, Y0 - 1.8, 1.8); G.add(m); });
  const gl = new THREE.PointLight(0xffffff, 80, 80, 1.0); gl.position.set(0, 16, 22); G.add(gl);
  S.tiles = tiles;
  // put a character in tile i: head centred a little above the tile's middle, legs hidden
  S.inTile = (c, i, pose = {}, face = 'neutral') => {
    const t = tiles[i], sc = c.root.scale.x, hc = 4.8 * sc;
    c.root.visible = true; c.at(GRID[0] + t.x, t.ym + 0.5 - hc, GRID[1] - 0.8, 0); c.pose(pose); if (face) c.setFace(face);
    c.hipL.visible = false; c.hipR.visible = false; return c;
  };
  S.gridReset = () => {};
  S.gridG = G;
}

// ---------- Max's bedroom at night ----------
function makeBed(scene, S) {
  const g = K.room(scene, BED[0], BED[1], { W: 18, D: 14, H: 11, wall: 0x7a8ad0, floor: 'wood', window: false }); S.bedG = g;
  // a night window with the moon
  const wv = new THREE.Mesh(new THREE.PlaneGeometry(5, 4), new THREE.MeshBasicMaterial({ map: canvasTex(256, 200, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0b1530'); gr.addColorStop(1, '#2a3a70'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
    c.fillStyle = '#fff6c8'; c.beginPath(); c.arc(180, 60, 28, 0, 6.3); c.fill(); c.fillStyle = '#ffffff'; const r = rng(3); for (let k = 0; k < 30; k++) { c.fillRect(r() * w, r() * h * 0.7, 2, 2); } }), toneMapped: false }));
  wv.position.set(-3.5, 6.2, -6.68); g.add(wv); box(g, 5.6, 4.6, 0.2, 0xffffff, -3.5, 6.2, -6.8, { r: 0.04 });
  // the bed: frame, mattress, duvet, pillow
  box(g, 6.0, 1.4, 9.0, 0x8a5a3a, 2.5, 0.9, -2.2, { r: 0.12 }); box(g, 6.2, 3.6, 0.6, 0x8a5a3a, 2.5, 2.4, -6.6, { r: 0.12 });
  box(g, 5.6, 0.8, 8.6, 0xffffff, 2.5, 2.0, -2.2, { r: 0.2 });
  S.duvet = box(g, 5.8, 0.6, 5.8, 0xffd34d, 2.5, 2.6, -0.6, { r: 0.25 });
  box(g, 3.4, 0.8, 1.6, 0xffffff, 2.5, 2.8, -5.4, { r: 0.35 });
  // the bedside lamp (warm), a book, a teddy
  box(g, 2.0, 2.2, 2.0, 0xe0a060, -1.6, 1.1, -5.4, { r: 0.1 });
  const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.9, 1.2, 16, 1, true), new THREE.MeshStandardMaterial({ color: 0xfff0c0, emissive: new THREE.Color(0xffc060), emissiveIntensity: 0.9, side: THREE.DoubleSide })); sh.position.set(-1.6, 3.4, -5.4); g.add(sh);
  S.bedLamp = new THREE.PointLight(0xffc070, 0, 22, 1.6); S.bedLamp.position.set(-1.4, 3.8, -4.6); g.add(S.bedLamp);
  S.moonFill = new THREE.PointLight(0x7a9aff, 0, 40, 1.2); S.moonFill.position.set(-3, 8, 6); g.add(S.moonFill);
  box(g, 1.2, 1.4, 1.0, 0xb07a4a, 4.5, 3.2, -5.0, { r: 0.4 }); box(g, 0.9, 0.9, 0.8, 0xb07a4a, 4.5, 4.3, -5.0, { r: 0.35 });
  K.frame(g, 4.5, 7.5, -6.65, 2.6, 2.0, 0x2f8fd6, '#ffd34d');
}

// ---------- the running track ----------
// the runners line up just behind the start line (z 0) facing +z; the track runs back to z -60 behind them (the stands on
// the -x side), a START banner over the line
function makeRace(scene, S) {
  const g = new THREE.Group(); g.position.set(RACE[0], 0, RACE[1]); scene.add(g); S.raceG = g;
  const tr = new THREE.Mesh(new THREE.BoxGeometry(18, 0.3, 120), mat(0xc8503a, { roughness: 0.9 })); tr.position.set(0, -0.1, -20); g.add(tr);
  for (let k = -2; k <= 2; k++) box(g, 0.2, 0.05, 120, 0xffffff, k * 4.4, 0.08, -20);
  box(g, 17.6, 0.06, 0.5, 0xffffff, 0, 0.09, 0.4);
  for (let k = -2; k <= 1; k++) { const n = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.6), new THREE.MeshStandardMaterial({ map: signTex([String(k + 3)], '#ffffff', '#c8503a', 128, 128, 90) })); n.rotation.x = -Math.PI / 2; n.position.set(k * 4.4 + 2.2, 0.1, 1.8); g.add(n); }
  // the stands and a crowd of little coloured blocks
  box(g, 6, 3, 110, 0x8a8f98, -14, 1.5, -25, { r: 0.1 }); box(g, 6, 6, 110, 0x7a7f88, -19, 3, -25, { r: 0.1 });
  const cr = rng(9);
  for (let k = 0; k < 90; k++) box(g, 0.9, 1.4, 0.9, [0xff6f91, 0x3ecf8e, 0xffd34d, 0x2f8fd6, 0xffffff, 0x8e5ad0][k % 6], cr() < 0.5 ? -13 - cr() * 4 : -18 - cr() * 4, cr() < 0.5 ? 3.7 : 6.7, -75 + cr() * 95, { r: 0.3 });
  K.signBoard(g, ['🏁 START'], 0, 9.4, -1.2, 10, 2.4, { bg: '#2f5d8a', fg: '#ffffff' });
  for (const x of [-5.2, 5.2]) box(g, 0.4, 10.6, 0.4, 0xd0d6dc, x, 5.3, -1.2, { r: 0.1 });
}
