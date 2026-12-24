// Sets for "Explained #16: Why do you get dizzy after spinning?".
// The family's house from #9 to #15 (imported from #14's sets: the kitchen, Max, Lily, Dad, Pepper, the speech bubbles,
// and #9's giant see-through head with #14's brain faces), plus:
//  - in the giant head: the inner ear (three little loops filled with blue liquid, beside the ear), and a magnifier
//    bubble beside the head holding one loop, big: a glass ring of liquid (blue specks that show which way it moves),
//    white markers that turn with the head, and the cupula, a soft bump in the loop with tiny hairs that bend;
//  - on the kitchen table: a glass of water on a turntable, a red stripe on the glass, a rubber duck floating on it;
//  - dizzy stars that circle a head.
import * as THREE from 'three';
import { box, mat, canvasTex, clamp, lerp, glowSprite } from '/src/lib.js';
import { makeHome as makeHome14, TABLE, TTOP, SEATS, DADP, DOGP, HEAD } from '../explain14/sets.js';
export { TABLE, TTOP, SEATS, DADP, DOGP, HEAD };

export const CUP = [7.6, 3.5];               // the glass of water on the kitchen table
export const MAG = [15.5, 20.5, 3.0];        // the magnifier bubble, in the giant head's space (beside its right ear)
export const EARP = [6.2, 19.4, 0.4];        // the inner ear, in the giant head

const GLOW = glowSprite();
const sprite = (parent, map, color = 0xffffff, additive = false, opacity = 0) => {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, color, transparent: true, opacity, depthWrite: false, fog: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending }));
  parent.add(s); return s;
};
const starTex = canvasTex(128, 128, (g, w, h) => { g.clearRect(0, 0, w, h); g.font = "100px 'Noto Color Emoji'"; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('⭐', w / 2, h / 2 + 6); });
const tagTex = (text, color = '#ffffff') => canvasTex(512, 128, (g, w, h) => {
  g.clearRect(0, 0, w, h); let px = 60; g.font = `900 ${px}px Montserrat, 'Noto Color Emoji'`; g.textAlign = 'center'; g.textBaseline = 'middle';
  while (g.measureText(text).width > w - 76 && px > 24) { px -= 2; g.font = `900 ${px}px Montserrat, 'Noto Color Emoji'`; }
  const tw = Math.min(w - 12, g.measureText(text).width + 56);
  g.fillStyle = 'rgba(10,14,30,0.82)'; g.beginPath(); g.roundRect((w - tw) / 2, 18, tw, h - 36, (h - 36) / 2); g.fill();
  g.lineWidth = 6; g.strokeStyle = color; g.stroke(); g.fillStyle = color; g.fillText(text, w / 2, h / 2 + 3);
});
const easeBack = (k) => { const c = 1.9; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
const glass = (color = 0xdff4ff, op = 0.28) => new THREE.MeshPhysicalMaterial({ color, transparent: true, opacity: op, roughness: 0.05, metalness: 0, clearcoat: 1, depthWrite: false, side: THREE.DoubleSide });

export function makeHome() {
  const S = makeHome14();
  const scene = S.scene;
  const HX = S.head.X;
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  // the characters tip over around their feet: yaw first, then roll
  S.max.root.rotation.order = 'YXZ'; S.lily.root.rotation.order = 'YXZ'; S.dog.root.rotation.order = 'YXZ';

  // ---- the inner ear in the giant head: three loops of liquid ----
  const E3 = new THREE.Group(); E3.position.set(...EARP); HX.add(E3);
  const loopMat = glass(0xbfe8ff, 0.4);
  const loops = [];
  [[0, 0, 0], [Math.PI / 2, 0, 0], [0, Math.PI / 2, 0]].forEach((r, i) => {
    const g = new THREE.Group(); g.rotation.set(...r); E3.add(g);
    const t = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.2, 12, 40), loopMat); g.add(t);
    const fl = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.12, 8, 40), new THREE.MeshStandardMaterial({ color: 0x3aa8ff, emissive: new THREE.Color(0x1a6aff), emissiveIntensity: 0.6, transparent: true, opacity: 0.8 })); g.add(fl);
    g.position.set([0, 0.4, -0.4][i], [0.5, 0.2, 0.3][i], [0.2, -0.3, 0.3][i]);
    loops.push(g);
  });
  const vest = new THREE.Mesh(new THREE.SphereGeometry(0.55, 16, 12), new THREE.MeshStandardMaterial({ color: 0xff9ad0, emissive: new THREE.Color(0xff4a9a), emissiveIntensity: 0.3 })); vest.position.set(0, -0.4, 0); E3.add(vest);
  const e3Glow = sprite(HX, GLOW, 0x5ac8ff, true, 0); e3Glow.position.set(EARP[0], EARP[1], EARP[2] + 0.4); e3Glow.renderOrder = 7; e3Glow.material.depthTest = false;
  const E3SP = []; loops.forEach((g, li) => { for (let k = 0; k < 6; k++) { const s = sprite(g, GLOW, 0x7ad8ff, true, 0); s.renderOrder = 8; s.material.depthTest = false; E3SP.push([s, li, k / 6]); } });
  S.ear3 = (T, { show = 1, flow = 0.6, glow = 0 } = {}) => {
    E3.visible = show > 0.01; E3.scale.setScalar(Math.max(0.01, show * 1.15));
    e3Glow.visible = glow > 0.01; e3Glow.scale.set(5 * glow, 5 * glow, 1); e3Glow.material.opacity = 0.5 * glow;
    E3SP.forEach(([s, li, ph]) => { s.visible = show > 0.01; if (!s.visible) return; const a = (ph + T * flow * (li === 1 ? -1 : 1)) * Math.PI * 2;
      s.position.set(Math.cos(a), Math.sin(a), 0.15); s.scale.set(0.45, 0.45, 1); s.material.opacity = 0.9 * show; });
  };

  // ---- the magnifier bubble beside the head: ONE loop, big, seen from above at an angle ----
  const M = new THREE.Group(); M.position.set(...MAG); HX.add(M);
  const bub = new THREE.Mesh(new THREE.SphereGeometry(5.4, 40, 28), new THREE.MeshPhysicalMaterial({ color: 0xcfeaff, transparent: true, opacity: 0.12, roughness: 0.05, clearcoat: 1, depthWrite: false, side: THREE.BackSide }));
  M.add(bub);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(5.4, 0.12, 8, 80), new THREE.MeshBasicMaterial({ color: 0xffe11f, toneMapped: false })); M.add(rim);
  const RG = new THREE.Group(); RG.rotation.x = 0.0; M.add(RG);            // the loop (lies flat, in the x-z plane)
  const R = 3.3;
  const ringT = new THREE.Mesh(new THREE.TorusGeometry(R, 0.62, 18, 90), glass(0xdff4ff, 0.3)); ringT.rotation.x = Math.PI / 2; RG.add(ringT);
  const ringF = new THREE.Mesh(new THREE.TorusGeometry(R, 0.5, 14, 90), new THREE.MeshStandardMaterial({ color: 0x2a8aff, emissive: new THREE.Color(0x1a5aff), emissiveIntensity: 0.35, transparent: true, opacity: 0.45, depthWrite: false })); ringF.rotation.x = Math.PI / 2; RG.add(ringF);
  // the head's turn: white markers on the loop and the cupula with its hairs (all turn with the head)
  const HG = new THREE.Group(); RG.add(HG);
  for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + Math.PI / 4; const m = new THREE.Mesh(new THREE.TorusGeometry(0.66, 0.07, 8, 24), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }));
    m.position.set(Math.cos(a) * R, 0, Math.sin(a) * R); m.rotation.y = -a; HG.add(m); }
  const cup = new THREE.Group(); cup.position.set(R, 0, 0); cup.scale.setScalar(1.5); HG.add(cup);
  const cupB = new THREE.Mesh(new THREE.SphereGeometry(0.62, 20, 14), new THREE.MeshStandardMaterial({ color: 0xff8ac0, transparent: true, opacity: 0.7, emissive: new THREE.Color(0xff4a9a), emissiveIntensity: 0.35, depthWrite: false })); cupB.scale.set(1, 1, 0.45); cup.add(cupB);
  const hairs = [];
  for (let k = 0; k < 5; k++) { const hg = new THREE.Group(); hg.position.set((k - 2) * 0.18, -0.55, 0); cup.add(hg);
    const h = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, 1.0, 6), new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: new THREE.Color(0xffe0f0), emissiveIntensity: 0.6 })); h.position.y = 0.5; hg.add(h);
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffe11f, toneMapped: false })); tip.position.y = 1.0; hg.add(tip);
    hairs.push(hg); }
  const nerve = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 2.2, 8), new THREE.MeshStandardMaterial({ color: 0xffe11f, emissive: new THREE.Color(0xffb000), emissiveIntensity: 0.6 })); nerve.position.set(R + 0.2, -1.4, 0); nerve.rotation.z = 0.3; HG.add(nerve);
  const nGlow = sprite(HG, GLOW, 0xffe11f, true, 0); nGlow.position.set(R + 0.5, -2.4, 0); nGlow.renderOrder = 8; nGlow.material.depthTest = false;
  // the liquid: blue specks around the loop
  const SPK = Array.from({ length: 16 }, (_, i) => { const s = sprite(RG, GLOW, 0x7ad8ff, true, 0); s.renderOrder = 8; s.material.depthTest = false; return [s, i / 16]; });
  const mtags = Array.from({ length: 3 }, () => { const s = sprite(HX, null, 0xffffff, false, 0); s.renderOrder = 10; s.material.depthTest = false; s.visible = false; return s; });
  const tagCache = {};
  S.etag = (i, text, pos, k, color = '#ffffff', size = 5) => {
    const s = mtags[i]; if (k <= 0) { s.visible = false; return; }
    const key = text + color; if (!tagCache[key]) tagCache[key] = tagTex(text, color);
    s.material.map = tagCache[key]; s.material.needsUpdate = true; s.visible = true; s.position.set(...pos);
    const sc = size * easeBack(clamp(k)); s.scale.set(sc, sc / 4, 1); s.material.opacity = clamp(k * 3);
  };
  // the magnifier: show; hA: the head's angle (the markers and the cupula); fA: the liquid's angle; bend: the hairs
  // (-1..1, + = the liquid lags behind); fire: the nerve lights up
  S.mag = (T, { show = 1, hA = 0, fA = 0, bend = 0, fire = 0, tilt = 0.55 } = {}) => {
    M.visible = show > 0.01; if (!M.visible) return; M.scale.setScalar(Math.max(0.01, show));
    HG.rotation.y = hA;
    hairs.forEach((hg, k) => { hg.rotation.z = 0; hg.rotation.x = bend * (0.85 + 0.05 * k) + 0.04 * Math.sin(T * 9 + k); });
    SPK.forEach(([s, ph]) => { const a = ph * Math.PI * 2 + fA; s.position.set(Math.cos(a) * R, 0.15 * Math.sin(ph * 37), -Math.sin(a) * R); s.scale.set(0.7, 0.7, 1); s.material.opacity = 0.95; s.visible = true; });
    nGlow.visible = fire > 0.01; nGlow.scale.set(2.6 * fire, 2.6 * fire, 1); nGlow.material.opacity = 0.8 * fire * (0.75 + 0.25 * Math.sin(T * 20));
  };
  S.magOff = () => { M.visible = false; mtags.forEach((s) => { s.visible = false; }); };

  // ---- the glass of water on a turntable (kitchen table) ----
  const CG = new THREE.Group(); CG.position.set(CUP[0], TTOP, CUP[1]); scene.add(CG);
  const tt = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.0, 0.12, 40), mat(0x8a5a3a, { roughness: 0.6 })); tt.position.y = 0.06; CG.add(tt);
  const spinG = new THREE.Group(); spinG.position.y = 0.12; CG.add(spinG);
  const gl = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.62, 1.7, 40, 1, true), glass(0xeaf6ff, 0.25)); gl.position.y = 0.85; spinG.add(gl);
  const gb = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.08, 40), glass(0xeaf6ff, 0.5)); gb.position.y = 0.04; spinG.add(gb);
  const stripe = new THREE.Mesh(new THREE.CylinderGeometry(0.735, 0.635, 1.7, 40, 1, true, -0.18, 0.36), new THREE.MeshStandardMaterial({ color: 0xff3a3a, side: THREE.DoubleSide })); stripe.position.y = 0.85; spinG.add(stripe);
  const water = new THREE.Mesh(new THREE.CylinderGeometry(0.69, 0.62, 1.25, 40), new THREE.MeshStandardMaterial({ color: 0x5ab8ff, transparent: true, opacity: 0.55, roughness: 0.1, depthWrite: false })); water.position.y = 0.12 + 0.66; CG.add(water);
  const WG = new THREE.Group(); WG.position.y = 0.12 + 1.3; CG.add(WG);       // turns with the water
  const duck = new THREE.Group(); duck.position.set(0.36, 0, 0); WG.add(duck);
  { const b = new THREE.Mesh(new THREE.SphereGeometry(0.17, 16, 12), mat(0xffd21f)); b.scale.set(1.25, 0.8, 1); duck.add(b);
    const hd = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 10), mat(0xffd21f)); hd.position.set(0, 0.17, 0.12); duck.add(hd);
    const bk = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.12, 10), mat(0xff7a1a)); bk.rotation.x = Math.PI / 2; bk.position.set(0, 0.16, 0.25); duck.add(bk);
    for (const sx of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 6), mat(0x111111)); e.position.set(sx * 0.05, 0.21, 0.21); duck.add(e); } }
  duck.rotation.y = 0;
  // swirl lines on the water surface
  for (let k = 0; k < 3; k++) { const a0 = k * 2.1; const pts = []; for (let i = 0; i <= 16; i++) { const a = a0 + i * 0.07, r = 0.2 + 0.08 * k; pts.push(V(Math.cos(a) * r, 0.01, Math.sin(a) * r)); }
    const ln = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 20, 0.015, 4, false), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.8 })); WG.add(ln); }
  S.cup = (on, cA = 0, wA = 0) => { CG.visible = on; if (!on) return; spinG.rotation.y = cA; WG.rotation.y = wA; };

  // ---- the kitchen floor carries on toward the cameras (the wide shots stand back past the room's open front) ----
  { const fl = new THREE.Mesh(new THREE.BoxGeometry(40, 0.2, 40), mat(0xb57a4c, { roughness: 0.8 })); fl.position.set(7.6, -0.112, 31); fl.receiveShadow = true; scene.add(fl); S.floorExt = fl; }

  // ---- dizzy stars ----
  const STARS = Array.from({ length: 5 }, () => { const s = sprite(scene, starTex, 0xffffff, false, 0); s.renderOrder = 9; s.material.depthTest = false; return s; });
  S.stars = (c, T, k = 1, up = 1.25, r = 0.85) => {
    if (k <= 0) { STARS.forEach((s) => { s.visible = false; }); return; }
    const h = S.headPos(c, up);
    STARS.forEach((s, i) => { const a = T * 4.2 + i * Math.PI * 2 / STARS.length; s.visible = true; s.position.set(h.x + Math.cos(a) * r, h.y + 0.12 * Math.sin(a * 2), h.z + Math.sin(a) * r * 0.6);
      s.scale.set(0.42 * k, 0.42 * k, 1); s.material.opacity = k; });
  };

  const reset0 = S.reset;
  S.reset = () => { reset0(); S.magOff(); S.ear3(0, { show: 0 }); e3Glow.visible = false; S.cup(false); S.stars(null, 0, 0); };
  S.reset();
  return S;
}
