// Sets for "Explained #5: Why do onions make you cry?".
// One scene: a sunny kitchen (an island with a cutting board, the onion, a knife, a fridge, a stove, a table) with Dad,
// Lily and her little brother Max (in his swimming goggles); and far away the "zoom in" dioramas: the inside of an onion
// (a wall of cells like little water balloons, each keeping a blue and a yellow chemical apart; a giant knife slices
// down, the cells burst, the chemicals mix and purple gas floats up), a giant eye (nerves that light up when the gas
// lands, red veins, tears that flood in and wash it away), and a meadow where a rabbit tries to eat a wild onion.
import * as THREE from 'three';
import { box, mat, geo, canvasTex, rng, clamp, lerp, rbox, smooth } from '/src/lib.js';
import { Character } from '/src/char.js';
import * as K from '/src/kit.js';

export const ISL = [0, -3.2];      // the kitchen island (the cutting board on it)
export const IY = 3.4;             // the island top
export const BOARD = [0.2, -4.3];  // the cutting board centre
export const FRIDGE = [-11.2, -7.6];
export const TABLE = [7.6, 3.6];
export const CELLS = [0, -2600];   // inside the onion
export const EYE = [400, -2600];   // the giant eye
export const WILD = [800, -2600];  // the meadow

const LOOK = {
  dad: { roblox: true, skin: 0xe8b894, hair: 0x5a3a24, hairStyle: 'short', beard: 0x5a3a24, shirt: 0x3a7ad9, tee: true, apron: 0xffffff,
    pants: 0x34405e, jeans: true, sneakers: 0x2a2a2a, sole: 0xffffff, scale: 1.0 },
  lily: { roblox: true, skin: 0xf3c9a6, hair: 0xd9572b, hairStyle: 'pigtails', shirt: 0x58c8f0, tee: true, pants: 0x6a4ad9,
    sneakers: 0xffffff, sole: 0xff5a8a, scale: 0.74 },
  max: { roblox: true, skin: 0xf3c9a6, hair: 0xd9572b, hairStyle: 'messy', shirt: 0xffd34d, tee: true, pants: 0x3a7a4a,
    sneakers: 0xffffff, sole: 0x2a2a2a, scale: 0.62 },
  mom: { roblox: true, skin: 0xf3c9a6, hair: 0xd9572b, hairStyle: 'ponytail', shirt: 0xff6f91, tee: true, pants: 0x34405e, jeans: true,
    sneakers: 0xffffff, sole: 0xff5a8a, scale: 0.94 },
};

const gradTex = (top, bottom) => canvasTex(16, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, top); gr.addColorStop(1, bottom); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
const backdrop = (g, r, top, bottom) => {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 48, 24), new THREE.MeshBasicMaterial({ map: gradTex(top, bottom), side: THREE.BackSide, fog: false }));
  g.add(m); return m;
};
const signTex = (text, bg, fg, w = 512, h = 160, px = 70) => canvasTex(w, h, (g) => {
  g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = fg; g.font = `900 ${px}px Montserrat`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, w / 2, h / 2 + 4);
});
// onion skin: gold-brown with fine darker stripes running pole to pole
const skinTex = () => canvasTex(256, 256, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#c98a3a'); gr.addColorStop(0.5, '#e0a650'); gr.addColorStop(1, '#b8742e'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  const r = rng(4); for (let k = 0; k < 40; k++) { g.strokeStyle = `rgba(110,60,20,${0.15 + r() * 0.25})`; g.lineWidth = 1 + r() * 2; const x = r() * w; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + 8, h * 0.3, x - 8, h * 0.7, x + 3, h); g.stroke(); }
});
// the cut face: pale rings
const ringTex = () => canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#fbf6e8'; g.fillRect(0, 0, w, h);
  for (let k = 9; k > 0; k--) { g.beginPath(); g.ellipse(w / 2, h / 2 + 6, k * 13.5, k * 13.5, 0, 0, Math.PI * 2); g.fillStyle = k % 2 ? '#f4ecd4' : '#fffdf4'; g.fill(); g.strokeStyle = 'rgba(200,190,150,0.7)'; g.lineWidth = 2; g.stroke(); }
  g.fillStyle = '#e6f0c8'; g.beginPath(); g.ellipse(w / 2, h / 2 + 6, 10, 12, 0, 0, Math.PI * 2); g.fill();
});
// a little cartoon face (on the onion, on the chemicals, on the rabbit): eyes, brows, a mouth
const faceTex = (kind) => canvasTex(256, 256, (g, w, h) => {
  g.clearRect(0, 0, w, h);
  const eye = (x, y, r, look = 0) => { g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(x, y, r, r * 1.15, 0, 0, Math.PI * 2); g.fill(); g.lineWidth = 6; g.strokeStyle = '#1a1a1a'; g.stroke();
    g.fillStyle = '#1a1a1a'; g.beginPath(); g.arc(x + look * r * 0.45, y + r * 0.1, r * 0.48, 0, Math.PI * 2); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x + look * r * 0.45 - r * 0.15, y - r * 0.12, r * 0.14, 0, Math.PI * 2); g.fill(); };
  const brow = (x0, y0, x1, y1) => { g.strokeStyle = '#1a1a1a'; g.lineWidth = 14; g.lineCap = 'round'; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); };
  g.lineCap = 'round';
  if (kind === 'angry') { eye(88, 120, 34); eye(168, 120, 34); brow(52, 70, 118, 96); brow(204, 70, 138, 96);
    g.strokeStyle = '#1a1a1a'; g.lineWidth = 10; g.beginPath(); g.arc(128, 205, 30, 1.15 * Math.PI, 1.85 * Math.PI); g.stroke(); }
  if (kind === 'glareR' || kind === 'glareL') { const lk = kind === 'glareR' ? 1 : -1; eye(92, 120, 32, lk); eye(164, 120, 32, lk); brow(56, 76, 120, 96); brow(200, 76, 136, 96);
    g.strokeStyle = '#1a1a1a'; g.lineWidth = 9; g.beginPath(); g.moveTo(104, 196); g.lineTo(152, 192); g.stroke(); }
  if (kind === 'bunny' || kind === 'bunnyCry') {
    if (kind === 'bunny') { eye(90, 110, 26, 0.3); eye(166, 110, 26, 0.3); } else {
      g.strokeStyle = '#1a1a1a'; g.lineWidth = 9; for (const x of [90, 166]) { g.beginPath(); g.arc(x, 112, 22, 1.1 * Math.PI, 1.9 * Math.PI); g.stroke(); }
      g.fillStyle = 'rgba(90,180,255,0.95)'; for (const x of [90, 166]) { g.beginPath(); g.moveTo(x - 10, 122); g.lineTo(x + 10, 122); g.lineTo(x + 14, 250); g.lineTo(x - 14, 250); g.fill(); } }
    g.fillStyle = '#ff7aa8'; g.beginPath(); g.ellipse(128, 160, 16, 11, 0, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#1a1a1a'; g.lineWidth = 6; g.beginPath(); g.moveTo(128, 170); g.lineTo(128, 186); g.moveTo(128, 186); g.quadraticCurveTo(114, 198, 104, 188); g.moveTo(128, 186); g.quadraticCurveTo(142, 198, 152, 188); g.stroke();
    if (kind === 'bunnyCry') { g.fillStyle = '#1a1a1a'; g.beginPath(); g.ellipse(128, 214, 16, 12, 0, 0, Math.PI * 2); g.fill(); }
  }
});
const sprite = (parent, map, color = 0xffffff, additive = false, opacity = 0) => {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, color, transparent: true, opacity, depthWrite: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending }));
  parent.add(s); return s;
};
const PURPLE = 0xa86aff;

// an onion: the papery skin (a sphere), a pointy top, roots; if cut, two halves with the ring face up
function onion(parent, s = 1, tint = 0xffffff) {
  const g = new THREE.Group(); parent.add(g); g.scale.setScalar(s);
  const sk = new THREE.MeshStandardMaterial({ map: skinTex(), roughness: 0.55, color: tint });
  const whole = new THREE.Group(); g.add(whole);
  const b = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 24), sk); b.scale.set(1, 0.88, 1); b.position.y = 0.88; b.castShadow = true; whole.add(b);
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.6, 16), sk); tip.position.y = 1.95; whole.add(tip);
  for (let k = 0; k < 6; k++) { const rt = box(whole, 0.05, 0.25, 0.05, 0xe8d8b0, Math.cos(k) * 0.15, 0.05, Math.sin(k) * 0.15, { r: 0.01 }); rt.rotation.z = (k - 2.5) * 0.25; }
  // the angry face (on the hero onion only)
  const fc = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.2), new THREE.MeshBasicMaterial({ map: faceTex('angry'), transparent: true, depthWrite: false }));
  fc.position.set(0, 0.95, 1.0); whole.add(fc); fc.visible = false;
  // the two halves
  const halves = new THREE.Group(); g.add(halves); halves.visible = false;
  const ringM = new THREE.MeshStandardMaterial({ map: ringTex(), roughness: 0.4, color: tint });
  for (const sx of [-1, 1]) {
    const h = new THREE.Group(); halves.add(h);
    if (sx < 0) { h.position.set(-0.6, 0.86, 0); h.rotation.set(Math.PI, 0, 0); } else { h.position.set(0.75, 0, 0.1); h.rotation.set(0, 0.5, 0); }
    const hb = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), sk); hb.scale.set(1, 0.95, 0.88); hb.castShadow = true; h.add(hb);
    const cf = new THREE.Mesh(new THREE.CircleGeometry(1, 40), ringM); cf.rotation.x = Math.PI / 2; cf.scale.set(1, 0.88, 1); cf.position.y = 0.0; h.add(cf);
  }
  return { g, whole, halves, face: fc };
}

export function makeHome() {
  const scene = new THREE.Scene();
  const S = { scene, chars: {} };
  Object.assign(S, K.daylight(scene, { top: 0x3f8fe0, bottom: 0xcfe8ff, fog: 0xd6ebfb, near: 200, far: 1200, sun: 1.5, hemi: 1.2, shadow: 30 }));
  S.sun.color.setHex(0xfff0dc);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(1200, 1200), mat(0x6cc04a, { roughness: 0.95 })); ground.rotation.x = -Math.PI / 2; ground.position.y = -0.45; scene.add(ground);
  kitchen(scene, S);

  const mk = (k, look) => { const c = new Character(look); c.root.visible = false; scene.add(c.root); S.chars[k] = c; return c; };
  S.dad = mk('dad', LOOK.dad); S.lily = mk('lily', LOOK.lily); S.max = mk('max', LOOK.max); S.mom = mk('mom', LOOK.mom);
  // Max's swimming goggles (and a snorkel)
  { const gg = new THREE.Group(); S.max.head.add(gg); S.goggles = gg;
    for (const sx of [-1, 1]) { box(gg, 0.62, 0.48, 0.22, 0xff5a3a, sx * 0.36, 0.78, 0.66, { r: 0.18 });
      const ln = new THREE.Mesh(new THREE.CircleGeometry(0.2, 20), new THREE.MeshStandardMaterial({ color: 0x8fe0ff, roughness: 0.05, metalness: 0.3, emissive: new THREE.Color(0x2a7aa8), emissiveIntensity: 0.4 }));
      ln.position.set(sx * 0.36, 0.78, 0.78); gg.add(ln); }
    box(gg, 1.62, 0.16, 1.5, 0x2a2a2a, 0, 0.78, 0.02, { r: 0.06 });
    const sn = new THREE.Group(); gg.add(sn); S.snorkel = sn;
    box(sn, 0.18, 1.6, 0.18, 0x2fd0c0, 0.86, 1.2, 0.3, { r: 0.08 }); box(sn, 0.18, 0.18, 0.5, 0x2fd0c0, 0.86, 0.45, 0.5, { r: 0.08 }); box(sn, 0.3, 0.2, 0.2, 0xff5a3a, 0.86, 2.05, 0.3, { r: 0.08 }); }
  // the knife (held in a hand, or lying on the board)
  S.knife = new THREE.Group(); scene.add(S.knife);
  { const bl = box(S.knife, 0.06, 0.55, 2.0, 0xdfe6ee, 0, 0, 1.15, { r: 0.02, matOpts: { metalness: 0.9, roughness: 0.15 } }); bl.scale.y = 1;
    box(S.knife, 0.16, 0.3, 1.0, 0x2a2a2a, 0, 0.08, -0.25, { r: 0.08 }); }
  S.knifeAt = (p, dir, up = new THREE.Vector3(0, 1, 0)) => { S.knife.visible = true; S.knife.position.copy(p); const m = new THREE.Matrix4(); const z = dir.clone().normalize(), x = new THREE.Vector3().crossVectors(up, z).normalize(), y = new THREE.Vector3().crossVectors(z, x); m.makeBasis(x, y, z); S.knife.quaternion.setFromRotationMatrix(m); };

  makeCells(scene, S);
  makeEye(scene, S);
  makeWild(scene, S);

  const SUN0 = S.sun.intensity, HEMI0 = S.hemi.intensity;
  S.inside = (on) => { S.sun.intensity = on ? 0.12 : SUN0; S.hemi.intensity = on ? 0.35 : HEMI0; };
  S.put = (c, x, z, ry, pose = {}, face = 'neutral', y = 0) => { c.root.visible = true; c.at(x, y, z, ry); c.pose(pose); if (face) c.setFace(face); return c; };
  S.hand = (c, right = true, along = 1.85) => { c.root.updateMatrixWorld(true); const v = new THREE.Vector3(0, -along, 0.12); (right ? c.shR : c.shL).localToWorld(v); return v; };
  S.reset = () => {
    for (const c of Object.values(S.chars)) c.root.visible = false;
    S.goggles.visible = false; S.knife.visible = false;
    S.cells.reset(); S.eye.reset(); S.wild.reset();
    S.gas(0); S.frost(0); S.fridgeOpen(0);
    S.hero.g.visible = true; S.hero.whole.visible = true; S.hero.halves.visible = false; S.hero.face.visible = false; S.hero.g.position.set(BOARD[0] - 1.3, IY + 0.29, BOARD[1] + 0.3); S.hero.g.rotation.set(0, 0, 0);
    S.cutOnion.g.visible = true; S.cutOnion.whole.visible = false; S.cutOnion.halves.visible = true;
    S.pieces(0); S.coldOnion.g.visible = false; S.stool.visible = false;
    S.sunAt(0, 0); S.inside(false);
  };
  S.reset();
  return S;
}

// ---------- the kitchen ----------
function kitchen(scene, S) {
  const W = 28, D = 22, H = 14;
  K.room(scene, 0, 0, { W, D, H, wall: 0xfff4dc, floor: 'wood', window: true, wallpaper: '#fff4dc' });
  // back counter with cupboards, a sink under the window, a stove, upper cabinets
  const cy = 3.4;
  box(scene, W - 1.2, cy - 0.2, 2.8, 0x4cb8a8, 0, (cy - 0.2) / 2, -D / 2 + 1.7, { r: 0.08 });
  box(scene, W - 1.0, 0.3, 3.0, 0xf4f1ea, 0, cy - 0.05, -D / 2 + 1.7, { r: 0.05 });
  for (let k = -6; k <= 6; k++) box(scene, 0.06, 2.4, 0.06, 0x3a9a8a, k * 2.0, 1.6, -D / 2 + 3.12, { r: 0.02 });
  for (let k = -6; k <= 5; k++) box(scene, 0.5, 0.12, 0.12, 0xd0d6dc, k * 2.0 + 1.0, 2.7, -D / 2 + 3.18, { r: 0.05, matOpts: { metalness: 0.7, roughness: 0.3 } });
  box(scene, 4.4, 0.2, 2.2, 0xb0bac4, W * 0.22, cy + 0.02, -D / 2 + 1.7, { r: 0.08, matOpts: { metalness: 0.6, roughness: 0.25 } });
  box(scene, 0.25, 1.4, 0.25, 0xd0d6dc, W * 0.22, cy + 0.7, -D / 2 + 0.7, { r: 0.1, matOpts: { metalness: 0.8, roughness: 0.2 } });
  box(scene, 0.25, 0.25, 1.0, 0xd0d6dc, W * 0.22, cy + 1.35, -D / 2 + 1.1, { r: 0.1, matOpts: { metalness: 0.8, roughness: 0.2 } });
  box(scene, 4.6, 0.2, 2.6, 0x2a2a2e, -3.5, cy + 0.12, -D / 2 + 1.7, { r: 0.05 });
  for (const [x, z] of [[-4.6, -9.0], [-2.4, -9.0], [-4.6, -7.7], [-2.4, -7.7]]) { const b = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.07, 8, 24), mat(0x555560)); b.rotation.x = Math.PI / 2; b.position.set(x, cy + 0.26, z); scene.add(b); }
  // a pot on the stove
  { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.85, 1.1, 24), mat(0xe0453a, { roughness: 0.35 })); p.position.set(-4.6, cy + 0.8, -9.0); p.castShadow = true; scene.add(p);
    box(scene, 0.9, 0.12, 0.2, 0x2a2a2a, -5.9, cy + 1.2, -9.0, { r: 0.05 }); }
  for (const x of [-10, -6, 1.5, 11]) box(scene, 3.6, 3.2, 1.6, 0x4cb8a8, x, 10.6, -D / 2 + 1.1, { r: 0.08 });
  for (const x of [-10, -6, 1.5, 11]) box(scene, 0.12, 0.5, 0.12, 0xd0d6dc, x + 1.2, 9.6, -D / 2 + 1.95, { r: 0.05, matOpts: { metalness: 0.7 } });
  // a striped tile splashback
  const sb = new THREE.Mesh(new THREE.PlaneGeometry(W - 1.2, 3.6), new THREE.MeshStandardMaterial({ map: canvasTex(256, 64, (g, w, h) => { for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? '#ffffff' : '#ffe08a'; g.fillRect(i * 16, 0, 16, h); g.fillStyle = 'rgba(0,0,0,0.08)'; g.fillRect(i * 16, 0, 1, h); } }, { repeat: [6, 1] }), roughness: 0.4 }));
  sb.position.set(0, cy + 1.9, -D / 2 + 0.32); scene.add(sb);
  // the fridge (a hinged door with a light inside)
  const [fx, fz] = FRIDGE;
  const fg = new THREE.Group(); fg.position.set(fx, 0, fz); scene.add(fg);
  // an open shell (back, sides, top, bottom) so the inside shows when the door opens
  box(fg, 4.4, 9.4, 0.3, 0xd4dde6, 0, 4.7, -1.65, { r: 0.1 });
  for (const sx of [-1, 1]) box(fg, 0.3, 9.4, 3.6, 0xd4dde6, sx * 2.05, 4.7, 0, { r: 0.1 });
  box(fg, 4.4, 0.3, 3.6, 0xd4dde6, 0, 9.25, 0, { r: 0.1 }); box(fg, 4.4, 0.6, 3.6, 0xd4dde6, 0, 0.3, 0, { r: 0.1 });
  const inner = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 8.6), new THREE.MeshStandardMaterial({ color: 0xbfe0f4, emissive: new THREE.Color(0x6fb0e0), emissiveIntensity: 0.25 })); inner.position.set(0, 4.8, -1.48); fg.add(inner);
  for (const y of [2.4, 4.6, 6.8]) box(fg, 3.8, 0.1, 3.0, 0xe8f6ff, 0, y, 0.05, { r: 0.02, matOpts: { transparent: true, opacity: 0.6 } });
  for (const [x, y, w, h, c] of [[-1.1, 0.6, 0.9, 0.9, 0x4fae45], [0.2, 0.6, 0.7, 1.4, 0xffffff], [1.2, 0.6, 0.8, 0.8, 0xff8a2a], [-1.0, 4.65, 1.0, 0.6, 0xffd34d],
    [1.1, 4.65, 0.6, 0.7, 0xe0453a], [-0.8, 6.85, 0.8, 0.9, 0x6a4ad9], [0.7, 6.85, 1.0, 0.8, 0xff5a8a], [-0.3, 2.45, 1.4, 0.5, 0xffb0c8]]) box(fg, w, h, 0.9, c, x, y + h / 2, -0.4, { r: 0.12 });
  const door = new THREE.Group(); door.position.set(-2.2, 0, 1.8); fg.add(door); S.fridgeDoor = door;
  box(door, 4.4, 9.2, 0.4, 0xdde4ea, 2.2, 4.7, 0.2, { r: 0.18 });
  box(door, 0.25, 3.0, 0.3, 0xb0bac4, 3.9, 5.4, 0.55, { r: 0.1, matOpts: { metalness: 0.7, roughness: 0.25 } });
  for (const [x, y, c] of [[2.6, 7.6, 0xffd34d], [1.4, 6.8, 0xff5a8a], [2.0, 3.0, 0x4ab0ff]]) box(door, 0.5, 0.5, 0.1, c, x, y, 0.45, { r: 0.1 });
  { const dr = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.6), new THREE.MeshStandardMaterial({ map: canvasTex(128, 146, (g) => { g.fillStyle = '#fff'; g.fillRect(0, 0, 128, 146); g.lineWidth = 6; g.strokeStyle = '#e0453a'; g.beginPath(); g.arc(64, 60, 28, 0, 6.3); g.stroke(); g.fillStyle = '#2f8fd6'; g.fillRect(30, 100, 68, 30); }) })); dr.position.set(1.8, 5.2, 0.42); door.add(dr); }
  S.fridgeLight = new THREE.PointLight(0xcfe8ff, 0, 9, 1.4); S.fridgeLight.position.set(fx, 7.6, fz + 0.4); scene.add(S.fridgeLight);
  S.fridgeOpen = (k) => { door.rotation.y = -1.6 * k; S.fridgeLight.intensity = 22 * k; };
  // the island: cupboards, a butcher-block top, the cutting board, onions
  const [ix, iz] = ISL;
  box(scene, 9.6, IY - 0.2, 4.6, 0x2f8fd6, ix, (IY - 0.2) / 2, iz, { r: 0.1 });
  box(scene, 10.2, 0.35, 5.2, 0xc8935a, ix, IY - 0.02, iz, { r: 0.06, material: new THREE.MeshStandardMaterial({ map: K.woodTex(), color: 0xffd8a8, roughness: 0.55 }) });
  for (const sx of [-1, 1]) box(scene, 0.5, 0.12, 0.12, 0xd0d6dc, ix + sx * 2.4, 2.3, iz + 2.34, { r: 0.05, matOpts: { metalness: 0.7 } });
  box(scene, 4.6, 0.28, 3.0, 0xe8c48a, BOARD[0], IY + 0.15, BOARD[1], { r: 0.1 });
  S.hero = onion(scene, 0.62);
  S.cutOnion = onion(scene, 0.6); S.cutOnion.g.position.set(BOARD[0] + 0.6, IY + 0.29, BOARD[1] - 0.1);
  S.coldOnion = onion(scene, 0.6, 0xc8e4ff); S.coldOnion.g.visible = false;
  // a bowl of onions at the end of the island
  { const bw = new THREE.Mesh(new THREE.SphereGeometry(1.2, 24, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), mat(0xffffff, { roughness: 0.3, side: THREE.DoubleSide })); bw.position.set(ix + 3.9, IY + 1.2, iz + 0.9); scene.add(bw);
    for (const [x, z] of [[-0.4, -0.2], [0.4, 0.1], [0, 0.4]]) { const o = onion(scene, 0.42); o.g.position.set(ix + 3.9 + x, IY + 0.55, iz + 0.9 + z); o.g.rotation.z = x; } }
  // chopped pieces on the board (S.pieces(n) shows n of them)
  const pc = [], r = rng(31), pm = new THREE.MeshStandardMaterial({ color: 0xfbf6e8, roughness: 0.4 });
  for (let k = 0; k < 26; k++) { const m = new THREE.Mesh(geo('piece', () => rbox(0.32, 0.12, 0.24, 0.04)), pm); m.position.set(BOARD[0] + 0.9 + r() * 1.3, IY + 0.35, BOARD[1] - 0.9 + r() * 1.8); m.rotation.y = r() * 3; m.castShadow = true; scene.add(m); pc.push(m); }
  S.pieces = (n) => pc.forEach((m, k) => { m.visible = k < n; });
  // the table with plates
  K.table(scene, TABLE[0], TABLE[1], { W: 8, D: 5, H: 3.0, color: 0x9a6a43, cloth: 0xfff0f4 });
  for (const [x, z] of [[-1.5, -1.2], [1.5, -1.2], [0, 0.9]]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.75, 0.1, 28), mat(0xffffff, { roughness: 0.3 })); p.position.set(TABLE[0] + x, 3.36, TABLE[1] + z); scene.add(p); }
  for (const [x, z, ry] of [[-1.5, -2.9, 0], [1.5, -2.9, 0]]) K.chair(scene, TABLE[0] + x, TABLE[1] + z, ry, 0xe0453a);
  K.rug(scene, TABLE[0], TABLE[1], 12, 9, 0x6ac8ff);
  K.frame(scene, -6, 8.4, -D / 2 + 0.45, 3.4, 2.6, 0x8a5a3a, '#ffd34d');
  S.stool = new THREE.Group(); scene.add(S.stool);
  box(S.stool, 2.0, 0.3, 1.8, 0xffd34d, 0, 1.45, 0, { r: 0.08 }); box(S.stool, 1.8, 0.25, 1.4, 0xffd34d, 0, 0.7, 0.3, { r: 0.06 });
  for (const sx of [-0.8, 0.8]) box(S.stool, 0.22, 1.5, 1.7, 0xe0a030, sx, 0.75, 0, { r: 0.05 });
  // a warm ceiling lamp
  const lamp = new THREE.PointLight(0xfff0d8, 70, 40, 1.4); lamp.position.set(0, 12, 0); scene.add(lamp);
  { const sh = new THREE.Mesh(new THREE.ConeGeometry(1.6, 1.2, 24, 1, true), mat(0xffd34d, { side: THREE.DoubleSide })); sh.position.set(0, 12.8, -2); scene.add(sh); }

  // the gas: purple wisps from the board, floating up to someone's face. S.gas(k, T, from, to, opts)
  const NG = 46, gs = [], gr = rng(55), puff = K.puffTex();
  for (let k = 0; k < NG; k++) { const s = sprite(scene, puff, PURPLE, false); gs.push([s, gr(), gr(), gr(), gr()]); }
  S.gas = (k, T = 0, from = null, to = null, { speed = 0.35, spread = 1.0, size = 1.0, reach = 0.85, arc = 1.2 } = {}) => {
    gs.forEach(([s, a, b, c, d], i) => {
      if (!k || !from) { s.visible = false; return; }
      s.visible = true;
      const f = (a + T * speed * (0.7 + d * 0.6)) % 1;
      const p = from.clone().lerp(to, f * reach);
      p.y += Math.sin(f * Math.PI) * arc;
      p.x += Math.sin(T * 1.3 + i) * 0.5 * spread * (0.4 + f); p.z += Math.cos(T * 1.1 + i * 1.7) * 0.5 * spread * (0.4 + f);
      s.position.copy(p); const sc = (0.4 + f * 0.9) * (0.7 + c * 0.6) * size; s.scale.set(sc, sc, 1);
      s.material.opacity = k * 0.5 * Math.sin(Math.min(1, f * 1.45) * Math.PI) * (i < NG * k ? 1 : 0.2);
    });
  };
  // frost on a cold onion; cold mist in the fridge
  const NF = 20, fm = [], fr = rng(61);
  for (let k = 0; k < NF; k++) { const s = sprite(scene, puff, 0xdff4ff, false); fm.push([s, fr(), fr(), fr()]); }
  S.frost = (k, T = 0, at = null) => fm.forEach(([s, a, b, c], i) => {
    if (!k || !at) { s.visible = false; return; }
    s.visible = true; const f = (a + T * 0.15) % 1;
    s.position.set(at.x + (b - 0.5) * 2.2, at.y - 0.2 + f * 1.4, at.z + (c - 0.5) * 1.6); const sc = 0.35 + f * 0.6; s.scale.set(sc, sc, 1);
    s.material.opacity = k * 0.18 * Math.sin(f * Math.PI);
  });
}

// ---------- inside the onion: the wall of cells ----------
function makeCells(scene, S) {
  const g = new THREE.Group(); g.position.set(CELLS[0], 0, CELLS[1]); scene.add(g); g.visible = false;
  backdrop(g, 70, '#d8e8a0', '#a8c070');
  const lt = new THREE.PointLight(0xffffff, 110, 90, 1.2); lt.position.set(0, 22, 24); g.add(lt);
  const lt2 = new THREE.PointLight(0xfff0c0, 50, 80, 1.2); lt2.position.set(-20, 8, 10); g.add(lt2);
  const NX = 9, NY = 9, CW = 2.3, CH = 1.7, Y0 = 2.0;
  const cells = [];
  const memG = rbox(CW - 0.12, CH - 0.12, 1.6, 0.35);
  const blobG = new THREE.SphereGeometry(0.34, 18, 12);
  const blueM = new THREE.MeshStandardMaterial({ color: 0x3a8aff, emissive: new THREE.Color(0x1a50d0), emissiveIntensity: 0.5, roughness: 0.3 });
  const yelM = new THREE.MeshStandardMaterial({ color: 0xffd34d, emissive: new THREE.Color(0xd09a10), emissiveIntensity: 0.5, roughness: 0.3 });
  const purM = new THREE.MeshStandardMaterial({ color: PURPLE, emissive: new THREE.Color(0x7a3ad0), emissiveIntensity: 0.7, roughness: 0.3 });
  const wallM = new THREE.MeshStandardMaterial({ color: 0xf6efc8, roughness: 0.4 });
  // the cell walls: a grid of pale bars
  for (let i = 0; i <= NX; i++) box(g, 0.16, NY * CH, 1.8, 0xc8a850, (i - NX / 2) * CW, Y0 + NY * CH / 2, 0, { r: 0.05 });
  for (let j = 0; j <= NY; j++) box(g, NX * CW, 0.16, 1.8, 0xc8a850, 0, Y0 + j * CH, 0, { r: 0.05 });
  box(g, NX * CW + 1, NY * CH + 1, 0.3, 0x9aa860, 0, Y0 + NY * CH / 2, -1.0, { r: 0.1 });
  for (let i = 0; i < NX; i++) for (let j = 0; j < NY; j++) {
    const cx = (i - (NX - 1) / 2) * CW, cy = Y0 + (j + 0.5) * CH;
    const c = new THREE.Group(); c.position.set(cx, cy, 0); g.add(c);
    const mm = new THREE.MeshStandardMaterial({ color: 0xeaf2b0, roughness: 0.15, transparent: true, depthWrite: false, opacity: 0.4, emissive: new THREE.Color(0x404810), emissiveIntensity: 0.1 });
    const mem = new THREE.Mesh(memG, mm); c.add(mem);
    const div = new THREE.Mesh(new THREE.PlaneGeometry(0.05, CH - 0.3), new THREE.MeshBasicMaterial({ color: 0xd8c880 })); div.position.z = 0.82; c.add(div);
    const bl = new THREE.Mesh(blobG, blueM); bl.position.set(-0.5, 0, 0.3); c.add(bl);
    const ye = new THREE.Mesh(blobG, yelM); ye.position.set(0.5, 0, 0.3); c.add(ye);
    const pu = new THREE.Mesh(blobG, purM); pu.position.set(0, 0, 0.3); pu.visible = false; c.add(pu);
    cells.push({ c, mem, mm, div, bl, ye, pu, cx, cy, ph: i * 1.7 + j * 2.3 });
  }
  // the hero cell (the middle one) gets faces on its two chemicals
  const hero = cells[Math.floor(NX / 2) * NY + Math.floor(NY / 2)];
  const fb = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.62), new THREE.MeshBasicMaterial({ map: faceTex('glareR'), transparent: true, depthWrite: false })); fb.position.set(0, 0, 0.35); hero.bl.add(fb);
  const fy = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.62), new THREE.MeshBasicMaterial({ map: faceTex('glareL'), transparent: true, depthWrite: false })); fy.position.set(0, 0, 0.35); hero.ye.add(fy);
  // the knives: one (or two) giant blades that come down through the cells
  const blades = [];
  const blade = (sharp) => { const b = new THREE.Group(); g.add(b);
    const th = sharp ? 0.18 : 0.7;
    box(b, th, 12, 18, sharp ? 0xe8f0f8 : 0xa8aeb6, 0, 6, 0, { r: sharp ? 0.03 : 0.3, matOpts: { metalness: 0.2, roughness: sharp ? 0.2 : 0.6, emissive: sharp ? 0x8098b0 : 0x404448 } });
    const edge = box(b, sharp ? 0.04 : 0.8, 0.3, 18, sharp ? 0xffffff : 0x6a7078, 0, 0, 0, { r: sharp ? 0.01 : 0.15, matOpts: { metalness: 0.9, roughness: 0.1, emissive: sharp ? 0x8ab0d0 : 0x000000 } });
    b.visible = false; blades.push(b); return b; };
  const B1 = blade(true), B2 = blade(false);
  // the signs over the comparison
  const signs = [];
  for (const [x, t, c] of [[-5.2, 'DULL ❌', '#e0453a'], [5.2, 'SHARP ✅', '#4fae45']]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 1.9), new THREE.MeshBasicMaterial({ map: signTex(t, c, '#ffffff', 512, 150, 78), toneMapped: false })); p.position.set(x, Y0 + NY * CH + 1.8, 1.2); g.add(p); p.visible = false; signs.push(p); }
  // the gas: purple puffs rising from burst cells
  const NG = 70, gs = [], gr = rng(77), puff = K.puffTex();
  for (let k = 0; k < NG; k++) { const s = sprite(g, puff, PURPLE, false); gs.push([s, gr(), gr(), gr()]); }
  const Cl = { g, cells, hero, Y0, CW, CH, NX, NY, top: Y0 + NY * CH };
  // cuts: [{ x, y: the blade edge height, r: how far either side cells burst, sharp }]; mix: 0..1 the chemicals mixing in burst cells;
  // gas: 0..1 puffs rising from burst cells
  Cl.set = (T, { cuts = [], mix = 1, gas = 0, signsOn = false } = {}) => {
    g.visible = true; S.inside(true);
    signs.forEach((p) => { p.visible = signsOn; });
    blades.forEach((b) => { b.visible = false; });
    cuts.forEach((ct, k) => { const b = ct.sharp === false ? B2 : B1; b.visible = ct.show !== false; b.position.set(ct.x, ct.y, 0.2); });
    const burstList = [];
    for (const ce of cells) {
      let b = 0;
      for (const ct of cuts) { const dx = Math.abs(ce.cx - ct.x); if (dx < ct.r) b = Math.max(b, clamp((ce.cy - ct.y) / 2.2) * (ct.sharp === false ? 1 : clamp(1.4 - dx / ct.r))); }
      const wob = Math.sin(T * 2.2 + ce.ph) * 0.03;
      ce.mem.scale.set(1 + wob + b * 0.15, 1 - wob + b * 0.15, 1); ce.mm.opacity = 0.4 * (1 - b);
      ce.div.visible = b < 0.15;
      const m = clamp(b * 1.4) * mix;
      ce.bl.position.x = lerp(-0.5, -0.05, m); ce.ye.position.x = lerp(0.5, 0.05, m);
      ce.bl.position.y = ce.ye.position.y = Math.sin(T * 3 + ce.ph) * 0.04;
      const pm = smooth(0.55, 0.9, m); ce.bl.visible = ce.ye.visible = pm < 0.99; ce.bl.scale.setScalar(1 - pm * 0.6); ce.ye.scale.setScalar(1 - pm * 0.6);
      ce.pu.visible = pm > 0.01; ce.pu.scale.setScalar(pm * 1.35 * (1 + Math.sin(T * 6 + ce.ph) * 0.06));
      if (pm > 0.5) burstList.push(ce);
    }
    gs.forEach(([s, a, b, c], i) => {
      if (!gas || !burstList.length) { s.visible = false; return; }
      const ce = burstList[Math.floor(a * burstList.length)];
      const f = (b + T * 0.32) % 1; s.visible = true;
      s.position.set(ce.cx + Math.sin(T * 1.4 + i) * 0.5 * f, ce.cy + 0.3 + f * 7.5, 1.2 + c * 0.8);
      const sc = (0.7 + f * 2.2) * (0.7 + c * 0.5); s.scale.set(sc, sc, 1);
      s.material.opacity = gas * 0.55 * Math.sin(Math.min(1, f * 1.2) * Math.PI);
    });
  };
  Cl.reset = () => { g.visible = false; };
  S.cells = Cl;
}

// ---------- the giant eye ----------
function makeEye(scene, S) {
  const g = new THREE.Group(); g.position.set(EYE[0], 0, EYE[1]); scene.add(g); g.visible = false;
  backdrop(g, 70, '#e8a898', '#b86858');
  const lt = new THREE.PointLight(0xffffff, 130, 90, 1.2); lt.position.set(6, 22, 26); g.add(lt);
  const lt2 = new THREE.PointLight(0xffe0d0, 55, 80, 1.2); lt2.position.set(-18, 8, 14); g.add(lt2);
  const EY = 9, R = 5;
  // skin around the eye
  const skin = new THREE.Mesh(new THREE.BoxGeometry(26, 22, 2), mat(0xf3c9a6, { roughness: 0.7 })); skin.position.set(0, EY, -2.6); g.add(skin);
  // the eyeball: sclera with veins (that redden), the iris, the pupil, a highlight
  const veinTex = (red) => canvasTex(512, 256, (gg, w, h) => {
    gg.fillStyle = '#fbfbf8'; gg.fillRect(0, 0, w, h);
    const r = rng(3); gg.lineCap = 'round';
    for (let k = 0; k < (red ? 26 : 10); k++) { gg.strokeStyle = red ? `rgba(220,40,40,${0.5 + r() * 0.4})` : 'rgba(230,120,120,0.25)'; gg.lineWidth = red ? 3 + r() * 3 : 2;
      let x = (k % 2 ? 0.05 : 0.45) * w + r() * w * 0.5, y = h * (0.2 + r() * 0.6); gg.beginPath(); gg.moveTo(x, y);
      for (let s = 0; s < 6; s++) { x += (r() - 0.5) * 40 + (k % 2 ? 18 : -18); y += (r() - 0.5) * 30; gg.lineTo(x, y); } gg.stroke(); }
  });
  const scM = new THREE.MeshStandardMaterial({ map: veinTex(false), roughness: 0.12 });
  const scR = new THREE.MeshStandardMaterial({ map: veinTex(true), roughness: 0.12 });
  const ball = new THREE.Mesh(new THREE.SphereGeometry(R, 48, 32), scM); ball.position.set(0, EY, 0); g.add(ball);
  const iris = new THREE.Mesh(new THREE.CircleGeometry(2.2, 48), new THREE.MeshStandardMaterial({ map: canvasTex(256, 256, (gg, w) => {
    const rg = gg.createRadialGradient(w / 2, w / 2, 20, w / 2, w / 2, w / 2); rg.addColorStop(0, '#2a6a4a'); rg.addColorStop(0.6, '#4fae6a'); rg.addColorStop(1, '#245a3a'); gg.fillStyle = rg; gg.beginPath(); gg.arc(w / 2, w / 2, w / 2, 0, 6.3); gg.fill();
    gg.strokeStyle = 'rgba(20,60,30,0.4)'; gg.lineWidth = 3; for (let k = 0; k < 40; k++) { const a = k / 40 * 6.28; gg.beginPath(); gg.moveTo(w / 2 + Math.cos(a) * 40, w / 2 + Math.sin(a) * 40); gg.lineTo(w / 2 + Math.cos(a) * 120, w / 2 + Math.sin(a) * 120); gg.stroke(); }
    gg.fillStyle = '#111'; gg.beginPath(); gg.arc(w / 2, w / 2, 44, 0, 6.3); gg.fill(); }), roughness: 0.1 }));
  iris.position.set(0, EY, R - 0.02); g.add(iris);
  const cornea = new THREE.Mesh(new THREE.SphereGeometry(2.6, 32, 16, 0, Math.PI * 2, 0, Math.PI / 3.2), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.02, metalness: 0.2, transparent: true, opacity: 0.25 }));
  cornea.rotation.x = Math.PI / 2; cornea.position.set(0, EY, R - 1.3); g.add(cornea);
  const hl = sprite(g, K.puffTex(), 0xffffff, true, 0.9); hl.position.set(0.9, EY + 1.0, R + 0.3); hl.scale.set(0.9, 0.9, 1);
  // the lids (they squint when it stings)
  const lidM = mat(0xf0bf98, { roughness: 0.6 });
  const up = new THREE.Group(), lo = new THREE.Group(); up.position.set(0, EY, 0); lo.position.set(0, EY, 0); g.add(up); g.add(lo);
  const lidG = new THREE.SphereGeometry(R + 0.35, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2);
  const ul = new THREE.Mesh(lidG, lidM); up.add(ul); const ll = new THREE.Mesh(lidG, lidM); ll.rotation.x = Math.PI; lo.add(ll);
  for (let k = 0; k < 11; k++) { const a = (k / 10 - 0.5) * 2.2; const l = box(up, 0.14, 1.1, 0.14, 0x2a1a10, Math.sin(a) * (R + 0.3), 0.3, Math.cos(a) * (R + 0.3), { r: 0.05 }); l.rotation.set(-0.5, a, 0); l.userData.a = a; }
  // the nerves: glowing yellow threads round the front of the eye, with pulses that run along them
  const nerves = [], pulses = [], nm = new THREE.MeshStandardMaterial({ color: 0xffe066, emissive: new THREE.Color(0xffc020), emissiveIntensity: 0.3, roughness: 0.4 });
  const r = rng(19);
  for (let k = 0; k < 9; k++) {
    const a0 = (k / 9) * Math.PI * 2 + r() * 0.3, pts = [];
    for (let s = 0; s <= 8; s++) { const rr = 2.3 + s * 0.42, a = a0 + Math.sin(s * 0.9 + k) * 0.18; const x = Math.cos(a) * rr, y = Math.sin(a) * rr; const z = Math.sqrt(Math.max(0, (R + 0.05) ** 2 - x * x - y * y)); pts.push(new THREE.Vector3(x, EY + y, z)); }
    const curve = new THREE.CatmullRomCurve3(pts); const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 40, 0.07, 6, false), nm); g.add(tube); nerves.push(curve);
    const p = sprite(g, K.puffTex(), 0xfff2a0, true); pulses.push([p, curve, r()]);
  }
  // the gas arriving
  const NG = 30, gs = [], gr = rng(23), puff = K.puffTex();
  for (let k = 0; k < NG; k++) { const s = sprite(g, puff, PURPLE, false); gs.push([s, gr(), gr(), gr()]); }
  // tears: a sheet of water that rises over the eye, drops that spill over the lower lid and run down
  const tearM = new THREE.MeshStandardMaterial({ color: 0x8fd8ff, roughness: 0.02, metalness: 0.2, transparent: true, opacity: 0.6, emissive: new THREE.Color(0x2a7ab0), emissiveIntensity: 0.25 });
  const filmM = tearM.clone(); const sheet = new THREE.Mesh(new THREE.SphereGeometry(R + 0.1, 48, 24), filmM); sheet.position.set(0, EY, 0); g.add(sheet);
  const ND = 40, drops = [], dr = rng(29);
  for (let k = 0; k < ND; k++) { const d = new THREE.Mesh(geo('tearDrop', () => new THREE.SphereGeometry(0.32, 12, 8)), tearM); d.scale.set(0.8, 1.2, 0.8); g.add(d); drops.push([d, dr(), dr(), dr()]); }
  const E = { g, EY, R };
  // gas: 0..1 puffs arriving; sting: 0..1 nerves light, pulses run, veins redden, lids squint; tears: 0..1 the flood
  E.set = (T, { gas = 0, sting = 0, tears = 0, wash = 0 } = {}) => {
    g.visible = true; S.inside(true);
    ball.material = sting > 0.5 ? scR : scM;
    nm.emissiveIntensity = 0.3 + sting * (1.6 + Math.sin(T * 18) * 0.6);
    pulses.forEach(([p, cv, ph], i) => { p.visible = sting > 0.05; const f = (ph + T * 1.6) % 1; p.position.copy(cv.getPoint(1 - f)); p.position.z += 0.2; const sc = 0.9 * sting; p.scale.set(sc, sc, 1); p.material.opacity = sting * 0.95; });
    const sq = sting * (0.55 + Math.sin(T * 9) * 0.05) * (1 - tears * 0.4);
    // the lids: the upper one rocks forward (down over the eye) and the lower one up as it stings; the lashes ride along
    up.rotation.x = -0.75 + sq * 0.55; lo.rotation.x = 0.75 - sq * 0.3;
    gs.forEach(([s, a, b, c], i) => {
      if (!gas) { s.visible = false; return; }
      s.visible = true; const f = (a + T * 0.28) % 1;
      const x = lerp(-15, -1 + b * 3, f), y = EY + lerp(-4 + c * 6, (b - 0.5) * 4, f) - wash * f * 6;
      s.position.set(x, y, R + 1.0 + c * 1.5); const sc = (1.6 + c * 1.4) * (1 - wash * 0.5); s.scale.set(sc, sc, 1);
      s.material.opacity = gas * 0.55 * Math.sin(Math.min(1, f * 1.15) * Math.PI) * (1 - wash);
    });
    sheet.visible = tears > 0.01; filmM.opacity = 0.45 * clamp(tears * 1.6);
    drops.forEach(([d, a, b, c], i) => {
      if (tears < 0.25) { d.visible = false; return; }
      d.visible = i < ND * clamp((tears - 0.25) * 2);
      const f = (a + T * (0.6 + b * 0.4)) % 1, sx = (b - 0.5) * 2 * (R - 0.6);
      d.position.set(sx, EY - R * 0.75 - f * 9, Math.sqrt(Math.max(0, R * R - sx * sx)) * 0.7 + 1.0 + c * 0.4);
    });
  };
  E.reset = () => { g.visible = false; };
  S.eye = E;
}

// ---------- the meadow: a rabbit and a wild onion ----------
function makeWild(scene, S) {
  const g = new THREE.Group(); g.position.set(WILD[0], 0, WILD[1]); scene.add(g); g.visible = false;
  backdrop(g, 140, '#4a9ae8', '#cfe8ff');
  const hill = new THREE.Mesh(new THREE.CircleGeometry(60, 48), new THREE.MeshStandardMaterial({ map: K.grassTex(), color: 0x8ad860, roughness: 0.95 })); hill.rotation.x = -Math.PI / 2; hill.receiveShadow = true; g.add(hill);
  for (const [x, z, s] of [[-24, -34, 3], [18, -40, 3.6], [36, -20, 2.4], [-40, -12, 2.6]]) K.leafyTree(g, x, z, s, Math.abs(x));
  for (const [x, z] of [[-8, -6], [9, -9], [-14, 4], [13, 3]]) K.bush(g, x, z, 1.2, 0x4fae45, [0xff5c8a, 0xffd34d]);
  const lt = new THREE.PointLight(0xfff2d8, 160, 60, 1.2); lt.position.set(6, 14, 14); g.add(lt);
  // wild onions: tall hollow green leaves from the soil, the gold bulb peeking out
  const onions = [];
  for (const [x, z] of [[0, 0], [-2.6, -1.4], [2.4, -1.8], [-1.2, -3.6], [1.6, -4.2]]) {
    const o = new THREE.Group(); o.position.set(x, 0, z); g.add(o);
    const soil = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.1, 0.25, 16), mat(0x7a4a2a, { roughness: 1 })); soil.position.y = 0.1; o.add(soil);
    const bulb = onion(o, 0.55); bulb.g.position.y = -0.25;
    for (let k = 0; k < 5; k++) { const lf = box(o, 0.16, 2.4 + k * 0.2, 0.16, 0x3ea83a, Math.cos(k * 1.3) * 0.12, 1.6, Math.sin(k * 1.3) * 0.12, { r: 0.07 }); lf.rotation.set(Math.sin(k * 2.1) * 0.25, 0, Math.cos(k * 1.7) * 0.25); }
    onions.push(o);
  }
  // the rabbit: a blocky little bunny with a face on the front of its head
  const rb = new THREE.Group(); g.add(rb);
  const fur = mat(0xf2f0ea, { roughness: 0.9 }), pink = mat(0xffb0c8);
  const body = new THREE.Mesh(rbox(1.5, 1.3, 2.0, 0.4), fur); body.position.y = 0.95; body.castShadow = true; rb.add(body);
  const head = new THREE.Group(); head.position.set(0, 1.85, 0.9); rb.add(head);
  const hm = new THREE.Mesh(rbox(1.2, 1.1, 1.1, 0.35), fur); hm.castShadow = true; head.add(hm);
  for (const sx of [-1, 1]) { const ear = new THREE.Group(); ear.position.set(sx * 0.32, 0.5, -0.1); head.add(ear); const e1 = new THREE.Mesh(rbox(0.32, 1.3, 0.18, 0.1), fur); e1.position.y = 0.65; ear.add(e1); const e2 = new THREE.Mesh(rbox(0.18, 1.0, 0.05, 0.05), pink); e2.position.set(0, 0.65, 0.1); ear.add(e2); ear.rotation.z = -sx * 0.15; }
  const faceA = new THREE.MeshBasicMaterial({ map: faceTex('bunny'), transparent: true, depthWrite: false }), faceB = new THREE.MeshBasicMaterial({ map: faceTex('bunnyCry'), transparent: true, depthWrite: false });
  const fc = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.1), faceA); fc.position.set(0, -0.02, 0.57); head.add(fc);
  const tail = new THREE.Mesh(new THREE.SphereGeometry(0.35, 12, 8), fur); tail.position.set(0, 1.1, -1.05); rb.add(tail);
  for (const [sx, sz] of [[-0.45, 0.7], [0.45, 0.7], [-0.5, -0.6], [0.5, -0.6]]) box(rb, 0.4, 0.4, 0.6, 0xf2f0ea, sx, 0.2, sz, { r: 0.15 });
  // the puff of gas when it bites
  const NG = 26, gs = [], gr = rng(41), puff = K.puffTex();
  for (let k = 0; k < NG; k++) { const s = sprite(g, puff, PURPLE, false); gs.push([s, gr(), gr(), gr()]); }
  const Wd = { g, rb, onions };
  // rabbit at x,z facing ry; bite 0..1 dips the head; cry swaps the face; puff 0..1 gas at the bulb
  Wd.set = (T, { x = 0, z = 3, ry = Math.PI, hop = 0, bite = 0, cry = false, puff: pf = 0, at = [0, 0.4, 0] } = {}) => {
    g.visible = true; S.inside(false);
    rb.position.set(x, Math.abs(Math.sin(hop * Math.PI)) * 1.4, z); rb.rotation.y = ry;
    head.rotation.x = bite * 0.55; head.position.z = 0.9 + bite * 0.25; fc.material = cry ? faceB : faceA;
    gs.forEach(([s, a, b, c], i) => {
      if (!pf) { s.visible = false; return; }
      s.visible = true; const f = (a + T * 0.45) % 1;
      s.position.set(at[0] + (b - 0.5) * 2.0 * f, at[1] + f * 2.0, at[2] - 0.4 - c * 1.2 * f); const sc = 0.5 + f * 1.2; s.scale.set(sc, sc, 1);
      s.material.opacity = pf * 0.4 * Math.sin(Math.min(1, f * 1.2) * Math.PI);
    });
  };
  Wd.reset = () => { g.visible = false; };
  S.wild = Wd;
}
