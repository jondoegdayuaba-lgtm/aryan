// Sets for "Explained #12: Why do cats always land on their feet?".
// The family's house from #9 to #11 (imported from #11's sets: the kitchen, Max, Lily, Dad, Pepper the dog, Ginger the cat,
// and the snowy back yard), plus:
//  - far away, the slow-motion "lab" (SLOW): a dark studio with a glowing grid floor, the top of a giant fridge, and a big
//    blocky Ginger (BigCat) built in two halves (front and back) joined at the middle, so she can twist one half and then the
//    other about her spine. Her x-ray mode shows her bendy backbone (glowing bones that twist along with her);
//  - a kitten (grey, tiny) and a floor cushion in the kitchen;
//  - a snow pile in the yard (for Max), with snow puffs.
import * as THREE from 'three';
import { box, mat, canvasTex, rng, clamp, lerp, smooth, easeOut, glowSprite } from '/src/lib.js';
import * as K from '/src/kit.js';
import { Pet } from '/src/animals.js';
import { makeHome as makeHome11, TABLE, TTOP, SEATS, DADP, DOGP, YARD } from '../explain11/sets.js';
import { FRIDGE } from '../explain9/sets.js';
export { TABLE, TTOP, SEATS, DADP, DOGP, YARD, FRIDGE };

export const SLOW = [-1400, -2600];    // the slow-motion lab
export const LEDGE = 15.5;             // the top of the giant fridge in the lab
export const PILE = [1.0, 7.8];          // the snow pile (yard-local x, z)
export const KIT = [-3.2, 6.2];        // the kitten's cushion on the kitchen floor

const GLOW = glowSprite();
const sprite = (parent, map, color = 0xffffff, additive = false, opacity = 0) => {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, color, transparent: true, opacity, depthWrite: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending }));
  parent.add(s); return s;
};
const gradTex = (top, bottom) => canvasTex(16, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, top); gr.addColorStop(1, bottom); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
const gridTex = () => canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#121a36'; g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(255,170,90,0.35)'; g.lineWidth = 2;
  for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * 32, 0); g.lineTo(i * 32, h); g.stroke(); g.beginPath(); g.moveTo(0, i * 32); g.lineTo(w, i * 32); g.stroke(); }
}, { repeat: [14, 14] });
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

// ---- the big blocky cat's face (on a plane at the front of her head) ----
const catFace = (kind) => canvasTex(256, 224, (g, w, h) => {
  g.fillStyle = '#f08a2e'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#c96a1c'; for (const x of [96, 128, 160]) { g.beginPath(); g.moveTo(x - 8, 0); g.lineTo(x + 8, 0); g.lineTo(x, 34); g.fill(); }
  g.fillStyle = '#ffe8c8'; g.beginPath(); g.ellipse(128, 170, 70, 48, 0, 0, Math.PI * 2); g.fill();
  const eye = (x) => {
    if (kind === 'sleep') { g.strokeStyle = '#2a1a12'; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.arc(x, 92, 20, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke(); return; }
    if (kind === 'smug') { g.fillStyle = '#d8f07a'; g.beginPath(); g.ellipse(x, 98, 24, 15, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = '#1a1a1a'; g.fillRect(x - 4, 86, 8, 24);
      g.fillStyle = '#f08a2e'; g.fillRect(x - 28, 78, 56, 14); g.strokeStyle = '#2a1a12'; g.lineWidth = 6; g.beginPath(); g.moveTo(x - 26, 92); g.lineTo(x + 26, 92); g.stroke(); return; }
    const big = kind === 'shock';
    g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(x, 92, big ? 32 : 27, big ? 36 : 30, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#9ad84a'; g.beginPath(); g.ellipse(x, 94, big ? 22 : 22, big ? 26 : 25, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#111'; if (big) { g.beginPath(); g.arc(x, 94, 9, 0, 6.3); g.fill(); } else g.fillRect(x - 5, 74, 10, 40);
    g.fillStyle = '#fff'; g.beginPath(); g.arc(x - 8, 82, 6, 0, 6.3); g.fill();
    if (kind === 'focus') { g.strokeStyle = '#2a1a12'; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - 26, 56 + (x < 128 ? -6 : 6)); g.lineTo(x + 26, 56 + (x < 128 ? 6 : -6)); g.stroke(); }
  };
  eye(78); eye(178);
  g.fillStyle = '#ff7aa0'; g.beginPath(); g.moveTo(114, 138); g.lineTo(142, 138); g.lineTo(128, 156); g.closePath(); g.fill();
  g.strokeStyle = '#2a1a12'; g.lineWidth = 6; g.lineCap = 'round';
  if (kind === 'shock') { g.fillStyle = '#5a1a1a'; g.beginPath(); g.ellipse(128, 184, 14, 18, 0, 0, Math.PI * 2); g.fill(); }
  else { g.beginPath(); g.moveTo(128, 156); g.lineTo(128, 168); g.quadraticCurveTo(116, 184, 104, 172); g.moveTo(128, 168); g.quadraticCurveTo(140, 184, 152, 172); g.stroke(); }
  g.strokeStyle = 'rgba(255,255,255,0.9)'; g.lineWidth = 3;
  for (const s of [-1, 1]) for (const dy of [-10, 2, 14]) { g.beginPath(); g.moveTo(128 + s * 50, 160 + dy * 0.4); g.lineTo(128 + s * 124, 150 + dy * 1.6); g.stroke(); }
});

export class BigCat {
  constructor({ fur = 0xf08a2e, belly = 0xffe8c8, stripe = 0xc96a1c, ear = 0xd06a1e, collar = 0x7a3ad9, tag = 0xf5c542 } = {}) {
    const root = (this.root = new THREE.Group());
    this.mats = [];
    const M = (c, o = {}) => { const m = new THREE.MeshStandardMaterial({ color: c, roughness: 0.72, ...o }); this.mats.push(m); return m; };
    const mF = M(fur), mB = M(belly), mS = M(stripe), mE = M(ear), mP = M(0xff9ab8), mC = M(collar), mT = M(tag, { metalness: 0.6, roughness: 0.3 });
    const B = (p, w, h, d, m, x, y, z, r = 0.12) => box(p, w, h, d, 0, x, y, z, { r, material: m });
    const front = (this.front = new THREE.Group()), back = (this.back = new THREE.Group()); root.add(front, back);
    // the front half (chest, collar, head, front legs)
    B(front, 1.75, 1.35, 1.35, mF, 0.85, 0, 0, 0.3); B(front, 1.5, 0.3, 1.05, mB, 0.85, -0.56, 0, 0.12);
    for (let k = 0; k < 3; k++) B(front, 0.22, 0.12, 1.39, mS, 0.35 + k * 0.48, 0.62, 0, 0.05);
    B(front, 0.3, 1.45, 1.45, mC, 1.62, 0.05, 0, 0.12);
    { const t = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 8), mT); t.position.set(1.82, -0.62, 0); front.add(t); }
    const head = (this.head = new THREE.Group()); head.position.set(2.2, 0.42, 0); front.add(head);
    B(head, 1.25, 1.12, 1.3, mF, 0, 0, 0, 0.3);
    for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.6, 4), mE); e.position.set(-0.05, 0.75, s * 0.4); e.rotation.y = Math.PI / 4; head.add(e);
      const ei = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.4, 4), mP); ei.position.set(0.08, 0.72, s * 0.4); ei.rotation.y = Math.PI / 4; head.add(ei); }
    this.faces = { calm: catFace('calm'), shock: catFace('shock'), focus: catFace('focus'), smug: catFace('smug'), sleep: catFace('sleep') };
    this.faceM = new THREE.MeshBasicMaterial({ map: this.faces.calm, transparent: true }); this.mats.push(this.faceM);
    const fp = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.05), this.faceM); fp.rotation.y = Math.PI / 2; fp.position.set(0.64, 0, 0); head.add(fp);
    this.fl = []; this.bl = [];
    const leg = (p, x, z, arr, thick) => { const g = new THREE.Group(); g.position.set(x, -0.42, z); p.add(g);
      B(g, thick, 1.3, thick, mF, 0, -0.6, 0, 0.14); B(g, 0.52, 0.26, 0.56, mB, 0.06, -1.24, 0, 0.1); arr.push(g); return g; };
    for (const z of [-0.36, 0.36]) leg(front, 1.3, z, this.fl, 0.42);
    // the back half (hips, back legs, tail)
    B(back, 1.75, 1.35, 1.35, mF, -0.85, 0, 0, 0.3); B(back, 1.5, 0.3, 1.05, mB, -0.85, -0.56, 0, 0.12);
    for (let k = 0; k < 3; k++) B(back, 0.22, 0.12, 1.39, mS, -0.35 - k * 0.48, 0.62, 0, 0.05);
    for (const z of [-0.36, 0.36]) leg(back, -1.3, z, this.bl, 0.48);
    const tail = (this.tail = new THREE.Group()); tail.position.set(-1.7, 0.35, 0); back.add(tail);
    this.tailSeg = [];
    let p = tail; for (let k = 0; k < 4; k++) { const s = new THREE.Group(); s.position.set(k ? -0.62 : 0, 0, 0); p.add(s); B(s, 0.7, 0.34, 0.34, k % 2 ? mS : mF, -0.3, 0, 0, 0.15); this.tailSeg.push(s); p = s; }
    // the x-ray backbone: glowing bones along the spine (they twist along with the two halves)
    this.boneM = new THREE.MeshStandardMaterial({ color: 0xbff4ff, emissive: new THREE.Color(0x58d8ff), emissiveIntensity: 1.4, roughness: 0.4 });
    this.bones = [];
    for (let i = 0; i < 13; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.34, 0.34), this.boneM); b.visible = false; root.add(b); this.bones.push(b);
      const sp = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.24, 0.1), this.boneM); sp.position.y = 0.26; b.add(sp); }
    root.traverse((o) => { if (o.isMesh) o.castShadow = true; });
    this.set({});
  }
  // f, b: the front and back halves' roll about the spine (0 = upright, PI = upside down); h: the head's extra roll;
  // fl, bl: legs (-1 tucked .. 0 down .. 1 stretched forward/back); arch 0..1; squash 0..1 (landing); xray 0..1; face
  set({ f = 0, b = 0, h = 0, fl = 0, bl = 0, arch = 0, squash = 0, xray = 0, face = 'calm', tail = 0, T = 0 } = {}) {
    this.front.rotation.set(f, 0, -0.28 * arch); this.back.rotation.set(b, 0, 0.28 * arch);
    this.front.position.y = 0.1 * arch; this.back.position.y = 0.1 * arch;
    this.head.rotation.set(h, 0, 0.12 * arch);
    const fa = fl < 0 ? 1.3 * fl : 0.75 * fl, ba = bl < 0 ? -1.2 * bl : -0.75 * bl;
    for (const l of this.fl) { l.rotation.set(0, 0, fa); l.scale.y = 1 - 0.3 * squash; }
    for (const l of this.bl) { l.rotation.set(0, 0, ba); l.scale.y = 1 - 0.3 * squash; }
    this.root.scale.set(1 + 0.08 * squash, 1, 1 + 0.08 * squash);
    this.tailSeg.forEach((s, i) => { s.rotation.set(0, 0, 0.25 + 0.15 * Math.sin(T * 2 + i) + tail * 0.2); });
    if (this.faceM.map !== this.faces[face]) { this.faceM.map = this.faces[face]; this.faceM.needsUpdate = true; }
    // x-ray
    const xr = xray > 0.01;
    for (const m of this.mats) { const tr = xr || m === this.faceM; if (m.transparent !== tr) { m.transparent = tr; m.needsUpdate = true; } m.opacity = 1 - 0.72 * xray; m.depthWrite = !xr; }
    this.bones.forEach((bn, i) => { bn.visible = xr; if (!xr) return; const t = i / (this.bones.length - 1), x = lerp(-1.6, 1.75, t);
      const a = lerp(b, f, smooth(0.15, 0.85, t)); bn.position.set(x, 0.28 * Math.cos(a) + 0.1 * arch * Math.sin(t * Math.PI), 0.28 * Math.sin(a)); bn.rotation.set(a, 0, 0); });
    this.boneM.emissiveIntensity = 1.4 * xray;
    return this;
  }
}

export function makeHome() {
  const S = makeHome11();
  const scene = S.scene;

  // ---- speech bubbles of our own ----
  const BT = { 'WOOF!': bubbleTex('WOOF!', '#ffe11f', '#1a1a2a', 84, 360), 'Z z z': bubbleTex('Z z z', '#ffffff', '#5a4ad9', 84), '!': bubbleTex('!', '#ffe11f', '#e0453a', 130),
    'HA HA!': bubbleTex('HA HA!', '#ffffff', '#e0453a', 80, 360), '?': bubbleTex('?', '#ffffff', '#3a5aff', 130), 'NO!': bubbleTex('NO!', '#ffffff', '#e0453a', 96) };
  const bubs = Array.from({ length: 4 }, () => { const s = sprite(scene, BT['?'], 0xd8d8d8, false, 0); s.renderOrder = 9; s.material.depthTest = false; return s; });
  S.say3 = (i, text, pos, k, size = 1.6, op = 1) => {
    const s = bubs[i]; s.visible = k > 0.01 && op > 0.01; if (!s.visible) return;
    if (s.material.map !== BT[text]) { s.material.map = BT[text]; s.material.needsUpdate = true; }
    const pop = k < 1 ? easeBack(k) : 1, ud = BT[text].userData; s.scale.set(size * pop * ud.wide, size * pop * ud.wide * ud.aspect, 1); s.position.copy(pos); s.material.opacity = clamp(k * 3) * op;
  };
  S.say3Off = () => { for (const s of bubs) s.visible = false; };

  // ---- the kitten and its cushion ----
  S.kitten = new Pet({ kind: 'cat', fur: 0xa8a8b8, belly: 0xf4f0ea, ear: 0x7a7a8a, collar: 0xff5a8a, tag: 0xf5c542, scale: 0.3 });
  S.kitten.root.visible = false; scene.add(S.kitten.root);
  S.cushion = new THREE.Group(); scene.add(S.cushion);
  box(S.cushion, 1.7, 0.6, 1.7, 0xd94a6a, 0, 0.3, 0, { r: 0.28 }); box(S.cushion, 0.3, 0.14, 0.3, 0xffd34d, 0.55, 0.62, 0.55, { r: 0.06 });
  S.cushion.position.set(KIT[0], 0, KIT[1]); S.cushion.visible = false;

  // ---- the snow pile in the yard, and puffs of snow ----
  { const p = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 16, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xf6faff, roughness: 0.9, emissive: new THREE.Color(0x8aa4c4), emissiveIntensity: 0.3 }));
    p.scale.set(3.2, 2.1, 3.0); p.position.set(YARD[0] + PILE[0], 0, YARD[1] + PILE[1]); p.castShadow = true; p.receiveShadow = true; scene.add(p); S.pile = p;
    for (let k = 0; k < 7; k++) { const a = k / 7 * Math.PI * 2; const b = new THREE.Mesh(new THREE.SphereGeometry(0.6 + (k % 3) * 0.2, 12, 8), p.material); b.scale.y = 0.6; b.position.set(YARD[0] + PILE[0] + Math.cos(a) * 2.9, 0.1, YARD[1] + PILE[1] + Math.sin(a) * 2.7); scene.add(b); } }
  S.puffs = []; for (let i = 0; i < 14; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: K.puffTex(), color: 0xffffff, transparent: true, depthWrite: false })); s.visible = false; scene.add(s); S.puffs.push(s); }
  S.puff = (c, k, size = 1) => S.puffs.forEach((s, i) => { s.visible = k > 0 && k < 1; if (!s.visible) return; const a = i / 14 * Math.PI * 2, r0 = (0.5 + 3.2 * k) * size;
    s.position.set(c[0] + Math.cos(a) * r0, c[1] + 0.4 + k * 2.2 * (0.6 + 0.4 * (i % 3)), c[2] + Math.sin(a) * r0); s.scale.setScalar((1.2 + 1.6 * k) * size); s.material.opacity = 0.9 * (1 - k); });
  // a wooden crate in the snow next to the pile (Ginger sits on it)
  { const cr = new THREE.Group(); cr.position.set(YARD[0] - 5.6, 0, YARD[1] + 5.4); cr.rotation.y = 0.3; scene.add(cr);
    box(cr, 1.8, 1.5, 1.8, 0xb07a4a, 0, 0.75, 0, { r: 0.06 }); for (const y of [0.35, 1.15]) box(cr, 1.86, 0.16, 1.86, 0x8a5a32, 0, y, 0, { r: 0.04 });
    box(cr, 1.9, 0.3, 1.9, 0xffffff, 0, 1.6, 0, { r: 0.14 }); }
  S.CRATE = [YARD[0] - 5.6, 1.75, YARD[1] + 5.4];
  // a snow cap on Max's head (when he pops out of the pile)
  S.snowCap = box(S.max.head, 1.5, 0.5, 1.5, 0xffffff, 0, 1.05, 0, { r: 0.24 }); S.snowCap.visible = false;

  // ================= the slow-motion lab =================
  const X = new THREE.Group(); X.position.set(SLOW[0], 0, SLOW[1]); scene.add(X);
  { const m = new THREE.Mesh(new THREE.SphereGeometry(120, 40, 20), new THREE.MeshBasicMaterial({ map: gradTex('#2a2350', '#0b0f22'), side: THREE.BackSide, fog: false })); m.position.y = 10; X.add(m);
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(240, 240), new THREE.MeshStandardMaterial({ map: gridTex(), roughness: 0.6, emissive: new THREE.Color(0xffffff), emissiveMap: gridTex(), emissiveIntensity: 0.35 }));
    fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; X.add(fl);
    // a soft round mat where she lands
    const rug = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 4.2, 0.12, 40), mat(0x6a4ad9, { roughness: 0.8 })); rug.position.set(0, 0.06, 0); rug.receiveShadow = true; X.add(rug);
    // the top of the giant fridge (she rolls off its edge)
    box(X, 9, 1.0, 7, 0xe8eef4, -7.8, LEDGE - 0.5, 0, { r: 0.2 });
    box(X, 9, LEDGE - 1, 7, 0xdde4ea, -7.8, (LEDGE - 1) / 2, 0, { r: 0.2 });
    box(X, 0.3, 4.0, 0.4, 0xb0bac4, -3.4, LEDGE - 4.5, 2.6, { r: 0.1, matOpts: { metalness: 0.7, roughness: 0.25 } });
    // height ticks on a tall pole behind
    for (let k = 0; k <= 8; k++) box(X, 1.2, 0.12, 0.12, 0xffb050, 6.5, k * 2, -5, { r: 0.04, material: new THREE.MeshBasicMaterial({ color: 0xffb050 }) });
    box(X, 0.16, 16.2, 0.16, 0xffb050, 6.0, 8.1, -5, { material: new THREE.MeshBasicMaterial({ color: 0xffb050 }) });
    const key = new THREE.PointLight(0xfff0dc, 260, 90, 1.4); key.position.set(10, 22, 16); X.add(key);
    const rim = new THREE.PointLight(0x7ac8ff, 160, 90, 1.4); rim.position.set(-12, 12, -14); X.add(rim);
    const fill = new THREE.PointLight(0xffb070, 70, 60, 1.6); fill.position.set(0, 4, 14); X.add(fill);
  }
  S.big = new BigCat(); scene.add(S.big.root);
  // the big cat's centre at (x, y, z) in the lab, facing +z... (her head points along +x by default; ry turns her)
  S.bigAt = (x, y, z, ry = 0) => { S.big.root.position.set(x, y, z); S.big.root.rotation.set(0, ry, 0); };
  // motion streaks (falling lines) behind her
  S.streaks = Array.from({ length: 10 }, (_, i) => { const m = box(scene, 0.06, 3, 0.06, 0xffffff, 0, 0, 0, { material: new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0 }) }); return m; });
  S.streak = (c, k, T) => S.streaks.forEach((m, i) => { m.visible = k > 0.01; if (!m.visible) return; const a = i * 2.4; const f = (T * 1.2 + i * 0.37) % 1;
    m.position.set(c[0] + Math.cos(a) * (1.6 + (i % 3) * 0.5), c[1] + 1.5 + f * 4, c[2] + Math.sin(a) * 1.8); m.material.opacity = 0.5 * k * Math.sin(f * Math.PI); });

  S.places.slow = X;
  const reset0 = S.reset;
  S.reset = () => { reset0(); S.say3Off(); S.kitten.root.visible = false; S.cushion.visible = false; S.puff([0, 0, 0], 0); S.snowCap.visible = false; S.big.set({}); S.big.root.visible = false; S.streak([0, 0, 0], 0, 0);
    S.cat.root.rotation.set(0, 0, 0); };
  S.reset();
  return S;
}
