// Sets for "Explained #7: Why do you get hiccups?".
// One scene: the cosy living room from #6 (a TV on the left wall, a couch, a rug, a wall clock, a window, a doorway to the
// warm kitchen) with Lily, her little brother Max and their dad, a can of fizzy lemonade and a glass of ice water; and far
// away the "zoom in" dioramas: a see-through x-ray Lily standing on a glowing grid (pink lungs, the windpipe, the food
// pipe, a little heart, the red dome of the diaphragm with its two yellow nerves, and the stomach under it that blows up
// with fizz), a giant close-up of the vocal cords seen from above (two pearly folds over a dark airway that snap shut),
// and an ultrasound screen with a tiny baby on it.
import * as THREE from 'three';
import { box, mat, canvasTex, rng, clamp, lerp, smooth, glowSprite } from '/src/lib.js';
import { Character } from '/src/char.js';
import * as K from '/src/kit.js';

export const TV = [-14.2, -2.0];     // the TV on the left wall (facing +x)
export const SPOT = [-3.0, 1.0];     // where Lily stands on the rug
export const COUCH = [5.5, -2.4];    // the couch, facing the TV (-x)
export const DOOR = [8.5, -10.6];    // the kitchen doorway in the back wall
export const XR = [0, -2600];        // the x-ray diorama (the body at its centre, facing +z)
export const VC = 90;                // the vocal cords close-up, at XR + (VC, 0, 0)
export const US = -90;               // the ultrasound screen, at XR + (US, 0, 0)
export const DIA_Y = 24.0;           // the base of the diaphragm dome in the x-ray body
export const MOUTH = [0, 41.2, 5.6]; // the x-ray body's mouth

const LOOK = {
  dad: { roblox: true, skin: 0xe8b894, hair: 0x5a3a24, hairStyle: 'short', beard: 0x5a3a24, shirt: 0x3a7ad9, tee: true,
    pants: 0x34405e, jeans: true, sneakers: 0x2a2a2a, sole: 0xffffff, scale: 1.0 },
  lily: { roblox: true, skin: 0xf3c9a6, hair: 0xd9572b, hairStyle: 'pigtails', shirt: 0x58c8f0, tee: true, pants: 0x6a4ad9,
    sneakers: 0xffffff, sole: 0xff5a8a, scale: 0.74 },
  max: { roblox: true, skin: 0xf3c9a6, hair: 0xd9572b, hairStyle: 'messy', shirt: 0xffd34d, tee: true, pants: 0x3a7a4a,
    sneakers: 0xf4f4f4, sole: 0xdadada, scale: 0.62 },
};
const SKIN = 0xf3c9a6;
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
// a speech bubble with a word in it (or a big letter for the Zzz)
const bubbleTex = (text, bg = '#ffffff', fg = '#1a1a2a', px = 92) => canvasTex(320, 220, (g, w, h) => {
  g.clearRect(0, 0, w, h);
  g.fillStyle = bg; g.strokeStyle = '#1a1a2a'; g.lineWidth = 10;
  g.beginPath(); g.roundRect(14, 14, w - 28, h - 70, 46); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(w * 0.42, h - 60); g.lineTo(w * 0.36, h - 14); g.lineTo(w * 0.56, h - 60); g.closePath(); g.fill();
  g.beginPath(); g.moveTo(w * 0.42, h - 58); g.lineTo(w * 0.36, h - 14); g.lineTo(w * 0.56, h - 58); g.stroke();
  g.fillStyle = bg; g.fillRect(w * 0.4, h - 66, w * 0.18, 12);
  g.fillStyle = fg; g.font = `900 ${px}px Montserrat`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, w / 2, (h - 56) / 2 + 10);
});
const letterTex = (text, fg = '#bfe0ff') => canvasTex(128, 128, (g, w, h) => {
  g.clearRect(0, 0, w, h); g.font = '900 110px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineWidth = 12; g.strokeStyle = '#1a2a4a'; g.strokeText(text, w / 2, h / 2 + 6); g.fillStyle = fg; g.fillText(text, w / 2, h / 2 + 6);
});
const gridTex = () => canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#0d1d3a'; g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(90,200,255,0.35)'; g.lineWidth = 2;
  for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * 32, 0); g.lineTo(i * 32, h); g.stroke(); g.beginPath(); g.moveTo(0, i * 32); g.lineTo(w, i * 32); g.stroke(); }
}, { repeat: [14, 14] });
// the game on the TV: a bright side-scroller (sky, hills, coins, a little hero); it scrolls by offset
const gameTex = () => canvasTex(1024, 256, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#3aa0ff'); gr.addColorStop(1, '#bfe8ff'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = '#ffffff'; for (const [x, y, r] of [[80, 50, 22], [104, 44, 26], [130, 52, 20], [420, 60, 18], [444, 56, 22], [760, 40, 24], [786, 48, 18]]) { g.beginPath(); g.arc(x, y, r, 0, 6.3); g.fill(); }
  g.fillStyle = '#5dd85a'; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 8) g.lineTo(x, 170 + Math.sin(x / 80) * 22 + Math.sin(x / 31) * 6); g.lineTo(w, h); g.fill();
  g.fillStyle = '#c0703a'; g.fillRect(0, 214, w, 42); g.fillStyle = '#e09050'; for (let x = 0; x < w; x += 32) g.fillRect(x, 214, 30, 8);
  for (const x of [180, 340, 360, 380, 610, 900, 920]) { g.fillStyle = '#ffd34d'; g.beginPath(); g.ellipse(x, 150, 9, 12, 0, 0, 6.3); g.fill(); g.strokeStyle = '#c08a10'; g.lineWidth = 3; g.stroke(); }
  for (const x of [260, 680]) { g.fillStyle = '#ff9a3a'; g.fillRect(x, 120, 34, 34); g.fillStyle = '#ffffff'; g.font = '900 26px Montserrat'; g.textAlign = 'center'; g.fillText('?', x + 17, 147); }
}, { repeat: [0.5, 1] });
const heroTex = () => canvasTex(64, 96, (g) => {
  g.clearRect(0, 0, 64, 96); g.fillStyle = '#e0303a'; g.fillRect(16, 0, 32, 16); g.fillStyle = '#f3c9a6'; g.fillRect(18, 14, 28, 22);
  g.fillStyle = '#1a1a1a'; g.fillRect(36, 20, 5, 6); g.fillStyle = '#2f6fd6'; g.fillRect(12, 36, 40, 30); g.fillStyle = '#3a2a1a'; g.fillRect(14, 66, 14, 26); g.fillRect(36, 66, 14, 26);
});
const clockTex = () => canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#ffffff'; g.beginPath(); g.arc(128, 128, 120, 0, 6.3); g.fill(); g.lineWidth = 12; g.strokeStyle = '#e0453a'; g.stroke();
  g.fillStyle = '#2a2a3a'; for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; g.beginPath(); g.arc(128 + Math.sin(a) * 94, 128 - Math.cos(a) * 94, k % 3 ? 5 : 9, 0, 6.3); g.fill(); }
});
// a window with a sky that goes from afternoon to sunset (two textures)
const viewTex = (top, bottom, sun) => canvasTex(256, 220, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, top); gr.addColorStop(1, bottom); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = sun; g.beginPath(); g.arc(180, 120, 22, 0, 6.3); g.fill();
  g.fillStyle = '#5dbb4f'; g.beginPath(); g.moveTo(0, h); g.lineTo(0, 160); g.quadraticCurveTo(80, 120, 140, 170); g.quadraticCurveTo(200, 140, 256, 165); g.lineTo(256, h); g.fill();
  g.fillStyle = '#3f9b3c'; for (const x of [30, 210]) { g.beginPath(); g.arc(x, 150, 26, 0, 6.3); g.fill(); }
});

// deformable geometry: remember the rest positions; squash(f) scales every vertex's height by f(x)
function deformable(geom) {
  const p = geom.attributes.position; const rest = Float32Array.from(p.array);
  return (f) => { for (let i = 0; i < p.count; i++) { const x = rest[i * 3], y = rest[i * 3 + 1]; p.array[i * 3 + 1] = y * f(x); } p.needsUpdate = true; geom.computeVertexNormals(); };
}
function curvePts(pts) { return new THREE.CatmullRomCurve3(pts.map((q) => new THREE.Vector3(...q)), false, 'catmullrom', 0.2); }

// the lemonade can: yellow with a lemon slice and FIZZ
const canTex = () => canvasTex(256, 256, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, '#ffd21f'); gr.addColorStop(0.5, '#fff06a'); gr.addColorStop(1, '#ffd21f'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = '#3ecf5e'; g.fillRect(0, h * 0.78, w, h * 0.22); g.fillStyle = '#2aa84a'; g.fillRect(0, h * 0.78, w, 8);
  const lemon = (x, y, r) => { g.fillStyle = '#ffffff'; g.beginPath(); g.arc(x, y, r, 0, 6.3); g.fill(); g.fillStyle = '#ffe14d'; g.beginPath(); g.arc(x, y, r * 0.86, 0, 6.3); g.fill();
    g.strokeStyle = '#ffffff'; g.lineWidth = 4; for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * r * 0.86, y + Math.sin(a) * r * 0.86); g.stroke(); } };
  lemon(64, 74, 34); lemon(192, 74, 34);
  g.font = '900 64px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 10; g.strokeStyle = '#c03a2a';
  for (const x of [64, 192]) { g.strokeText('FIZZ', x, 150); g.fillStyle = '#ffffff'; g.fillText('FIZZ', x, 150); }
  g.fillStyle = 'rgba(255,255,255,0.8)'; for (const x of [24, 150]) for (let k = 0; k < 4; k++) { g.beginPath(); g.arc(x + k * 9, 190 - k * 8, 4 + k, 0, 6.3); g.fill(); }
});
// the diaphragm's muscle: red with paler fibres running out from the middle
const muscleTex = () => canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#e8384a'; g.fillRect(0, 0, w, h);
  const r = rng(31); g.strokeStyle = 'rgba(255,170,170,0.55)'; g.lineWidth = 3;
  for (let k = 0; k < 60; k++) { const x = r() * w; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + (r() - 0.5) * 30, h * 0.3, x + (r() - 0.5) * 30, h * 0.7, x + (r() - 0.5) * 20, h); g.stroke(); }
  g.fillStyle = 'rgba(255,230,230,0.5)'; g.fillRect(0, 0, w, 18);
});
// the lungs: soft pink with darker little branches
const lungTex = () => canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#ff9ab8'; g.fillRect(0, 0, w, h);
  const r = rng(7); g.strokeStyle = 'rgba(210,70,120,0.5)'; g.lineCap = 'round';
  const branch = (x, y, a, len, wd, d) => { if (d > 5 || len < 6) return; const x2 = x + Math.cos(a) * len, y2 = y + Math.sin(a) * len; g.lineWidth = wd; g.beginPath(); g.moveTo(x, y); g.lineTo(x2, y2); g.stroke();
    branch(x2, y2, a - 0.5 + (r() - 0.5) * 0.3, len * 0.72, wd * 0.7, d + 1); branch(x2, y2, a + 0.5 + (r() - 0.5) * 0.3, len * 0.72, wd * 0.7, d + 1); };
  branch(128, 0, Math.PI / 2, 70, 10, 0);
  g.fillStyle = 'rgba(255,255,255,0.18)'; for (let k = 0; k < 40; k++) { g.beginPath(); g.arc(r() * w, r() * h, 6 + r() * 10, 0, 6.3); g.fill(); }
});
// the windpipe: pale blue with rings
const pipeTex = (base, ring) => canvasTex(64, 256, (g, w, h) => {
  g.fillStyle = base; g.fillRect(0, 0, w, h); g.fillStyle = ring; for (let y = 4; y < h; y += 18) g.fillRect(0, y, w, 7);
}, { repeat: [1, 6] });
// the x-ray head's faces
const xFace = (kind) => canvasTex(256, 256, (g, w, h) => {
  g.clearRect(0, 0, w, h); g.lineCap = 'round';
  const eye = (x, y, r, lx = 0, ly = 0) => { g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x, y, r, r * 1.15, 0, 0, Math.PI * 2); g.fill(); g.lineWidth = 6; g.strokeStyle = '#1a1a1a'; g.stroke();
    g.fillStyle = '#1a1a1a'; g.beginPath(); g.arc(x + lx * r * 0.45, y + r * 0.1 + ly * r * 0.4, r * 0.5, 0, Math.PI * 2); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x + lx * r * 0.45 - r * 0.15, y - r * 0.12 + ly * r * 0.4, r * 0.15, 0, Math.PI * 2); g.fill(); };
  const brow = (x0, y0, x1, y1) => { g.strokeStyle = '#1a1a1a'; g.lineWidth = 11; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); };
  g.strokeStyle = '#1a1a1a'; g.lineWidth = 10;
  if (kind === 'happy') { eye(84, 100, 28); eye(172, 100, 28); g.beginPath(); g.arc(128, 160, 36, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke(); }
  if (kind === 'calm') { eye(84, 104, 26); eye(172, 104, 26); g.beginPath(); g.arc(128, 168, 22, 0.2 * Math.PI, 0.8 * Math.PI); g.stroke(); }
  if (kind === 'hic') { eye(80, 96, 34); eye(176, 96, 34); brow(46, 46, 108, 40); brow(148, 40, 210, 46);
    g.fillStyle = '#1a1a1a'; g.beginPath(); g.ellipse(128, 186, 18, 22, 0, 0, Math.PI * 2); g.fill(); }
  if (kind === 'huh') { eye(84, 104, 27, 0.6, -0.4); eye(172, 104, 27, 0.6, -0.4); brow(56, 60, 108, 68); brow(146, 56, 198, 42);
    g.beginPath(); g.moveTo(100, 180); g.quadraticCurveTo(128, 168, 158, 184); g.stroke(); }
});
// the ultrasound: a grainy fan on black, with a little cross-hair scale down the side
const usTex = () => canvasTex(384, 448, (g, w, h) => {
  g.fillStyle = '#050608'; g.fillRect(0, 0, w, h);
  g.save(); g.beginPath(); g.moveTo(w / 2, 40); g.arc(w / 2, 40, 400, Math.PI * 0.3, Math.PI * 0.7); g.closePath(); g.clip();
  const gr = g.createRadialGradient(w / 2, 40, 30, w / 2, 40, 420); gr.addColorStop(0, '#2a2e34'); gr.addColorStop(0.5, '#4a4f58'); gr.addColorStop(1, '#1a1c20'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  const r = rng(3); for (let k = 0; k < 2600; k++) { const v = Math.floor(60 + r() * 120); g.fillStyle = `rgba(${v},${v},${v + 8},${0.25 + r() * 0.3})`; g.fillRect(r() * w, r() * h, 2 + r() * 3, 1 + r() * 2); }
  const sac = g.createRadialGradient(w / 2, 250, 10, w / 2, 250, 130); sac.addColorStop(0, 'rgba(0,0,0,0.95)'); sac.addColorStop(0.75, 'rgba(0,0,0,0.85)'); sac.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = sac; g.beginPath(); g.ellipse(w / 2, 252, 150, 112, 0, 0, 6.3); g.fill();
  g.restore();
  g.fillStyle = '#8fe8ff'; g.font = '700 20px Montserrat'; g.fillText('BABY  ♥', 18, 30);
  for (let y = 70; y < h - 20; y += 30) g.fillRect(w - 26, y, 10, 2);
});
// the baby on the ultrasound: a soft white curled-up shape (head, round tummy, a little arm and leg), on its own plane so it can jump
const babyTex = () => canvasTex(256, 192, (g, w, h) => {
  g.clearRect(0, 0, w, h); g.filter = 'blur(2px)';
  g.fillStyle = 'rgba(235,238,240,0.92)';
  g.beginPath(); g.arc(78, 80, 46, 0, 6.3); g.fill();                 // head
  g.beginPath(); g.ellipse(150, 112, 62, 44, -0.25, 0, 6.3); g.fill(); // body
  g.beginPath(); g.ellipse(112, 120, 14, 26, -0.9, 0, 6.3); g.fill();  // an arm up by the face
  g.beginPath(); g.ellipse(196, 140, 16, 34, 0.9, 0, 6.3); g.fill();   // a leg tucked in
  g.filter = 'none'; g.fillStyle = 'rgba(20,20,24,0.8)'; g.beginPath(); g.arc(64, 76, 5, 0, 6.3); g.fill();
  g.strokeStyle = 'rgba(20,20,24,0.6)'; g.lineWidth = 3; g.beginPath(); g.arc(56, 96, 9, 0.1 * Math.PI, 0.7 * Math.PI); g.stroke();
});
export function makeHome() {
  const scene = new THREE.Scene();
  const S = { scene, chars: {} };
  Object.assign(S, K.daylight(scene, { top: 0x3f8fe0, bottom: 0xcfe8ff, fog: 0xd6ebfb, near: 300, far: 1600, sun: 1.4, hemi: 1.15, shadow: 30 }));
  S.sun.color.setHex(0xfff0dc);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(1400, 1400), mat(0x6cc04a, { roughness: 0.95 })); ground.rotation.x = -Math.PI / 2; ground.position.y = -0.45; scene.add(ground);
  livingRoom(scene, S);

  const mk = (k, look) => { const c = new Character(look); c.root.visible = false; scene.add(c.root); S.chars[k] = c; return c; };
  S.dad = mk('dad', LOOK.dad); S.lily = mk('lily', LOOK.lily); S.max = mk('max', LOOK.max);
  // the lemonade cans (Lily's and Dad's), held in the right hand; and the glass of ice water
  const CT = canTex();
  const makeCan = () => {
    const g = new THREE.Group(); const inner = new THREE.Group(); g.add(inner);
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.86, 28), new THREE.MeshStandardMaterial({ map: CT, roughness: 0.35, metalness: 0.2 })); body.castShadow = true; inner.add(body);
    const sil = mat(0xd8dce4, { metalness: 0.6, roughness: 0.3 });
    for (const [y, r1, r2, hh] of [[0.47, 0.25, 0.3, 0.08], [-0.46, 0.3, 0.26, 0.06]]) { const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, hh, 28), sil); m.position.y = y; inner.add(m); }
    box(inner, 0.14, 0.03, 0.08, 0xc0c4cc, 0.06, 0.52, 0, { r: 0.01 });
    g.userData.inner = inner; g.visible = false; return g;
  };
  const makeGlass = () => {
    const g = new THREE.Group();
    const gl = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.27, 0.86, 28, 1, true), new THREE.MeshStandardMaterial({ color: 0xe8f8ff, transparent: true, opacity: 0.35, roughness: 0.05, side: THREE.DoubleSide, depthWrite: false }));
    g.add(gl);
    const wt = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.26, 0.56, 28), new THREE.MeshStandardMaterial({ color: 0x8fd8ff, transparent: true, opacity: 0.7, roughness: 0.1, emissive: new THREE.Color(0x3a8ad0), emissiveIntensity: 0.25 }));
    wt.position.y = -0.13; g.add(wt);
    for (const [x, y, z, r] of [[0.08, 0.12, 0.05, 0.3], [-0.1, 0.05, -0.06, 0.8]]) { const ic = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.2, 0.2), new THREE.MeshStandardMaterial({ color: 0xf4fcff, transparent: true, opacity: 0.85, roughness: 0.1 })); ic.position.set(x, y, z); ic.rotation.set(r, r * 1.3, 0); g.add(ic); }
    g.visible = false; return g;
  };
  S.can = makeCan(); S.lily.shR.add(S.can);
  S.dadCan = makeCan(); S.dad.shR.add(S.dadCan);
  S.glass = makeGlass(); S.lily.shR.add(S.glass);
  S.flyCan = makeCan(); scene.add(S.flyCan);
  // hold a prop in the right hand: upright by default (it counters the arm's swing), tilt > 0 tips its top toward the face
  S.grip = (c, obj, tilt = 0, crush = 0) => {
    obj.visible = true; obj.position.set(0, -1.78, 0.36); obj.rotation.set(-c.shR.rotation.x - tilt, 0, -c.shR.rotation.z);
    if (obj.userData.inner) obj.userData.inner.scale.set(1 + 0.25 * crush, 1 - 0.55 * crush, 1 + 0.25 * crush);
  };
  // speech bubbles in the room (HIC!, BOO!...)
  const BT = { 'HIC!': bubbleTex('HIC!', '#ffffff', '#e0453a', 104), 'BOO!': bubbleTex('BOO!', '#ffe11f', '#1a1a2a', 104), 'hic.': bubbleTex('hic.', '#ffffff', '#7a7a8a', 84),
    'HIC!!!': bubbleTex('HIC!!!', '#ff5a5a', '#ffffff', 84), 'GLUG': bubbleTex('GLUG', '#9fe8ff', '#1a3a6a', 90) };
  const bubs = Array.from({ length: 3 }, () => { const s = sprite(scene, BT['HIC!'], 0xd8d8d8, false, 0); s.renderOrder = 6; s.material.depthTest = false; return s; });
  S.say = (i, text, pos, k, size = 1.6, op = 1) => {
    const s = bubs[i]; s.visible = k > 0.01 && op > 0.01; if (!s.visible) return;
    if (s.material.map !== BT[text]) { s.material.map = BT[text]; s.material.needsUpdate = true; }
    const pop = k < 1 ? easeBack(k) : 1; s.scale.set(size * pop, size * pop * 220 / 320, 1); s.position.copy(pos); s.material.opacity = clamp(k * 3) * op;
  };
  S.headPos = (c, up = 0) => { c.root.updateMatrixWorld(true); const v = new THREE.Vector3(); c.head.getWorldPosition(v); v.y += up * c.root.scale.y; return v; };
  // fizz (bubbles fizzing out of a can)
  const FZ = new THREE.MeshStandardMaterial({ color: 0xfffbe0, transparent: true, opacity: 0.7, roughness: 0.1, emissive: new THREE.Color(0xfff0a0), emissiveIntensity: 0.3, depthWrite: false });
  const fzr = rng(17); const FZN = 40;
  const fizz = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), FZ, FZN); fizz.frustumCulled = false; scene.add(fizz);
  const fzs = Array.from({ length: FZN }, () => [fzr() * 2 - 1, fzr() * 2 - 1, fzr(), 0.4 + fzr() * 0.6]);
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), P3 = new THREE.Vector3(), SC = new THREE.Vector3();
  S.fizz = (k, T, at, [rx, ry, rz] = [1, 1, 1], size = 0.08) => {
    fizz.visible = k > 0.01;
    fzs.forEach(([a, b, c, sp], i) => {
      const f = (T * sp * 0.9 + c) % 1; const show = i / FZN < k;
      P3.set(at.x + a * rx * (0.3 + f), at.y + f * ry, at.z + b * rz * (0.3 + f)); const s = show ? size * (0.5 + 0.8 * Math.sin(f * Math.PI)) : 0;
      SC.set(s, s, s); M.compose(P3, Q, SC); fizz.setMatrixAt(i, M);
    });
    fizz.instanceMatrix.needsUpdate = true;
  };
  S.glint = K.sparkle(scene);

  makeXray(scene, S);

  const SUN0 = S.sun.intensity, HEMI0 = S.hemi.intensity;
  S.inside = (on) => { S.sun.intensity = on ? 0.1 : SUN0; S.hemi.intensity = on ? 0.4 : HEMI0; };
  S.put = (c, x, z, ry, pose = {}, face = 'neutral', y = 0) => { c.root.visible = true; c.at(x, y, z, ry); c.pose(pose); if (face) c.setFace(face); return c; };
  S.reset = () => {
    for (const c of Object.values(S.chars)) { c.root.visible = false; c.root.rotation.set(0, 0, 0); }
    S.can.visible = false; S.dadCan.visible = false; S.glass.visible = false; S.flyCan.visible = false;
    for (let i = 0; i < bubs.length; i++) S.say(i, 'HIC!', new THREE.Vector3(), 0);
    S.fizz(0, 0, new THREE.Vector3()); S.glint([0, 0, 0], 1, 0);
    S.xr.reset();
    S.setClock(4, 0); S.sunset(0); S.screen('game', 0);
    S.sunAt(0, 0); S.inside(false);
  };
  S.reset();
  return S;
}

// ---------- the living room ----------
function livingRoom(scene, S) {
  const W = 32, D = 22, H = 14;
  const g = new THREE.Group(); scene.add(g);
  const fm = new THREE.MeshStandardMaterial({ map: K.woodTex(), color: 0xffffff, roughness: 0.6 });
  const fl = new THREE.Mesh(new THREE.BoxGeometry(W, 0.4, D + 8), fm); fl.position.set(0, -0.2, 4); fl.receiveShadow = true; g.add(fl);
  const wallM = new THREE.MeshStandardMaterial({ color: 0xd8efe2, roughness: 0.9 });
  const wb = (w, h, d, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wallM); m.position.set(x, y, z); m.receiveShadow = true; g.add(m); return m; };
  // the back wall with a doorway (x 6.5..10.5, 9 tall) to the kitchen
  const BZ = -D / 2;
  wb(W / 2 + 6.5, H, 0.6, (-W / 2 + 6.5) / 2, H / 2, BZ);
  wb(W / 2 - 10.5, H, 0.6, (10.5 + W / 2) / 2, H / 2, BZ);
  wb(4, H - 9, 0.6, 8.5, 9 + (H - 9) / 2, BZ);
  for (const x of [6.4, 10.6]) box(g, 0.35, 9.2, 0.8, 0xffffff, x, 4.6, BZ + 0.1, { r: 0.05 });
  box(g, 4.6, 0.35, 0.8, 0xffffff, 8.5, 9.1, BZ + 0.1, { r: 0.05 });
  // the left wall (the TV on it) and the right wall
  wb(0.6, H, D, -W / 2, H / 2, 0); wb(0.6, H, D, W / 2, H / 2, 0);
  const ceil = new THREE.Mesh(new THREE.BoxGeometry(W, 0.6, D), mat(0xfbfbf8)); ceil.position.set(0, H + 0.3, 0); g.add(ceil);
  box(g, W, 0.8, 0.3, 0xffffff, 0, 0.4, BZ + 0.4, { r: 0.03 });
  box(g, 0.3, 0.8, D, 0xffffff, -W / 2 + 0.4, 0.4, 0, { r: 0.03 });
  // the kitchen beyond the door: a warm room with a table set for dinner
  const kg = new THREE.Group(); kg.position.set(8.5, 0, BZ - 6); g.add(kg);
  const km = new THREE.MeshStandardMaterial({ color: 0xffe6b8, roughness: 0.9, emissive: new THREE.Color(0xffc070), emissiveIntensity: 0.18 });
  const kb = new THREE.Mesh(new THREE.BoxGeometry(16, H, 0.6), km); kb.position.set(0, H / 2, -5.6); kg.add(kb);
  for (const sx of [-1, 1]) { const s = new THREE.Mesh(new THREE.BoxGeometry(0.6, H, 12), km); s.position.set(sx * 8, H / 2, 0); kg.add(s); }
  const kf = new THREE.Mesh(new THREE.BoxGeometry(16, 0.4, 12), new THREE.MeshStandardMaterial({ map: K.tileTex(5), roughness: 0.5 })); kf.position.y = -0.2; kg.add(kf);
  const tb = K.table(kg, 0, -1.5, { W: 7, D: 4.5, H: 3.4, cloth: 0xff8a8a });
  for (const x of [-2, 0, 2]) { const pl = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.6, 0.12, 20), mat(0xffffff)); pl.position.set(x, tb.userData.top + 0.06, -1.5); kg.add(pl);
    const fd = new THREE.Mesh(new THREE.SphereGeometry(0.45, 14, 10), mat(0xe0903a)); fd.scale.y = 0.45; fd.position.set(x, tb.userData.top + 0.2, -1.5); kg.add(fd); }
  { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.85, 1.0, 20), mat(0xe0453a, { roughness: 0.35 })); p.position.set(0, tb.userData.top + 0.5, -2.6); kg.add(p); }
  const kl = new THREE.PointLight(0xffc888, 30, 26, 1.3); kl.position.set(8.5, 10, BZ - 5); scene.add(kl);
  // a window on the back wall (afternoon, then sunset)
  const WX = -5;
  box(g, 7.6, 6.6, 0.3, 0xffffff, WX, 8.0, BZ + 0.35, { r: 0.04 });
  const viewA = viewTex('#4a9ae8', '#cfe8ff', '#fff6c0'), viewB = viewTex('#6a4a9a', '#ffa860', '#ffdd80');
  const skyM = new THREE.MeshBasicMaterial({ map: viewA, toneMapped: false }); const sky = new THREE.Mesh(new THREE.PlaneGeometry(7, 6), skyM); sky.position.set(WX, 8.0, BZ + 0.52); g.add(sky);
  const skyB = new THREE.Mesh(new THREE.PlaneGeometry(7, 6), new THREE.MeshBasicMaterial({ map: viewB, toneMapped: false, transparent: true, opacity: 0 })); skyB.position.set(WX, 8.0, BZ + 0.54); g.add(skyB);
  box(g, 0.2, 6, 0.2, 0xffffff, WX, 8.0, BZ + 0.6, { r: 0.02 }); box(g, 7, 0.2, 0.2, 0xffffff, WX, 8.0, BZ + 0.6, { r: 0.02 });
  for (const sx of [-1, 1]) box(g, 1.6, 8, 0.3, 0xff9a5a, WX + sx * 4.6, 8.0, BZ + 0.7, { r: 0.1 });
  S.sunset = (k) => { skyB.material.opacity = k; S.sun.color.setHex(k > 0.5 ? 0xffc890 : 0xfff0dc); };
  // the wall clock (above the doorway side)
  const cg = new THREE.Group(); cg.position.set(1.8, 10.2, BZ + 0.5); g.add(cg);
  const cf = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 0.3, 32), new THREE.MeshStandardMaterial({ map: clockTex() })); cf.rotation.x = Math.PI / 2; cg.add(cf);
  cf.material.map.center.set(0.5, 0.5); cf.material.map.rotation = 0;
  const handM = mat(0x2a2a3a); const hh = new THREE.Group(), mh = new THREE.Group(); hh.position.z = 0.2; mh.position.z = 0.24; cg.add(hh, mh);
  box(hh, 0.16, 0.85, 0.06, 0x2a2a3a, 0, 0.38, 0, { r: 0.03 }); box(mh, 0.1, 1.2, 0.06, 0x2a2a3a, 0, 0.55, 0, { r: 0.03 }); void handM;
  S.setClock = (h, m) => { mh.rotation.z = -(m / 60) * Math.PI * 2; hh.rotation.z = -((h % 12) / 12 + m / 720) * Math.PI * 2; };
  // the TV and its stand on the left wall, facing +x; the console with its light
  const [tx, tz] = TV;
  box(g, 2.4, 2.2, 9, 0x8a5a3a, tx + 0.2, 1.1, tz, { r: 0.08, material: new THREE.MeshStandardMaterial({ map: K.woodTex(), color: 0xc8a080, roughness: 0.6 }) });
  box(g, 0.5, 5.0, 8.6, 0x1a1a22, tx - 0.4, 5.0, tz, { r: 0.12 });
  const scrM = new THREE.MeshBasicMaterial({ map: gameTex(), toneMapped: false });
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(8.0, 4.4), scrM); scr.rotation.y = Math.PI / 2; scr.position.set(tx - 0.12, 5.0, tz); g.add(scr);
  const hero = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 1.05), new THREE.MeshBasicMaterial({ map: heroTex(), transparent: true, toneMapped: false })); hero.rotation.y = Math.PI / 2; hero.position.set(tx - 0.08, 4.3, tz + 1.4); g.add(hero);
  const scrOff = new THREE.Mesh(new THREE.PlaneGeometry(8.0, 4.4), mat(0x15151c, { roughness: 0.25 })); scrOff.rotation.y = Math.PI / 2; scrOff.position.set(tx - 0.12, 5.0, tz); scrOff.visible = false; g.add(scrOff);
  const tvLight = new THREE.PointLight(0x9fd0ff, 0, 22, 1.2); tvLight.position.set(tx + 3.5, 5, tz); scene.add(tvLight);
  S.screen = (kind, T) => {
    scrM.map.offset.x = T * 0.06; hero.visible = kind === 'game'; scr.visible = kind !== 'off'; scrOff.visible = kind === 'off';
    hero.position.y = 4.1 + Math.abs(Math.sin(T * 4)) * 0.5; tvLight.intensity = kind === 'off' ? 0 : 14 + Math.sin(T * 7) * 2;
  };
  box(g, 1.6, 0.5, 2.4, 0x2a2a34, tx + 0.4, 2.45, tz + 3.0, { r: 0.1 });
  box(g, 0.08, 0.1, 0.6, 0x3ecfff, tx + 1.22, 2.45, tz + 3.0, { r: 0.03, matOpts: { emissive: 0x3ecfff, emissiveIntensity: 1 } });
  // the couch (facing the TV), a cushion, a side table and lamp, a rug, a plant, a bookshelf
  const [cx, cz] = COUCH; const cg2 = new THREE.Group(); cg2.position.set(cx, 0, cz); cg2.rotation.y = -Math.PI / 2; g.add(cg2);
  box(cg2, 11, 1.8, 4.2, 0xe0703a, 0, 1.3, 0, { r: 0.3 });
  box(cg2, 11, 3.6, 1.2, 0xe0703a, 0, 3.1, -1.7, { r: 0.4 });
  for (const sx of [-1, 1]) box(cg2, 1.2, 2.8, 4.2, 0xd0602a, sx * 5.6, 1.9, 0, { r: 0.4 });
  for (const sx of [-2.6, 0, 2.6]) box(cg2, 2.5, 0.6, 3.2, 0xf08a4a, sx, 2.45, 0.3, { r: 0.25 });
  box(cg2, 1.6, 1.6, 0.6, 0x58c8f0, -3.6, 3.4, -0.9, { r: 0.3 });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(cg2, 0.4, 0.4, 0.4, 0x5a3a24, sx * 5.4, 0.2, sz * 1.7, { r: 0.08 });
  S.couchSeat = 2.75;
  const LX = 13.4, LZ = -8.4; box(g, 2.2, 2.6, 2.2, 0xc8a080, LX, 1.3, LZ, { r: 0.1 });
  { const lb = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.7, 1.4, 16), mat(0x58c8f0)); lb.position.set(LX, 3.3, LZ); g.add(lb);
    const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.3, 1.4, 16, 1, true), mat(0xfff6e0, { emissive: 0xffd890, emissiveIntensity: 0.6, side: THREE.DoubleSide })); sh.position.set(LX, 4.6, LZ); g.add(sh);
    const ll = new THREE.PointLight(0xffd8a0, 10, 14, 1.4); ll.position.set(LX, 4.4, LZ); scene.add(ll); }
  K.rug(g, -3.5, -0.4, 14, 10, 0x6a8ae0);
  { const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.7, 1.6, 16), mat(0xe0e0e8)); pot.position.set(-13.2, 0.8, -8.6); g.add(pot);
    for (let k = 0; k < 7; k++) { const lf = new THREE.Mesh(new THREE.SphereGeometry(0.9, 10, 8), mat(0x3f9b3c)); lf.scale.set(0.45, 1.3, 0.25); lf.position.set(-13.2 + Math.sin(k * 0.9) * 0.6, 2.6 + (k % 3) * 0.5, -8.6 + Math.cos(k * 0.9) * 0.6); lf.rotation.z = Math.sin(k * 0.9) * 0.5; g.add(lf); } }
  box(g, 6, 0.3, 1.4, 0x9a6a43, -9, 6.2, BZ + 1.0, { r: 0.04 }); K.shelf(g, -9, 6.2, BZ + 1.0, 6, 8, 5);
  K.frame(g, 13.0, 9.0, BZ + 0.45, 4, 3, 0x8a5a3a, '#ffd0a0');
  // a soft fill so faces read
  const fill = new THREE.PointLight(0xfff0e0, 14, 40, 1.2); fill.position.set(2, 11, 8); scene.add(fill);
}

// ---------- the x-ray body, the vocal cords, the ultrasound ----------
function makeXray(scene, S) {
  const X = new THREE.Group(); X.position.set(XR[0], 0, XR[1]); scene.add(X);
  backdrop(X, 220, '#0b1530', '#14365a');
  const floor = new THREE.Mesh(new THREE.CircleGeometry(150, 64), new THREE.MeshStandardMaterial({ map: gridTex(), roughness: 0.8, emissive: new THREE.Color(0x0a2a4a), emissiveIntensity: 0.6 }));
  floor.rotation.x = -Math.PI / 2; floor.position.y = 0; X.add(floor);
  const key = new THREE.PointLight(0xbfe0ff, 0, 170, 1.0); key.position.set(-16, 56, 46); X.add(key);
  const rim = new THREE.PointLight(0x7a9aff, 0, 170, 1.0); rim.position.set(30, 62, -30); X.add(rim);
  const front = new THREE.PointLight(0xffe0e8, 0, 60, 1.0); front.position.set(4, 30, 22); X.add(front);
  const vLight = new THREE.PointLight(0xfff0f0, 0, 70, 1.0); vLight.position.set(VC + 3, 32, -12); X.add(vLight);
  const L = { X, key, rim };
  const TMP = new THREE.Vector3();

  // --- the see-through body (a blocky kid: legs, torso, arms, neck, head), with Lily's orange pigtails ---
  const skinM = new THREE.MeshStandardMaterial({ color: SKIN, transparent: true, opacity: 0.22, roughness: 0.4, emissive: new THREE.Color(0xffb890), emissiveIntensity: 0.2, depthWrite: false, side: THREE.DoubleSide });
  const shellM = new THREE.MeshBasicMaterial({ color: 0xffd8c0, transparent: true, opacity: 0.14, wireframe: true, depthWrite: false });
  const part = (w, h, d, x, y, z, r = 1.4) => {
    const m = box(X, w, h, d, 0, x, y, z, { r, material: skinM, cast: false, receive: false }); m.renderOrder = 3;
    const sh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d, 3, 3, 2), shellM); sh.position.set(x, y, z); sh.renderOrder = 3; X.add(sh);
  };
  for (const s of [-1, 1]) part(8.4, 18, 8.4, s * 4.5, 9, 0);    // legs
  part(18.4, 18, 9.2, 0, 27, 0, 1.8);                             // torso
  for (const s of [-1, 1]) part(7.8, 17, 7.8, s * 13.6, 27.4, 0); // arms
  { const n = new THREE.Mesh(new THREE.CylinderGeometry(2.7, 2.9, 3.4, 20, 1, true), skinM); n.position.set(0, 37.4, 0); n.renderOrder = 3; X.add(n); }
  part(12.6, 11, 11.2, 0, 43.6, 0, 2.2);                          // head
  const hairM = mat(0xd9572b, { roughness: 0.7 });
  box(X, 13.2, 2.6, 11.8, 0, 0, 49.6, -0.2, { r: 1.0, material: hairM });
  box(X, 13.2, 1.6, 1.4, 0, 0, 48.0, 5.4, { r: 0.6, material: hairM });
  for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.SphereGeometry(2.1, 18, 14), hairM); p.scale.set(0.9, 1.25, 0.9); p.position.set(s * 8.6, 45.2, -1.2); X.add(p);
    const tie = new THREE.Mesh(new THREE.TorusGeometry(0.9, 0.35, 8, 18), mat(0x58c8f0)); tie.rotation.z = Math.PI / 2; tie.position.set(s * 7.2, 46.4, -1.2); X.add(tie); }
  const FACES = { happy: xFace('happy'), calm: xFace('calm'), hic: xFace('hic'), huh: xFace('huh') };
  const faceP = new THREE.Mesh(new THREE.PlaneGeometry(9, 9), new THREE.MeshBasicMaterial({ map: FACES.happy, color: 0xbcbcbc, transparent: true, depthWrite: false })); faceP.position.set(0, 43.2, 5.66); faceP.renderOrder = 4; X.add(faceP);
  L.face = (k) => { faceP.material.map = FACES[k]; faceP.material.needsUpdate = true; };

  // --- bones: the spine and faint ribs ---
  const boneM = new THREE.MeshStandardMaterial({ color: 0xf4f0e6, transparent: true, opacity: 0.32, roughness: 0.6, depthWrite: false });
  for (let k = 0; k < 10; k++) box(X, 1.7, 1.25, 1.5, 0, 0, 19.0 + k * 1.75, -3.5, { r: 0.3, material: boneM, cast: false });
  for (const s of [-1, 1]) for (const y of [35.0, 33.0, 31.0, 29.0]) {
    const c = curvePts([[s * 0.9, y, -3.6], [s * 6.2, y - 0.3, -3.0], [s * 8.4, y - 1.0, 0], [s * 7.0, y - 1.8, 3.2], [s * 2.8, y - 2.4, 4.1]]);
    X.add(new THREE.Mesh(new THREE.TubeGeometry(c, 30, 0.24, 6, false), boneM));
  }

  // --- the lungs, the windpipe, the food pipe, the heart ---
  const lungM = new THREE.MeshStandardMaterial({ map: lungTex(), roughness: 0.5, emissive: new THREE.Color(0xff5a8a), emissiveIntensity: 0.22 });
  const lungs = [-1, 1].map((s) => { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 24), lungM); X.add(m); return m; });
  let breath = 0, push = 0;
  const placeLungs = () => lungs.forEach((m, i) => { const s = i ? 1 : -1; const k = breath;
    m.scale.set(3.5 * (1 + 0.12 * k), 4.7 * (1 + 0.09 * k), 3.1 * (1 + 0.12 * k)); m.position.set(s * 4.3, 31.0 - 0.3 * k + (s > 0 ? 0.45 * push : 0), -0.4); });
  L.breathe = (k) => { breath = k; placeLungs(); };
  const tubeOf = (pts, r, material, seg = 60) => { const c = curvePts(pts); const m = new THREE.Mesh(new THREE.TubeGeometry(c, seg, r, 12, false), material); X.add(m); return c; };
  const pipeM = new THREE.MeshStandardMaterial({ map: pipeTex('#bfe4ff', '#eaf7ff'), roughness: 0.4, emissive: new THREE.Color(0x5aa0d0), emissiveIntensity: 0.3 });
  const TRACH = [[0, 41.0, 4.4], [0, 39.6, 2.6], [0, 37.2, 1.2], [0, 34.6, 0.9], [0, 33.4, 0.8]];
  tubeOf(TRACH, 0.72, pipeM);
  for (const s of [-1, 1]) tubeOf([[0, 33.6, 0.8], [s * 1.6, 32.8, 0.5], [s * 3.0, 31.8, 0.1], [s * 3.8, 31.0, -0.2]], 0.42, pipeM, 24);
  const esoM = new THREE.MeshStandardMaterial({ color: 0xffb27a, roughness: 0.5, emissive: new THREE.Color(0xff7a2a), emissiveIntensity: 0.2 });
  const ESO = [[0, 40.6, 3.4], [0, 38.6, 0.0], [0, 36.0, -1.5], [0.2, 31.0, -1.9], [1.0, 27.6, -1.9], [2.0, 25.4, -1.4], [2.8, 24.0, -0.6]];
  const eso = tubeOf(ESO, 0.5, esoM);
  const heart = new THREE.Group(); heart.position.set(1.5, 29.0, 2.2); heart.rotation.z = -0.35; X.add(heart);
  { const hm = mat(0xff3050, { roughness: 0.4, emissive: 0xc01030, emissiveIntensity: 0.35 });
    for (const s of [-1, 1]) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.85, 16, 12), hm); b.position.set(s * 0.55, 0.3, 0); heart.add(b); }
    const cn = new THREE.Mesh(new THREE.ConeGeometry(1.2, 1.6, 16), hm); cn.rotation.z = Math.PI; cn.position.y = -0.7; heart.add(cn); }
  L.beat = (T) => heart.scale.setScalar(1 + 0.08 * Math.max(0, Math.sin(T * 8)) ** 4);

  // --- the diaphragm: a red muscle dome under the lungs (it can pull down, flatten, twitch, and bulge over the stomach) ---
  const R = 9, TH = 0.95;
  const dg = new THREE.SphereGeometry(R, 56, 18, 0, Math.PI * 2, 0, TH); dg.translate(0, -R * Math.cos(TH), 0); dg.scale(1.15, 0.6, 0.56);
  const dmM = new THREE.MeshStandardMaterial({ map: muscleTex(), roughness: 0.5, emissive: new THREE.Color(0xa01828), emissiveIntensity: 0.3, side: THREE.DoubleSide });
  const dia = new THREE.Mesh(dg, dmM); dia.position.set(0, DIA_Y, 0); X.add(dia);
  const dPos = dg.attributes.position, dRest = Float32Array.from(dPos.array);
  const rimPts = Array.from({ length: 49 }, (_, i) => { const a = i / 48 * Math.PI * 2; return [Math.cos(a) * R * Math.sin(TH) * 1.15, 0, Math.sin(a) * R * Math.sin(TH) * 0.56]; });
  const rimM = mat(0xb02030, { roughness: 0.5, emissive: 0x801020, emissiveIntensity: 0.3 });
  const dRim = new THREE.Mesh(new THREE.TubeGeometry(curvePts(rimPts), 96, 0.3, 8, true), rimM); dRim.position.set(0, DIA_Y, 0); X.add(dRim);
  const bulge = (x, z) => Math.exp(-((x - 3.4) ** 2) / 7 - (z ** 2) / 9);
  let dDown = 0, dFlat = 0;
  L.setDia = (down = 0, flat = 0, p = 0) => {
    dDown = down; dFlat = flat; push = p;
    for (let i = 0; i < dPos.count; i++) { const x = dRest[i * 3], y = dRest[i * 3 + 1], z = dRest[i * 3 + 2];
      dPos.array[i * 3 + 1] = y * (1 - 0.55 * flat) + 0.75 * p * bulge(x, z) * (y > 0.2 ? 1 : y / 0.2); }
    dPos.needsUpdate = true; dg.computeVertexNormals();
    dia.position.y = DIA_Y - down; dRim.position.y = DIA_Y - down; placeLungs(); placeNerves();
  };
  L.diaGlow = (k) => { dmM.emissiveIntensity = 0.3 + 0.9 * k; dmM.emissive.setHex(k > 0.01 ? 0xff3a4a : 0xa01828); };
  L.diaTop = () => DIA_Y - dDown + 2.28 * (1 - 0.55 * dFlat);

  // --- the stomach, under the diaphragm on her left (our right), which blows up with fizz ---
  const stM = new THREE.MeshStandardMaterial({ color: 0xffa36a, roughness: 0.45, emissive: new THREE.Color(0xff6a2a), emissiveIntensity: 0.22, transparent: true, opacity: 0.8, depthWrite: false });
  const stom = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 24), stM); stom.rotation.z = -0.35; stom.renderOrder = 2; X.add(stom);
  let stS = 1;
  L.stomach = (k) => { stS = 1 + 0.32 * k; stom.scale.set(3.6 * stS, 2.3 * stS, 2.7 * (1 + 0.2 * k)); stom.position.set(3.4, 22.2 + 0.55 * k, 0.2); };
  L.stomachGlow = (k) => { stM.emissiveIntensity = 0.22 + 0.6 * k; };

  // --- the two nerves that run down from the neck to the diaphragm (they move with it) ---
  const nM = new THREE.MeshStandardMaterial({ color: 0xffd84d, emissive: new THREE.Color(0xffb000), emissiveIntensity: 0.9, roughness: 0.35 });
  const nerves = [], ncurves = [];
  for (const s of [-1, 1]) {
    const main = [[s * 1.4, 37.6, 0.6], [s * 2.4, 35.0, 2.0], [s * 3.0, 32.0, 3.0], [s * 3.2, 29.0, 2.9], [s * 3.3, 27.0, 2.3], [s * 3.4, 25.85, 1.6]];
    const branches = [main, [[s * 3.4, 25.85, 1.6], [s * 4.6, 25.6, 1.5], [s * 5.8, 25.15, 1.3]], [[s * 3.4, 25.85, 1.6], [s * 2.4, 26.0, 1.7], [s * 1.4, 26.1, 1.7]]];
    branches.forEach((pts, j) => { const c = curvePts(pts); if (j === 0) ncurves.push(c);
      const gm = new THREE.TubeGeometry(c, j ? 16 : 60, j ? 0.16 : 0.24, 8, false); const m = new THREE.Mesh(gm, nM); X.add(m); nerves.push({ gm, rest: Float32Array.from(gm.attributes.position.array) }); });
  }
  const nShift = (y) => clamp((29.5 - y) / 3.5);   // how much of the diaphragm's move a nerve point follows
  function placeNerves() { nerves.forEach(({ gm, rest }) => { const p = gm.attributes.position; for (let i = 0; i < p.count; i++) { const y = rest[i * 3 + 1]; p.array[i * 3 + 1] = y - dDown * nShift(y) - 1.0 * dFlat * nShift(y) * 0.9; } p.needsUpdate = true; }); }
  const sparks = Array.from({ length: 16 }, () => { const s = sprite(X, GLOW, 0xfff6c0, true, 0); s.renderOrder = 7; s.material.depthTest = false; return s; });
  L.zap = (k, T, { speed = 1.2, n = 8 } = {}) => {
    nM.emissiveIntensity = 0.9 + k * (0.3 + 0.4 * Math.max(0, Math.sin(T * 37))); nM.color.setHex(k > 0.5 && Math.sin(T * 23) > 0.6 ? 0xfff4c0 : 0xffd84d);
    sparks.forEach((s, i) => { const show = k > 0.01 && i < n * 2; s.visible = show; if (!show) return;
      const u = ((T * speed) + (i >> 1) / n) % 1; ncurves[i & 1].getPointAt(u, TMP); TMP.y -= dDown * nShift(TMP.y);
      s.position.set(TMP.x, TMP.y, TMP.z + 0.3); const sc = 0.75 + 0.25 * Math.sin(T * 30 + i); s.scale.set(sc, sc, 1); s.material.opacity = 0.7 * k * Math.min(1, (1 - u) * 6, u * 10); });
  };

  // --- air: little glowing puffs from the mouth, down the windpipe, into each lung ---
  const apaths = [-1, 1].map((s) => curvePts([[0, 41.6, 7.4], [0, 41.0, 4.4], [0, 39.6, 2.6], [0, 37.2, 1.2], [0, 34.6, 0.9], [0, 33.4, 0.8], [s * 1.6, 32.7, 0.5], [s * 3.0, 31.6, 0.1], [s * 4.2, 30.4, 0.2]]));
  const puffs = Array.from({ length: 28 }, () => { const s = sprite(X, GLOW, 0xbfeaff, true, 0); s.renderOrder = 8; s.material.depthTest = false; return s; });
  L.air = (mode, T, { n = 14, speed = 0.35, t0 = 0, size = 1.3 } = {}) => puffs.forEach((s, i) => {
    let show = false, u = 0, op = 1;
    if (mode === 'in' && i < n) { u = ((T - t0) * speed + i / n) % 1; show = (T - t0) * speed + i / n >= 1 || true; op = Math.min(1, u * 8, (1 - u) * 5); }
    if (mode === 'gulp' && i < n) { u = (T - t0) * speed * (1.6 + (i % 5) * 0.12) - i * 0.035; show = u > 0 && u < 1; op = Math.min(1, u * 10, (1 - u) * 5); }
    s.visible = show && op > 0.01; if (!s.visible) return;
    apaths[i & 1].getPointAt(clamp(u), TMP); s.position.copy(TMP); const sc = size * (0.8 + 0.3 * Math.sin(i * 2.1)); s.scale.set(sc, sc, 1); s.material.opacity = op * 0.9;
  });

  // --- fizz: bubbles going down the food pipe and fizzing inside the stomach ---
  const FZM = new THREE.MeshStandardMaterial({ color: 0xfffbe0, transparent: true, opacity: 0.85, roughness: 0.1, emissive: new THREE.Color(0xfff0a0), emissiveIntensity: 0.5, depthWrite: false, depthTest: false });
  const FZN = 70; const fz = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), FZM, FZN); fz.frustumCulled = false; fz.renderOrder = 6; X.add(fz);
  const fr = rng(41); const fzd = Array.from({ length: FZN }, () => [fr(), fr() * 2 - 1, fr() * 2 - 1, fr() * 2 - 1, 0.5 + fr() * 0.7]);
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), P3 = new THREE.Vector3(), SC = new THREE.Vector3();
  L.fizz = (down, inside, T) => {
    fz.visible = down > 0.01 || inside > 0.01;
    fzd.forEach(([ph, a, b, c, sp], i) => {
      let s = 0;
      if (i < 24) { if (down > 0.01 && i / 24 < down) { const u = (T * 0.55 * sp + ph) % 1; eso.getPointAt(u, P3); P3.x += a * 0.2; P3.z += b * 0.2; s = 0.32 * Math.sin(Math.PI * Math.min(1, u * 1.2)); } }
      else if (inside > 0.01 && (i - 24) / 46 < inside) { const f = (T * 0.8 * sp + ph) % 1;
        P3.set(3.4 + a * 2.8 * stS, 22.2 + 0.55 * (stS - 1) / 0.32 + (f - 0.5) * 2.8 * stS, 0.2 + c * 1.6); s = 0.28 * (0.5 + 0.8 * Math.sin(f * Math.PI)) * (0.7 + 0.3 * sp); }
      SC.set(s, s, s); M.compose(P3, Q, SC); fz.setMatrixAt(i, M);
    });
    fz.instanceMatrix.needsUpdate = true;
  };

  // --- word bubbles in the x-ray world ---
  const BT = { '?': bubbleTex('?', '#ffffff', '#3a5aff', 130), '??': bubbleTex('??', '#ffffff', '#3a5aff', 120), 'HIC!': bubbleTex('HIC!', '#ffffff', '#e0453a', 104), 'hic!': bubbleTex('hic!', '#ffffff', '#e0453a', 92), 'TWITCH!': bubbleTex('ZAP!', '#ffe11f', '#c0303a', 104) };
  const bubs = Array.from({ length: 6 }, () => { const s = sprite(X, BT['?'], 0xc0c0c0, false, 0); s.renderOrder = 9; s.material.depthTest = false; return s; });
  L.bubbles = (list, T) => bubs.forEach((s, i) => {
    const b = list[i]; s.visible = !!b && b.k > 0.01; if (!s.visible) return;
    if (s.material.map !== BT[b.text]) { s.material.map = BT[b.text]; s.material.needsUpdate = true; }
    const pop = b.k < 1 ? easeBack(b.k) : 1; const sc = (b.size || 6) * pop;
    s.scale.set(sc, sc * 220 / 320, 1); s.position.set(b.x + Math.sin(T * 5 + i) * 0.1, b.y + Math.sin(T * 4 + i * 2) * 0.12, b.z ?? 8); s.material.opacity = clamp(b.k * 3) * (b.op ?? 1);
  });

  // --- the vocal cords, giant, seen from above: two long pearly bands in a V over the dark airway ---
  const V = new THREE.Group(); V.position.set(VC, 0, 0); X.add(V);
  const tisTex = canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = '#ff8a9a'; g.fillRect(0, 0, w, h); const r = rng(13); g.lineCap = 'round';
    g.strokeStyle = 'rgba(200,50,80,0.22)'; for (let k = 0; k < 30; k++) { let x = r() * w, y = r() * h; g.lineWidth = 1 + r() * 1.5; g.beginPath(); g.moveTo(x, y); for (let j = 0; j < 6; j++) { x += (r() - 0.5) * 60; y += (r() - 0.5) * 60; g.lineTo(x, y); } g.stroke(); }
    g.fillStyle = 'rgba(255,225,230,0.22)'; for (let k = 0; k < 70; k++) { g.beginPath(); g.arc(r() * w, r() * h, 4 + r() * 12, 0, 6.3); g.fill(); }
  });
  const tis = new THREE.MeshStandardMaterial({ map: tisTex, roughness: 0.4, emissive: new THREE.Color(0xff5a7a), emissiveIntensity: 0.12 });
  { const t = new THREE.Mesh(new THREE.RingGeometry(3.4, 26, 64, 1), tis); t.rotation.x = -Math.PI / 2; t.scale.set(0.72, 1.25, 1); t.position.y = 10; V.add(t); }
  { const tube = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.1, 9, 40, 1, true), new THREE.MeshStandardMaterial({ color: 0x7a1828, roughness: 0.85, side: THREE.BackSide })); tube.scale.set(0.72, 1, 1.25); tube.position.y = 5.5; V.add(tube);
    const pit = new THREE.Mesh(new THREE.CircleGeometry(3.3, 32), new THREE.MeshBasicMaterial({ color: 0x0a0204 })); pit.rotation.x = -Math.PI / 2; pit.scale.set(0.72, 1.25, 1); pit.position.y = 1.2; V.add(pit); }
  const foldM = new THREE.MeshStandardMaterial({ color: 0xfaf4f2, roughness: 0.22, emissive: new THREE.Color(0xffd8d8), emissiveIntensity: 0.1 });
  const folds = [-1, 1].map((s) => { const p = new THREE.Group(); p.position.set(s * 0.06, 10.3, 3.8); V.add(p);
    box(p, 0.95, 0.5, 7.6, 0, s * 0.5, 0, -3.8, { r: 0.24, material: foldM });
    return p; });
  L.vcOpen = (k) => folds.forEach((p, i) => { const s = i ? 1 : -1; p.rotation.y = -s * 0.3 * k; });
  // air falling into the gap (it stops on top when the folds are shut)
  const vpuffs = Array.from({ length: 14 }, () => { const s = sprite(V, GLOW, 0xbfeaff, true, 0); s.renderOrder = 8; return s; });
  L.vcAir = (mode, T, { t0 = 0, n = 14 } = {}) => vpuffs.forEach((s, i) => {
    const ph = (i * 0.618) % 1, x = (((i * 0.37) % 1) - 0.5) * 1.4, z = (((i * 0.71) % 1) - 0.65) * 4.4;
    let y = 0, op = 0;
    if (mode === 'in' && i < n) { const f = (T * 0.7 + ph) % 1; y = lerp(20, 4, f); op = Math.min(1, f * 6, (1 - f) * 3); }
    if (mode === 'stop' && i < n) { const f = (t0 * 0.7 + ph) % 1; const y0 = lerp(20, 4, f); const fall = (T - t0) * 0.7 * 16; y = Math.max(11.3 + (i % 4) * 0.5, y0 - fall);
      if (y0 < 10) { y = y0 - fall * 2; } op = y < 4 ? 0 : Math.min(1, (20 - y) * 0.5 + 0.3); if (y <= 11.3 + (i % 4) * 0.5 + 0.01) y += Math.abs(Math.sin((T - t0) * 9 + i)) * 0.6 * Math.exp(-(T - t0) * 2.5); }
    s.visible = op > 0.01; if (!s.visible) return; s.position.set(x * (y > 10 ? 1.4 : 0.6), y, z); s.scale.set(1.0, 1.0, 1); s.material.opacity = op * 0.55;
  });

  // --- the ultrasound screen, with a tiny baby on it ---
  const U = new THREE.Group(); U.position.set(US, 0, 0); X.add(U);
  box(U, 21, 25, 1.6, 0x2a2e38, 0, 24, 0, { r: 0.8 });
  box(U, 2.4, 12, 2.4, 0x3a3e48, 0, 6, -0.6, { r: 0.4 }); box(U, 12, 1.0, 7, 0x3a3e48, 0, 0.5, 0, { r: 0.4 });
  const usScr = new THREE.Mesh(new THREE.PlaneGeometry(19, 22.2), new THREE.MeshBasicMaterial({ map: usTex(), toneMapped: false })); usScr.position.set(0, 24, 0.85); U.add(usScr);
  const baby = new THREE.Mesh(new THREE.PlaneGeometry(10.5, 7.9), new THREE.MeshBasicMaterial({ map: babyTex(), color: 0xb4b4b8, transparent: true, toneMapped: false, depthWrite: false })); baby.position.set(0, 22.6, 0.9); U.add(baby);
  const hicTag = sprite(U, BT['hic!'], 0xd0d0d0, false, 0); hicTag.renderOrder = 9; hicTag.position.set(-4.4, 28.4, 1.5);
  L.baby = (jolt, tag = 0) => { baby.position.y = 22.6 + jolt * 0.9; baby.rotation.z = jolt * 0.06; hicTag.visible = tag > 0.01; const pop = tag < 1 ? easeBack(clamp(tag)) : 1; hicTag.scale.set(4.6 * pop, 4.6 * pop * 220 / 320, 1); hicTag.material.opacity = clamp(tag * 3); };

  L.on = (on) => { X.visible = on; key.intensity = on ? 55 : 0; rim.intensity = on ? 36 : 0; front.intensity = on ? 14 : 0; vLight.intensity = on ? 30 : 0; };
  L.reset = () => { L.on(true); L.setDia(0, 0, 0); L.breathe(0); L.stomach(0); L.stomachGlow(0); L.diaGlow(0); L.zap(0, 0); L.air('none', 0); L.fizz(0, 0, 0); L.bubbles([], 0); L.face('happy');
    L.beat(0); L.vcOpen(1); L.vcAir('none', 0); L.baby(0, 0); };
  S.xr = L;
}
function easeBack(k) { const c = 1.9; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); }
