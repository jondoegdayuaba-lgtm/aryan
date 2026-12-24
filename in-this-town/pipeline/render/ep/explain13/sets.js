// Sets for "Explained #13: What happens when you crack your knuckles?".
// The family's house from #9 to #12 (imported from #12's sets: the kitchen, Max, Lily, Dad, Pepper), plus:
//  - far away, the giant knuckle (JOINT): a cutaway of a finger floating in a warm dark void: the skin's back half, two finger
//    bones meeting at the joint (white bone, blue-white cartilage caps), the joint bag (a see-through pink sleeve) filled
//    with slippery juice (pale gold), tiny glowing specks of gas hiding in the juice, and THE bubble, which pops into
//    being when the bones are pulled apart (and slowly melts back into specks);
//  - the doctor's office (DOC): a small room with a desk, a bookshelf, a diploma, a window and a tear-off calendar that
//    counts the years; the doctor, whose hair and beard go from brown to white;
//  - speech bubbles of our own (CRACK!, POP!, EWW!, ?, !).
import * as THREE from 'three';
import { box, mat, canvasTex, rng, clamp, lerp, smooth, easeOut, glowSprite } from '/src/lib.js';
import { Character } from '/src/char.js';
import { makeHome as makeHome12, TABLE, TTOP, SEATS, DADP, DOGP } from '../explain12/sets.js';
export { TABLE, TTOP, SEATS, DADP, DOGP };

export const JOINT = [2600, -2600];   // the giant knuckle (the finger runs along x, centred at y = FY)
export const FY = 8;
export const DOC = [2600, 2600];      // the doctor's office (he stands at its centre, facing +z)

const GLOW = glowSprite();
const sprite = (parent, map, color = 0xffffff, additive = false, opacity = 0) => {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, color, transparent: true, opacity, depthWrite: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending }));
  parent.add(s); return s;
};
const gradTex = (top, bottom) => canvasTex(16, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, top); gr.addColorStop(1, bottom); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
const bubbleTex = (text, bg = '#ffffff', fg = '#1a1a2a', px = 92, W = 320) => { const t = canvasTex(W, 220, (g, w, h) => {
  g.clearRect(0, 0, w, h);
  g.fillStyle = bg; g.strokeStyle = '#1a1a2a'; g.lineWidth = 10;
  g.beginPath(); g.roundRect(14, 14, w - 28, h - 70, 46); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(w * 0.42, h - 60); g.lineTo(w * 0.36, h - 14); g.lineTo(w * 0.56, h - 60); g.closePath(); g.fill();
  g.beginPath(); g.moveTo(w * 0.42, h - 58); g.lineTo(w * 0.36, h - 14); g.lineTo(w * 0.56, h - 58); g.stroke();
  g.fillStyle = bg; g.fillRect(w * 0.4, h - 66, w * 0.18, 12);
  g.fillStyle = fg; g.font = `900 ${px}px Montserrat, 'Noto Color Emoji'`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, w / 2, (h - 56) / 2 + 10);
}); t.userData = { aspect: 220 / W, wide: W / 320 }; return t; };
// a comic burst ("CRACK!"): a spiky star with the word in it
const burstTex = (text, bg = '#ffe11f', fg = '#e0453a', px = 84) => { const t = canvasTex(360, 260, (g, w, h) => {
  g.clearRect(0, 0, w, h); g.save(); g.translate(w / 2, h / 2);
  g.beginPath(); for (let i = 0; i < 28; i++) { const a = i / 28 * Math.PI * 2, r = i % 2 ? 0.62 : 1; g.lineTo(Math.cos(a) * r * w * 0.47, Math.sin(a) * r * h * 0.47); } g.closePath();
  g.fillStyle = bg; g.fill(); g.lineWidth = 9; g.strokeStyle = '#1a1a2a'; g.stroke();
  g.rotate(-0.12); g.font = `900 ${px}px Montserrat`; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineWidth = 12; g.strokeStyle = '#1a1a2a'; g.strokeText(text, 0, 4); g.fillStyle = fg; g.fillText(text, 0, 4); g.restore();
}); t.userData = { aspect: 260 / 360, wide: 1.125 }; return t; };
const tagTex = (text, color = '#ffffff') => { const t = canvasTex(512, 128, (g, w, h) => {
  g.clearRect(0, 0, w, h); let px = 60; g.font = `900 ${px}px Montserrat, 'Noto Color Emoji'`; g.textAlign = 'center'; g.textBaseline = 'middle';
  while (g.measureText(text).width > w - 76 && px > 24) { px -= 2; g.font = `900 ${px}px Montserrat, 'Noto Color Emoji'`; }
  const tw = Math.min(w - 12, g.measureText(text).width + 56);
  g.fillStyle = 'rgba(10,14,30,0.82)'; g.beginPath(); g.roundRect((w - tw) / 2, 18, tw, h - 36, (h - 36) / 2); g.fill();
  g.lineWidth = 6; g.strokeStyle = color; g.stroke(); g.fillStyle = color; g.fillText(text, w / 2, h / 2 + 3);
}); return t; };
const easeBack = (k) => { const c = 1.9; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };

export function makeHome() {
  const S = makeHome12();
  const scene = S.scene;

  // ---- speech bubbles and bursts ----
  const BT = { 'EWW!': bubbleTex('EWW!', '#b8f07a', '#1a1a2a', 96), '?': bubbleTex('?', '#ffffff', '#3a5aff', 130), '!': bubbleTex('!', '#ffe11f', '#e0453a', 130),
    'STOP!': bubbleTex('STOP!', '#ffffff', '#e0453a', 92), 'HA!': bubbleTex('HA!', '#ffffff', '#e0453a', 96), '...': bubbleTex('...', '#ffffff', '#7a7a8a', 110),
    'CRACK!': burstTex('CRACK!'), 'POP!': burstTex('POP!', '#ffffff', '#3a8aff', 108), 'pop.': burstTex('pop.', '#ffffff', '#3a8aff', 92), 'nothing': bubbleTex('...?', '#ffffff', '#7a7a8a', 96), 'OK': bubbleTex('✅', '#ffffff', '#3aa86a', 110) };
  const bubs = Array.from({ length: 5 }, () => { const s = sprite(scene, BT['?'], 0xd8d8d8, false, 0); s.renderOrder = 9; s.material.depthTest = false; return s; });
  S.say4 = (i, text, pos, k, size = 1.6, op = 1, rot = 0) => {
    const s = bubs[i]; s.visible = k > 0.01 && op > 0.01; if (!s.visible) return;
    if (s.material.map !== BT[text]) { s.material.map = BT[text]; s.material.needsUpdate = true; }
    const pop = k < 1 ? easeBack(k) : 1, ud = BT[text].userData; s.scale.set(size * pop * ud.wide, size * pop * ud.wide * ud.aspect, 1); s.position.copy(pos); s.material.opacity = clamp(k * 3) * op; s.material.rotation = rot;
  };
  S.say4Off = () => { for (const s of bubs) s.visible = false; };

  // ================= the giant knuckle =================
  const X = new THREE.Group(); X.position.set(JOINT[0], 0, JOINT[1]); scene.add(X);
  const F = new THREE.Group(); F.position.y = FY; X.add(F);     // the finger (along x)
  { const m = new THREE.Mesh(new THREE.SphereGeometry(140, 40, 20), new THREE.MeshBasicMaterial({ map: gradTex('#5a1a40', '#12060f'), side: THREE.BackSide, fog: false })); m.position.y = 10; X.add(m);
    // soft glowing specks drifting in the dark (depth)
    const r = rng(4);
    for (let i = 0; i < 26; i++) { const s = sprite(X, GLOW, i % 3 ? 0xff7ab0 : 0xffc070, true, 0.12 + r() * 0.12); s.position.set(-40 + r() * 80, -6 + r() * 34, -30 - r() * 40); s.scale.setScalar(1 + r() * 3); }
    const key = new THREE.PointLight(0xfff0e6, 70, 80, 1.4); key.position.set(8, FY + 12, 16); X.add(key);
    const rim = new THREE.PointLight(0xff7ab0, 45, 80, 1.4); rim.position.set(-14, FY + 8, -12); X.add(rim);
    const fill = new THREE.PointLight(0x9ad8ff, 20, 60, 1.6); fill.position.set(0, FY - 6, 14); X.add(fill);
    S.jointGlow = new THREE.PointLight(0xbff0ff, 0, 18, 1.6); S.jointGlow.position.set(1.2, FY + 1.0, 4.6); X.add(S.jointGlow);
  }
  const BONE = mat(0xf6ecd6, { roughness: 0.55 }), CART = mat(0xcfeaff, { roughness: 0.2, metalness: 0.05 });
  // the skin's back half (the near half is cut away), with a nail at the tip end
  { const sk = new THREE.Mesh(new THREE.CylinderGeometry(5.4, 5.4, 34, 48, 1, true, Math.PI / 2, Math.PI), new THREE.MeshStandardMaterial({ color: 0xf3c9a6, roughness: 0.7, side: THREE.DoubleSide }));
    sk.rotation.z = Math.PI / 2; F.add(sk);
    const inner = new THREE.Mesh(new THREE.CylinderGeometry(5.0, 5.0, 34, 48, 1, true, Math.PI / 2, Math.PI), new THREE.MeshStandardMaterial({ color: 0xe8848e, roughness: 0.8, side: THREE.BackSide }));
    inner.rotation.z = Math.PI / 2; F.add(inner);
    // the cut edge (a pink rim along the top and bottom)
    for (const y of [-5.2, 5.2]) box(F, 34, 0.4, 0.5, 0xd8707e, 0, y, 0, { r: 0.15 });
    // the crease lines on the skin above the joint
    for (const x of [-0.6, 0.3, 1.2]) box(F, 0.12, 0.6, 2.4, 0xd9a88a, x, 5.25, -1.6, { r: 0.05 }); }
  // the left bone (fixed): a shaft and a round head, capped with cartilage
  const LB = new THREE.Group(); F.add(LB);
  box(LB, 11, 2.5, 2.5, 0, -8.0, 0, 0, { r: 1.0, material: BONE });
  { const hd = new THREE.Mesh(new THREE.SphereGeometry(1.75, 28, 18), BONE); hd.position.x = -2.2; hd.scale.set(1, 1.08, 1.08); LB.add(hd);
    const ca = new THREE.Mesh(new THREE.SphereGeometry(1.7, 28, 18, 0, Math.PI * 2, 0, Math.PI * 0.42), CART); ca.rotation.z = -Math.PI / 2; ca.position.x = -1.95; ca.scale.set(1.08, 1.0, 1.08); LB.add(ca); }
  // the right bone (moves when the finger is pulled): a flared base with a cartilage plate, and a shaft
  const RB = new THREE.Group(); F.add(RB);
  box(RB, 11, 2.4, 2.4, 0, 8.6, 0, 0, { r: 1.0, material: BONE });
  box(RB, 2.2, 3.6, 3.6, 0, 2.6, 0, 0, { r: 1.0, material: BONE });
  box(RB, 0.4, 3.2, 3.2, 0, 1.45, 0, 0, { r: 0.18, material: CART });
  // the joint bag (a see-through sleeve) and the juice inside it
  const bagM = new THREE.MeshStandardMaterial({ color: 0xff6f9a, transparent: true, opacity: 0.26, roughness: 0.35, side: THREE.DoubleSide, depthWrite: false, emissive: new THREE.Color(0x5a1030), emissiveIntensity: 0.15 });
  const juiceM = new THREE.MeshStandardMaterial({ color: 0xffd870, transparent: true, opacity: 0.22, roughness: 0.2, depthWrite: false, emissive: new THREE.Color(0x6a5020), emissiveIntensity: 0.15 });
  const BAG = new THREE.Group(); BAG.position.x = 0.2; F.add(BAG);
  { const b = new THREE.Mesh(new THREE.CylinderGeometry(3.3, 3.3, 7.2, 40, 1, true), bagM); b.rotation.z = Math.PI / 2; b.renderOrder = 3; BAG.add(b);
    for (const x of [-3.6, 3.6]) { const ri = new THREE.Mesh(new THREE.TorusGeometry(2.0, 0.45, 10, 32), mat(0xe8607e, { roughness: 0.5 })); ri.rotation.y = Math.PI / 2; ri.position.x = x; BAG.add(ri); }
    const j = new THREE.Mesh(new THREE.CylinderGeometry(3.1, 3.1, 7.0, 40, 1), juiceM); j.rotation.z = Math.PI / 2; j.renderOrder = 2; BAG.add(j); }
  // the gas specks (dissolved gas hiding in the juice)
  const gasM = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: new THREE.Color(0x9fe8ff), emissiveIntensity: 0.15, roughness: 0.2 });
  const r = rng(13);
  const specks = Array.from({ length: 70 }, () => {
    let x, y, z; do { x = -3.2 + r() * 6.8; const a = r() * Math.PI * 2, rr = 0.4 + r() * 2.5; y = Math.cos(a) * rr; z = Math.sin(a) * rr; } while ((x < -0.4 && Math.hypot(x + 2.2, y, z) < 1.95) || (x > 1.2 && Math.abs(y) < 1.9 && Math.abs(z) < 1.9));
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.05 + r() * 0.06, 8, 6), gasM); m.userData = { p: [x, y, z], ph: r() * 6.28 }; F.add(m); return m; });
  // THE bubble
  const bubM = new THREE.MeshStandardMaterial({ color: 0xdff6ff, transparent: true, opacity: 0.38, roughness: 0.04, metalness: 0.1, emissive: new THREE.Color(0x3a90c0), emissiveIntensity: 0.25, depthWrite: false });
  const bub = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 20), bubM); bub.renderOrder = 4; F.add(bub);
  const shine = sprite(F, GLOW, 0xffffff, true, 0); shine.renderOrder = 5;
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.9, 1.0, 48), new THREE.MeshBasicMaterial({ color: 0xbff4ff, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending })); ring.rotation.y = Math.PI / 2; F.add(ring);
  const BC = [0.55, 0, 0];   // where the bubble forms (between the bone ends)
  // pull (0..1): the bones pull apart and the bag stretches
  S.pull = (k) => { RB.position.x = 1.3 * k; BAG.scale.x = 1 + 0.16 * k; BAG.position.x = 0.2 + 0.6 * k; };
  // the specks: glow (0..1), gather (0..1) towards the bubble, dissolve (0..1, they drift back out of the bubble)
  S.gas = (T, glow = 0, gather = 0, hide = 0) => {
    gasM.emissiveIntensity = 0.15 + 0.9 * glow;
    specks.forEach((m, i) => { const u = m.userData, p = u.p; m.visible = hide < 1;
      const jx = 0.06 * Math.sin(T * 2.1 + u.ph), jy = 0.06 * Math.sin(T * 1.7 + u.ph * 2);
      const g = clamp(gather * 1.2 - (i % 7) * 0.03);
      m.position.set(lerp(p[0], BC[0] + 1.3 * 0.5, g) + jx, lerp(p[1], BC[1], g) + jy, lerp(p[2], BC[2], g));
      m.scale.setScalar(1 + glow * 0.4); });
  };
  // the bubble: size (0..1), pop flash k (0..1 after the pop)
  S.bubble = (size, flash = 0, T = 0) => {
    const s = 1.55 * size; bub.visible = size > 0.01; bub.scale.set(s * (1 + 0.04 * Math.sin(T * 9)), s * (1 - 0.03 * Math.sin(T * 9)), s);
    bub.position.set(BC[0] + 0.65 * S.pullK, BC[1], BC[2]);
    shine.position.set(bub.position.x - 0.4 * s, 0.45 * s, 0.6 * s); shine.scale.setScalar(0.9 * s); shine.material.opacity = 0.35 * clamp(size * 2);
    ring.visible = flash > 0 && flash < 1; ring.position.copy(bub.position); ring.scale.setScalar(1.6 + 6 * easeOut(flash)); ring.material.opacity = 0.6 * (1 - flash);
    S.jointGlow.intensity = 30 * Math.max(0, 1 - flash) * (flash > 0 ? 1 : 0) + 6 * size;
  };
  S.pullK = 0;
  const pull0 = S.pull; S.pull = (k) => { S.pullK = k; pull0(k); };
  // labels floating next to the parts: S.tag(i, text, pos [local to the finger], k, color)
  const TT = {};
  const tags = Array.from({ length: 5 }, () => { const s = sprite(F, null, 0xffffff, false, 0); s.material.depthTest = false; s.renderOrder = 10; return s; });
  S.tag = (i, text, pos, k, color = '#ffffff', size = 3.2) => { const s = tags[i]; s.visible = k > 0.01; if (!s.visible) return;
    const key = text + color; if (!TT[key]) TT[key] = tagTex(text, color);
    if (s.material.map !== TT[key]) { s.material.map = TT[key]; s.material.needsUpdate = true; }
    const p = k < 1 ? easeBack(k) : 1; s.scale.set(size * p, size * p / 4, 1); s.position.set(pos[0], pos[1], pos[2]); s.material.opacity = clamp(k * 3); };
  S.tagsOff = () => { for (const s of tags) s.visible = false; };
  S.places.joint = X;

  // ================= the doctor's office =================
  const O = new THREE.Group(); O.position.set(DOC[0], 0, DOC[1]); scene.add(O);
  { box(O, 30, 0.4, 26, 0xc08a5a, 0, -0.2, 0, { r: 0.05 });
    for (let k = 0; k < 10; k++) box(O, 30, 0.02, 0.06, 0xa06a3a, 0, 0.01, -12 + k * 2.6);
    box(O, 30, 14, 0.5, 0xbfe3d6, 0, 7, -6.5, { r: 0.05 }); box(O, 30, 1.2, 0.6, 0xf4f4ee, 0, 0.6, -6.2, { r: 0.05 });
    box(O, 0.5, 14, 26, 0xa9d4c6, -13, 7, 6, { r: 0.05 });
    // the window (sky and a tree outside)
    box(O, 6.4, 5.4, 0.3, 0xffffff, 7.5, 7.4, -6.2, { r: 0.08 });
    const sky = new THREE.Mesh(new THREE.PlaneGeometry(5.8, 4.8), new THREE.MeshBasicMaterial({ map: gradTex('#7ec4ff', '#dff2ff') })); sky.position.set(7.5, 7.4, -6.0); O.add(sky);
    box(O, 0.2, 4.8, 0.2, 0xffffff, 7.5, 7.4, -5.95); box(O, 5.8, 0.2, 0.2, 0xffffff, 7.5, 7.4, -5.95);
    // the diploma and the bookshelf
    box(O, 3.4, 2.4, 0.2, 0x8a5a32, -3.5, 8.6, -6.2, { r: 0.05 }); box(O, 2.9, 1.9, 0.22, 0xfff6dc, -3.5, 8.6, -6.15, { r: 0.03 });
    box(O, 1.6, 0.14, 0.24, 0x3a3a5a, -3.5, 8.9, -6.02); box(O, 1.0, 0.1, 0.24, 0x7a7a8a, -3.5, 8.4, -6.02);
    { const red = new THREE.Mesh(new THREE.CircleGeometry(0.25, 16), mat(0xd94a3d)); red.position.set(-2.6, 8.0, -6.0); O.add(red); }
    box(O, 5, 9, 1.6, 0x8a5a32, -9.5, 4.5, -5.4, { r: 0.08 });
    const rb = rng(21), BK = [0xd94a3d, 0x3a7ad9, 0xffd34d, 0x3aa86a, 0x8a4ad9, 0xff8a3d];
    for (let sh = 0; sh < 4; sh++) { box(O, 4.6, 0.2, 1.5, 0x6a4024, -9.5, 0.6 + sh * 2.2, -5.2);
      let x = -11.6; while (x < -7.6) { const w = 0.3 + rb() * 0.25, h = 1.2 + rb() * 0.6; box(O, w, h, 1.1, BK[Math.floor(rb() * 6)], x + w / 2, 0.7 + sh * 2.2 + h / 2, -5.1, { r: 0.03 }); x += w + 0.04; } }
    // the desk with a lamp, papers, a mug; a chair; a plant
    box(O, 7, 0.4, 3.4, 0x9a6a3e, 5.2, 3.2, -3.2, { r: 0.08 }); for (const [x, z] of [[2, -4.6], [8.4, -4.6], [2, -1.8], [8.4, -1.8]]) box(O, 0.4, 3.0, 0.4, 0x7a4a2a, x, 1.5, z);
    box(O, 1.6, 0.06, 2.0, 0xffffff, 4.4, 3.44, -3.0, { r: 0.02 }); box(O, 0.6, 0.7, 0.6, 0xd94a3d, 6.6, 3.75, -2.8, { r: 0.15 });
    box(O, 0.3, 1.6, 0.3, 0x2a2a2a, 7.8, 4.2, -4.0); box(O, 1.0, 0.5, 0.8, 0x3aa86a, 7.6, 5.0, -3.8, { r: 0.15 });
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.6, 1.4, 16), mat(0xd9824a)); pot.position.set(11.5, 0.7, -4.6); O.add(pot);
    for (let k = 0; k < 6; k++) { const l = box(O, 0.3, 2.4, 0.9, 0x3a9a4a, 11.5, 2.6, -4.6, { r: 0.12 }); l.rotation.set(0.5 * Math.cos(k), k, 0.5 * Math.sin(k)); }
    const lamp = new THREE.PointLight(0xfff2dc, 60, 30, 1.5); lamp.position.set(2, 10, 6); O.add(lamp);
  }
  // the tear-off calendar on the wall: "YEAR n"
  const calTex = {}, cal = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 3.9), new THREE.MeshStandardMaterial({ roughness: 0.8 })); cal.position.set(3.4, 8.2, -6.2); O.add(cal);
  box(O, 3.6, 0.45, 0.3, 0xd94a3d, 3.4, 10.25, -6.2, { r: 0.08 });
  S.calendar = (n) => { n = Math.max(1, Math.round(n)); if (!calTex[n]) calTex[n] = canvasTex(260, 300, (g, w, h) => {
      g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); g.fillStyle = '#d94a3d'; g.fillRect(0, 0, w, 56);
      g.fillStyle = '#fff'; g.font = '900 40px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('YEAR', w / 2, 30);
      g.fillStyle = '#1a1a2a'; g.font = '900 150px Montserrat'; g.fillText(String(n), w / 2, 180); });
    if (cal.material.map !== calTex[n]) { cal.material.map = calTex[n]; cal.material.needsUpdate = true; } };
  S.calendar(1);
  // the doctor: a white coat, glasses, hair and a beard that go grey (age 0..1)
  const HAIR = 0x5a3a25;
  S.doc = new Character({ roblox: true, skin: 0xe8b894, hair: HAIR, hairStyle: 'short', beard: HAIR, shirt: 0xf8f8f8, tee: false, glasses: true,
    pants: 0x4a4a5a, sneakers: 0x2a2a2a, sole: 0x2a2a2a, scale: 0.98 });
  S.doc.root.visible = false; scene.add(S.doc.root); S.chars.doc = S.doc;
  const hairM = new THREE.MeshStandardMaterial({ color: HAIR, roughness: 0.8 });
  S.doc.root.traverse((o) => { if (o.isMesh && o.material && o.material.color && o.material.color.getHex() === HAIR) o.material = hairM; });
  const brown = new THREE.Color(HAIR), white = new THREE.Color(0xf2f2f2), grey = new THREE.Color(0x9a9a9a);
  S.docAge = (k) => { if (k < 0.5) hairM.color.lerpColors(brown, grey, k / 0.5); else hairM.color.lerpColors(grey, white, (k - 0.5) / 0.5); };
  S.places.doc = O;

  const reset0 = S.reset;
  S.reset = () => { reset0(); S.say4Off(); S.tagsOff(); S.pull(0); S.gas(0, 0, 0, 0); S.bubble(0, 0, 0); S.docAge(0); };
  S.reset();
  return S;
}
