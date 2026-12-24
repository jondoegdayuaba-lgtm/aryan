// Sets for "Explained #10: Why does your stomach growl?".
// The sunny kitchen from #5 and #9 (imported from #9's sets: the table, the counter, the fridge, Max, his big sister Lily,
// their dad and Pepper the dog), plus, far away, the "zoom in" diorama on a glowing grid: a giant see-through Max (glass
// blocks, his messy orange hair on top). Inside his torso: the stomach (a pink bean with folds and a little face; food,
// green juice and air bubbles inside) and the gut (a long coiled tube); squeeze waves travel down both and push little
// lumps along; sound rings and a GRRRWWL bubble; a glowing cleaning wave; a sponge and soap bubbles ("doing the dishes");
// a nerve up to the brain in his head with a text message riding up it. Beside him, a giant toothpaste tube is squeezed
// onto a giant toothbrush.
import * as THREE from 'three';
import { box, mat, canvasTex, rng, clamp, lerp, smooth, easeOut, rbox, glowSprite } from '/src/lib.js';
import * as K from '/src/kit.js';
import { makeHome as makeHome9, TABLE, TTOP, SEATS, DADP, DOGP } from '../explain9/sets.js';
export { TABLE, TTOP, SEATS, DADP, DOGP };

export const BODY = [1400, -2600];   // the giant see-through Max (feet at y 0, facing +z)
export const ST = [2.0, 18.6, 0.4];  // the stomach's centre, in BODY's frame
export const TP = [40, 0, 8];        // the toothpaste tube and the toothbrush, in BODY's frame

const GLOW = glowSprite();
const sprite = (parent, map, color = 0xffffff, additive = false, opacity = 0) => {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, color, transparent: true, opacity, depthWrite: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending }));
  parent.add(s); return s;
};
const gradTex = (top, bottom) => canvasTex(16, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, top); gr.addColorStop(1, bottom); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
const gridTex = () => canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#0d1d3a'; g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(90,200,255,0.35)'; g.lineWidth = 2;
  for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * 32, 0); g.lineTo(i * 32, h); g.stroke(); g.beginPath(); g.moveTo(0, i * 32); g.lineTo(w, i * 32); g.stroke(); }
}, { repeat: [14, 14] });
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
// pink with darker wiggly folds (the stomach's rugae, the brain's folds)
const foldTex = (base, line, seed, n = 30, lw = 5) => canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = base; g.fillRect(0, 0, w, h);
  const r = rng(seed); g.strokeStyle = line; g.lineWidth = lw; g.lineCap = 'round';
  for (let k = 0; k < n; k++) { let x = r() * w, y = r() * h; g.beginPath(); g.moveTo(x, y); for (let j = 0; j < 5; j++) { const nx = x + (r() - 0.5) * 60, ny = y + (r() - 0.5) * 24; g.quadraticCurveTo(x + (r() - 0.5) * 30, y + (r() - 0.5) * 30, nx, ny); x = nx; y = ny; } g.stroke(); }
});
// a little cartoon face (eyes, brows, mouth) on a clear canvas: for the stomach and the brain
const faceTex = (kind, ink = '#4a0f22') => canvasTex(256, 176, (g, w, h) => {
  g.clearRect(0, 0, w, h); g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = ink; g.fillStyle = ink;
  const eye = (x, y, look = 0, s = 1) => {
    g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(x, y, 24 * s, 28 * s, 0, 0, 6.3); g.fill(); g.lineWidth = 6; g.stroke();
    g.fillStyle = ink; g.beginPath(); g.arc(x + look * 9, y + 5, 12 * s, 0, 6.3); g.fill();
    g.fillStyle = '#ffffff'; g.beginPath(); g.arc(x + look * 9 + 4, y, 4, 0, 6.3); g.fill(); g.fillStyle = ink;
  };
  const shut = (x, y, up = true) => { g.lineWidth = 8; g.beginPath(); if (up) g.arc(x, y + 10, 20, 1.15 * Math.PI, 1.85 * Math.PI); else g.arc(x, y - 6, 20, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke(); };
  const squeeze = (x, y, d) => { g.lineWidth = 8; g.beginPath(); g.moveTo(x - 18 * d, y - 14); g.lineTo(x + 14 * d, y); g.lineTo(x - 18 * d, y + 14); g.stroke(); };
  const blush = () => { g.fillStyle = 'rgba(255,90,120,0.55)'; for (const x of [52, 204]) { g.beginPath(); g.ellipse(x, 112, 22, 12, 0, 0, 6.3); g.fill(); } g.fillStyle = ink; };
  const mouth = (kind2) => {
    g.lineWidth = 8;
    if (kind2 === 'smile') { g.beginPath(); g.arc(128, 106, 30, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke(); }
    if (kind2 === 'grin') { g.fillStyle = '#7a1030'; g.beginPath(); g.moveTo(88, 112); g.quadraticCurveTo(128, 172, 168, 112); g.closePath(); g.fill(); g.stroke(); g.fillStyle = ink; }
    if (kind2 === 'o') { g.beginPath(); g.ellipse(128, 128, 12, 14, 0, 0, 6.3); g.stroke(); }
    if (kind2 === 'wavy') { g.beginPath(); g.moveTo(98, 128); for (let k = 0; k < 6; k++) g.lineTo(108 + k * 10, 122 + (k % 2) * 12); g.stroke(); }
    if (kind2 === 'roar') { g.fillStyle = '#7a1030'; g.beginPath(); g.ellipse(128, 128, 34, 30, 0, 0, 6.3); g.fill(); g.stroke(); g.fillStyle = '#ffffff';
      for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(102 + k * 15, 102); g.lineTo(110 + k * 15, 116); g.lineTo(117 + k * 15, 102); g.fill(); } g.fillStyle = ink; }
    if (kind2 === 'drool') { g.fillStyle = '#7a1030'; g.beginPath(); g.ellipse(128, 126, 24, 20, 0, 0, 6.3); g.fill(); g.stroke();
      g.fillStyle = '#ff6a8a'; g.beginPath(); g.ellipse(128, 136, 14, 8, 0, 0, 6.3); g.fill();
      g.fillStyle = '#8fd8ff'; g.beginPath(); g.moveTo(150, 132); g.quadraticCurveTo(162, 160, 152, 168); g.quadraticCurveTo(140, 160, 150, 132); g.fill(); g.fillStyle = ink; }
    if (kind2 === 'tongue') { g.beginPath(); g.arc(128, 106, 28, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke(); g.fillStyle = '#ff6a8a'; g.beginPath(); g.ellipse(146, 136, 11, 13, 0.3, 0, 6.3); g.fill(); g.lineWidth = 5; g.stroke(); g.fillStyle = ink; }
  };
  const brows = (tilt, y = 30) => { g.lineWidth = 8; g.beginPath(); g.moveTo(54, y + tilt * 10); g.lineTo(98, y - tilt * 10); g.moveTo(158, y - tilt * 10); g.lineTo(202, y + tilt * 10); g.stroke(); };
  if (kind === 'happy') { eye(76, 68); eye(180, 68); mouth('smile'); }
  if (kind === 'sleepy') { shut(76, 68, false); shut(180, 68, false); mouth('o'); }
  if (kind === 'oops') { eye(76, 68, -1); eye(180, 68, -1); blush(); mouth('wavy'); }
  if (kind === 'roar') { squeeze(76, 66, 1); squeeze(180, 66, -1); mouth('roar'); }
  if (kind === 'hungry') { eye(76, 66, 0, 1.12); eye(180, 66, 0, 1.12); mouth('drool'); }
  if (kind === 'scrub') { eye(76, 72); eye(180, 72); brows(1, 34); mouth('tongue'); }
  if (kind === 'proud') { shut(76, 70, true); shut(180, 70, true); blush(); mouth('grin'); }
  if (kind === 'ding') { eye(76, 66, 0, 1.2); eye(180, 66, 0, 1.2); brows(-0.6, 22); mouth('o'); }
  if (kind === 'no') { shut(76, 70, true); shut(180, 70, true); mouth('smile'); }
});
const tagTex = (text, color) => { const t = canvasTex(512, 140, (g, w, h) => {
  g.clearRect(0, 0, w, h); g.font = "900 70px Montserrat, 'Noto Color Emoji'"; const tw = g.measureText(text).width, pw = tw + 70;
  g.fillStyle = 'rgba(10,18,36,0.85)'; g.strokeStyle = color; g.lineWidth = 8;
  g.beginPath(); g.roundRect((w - pw) / 2, 16, pw, h - 32, (h - 32) / 2); g.fill(); g.stroke();
  g.fillStyle = color; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, w / 2, h / 2 + 3);
}); return t; };
// the text message: a green chat bubble
const textTex = () => canvasTex(512, 300, (g, w, h) => {
  g.clearRect(0, 0, w, h);
  g.fillStyle = '#ffffff'; g.font = "800 40px Montserrat, 'Noto Color Emoji'"; g.textAlign = 'left'; g.textBaseline = 'middle';
  g.lineJoin = 'round'; g.lineWidth = 8; g.strokeStyle = 'rgba(0,0,0,0.7)'; g.strokeText('FROM: STOMACH', 34, 34); g.fillText('FROM: STOMACH', 34, 34);
  g.fillStyle = '#16803a'; g.beginPath(); g.roundRect(14, 64, w - 28, 196, 60); g.fill();
  g.beginPath(); g.moveTo(40, 230); g.lineTo(20, 290); g.lineTo(100, 248); g.fill();
  g.fillStyle = '#ffffff'; g.font = "900 64px Montserrat, 'Noto Color Emoji'"; g.textAlign = 'center';
  g.lineWidth = 10; g.strokeStyle = 'rgba(0,40,10,0.75)';
  g.strokeText('TIME TO', w / 2, 128); g.fillText('TIME TO', w / 2, 128); g.strokeText('EAT! 🍔', w / 2, 200); g.fillText('EAT! 🍔', w / 2, 200);
});
const bubTex = () => canvasTex(128, 128, (g) => {
  g.fillStyle = 'rgba(200,235,255,0.35)'; g.beginPath(); g.arc(64, 64, 56, 0, 6.3); g.fill();
  g.lineWidth = 6; g.strokeStyle = 'rgba(255,255,255,0.95)'; g.stroke();
  g.fillStyle = 'rgba(255,255,255,0.95)'; g.beginPath(); g.ellipse(44, 42, 14, 9, -0.6, 0, 6.3); g.fill();
});
const ringTex = () => canvasTex(256, 256, (g) => { g.strokeStyle = '#ffffff'; g.lineWidth = 12; g.beginPath(); g.arc(128, 128, 110, 0, 6.3); g.stroke(); });
const tubeTex = () => canvasTex(512, 256, (g, w, h) => {
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#e0453a'; g.fillRect(0, h * 0.18, w, h * 0.2);
  g.fillStyle = '#2f8fd6'; g.fillRect(0, h * 0.62, w, h * 0.12);
  g.fillStyle = '#2f5d8a'; g.font = '900 54px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = '900 40px Montserrat'; for (const x of [w * 0.125, w * 0.375, w * 0.625, w * 0.875]) g.fillText('MINTY', x, h * 0.5);
});
const stripeTex = () => canvasTex(256, 64, (g, w, h) => {
  const cols = ['#ffffff', '#e0453a', '#ffffff', '#6ac8ff'];
  for (let k = 0; k < 8; k++) { g.fillStyle = cols[k % 4]; g.fillRect(k * w / 8, 0, w / 8 + 1, h); }
});

export function makeHome() {
  const S = makeHome9();
  const scene = S.scene;

  // ---- kitchen extras ----
  // speech bubbles of our own
  const BT = {
    'GRRRR!': bubbleTex('GRRRR!', '#ffffff', '#c0392b', 76, 400), 'WOOF!': bubbleTex('WOOF!', '#ffe11f', '#1a1a2a', 84, 360),
    'grrr...': bubbleTex('grrr...', '#ffffff', '#9a5a6a', 72, 360), '?': bubbleTex('?', '#ffffff', '#3a5aff', 130),
    'mmf...': bubbleTex('mmf...', '#ffffff', '#8a8a9a', 72, 340), 'GRRRWWL!': bubbleTex('GRRRWWL!', '#ffe11f', '#c0392b', 74, 520),
    'BOOM!': bubbleTex('BOOM!', '#ffffff', '#e0453a', 84, 360), 'DING!': bubbleTex('DING!', '#ffe11f', '#1a1a2a', 84, 340),
    '!': bubbleTex('!', '#ffe11f', '#e0453a', 130),
  };
  const bubs = Array.from({ length: 4 }, () => { const s = sprite(scene, BT['?'], 0xd8d8d8, false, 0); s.renderOrder = 9; s.material.depthTest = false; return s; });
  S.say2 = (i, text, pos, k, size = 1.6, op = 1) => {
    const s = bubs[i]; s.visible = k > 0.01 && op > 0.01; if (!s.visible) return;
    if (s.material.map !== BT[text]) { s.material.map = BT[text]; s.material.needsUpdate = true; }
    const pop = k < 1 ? easeBack(k) : 1, ud = BT[text].userData; s.scale.set(size * pop * ud.wide, size * pop * ud.wide * ud.aspect, 1); s.position.copy(pos); s.material.opacity = clamp(k * 3) * op;
  };
  S.say2Off = () => { for (const s of bubs) s.visible = false; };
  // growl rings: circles that ripple out from a point (a tummy), facing the camera
  const RT = ringTex();
  const RS = Array.from({ length: 4 }, () => { const s = sprite(scene, RT, 0xffd0dc, false, 0); s.renderOrder = 8; return s; });
  S.growl = (k, T = 0, at = null, size = 1, speed = 1.6, color = 0xffd0dc) => RS.forEach((s, i) => {
    if (!k || !at) { s.visible = false; return; }
    const f = (T * speed + i / RS.length) % 1; s.visible = true; s.position.set(at[0], at[1], at[2]);
    const sc = size * (0.35 + f * 1.4); s.scale.set(sc, sc, 1); s.material.opacity = k * (1 - f) * Math.min(1, f * 6); s.material.color.setHex(color);
  });
  // a sandwich (bread, lettuce, tomato, cheese)
  S.sand = new THREE.Group(); scene.add(S.sand);
  box(S.sand, 1.6, 0.3, 1.2, 0xe8b878, 0, 0, 0, { r: 0.12 }); box(S.sand, 1.7, 0.14, 1.3, 0x5ac84a, 0, 0.2, 0, { r: 0.05 });
  box(S.sand, 1.5, 0.14, 1.1, 0xe0453a, 0, 0.32, 0, { r: 0.05 }); box(S.sand, 1.6, 0.1, 1.2, 0xffd34d, 0, 0.42, 0, { r: 0.03 });
  box(S.sand, 1.6, 0.3, 1.2, 0xe8b878, 0, 0.6, 0, { r: 0.12 });

  // ---- the diorama ----
  const X = new THREE.Group(); X.position.set(BODY[0], 0, BODY[1]); scene.add(X);
  { const m = new THREE.Mesh(new THREE.SphereGeometry(240, 48, 24), new THREE.MeshBasicMaterial({ map: gradTex('#0b1530', '#14365a'), side: THREE.BackSide, fog: false })); X.add(m); }
  const floor = new THREE.Mesh(new THREE.CircleGeometry(170, 64), new THREE.MeshStandardMaterial({ map: gridTex(), roughness: 0.8, emissive: new THREE.Color(0x0a2a4a), emissiveIntensity: 0.6 }));
  floor.rotation.x = -Math.PI / 2; X.add(floor);
  const key = new THREE.PointLight(0xbfe0ff, 90, 170, 1.0); key.position.set(-16, 40, 46); X.add(key);
  const rim = new THREE.PointLight(0x7a9aff, 60, 170, 1.0); rim.position.set(30, 46, -30); X.add(rim);
  const front = new THREE.PointLight(0xffe0e8, 46, 70, 1.0); front.position.set(4, 20, 30); X.add(front);
  const inner = new THREE.PointLight(0xffd8e4, 26, 26, 1.2); inner.position.set(1, 17, 7); X.add(inner);
  const tpL = new THREE.PointLight(0xffffff, 40, 60, 1.0); tpL.position.set(TP[0] - 6, 22, TP[2] + 20); X.add(tpL);
  // the see-through Max: glass blocks, wire edges, solid hair
  const shell = (c, op) => new THREE.MeshStandardMaterial({ color: c, transparent: true, opacity: op, roughness: 0.3, depthWrite: false });
  const edgeM = new THREE.MeshBasicMaterial({ color: 0xfff0d0, transparent: true, opacity: 0.3, wireframe: true });
  const block = (w, h, d, x, y, z, m) => {
    const b = new THREE.Mesh(rbox(w, h, d, 0.8), m); b.position.set(x, y, z); b.renderOrder = 1; X.add(b);
    const e = new THREE.Mesh(new THREE.BoxGeometry(w, h, d, 2, 2, 2), edgeM); e.position.set(x, y, z); X.add(e); return b;
  };
  const skinM = shell(0xf3c9a6, 0.2), teeM = shell(0xffd34d, 0.16), legM = shell(0x3a7a4a, 0.24);
  for (const sx of [-1, 1]) block(6.8, 9, 6.8, sx * 3.6, 4.5, 0, legM);
  S.torso = block(14.4, 14, 7.6, 0, 16, 0, teeM);
  for (const sx of [-1, 1]) { block(6.2, 5.2, 6.2, sx * 10.5, 20.4, 0, teeM); block(6.0, 8.6, 6.0, sx * 10.5, 13.4, 0, skinM); }
  block(9.6, 9.6, 9.6, 0, 28.1, 0, skinM);
  { const hair = mat(0xd9572b, { roughness: 0.7 }); const hg = new THREE.Group(); hg.position.set(0, 33.2, 0); X.add(hg);
    box(hg, 10.4, 1.6, 10.4, 0, 0, 0, 0, { material: hair, r: 0.4 });
    const r = rng(7); for (let k = 0; k < 9; k++) { const b = box(hg, 2.4 + r() * 1.4, 1.6 + r() * 1.4, 2.4 + r() * 1.4, 0, -4 + r() * 8, 0.9 + r() * 0.6, -4 + r() * 8, { material: hair, r: 0.4 }); b.rotation.set(r() - 0.5, r() * 3, r() - 0.5); }
    for (const sx of [-1, 1]) box(hg, 1.4, 4.2, 9.6, 0, sx * 4.9, -1.9, -0.4, { material: hair, r: 0.4 });
    box(hg, 10.2, 3.6, 1.6, 0, 0, -1.8, -4.6, { material: hair, r: 0.4 }); }
  // his face, drawn on the front of the glass head
  const HF = { smile: canvasTex(512, 384, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = '#1a1a1a'; for (const x of [170, 342]) { g.beginPath(); g.ellipse(x, 150, 26, 40, 0, 0, 6.3); g.fill(); }
      g.lineCap = 'round'; g.strokeStyle = '#1a1a1a'; g.lineWidth = 16; g.beginPath(); g.arc(256, 230, 70, 0.18 * Math.PI, 0.82 * Math.PI); g.stroke(); }),
    oops: canvasTex(512, 384, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = '#1a1a1a'; for (const x of [170, 342]) { g.beginPath(); g.ellipse(x, 150, 26, 40, 0, 0, 6.3); g.fill(); }
      g.fillStyle = 'rgba(255,90,120,0.5)'; for (const x of [120, 392]) { g.beginPath(); g.ellipse(x, 250, 44, 22, 0, 0, 6.3); g.fill(); }
      g.lineCap = 'round'; g.strokeStyle = '#1a1a1a'; g.lineWidth = 14; g.beginPath(); g.moveTo(200, 290); for (let k = 0; k < 6; k++) g.lineTo(222 + k * 22, 278 + (k % 2) * 22); g.stroke(); }) };
  const hfM = new THREE.MeshBasicMaterial({ map: HF.smile, transparent: true, depthWrite: false });
  const hf = new THREE.Mesh(new THREE.PlaneGeometry(8.4, 6.3), hfM); hf.position.set(0, 26.0, 4.86); hf.renderOrder = 4; X.add(hf);

  // the stomach: a bent, squeezable bean with folds, a face, food, juice and air inside
  const st = new THREE.Group(); st.position.set(...ST); st.rotation.z = -0.55; X.add(st);
  const SX = 2.5, SY = 3.6, SZ = 2.2;
  const stGeo = new THREE.SphereGeometry(1, 56, 40); const stBase = stGeo.attributes.position.array.slice();
  const stM = new THREE.MeshStandardMaterial({ map: foldTex('#ff86ae', 'rgba(190,50,100,0.6)', 5), roughness: 0.42, transparent: true, opacity: 0.5, depthWrite: false, emissive: new THREE.Color(0x5a1028), emissiveIntensity: 0.5 });
  const stMesh = new THREE.Mesh(stGeo, stM); stMesh.renderOrder = 2; st.add(stMesh);
  // the bean's half-width at height yn (-1..1, before the squeeze), and its bend
  const fat = (yn) => 1 + 0.22 * yn, bend = (yn) => 0.8 * (1 - yn * yn);
  const shape = (ys, amp, breathe = 0) => {
    const p = stGeo.attributes.position.array;
    for (let i = 0; i < p.length; i += 3) {
      const x = stBase[i], y = stBase[i + 1], z = stBase[i + 2];
      let f = (1 + breathe) * fat(y);
      if (amp) f *= 1 - amp * Math.exp(-(((y - ys) / 0.2) ** 2));
      p[i] = x * SX * f + bend(y); p[i + 1] = y * SY; p[i + 2] = z * SZ * f;
    }
    stGeo.attributes.position.needsUpdate = true; stGeo.computeVertexNormals();
  };
  shape(0, 0);
  const FT = {}; for (const k of ['happy', 'sleepy', 'oops', 'roar', 'hungry', 'scrub', 'proud', 'no']) FT[k] = faceTex(k);
  const sfM = new THREE.MeshBasicMaterial({ map: FT.happy, transparent: true, depthWrite: false });
  const sf = new THREE.Mesh(new THREE.PlaneGeometry(2.9, 2.0), sfM); sf.position.set(0.9, 0.9, SZ * 1.02 + 0.08); sf.renderOrder = 5; st.add(sf);
  // food: bread, carrot, peas, apple, cheese
  const food = []; { const r = rng(21);
    const kinds = [[0xe8b878, 'box'], [0xff8a1f, 'cyl'], [0x5ac84a, 'ball'], [0xe0453a, 'box'], [0xffd34d, 'box'], [0x5ac84a, 'ball'], [0xe8b878, 'box'], [0xff8a1f, 'cyl'], [0x5ac84a, 'ball'], [0xe0453a, 'box'], [0xe8b878, 'box']];
    for (const [c, k] of kinds) {
      const m = k === 'box' ? new THREE.Mesh(rbox(1.1, 0.95, 0.95, 0.18), mat(c, { roughness: 0.6 })) : k === 'cyl' ? new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.44, 1.5, 10), mat(c, { roughness: 0.6 })) : new THREE.Mesh(new THREE.SphereGeometry(0.44, 14, 10), mat(c, { roughness: 0.5 }));
      const yn = -0.7 + r() * 0.9, rr = 0.5 * Math.sqrt(1 - yn * yn) * fat(yn), a = (r() - 0.5) * 2.6;
      m.userData.home = [Math.cos(a) * rr * SX + bend(yn), yn * SY, Math.sin(a) * rr * SZ * 0.8]; m.userData.rot = [r() * 3, r() * 3, r() * 3]; m.userData.d = r();
      m.visible = false; st.add(m); food.push(m);
    } }
  // the juice: a green blob at the bottom; air bubbles at the top
  const juice = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), new THREE.MeshStandardMaterial({ color: 0x8fe04a, emissive: new THREE.Color(0x2f6a10), emissiveIntensity: 0.7, roughness: 0.2, transparent: true, opacity: 0.8 }));
  juice.position.set(0.25, -2.2, 0); st.add(juice);
  const BUB = bubTex();
  const air = Array.from({ length: 9 }, (_, i) => { const s = sprite(st, BUB, 0xffffff, false, 0); s.renderOrder = 3; s.userData.a = i * 2.4; s.userData.y = 0.15 + (i % 3) * 0.22; return s; });
  // the cleaning wave: a glowing hoop that slides down the bean
  const hoop = new THREE.Mesh(new THREE.TorusGeometry(1, 0.16, 10, 48), new THREE.MeshBasicMaterial({ color: 0xbff8ff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
  hoop.rotation.x = Math.PI / 2; st.add(hoop);
  const hoopGlow = sprite(st, GLOW, 0x9fefff, true, 0);
  // the sponge and the soap bubbles
  const sponge = new THREE.Group(); st.add(sponge);
  box(sponge, 2.2, 1.0, 0.9, 0xffd34d, 0, 0, 0, { r: 0.25 }); box(sponge, 2.2, 0.4, 0.9, 0x3ab05a, 0, 0.66, 0, { r: 0.12 });
  const soap = Array.from({ length: 12 }, (_, i) => { const s = sprite(st, BUB, 0xffffff, false, 0); s.renderOrder = 3; s.userData.a = i * 1.7; return s; });
  const shine = K.sparkle(X, 0xffffff);

  // the gut: a long coiled tube under the stomach that the squeeze waves travel along
  const gp = [[0.6, 16.0, 0.4], [-0.6, 15.3, 0.7], [-2.6, 14.9, 0.7]];
  { const rows = [14.2, 12.95, 11.7, 10.45]; rows.forEach((y, r) => { const s = r % 2 ? 1 : -1;
      gp.push([s * 4.9, y + 0.1, 0.5], [s * 2.0, y - 0.15, 0.9], [-s * 1.2, y + 0.15, 0.6], [-s * 4.9, y - 0.05, 0.8]); });
    gp.push([0.5, 9.7, 0.6], [2.2, 9.3, 0.3]); }
  const gCurve = new THREE.CatmullRomCurve3(gp.map((p) => new THREE.Vector3(...p)), false, 'catmullrom', 0.5);
  const GS = 420, GR = 12, GRAD = 0.5;
  const gGeo = new THREE.TubeGeometry(gCurve, GS, GRAD, GR, false); const gBase = gGeo.attributes.position.array.slice();
  const gC = []; for (let i = 0; i <= GS; i++) gC.push(gCurve.getPointAt(i / GS));
  const gut = new THREE.Mesh(gGeo, new THREE.MeshStandardMaterial({ map: foldTex('#ffa07a', 'rgba(200,90,60,0.5)', 9, 40, 4), roughness: 0.45, emissive: new THREE.Color(0x3a1008), emissiveIntensity: 0.4 }));
  X.add(gut);
  const lumps = { food: new THREE.Mesh(new THREE.SphereGeometry(0.52, 16, 12), mat(0x9a5a22, { roughness: 0.6 })),
    juice: new THREE.Mesh(new THREE.SphereGeometry(0.52, 16, 12), new THREE.MeshStandardMaterial({ color: 0x8fe04a, emissive: new THREE.Color(0x2f6a10), emissiveIntensity: 0.8, roughness: 0.2 })),
    air: sprite(X, BUB, 0xffffff, false, 0), glow: sprite(X, GLOW, 0x9fefff, true, 0) };
  X.add(lumps.food); X.add(lumps.juice); lumps.air.renderOrder = 6;
  const gutShape = (waves, stretch = 0) => {
    const p = gGeo.attributes.position.array;
    for (let i = 0; i <= GS; i++) {
      const u = i / GS; let f = 1 + 0.06 * stretch * Math.sin(u * 40);
      for (const w of waves) { const d = u - w.u, a = w.amp ?? 1; f *= 1 - 0.5 * a * Math.exp(-((d / 0.016) ** 2)); f *= 1 + 0.4 * a * Math.exp(-(((d - 0.026) / 0.014) ** 2)); }
      const c = gC[i];
      for (let j = 0; j <= GR; j++) { const k = (i * (GR + 1) + j) * 3; p[k] = c.x + (gBase[k] - c.x) * f; p[k + 1] = c.y + (gBase[k + 1] - c.y) * f; p[k + 2] = c.z + (gBase[k + 2] - c.z) * f; }
    }
    gGeo.attributes.position.needsUpdate = true; gGeo.computeVertexNormals();
  };
  // the nerve up to the brain, and the brain in his head
  const nCurve = new THREE.CatmullRomCurve3([[3.6, 21.6, 0.6], [2.4, 22.8, 0.9], [0.9, 24.4, 0.8], [0.2, 26.6, 0.4], [0, 28.4, 0.2]].map((p) => new THREE.Vector3(...p)));
  const nM = new THREE.MeshStandardMaterial({ color: 0xffe14a, emissive: new THREE.Color(0xffc81a), emissiveIntensity: 0, roughness: 0.4, transparent: true, opacity: 0.35 });
  const nerve = new THREE.Mesh(new THREE.TubeGeometry(nCurve, 60, 0.16, 8, false), nM); X.add(nerve);
  const brain = new THREE.Group(); brain.position.set(0, 29.9, 0.2); X.add(brain);
  const bM = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 28), new THREE.MeshStandardMaterial({ map: foldTex('#ffa8c4', 'rgba(200,70,120,0.55)', 11, 34, 5), roughness: 0.5, emissive: new THREE.Color(0x4a1028), emissiveIntensity: 0.4 }));
  bM.scale.set(3.4, 2.3, 2.9); brain.add(bM);
  const BF = { happy: faceTex('happy'), ding: faceTex('ding'), hungry: faceTex('hungry') };
  const bfM = new THREE.MeshBasicMaterial({ map: BF.happy, transparent: true, depthWrite: false });
  const bf = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.8), bfM); bf.position.set(0, -0.3, 2.95); bf.renderOrder = 5; brain.add(bf);
  const msg = sprite(X, textTex(), 0xffffff, false, 0); msg.renderOrder = 10; msg.material.depthTest = false;
  // name tags
  const tags = { st: sprite(X, tagTex('STOMACH', '#ff8ab0'), 0xffffff, false, 0), gut: sprite(X, tagTex('GUT', '#ffb07a'), 0xffffff, false, 0), brain: sprite(X, tagTex('BRAIN', '#ffd0e0'), 0xffffff, false, 0) };
  for (const t of Object.values(tags)) { t.renderOrder = 11; t.material.depthTest = false; }
  tags.st.position.set(0.6, 23.3, 4.4); tags.gut.position.set(-1.0, 8.4, 4.4); tags.brain.position.set(0, 35.6, 4.0);

  // the toothpaste tube (cap at the bottom), squeezed flat from the top, onto a giant toothbrush
  const tp = new THREE.Group(); tp.position.set(...TP); X.add(tp);
  const tGeo = new THREE.CylinderGeometry(2.1, 2.1, 10, 40, 40, true); const tBase = tGeo.attributes.position.array.slice();
  const tube = new THREE.Mesh(tGeo, new THREE.MeshStandardMaterial({ map: tubeTex(), roughness: 0.35, side: THREE.DoubleSide })); tube.position.y = 18; tp.add(tube);
  const crimp = box(tp, 4.6, 1.0, 0.5, 0xf4f4f4, 0, 23.4, 0, { r: 0.15 });
  { const sh = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 0.75, 1.3, 40), mat(0xffffff, { roughness: 0.35 })); sh.position.y = 12.35; tp.add(sh);
    const nz = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.72, 0.9, 24), mat(0xe8e8e8, { roughness: 0.35 })); nz.position.y = 11.3; tp.add(nz); }
  const paste = new THREE.Group(); paste.position.y = 10.9; tp.add(paste);
  const pM = new THREE.MeshStandardMaterial({ map: stripeTex(), roughness: 0.3 });
  const pCyl = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 1, 24), pM); paste.add(pCyl);
  const pTip = new THREE.Mesh(new THREE.SphereGeometry(0.62, 20, 14), pM); paste.add(pTip);
  // the toothbrush: a white head with blue bristles under the nozzle, the handle off to the right
  box(tp, 6.4, 0.9, 2.4, 0xffffff, 0.6, 5.2, 0, { r: 0.35 });
  { const r = rng(3); for (let k = 0; k < 24; k++) box(tp, 0.42, 1.2, 0.42, k % 3 ? 0x6ac8ff : 0xffffff, -2.0 + (k % 8) * 0.72, 6.2, -0.75 + Math.floor(k / 8) * 0.75, { r: 0.08 }); }
  box(tp, 13, 0.9, 1.5, 0x2f8fd6, 10.0, 5.0, 0, { r: 0.4 });
  const tubeShape = (yr) => {   // yr: where the squeeze is, in tube-local y (5 = the top, -5 = the bottom)
    const p = tGeo.attributes.position.array;
    for (let i = 0; i < p.length; i += 3) {
      const y = tBase[i + 1], k = smooth(yr - 0.7, yr + 0.7, y);
      p[i] = tBase[i] * lerp(1.04, 1.3, k); p[i + 1] = y; p[i + 2] = tBase[i + 2] * lerp(1.04, 0.16, k);
    }
    tGeo.attributes.position.needsUpdate = true; tGeo.computeVertexNormals();
  };
  tubeShape(5.6);

  // S.body.set(T, opts): everything in the diorama for one moment
  const W = new THREE.Vector3();
  let lastSt = null, lastGut = null, lastTube = null;
  S.body = {
    X, st, brain, ST, gC,
    // the world position of the gut at u (0..1), and of a point in the stomach (its own frame, in units of the bean)
    gutAt: (u) => { const c = gC[Math.round(clamp(u) * GS)]; return [BODY[0] + c.x, c.y, BODY[1] + c.z]; },
    stAt: (x = 0, y = 0, z = 0) => { st.updateMatrixWorld(true); W.set(x * SX, y * SY, z * SZ); st.localToWorld(W); return [W.x, W.y, W.z]; },
    set(T, o = {}) {
      // the stomach's squeeze (o.ys: -1.2..1.2 down the bean, o.amp) and a slow breath
      const key1 = `${(o.ys ?? 0).toFixed(3)}:${(o.amp ?? 0).toFixed(3)}:${(o.breathe ?? 0).toFixed(3)}`;
      if (key1 !== lastSt) { shape(o.ys ?? 0, o.amp ?? 0, o.breathe ?? 0); lastSt = key1; }
      st.scale.set(1, 1 + (o.stretch ?? 0) * 0.12, 1); st.rotation.set(0, (o.shake ?? 0) * 0.25 * Math.sin(T * 14), -0.55 + (o.shake ?? 0) * 0.08 * Math.sin(T * 14));
      const f = o.face ?? 'happy'; if (sfM.map !== FT[f]) { sfM.map = FT[f]; sfM.needsUpdate = true; }
      // food: o.food (0..1 of the pieces), o.drop (0..1: they fall in from above), o.jiggle
      const nf = Math.round((o.food ?? 0) * food.length);
      food.forEach((m, i) => { m.visible = i < nf; if (!m.visible) return;
        const h = m.userData.home, dk = o.drop === undefined ? 1 : easeOut(clamp((o.drop - m.userData.d * 0.45) / 0.55)), j = (o.jiggle ?? 0.5) * 0.12;
        m.position.set(h[0] + Math.sin(T * 3 + i) * j, lerp(h[1] + 7, h[1], dk) + Math.cos(T * 2.6 + i) * j, h[2]); m.rotation.set(m.userData.rot[0] + T * 0.3, m.userData.rot[1], m.userData.rot[2]); });
      const jl = o.juice ?? 0.4; juice.visible = jl > 0.01; juice.scale.set(1.5 * Math.max(0.3, jl), 0.95 * jl + 0.05, 1.25 * Math.max(0.3, jl)); juice.position.set(0.3 + Math.sin(T * 2.4) * 0.12, -2.55 + 0.5 * jl, 0);
      const ak = o.air ?? 0.3; air.forEach((s, i) => { const v = i < Math.round(ak * air.length); s.visible = v; if (!v) return;
        const a = s.userData.a + T * 0.6, yn = s.userData.y + 0.05 * Math.sin(T * 2 + i), rr = 0.5 * Math.sqrt(1 - yn * yn) * fat(yn);
        s.position.set(Math.cos(a) * rr * SX + bend(yn), yn * SY, Math.sin(a) * rr * SZ + 0.3); const sc = 0.45 + 0.25 * ((i * 7) % 3) / 2; s.scale.set(sc, sc, 1); s.material.opacity = 0.95; });
      // the cleaning wave's hoop: o.hoop (0..1 bright), at o.ys
      const hk = o.hoop ?? 0; hoop.visible = hk > 0.01; hoopGlow.visible = hoop.visible;
      if (hoop.visible) { const yn = clamp(o.ys ?? 0, -0.98, 0.98), r = Math.sqrt(1 - yn * yn) * fat(yn) * (1 - (o.amp ?? 0)) * 1.04;
        hoop.position.set(bend(yn), yn * SY, 0); hoop.scale.set(SX * r, SZ * r, 1); hoop.material.opacity = hk;
        hoopGlow.position.set(bend(yn), yn * SY, SZ * r * 0.6); hoopGlow.scale.set(SX * 3.6, SX * 1.8, 1); hoopGlow.material.opacity = 0.8 * hk; }
      // the sponge (o.scrub 0..1) and its soap
      const sk = o.scrub ?? 0; sponge.visible = sk > 0.01;
      if (sponge.visible) { const pop = easeOut(clamp(sk * 1.6)); sponge.scale.setScalar(Math.max(0.01, pop));
        sponge.position.set(0.5 + 0.75 * Math.sin(T * 9), -0.5 + 0.5 * Math.sin(T * 4.5), 1.35); sponge.rotation.set(0.3, 0.2, 0.35 * Math.sin(T * 9)); }
      soap.forEach((s, i) => { s.visible = sk > 0.01; if (!s.visible) return; const ph = (T * 0.5 + i / soap.length) % 1;
        s.position.set(0.4 + Math.sin(s.userData.a + T) * 1.4, -1.0 + ph * 3.6, 0.9 + Math.cos(s.userData.a) * 0.6); const sc = 0.3 + 0.35 * ((i * 5) % 4) / 3; s.scale.set(sc, sc, 1); s.material.opacity = sk * Math.sin(ph * Math.PI); });
      if (o.shine) { st.updateMatrixWorld(true); W.set(0.4 * SX + bend(0.2), 0.6 * SY, SZ * 1.1); st.localToWorld(W); W.x -= BODY[0]; W.z -= BODY[1]; shine([W.x, W.y, W.z], o.shine.size, o.shine.op, T); } else shine([0, 0, 0], 1, 0);
      // the gut's waves: o.gut = [{ u, amp, kind: 'food'|'juice'|'air'|'glow' }]
      const waves = o.gut ?? [];
      const key2 = waves.map((w) => `${w.u.toFixed(4)}:${(w.amp ?? 1).toFixed(2)}`).join('|') + ':' + (o.stretch ?? 0).toFixed(3);
      if (key2 !== lastGut) { gutShape(waves, o.stretch ?? 0); lastGut = key2; }
      gut.scale.set(1, 1, 1);
      for (const [k, m] of Object.entries(lumps)) m.visible = false;
      for (const w of waves) { if (!w.kind || w.u < 0 || w.u > 1) continue; const m = lumps[w.kind]; const c = gC[Math.round(clamp(w.u + 0.026) * GS)];
        m.visible = true; m.position.set(c.x, c.y, c.z + (w.kind === 'air' || w.kind === 'glow' ? 0.8 : 0.45));
        if (m.isSprite) { const sc = w.kind === 'glow' ? 3.2 : 1.1; m.scale.set(sc, sc, 1); m.material.opacity = w.kind === 'glow' ? 0.9 : 1; } }
      // the nerve and the text message; the brain's face
      nM.emissiveIntensity = 1.6 * (o.nerve ?? 0); nM.opacity = 0.35 + 0.65 * (o.nerve ?? 0);
      msg.visible = o.text !== undefined && o.text !== null;
      if (msg.visible) { const q = nCurve.getPointAt(clamp(o.text)); msg.position.set(q.x + 3.2, q.y + 1.2, q.z + 3); const pop = easeBack(clamp((o.textPop ?? 1))); msg.scale.set(7.6 * pop, 7.6 * pop * 300 / 512, 1); msg.material.opacity = o.textOp ?? 1; }
      const b = o.brain ?? 'happy'; if (bfM.map !== BF[b]) { bfM.map = BF[b]; bfM.needsUpdate = true; }
      brain.scale.setScalar(1 + (o.brainPop ?? 0) * 0.12);
      const hfk = o.head ?? null; hf.visible = !!hfk; if (hfk && hfM.map !== HF[hfk]) { hfM.map = HF[hfk]; hfM.needsUpdate = true; }
      // name tags
      for (const [k, t] of Object.entries(tags)) { const v = (o.tags ?? {})[k] ?? 0; t.visible = v > 0.01; if (!t.visible) continue;
        const pop = v < 1 ? easeBack(v) : 1; t.scale.set(5.2 * pop, 5.2 * pop * 140 / 512, 1); t.material.opacity = clamp(v * 3); }
      // the toothpaste: o.paste (0..1)
      tp.visible = o.paste !== undefined;
      if (tp.visible) { const pk = clamp(o.paste); const yr = lerp(5.6, -4.6, smooth(0, 0.8, pk));
        if (yr !== lastTube) { tubeShape(yr); lastTube = yr; }
        crimp.scale.set(1 + 0.1 * pk, 1, 1);
        const len = 4.0 * smooth(0.15, 1, pk); paste.visible = len > 0.05; pCyl.scale.set(1, Math.max(0.01, len), 1); pCyl.position.y = -len / 2; pTip.position.y = -len; }
    },
    reset() { this.set(0, {}); X.visible = false; tp.visible = false; },
  };
  S.places.body = X;

  const reset0 = S.reset;
  S.reset = () => { reset0(); S.say2Off(); S.growl(0); S.sand.visible = false; S.body.reset(); };
  S.reset();
  return S;
}
