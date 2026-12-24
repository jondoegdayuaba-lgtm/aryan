// Sets for "Explained #6: Why does your foot fall asleep?".
// One scene: a cosy living room (a TV on the left wall with a game on it, a console, a couch, a rug, a wall clock, a
// window, a doorway to the warm kitchen) with Max, his big sister Lily and their dad; and far away the "zoom in"
// dioramas: an x-ray leg lying on a glowing grid (a see-through foot and shin with a glowing yellow nerve and a red blood
// vessel inside; the nerve runs on and up to a cartoon brain), a giant green bottom that sits on it and squashes it,
// message pulses that run up the nerve (or pile up at the squeeze, or rush up all at once), red blood cells, pins and
// needles, fizz; and a backyard where a boot steps on a spraying garden hose.
import * as THREE from 'three';
import { box, mat, canvasTex, rng, clamp, lerp, smooth, glowSprite } from '/src/lib.js';
import { Character } from '/src/char.js';
import * as K from '/src/kit.js';

export const TV = [-14.2, -2.0];     // the TV on the left wall (facing +x)
export const SPOT = [-6.0, -1.0];    // where Max sits on his feet, facing the TV
export const COUCH = [5.5, -2.4];    // the couch, facing the TV (-x)
export const DOOR = [8.5, -10.6];    // the kitchen doorway in the back wall
export const XR = [0, -2600];        // the x-ray leg diorama
export const HOSE = [500, -2600];    // the backyard
export const BRAIN = [17.5, 37.0];   // the brain (x, y) in the diorama, z = 0
export const PRESS_X = -5.2;         // where the bottom squashes the leg

const LOOK = {
  dad: { roblox: true, skin: 0xe8b894, hair: 0x5a3a24, hairStyle: 'short', beard: 0x5a3a24, shirt: 0x3a7ad9, tee: true, apron: 0xffffff,
    pants: 0x34405e, jeans: true, sneakers: 0x2a2a2a, sole: 0xffffff, scale: 1.0 },
  lily: { roblox: true, skin: 0xf3c9a6, hair: 0xd9572b, hairStyle: 'pigtails', shirt: 0x58c8f0, tee: true, pants: 0x6a4ad9,
    sneakers: 0xffffff, sole: 0xff5a8a, scale: 0.74 },
  lilyBoots: { roblox: true, skin: 0xf3c9a6, hair: 0xd9572b, hairStyle: 'pigtails', shirt: 0x58c8f0, tee: true, pants: 0x6a4ad9,
    sneakers: 0xffd34d, sole: 0xe0a020, scale: 0.74 },
  // at home in his socks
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
// a little sparkle cross for the pins and needles
const pinTex = () => canvasTex(64, 64, (g, w, h) => {
  g.clearRect(0, 0, w, h);
  const gr = g.createRadialGradient(32, 32, 0, 32, 32, 30); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(255,250,200,0.9)'); gr.addColorStop(1, 'rgba(255,240,150,0)');
  g.fillStyle = gr; g.beginPath(); g.moveTo(32, 0); g.lineTo(36, 28); g.lineTo(64, 32); g.lineTo(36, 36); g.lineTo(32, 64); g.lineTo(28, 36); g.lineTo(0, 32); g.lineTo(28, 28); g.closePath(); g.fill();
});
// the brain's faces
const brainFace = (kind) => canvasTex(256, 256, (g, w, h) => {
  g.clearRect(0, 0, w, h); g.lineCap = 'round';
  const eye = (x, y, r, lx = 0, ly = 0) => { g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x, y, r, r * 1.15, 0, 0, Math.PI * 2); g.fill(); g.lineWidth = 6; g.strokeStyle = '#1a1a1a'; g.stroke();
    g.fillStyle = '#1a1a1a'; g.beginPath(); g.arc(x + lx * r * 0.45, y + r * 0.1 + ly * r * 0.4, r * 0.48, 0, Math.PI * 2); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x + lx * r * 0.45 - r * 0.15, y - r * 0.12 + ly * r * 0.4, r * 0.14, 0, Math.PI * 2); g.fill(); };
  const brow = (x0, y0, x1, y1) => { g.strokeStyle = '#1a1a1a'; g.lineWidth = 12; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); };
  g.strokeStyle = '#1a1a1a'; g.lineWidth = 10;
  if (kind === 'happy') { eye(88, 112, 30); eye(168, 112, 30); g.beginPath(); g.arc(128, 168, 40, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke(); }
  if (kind === 'huh') { eye(88, 116, 28, -0.6, -0.3); eye(168, 116, 28, -0.6, -0.3); brow(60, 70, 112, 78); brow(146, 64, 196, 52);
    g.beginPath(); g.ellipse(132, 186, 12, 14, 0, 0, Math.PI * 2); g.stroke(); }
  if (kind === 'shock') { eye(84, 106, 36); eye(172, 106, 36); brow(52, 54, 110, 62); brow(146, 62, 204, 54);
    g.fillStyle = '#1a1a1a'; g.beginPath(); g.ellipse(128, 190, 30, 36, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = '#ff6a8a'; g.beginPath(); g.ellipse(128, 206, 18, 14, 0, 0, Math.PI * 2); g.fill(); }
  if (kind === 'sleep') { for (const x of [88, 168]) { g.beginPath(); g.arc(x, 112, 24, 0.1 * Math.PI, 0.9 * Math.PI); g.stroke(); }
    g.beginPath(); g.ellipse(128, 182, 14, 10, 0, 0, Math.PI * 2); g.stroke(); }
});
const brainTex = () => canvasTex(512, 256, (g, w, h) => {
  g.fillStyle = '#ff9ec0'; g.fillRect(0, 0, w, h);
  const r = rng(11); g.strokeStyle = 'rgba(200,70,120,0.55)'; g.lineWidth = 7; g.lineCap = 'round';
  for (let k = 0; k < 46; k++) { let x = r() * w, y = r() * h; g.beginPath(); g.moveTo(x, y); for (let j = 0; j < 5; j++) { x += (r() - 0.5) * 70; y += (r() - 0.5) * 50; g.quadraticCurveTo(x + (r() - 0.5) * 40, y + (r() - 0.5) * 40, x, y); } g.stroke(); }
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
const wiggleTex = () => canvasTex(512, 256, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#ff5a8a'); gr.addColorStop(1, '#ffb03a'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.font = '900 78px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 12; g.strokeStyle = '#7a1a3a';
  g.strokeText('WIGGLE', w / 2, h * 0.36); g.strokeText('BREAK!', w / 2, h * 0.68); g.fillStyle = '#ffffff'; g.fillText('WIGGLE', w / 2, h * 0.36); g.fillText('BREAK!', w / 2, h * 0.68);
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

export function makeHome() {
  const scene = new THREE.Scene();
  const S = { scene, chars: {} };
  Object.assign(S, K.daylight(scene, { top: 0x3f8fe0, bottom: 0xcfe8ff, fog: 0xd6ebfb, near: 300, far: 1600, sun: 1.4, hemi: 1.15, shadow: 30 }));
  S.sun.color.setHex(0xfff0dc);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(1400, 1400), mat(0x6cc04a, { roughness: 0.95 })); ground.rotation.x = -Math.PI / 2; ground.position.y = -0.45; scene.add(ground);
  livingRoom(scene, S);

  const mk = (k, look) => { const c = new Character(look); c.root.visible = false; scene.add(c.root); S.chars[k] = c; return c; };
  S.dad = mk('dad', LOOK.dad); S.lily = mk('lily', LOOK.lily); S.max = mk('max', LOOK.max); S.lilyB = mk('lilyB', LOOK.lilyBoots);
  // the game controller (held between the hands)
  S.pad = new THREE.Group(); scene.add(S.pad);
  box(S.pad, 1.1, 0.26, 0.55, 0x2a2a34, 0, 0, 0, { r: 0.12 });
  for (const sx of [-1, 1]) box(S.pad, 0.36, 0.3, 0.6, 0x2a2a34, sx * 0.5, -0.06, -0.12, { r: 0.14 });
  for (const [x, c] of [[0.28, 0xe0453a], [0.4, 0x3ecf8e]]) box(S.pad, 0.1, 0.06, 0.1, c, x, 0.15, 0.05, { r: 0.04 });
  box(S.pad, 0.16, 0.08, 0.16, 0x555566, -0.3, 0.15, 0.05, { r: 0.06 });
  S.padAt = (c) => { const a = S.hand(c, true, 1.8), b = S.hand(c, false, 1.8); S.pad.visible = true; S.pad.position.copy(a).lerp(b, 0.5); S.pad.position.y += 0.05; S.pad.rotation.set(0.5, c.root.rotation.y, 0); };
  // a nightcap for the sleeping foot (on Max's right foot)
  { const cap = new THREE.Group(); S.max.hipR.add(cap); S.nightcap = cap;
    cap.position.set(0, -1.72, 0.55);
    const cm = mat(0x4a6ad9, { roughness: 0.8 });
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.62, 1.5, 20), cm); cone.rotation.x = Math.PI / 2; cone.position.z = 0.7; cap.add(cone);
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.6, 0.16, 10, 24), mat(0xffffff)); cap.add(band);
    const pom = new THREE.Mesh(new THREE.SphereGeometry(0.26, 14, 10), mat(0xffffff)); pom.position.set(0, 0.25, 1.5); cap.add(pom);
    for (const [x, c] of [[-0.25, 0xffd34d], [0.3, 0xffd34d]]) { const st = new THREE.Mesh(new THREE.OctahedronGeometry(0.1), mat(c, { emissive: c, emissiveIntensity: 0.4 })); st.position.set(x, 0.42, 0.5); cap.add(st); } }
  S.flyCap = new THREE.Group(); scene.add(S.flyCap);
  { const cm = mat(0x4a6ad9, { roughness: 0.8 }); const cone = new THREE.Mesh(new THREE.ConeGeometry(0.62 * 0.62, 1.5 * 0.62, 20), cm); S.flyCap.add(cone);
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.37, 0.1, 10, 24), mat(0xffffff)); band.rotation.x = Math.PI / 2; band.position.y = -0.46; S.flyCap.add(band);
    const pom = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 10), mat(0xffffff)); pom.position.y = 0.48; S.flyCap.add(pom); }
  // Zzz letters and fizz bubbles (anywhere: by the foot in the room, or over the x-ray foot)
  const ZT = letterTex('Z');
  S.zz = [0, 1, 2].map(() => sprite(scene, ZT, 0xa8a8a8, false, 0));
  S.zzz = (k, T, at, size = 0.8) => S.zz.forEach((s, i) => {
    const f = (T * 0.45 + i / 3) % 1; s.visible = k > 0.01;
    s.position.set(at.x + Math.sin(f * 6 + i) * 0.3 * size + f * 0.6 * size, at.y + f * 2.2 * size, at.z);
    const sc = size * (0.4 + 0.6 * f); s.scale.set(sc, sc, 1); s.material.opacity = k * Math.sin(f * Math.PI);
  });
  const FZ = new THREE.MeshStandardMaterial({ color: 0xe8fbff, transparent: true, opacity: 0.6, roughness: 0.1, emissive: new THREE.Color(0x9fe8ff), emissiveIntensity: 0.35, depthWrite: false });
  const fzr = rng(17); const FZN = 70;
  const fizz = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), FZ, FZN); fizz.frustumCulled = false; scene.add(fizz);
  const fzs = Array.from({ length: FZN }, () => [fzr() * 2 - 1, fzr() * 2 - 1, fzr(), 0.4 + fzr() * 0.6]);
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), P3 = new THREE.Vector3(), SC = new THREE.Vector3();
  S.fizz = (k, T, at, [rx, ry, rz] = [1, 1, 1], size = 0.12) => {
    fizz.visible = k > 0.01;
    fzs.forEach(([a, b, c, sp], i) => {
      const f = (T * sp * 0.9 + c) % 1; const show = i / FZN < k;
      P3.set(at.x + a * rx + Math.sin(T * 3 + i) * 0.05, at.y + (f - 0.3) * ry * 1.6, at.z + b * rz); const s = show ? size * (0.5 + 0.8 * Math.sin(f * Math.PI)) : 0;
      SC.set(s, s, s); M.compose(P3, Q, SC); fizz.setMatrixAt(i, M);
    });
    fizz.instanceMatrix.needsUpdate = true;
  };
  // pins and needles: little twinkling sparks
  const PT = pinTex(); S.pins = Array.from({ length: 44 }, () => sprite(scene, PT, 0xffffff, true, 0));
  const pnr = rng(23); const pinsAt = S.pins.map(() => [pnr() * 2 - 1, pnr(), pnr() * 2 - 1, pnr() * 6, 0.6 + pnr()]);
  S.pinsOn = (k, T, at, [rx, ry, rz], size = 0.5, tint = 0xfff3a0) => S.pins.forEach((s, i) => {
    const [a, b, c, ph, sp] = pinsAt[i]; const tw = Math.max(0, Math.sin(T * 9 * sp + ph)); s.visible = k > 0.01 && i / S.pins.length < k + 0.02;
    s.position.set(at.x + a * rx, at.y + b * ry, at.z + c * rz); const sc = size * (0.4 + tw); s.scale.set(sc, sc, 1);
    s.material.opacity = k * tw; s.material.rotation = ph + T * 2; s.material.color.setHex(i % 3 === 0 ? 0x9fe8ff : tint);
  });
  S.glint = K.sparkle(scene);

  makeXray(scene, S);
  makeYard(scene, S);

  const SUN0 = S.sun.intensity, HEMI0 = S.hemi.intensity;
  S.inside = (on) => { S.sun.intensity = on ? 0.1 : SUN0; S.hemi.intensity = on ? 0.4 : HEMI0; };
  S.put = (c, x, z, ry, pose = {}, face = 'neutral', y = 0) => { c.root.visible = true; c.at(x, y, z, ry); c.pose(pose); if (face) c.setFace(face); return c; };
  S.hand = (c, right = true, along = 1.85) => { c.root.updateMatrixWorld(true); const v = new THREE.Vector3(0, -along, 0.12); (right ? c.shR : c.shL).localToWorld(v); return v; };
  S.foot = (c, right = true) => { c.root.updateMatrixWorld(true); const v = new THREE.Vector3(0, -1.75, 0.2); (right ? c.hipR : c.hipL).localToWorld(v); return v; };
  S.reset = () => {
    for (const c of Object.values(S.chars)) { c.root.visible = false; c.root.rotation.set(0, 0, 0); }
    S.pad.visible = false; S.nightcap.visible = false; S.flyCap.visible = false;
    S.zzz(0, 0, new THREE.Vector3()); S.fizz(0, 0, new THREE.Vector3()); S.pinsOn(0, 0, new THREE.Vector3(), [1, 1, 1]); S.glint([0, 0, 0], 1, 0);
    S.xr.reset(); S.yard.reset();
    S.setClock(5, 0); S.sunset(0); S.screen('game', 0);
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
  const wig = new THREE.Mesh(new THREE.PlaneGeometry(8.0, 4.4), new THREE.MeshBasicMaterial({ map: wiggleTex(), toneMapped: false })); wig.rotation.y = Math.PI / 2; wig.position.set(tx - 0.1, 5.0, tz); wig.visible = false; g.add(wig);
  const tvLight = new THREE.PointLight(0x9fd0ff, 0, 22, 1.2); tvLight.position.set(tx + 3.5, 5, tz); scene.add(tvLight);
  S.screen = (kind, T) => {
    scrM.map.offset.x = T * 0.06; hero.visible = kind === 'game'; wig.visible = kind === 'wiggle'; scr.visible = kind !== 'wiggle';
    hero.position.y = 4.1 + Math.abs(Math.sin(T * 4)) * 0.5; tvLight.intensity = kind === 'off' ? 0 : 14 + Math.sin(T * 7) * 2;
    tvLight.color.setHex(kind === 'wiggle' ? 0xffa0b0 : 0x9fd0ff);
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

// ---------- the x-ray leg ----------
function makeXray(scene, S) {
  const X = new THREE.Group(); X.position.set(XR[0], 0, XR[1]); scene.add(X);
  backdrop(X, 180, '#0b1530', '#14365a');
  const floor = new THREE.Mesh(new THREE.CircleGeometry(70, 64), new THREE.MeshStandardMaterial({ map: gridTex(), roughness: 0.8, emissive: new THREE.Color(0x0a2a4a), emissiveIntensity: 0.6 }));
  floor.rotation.x = -Math.PI / 2; floor.position.y = 0; X.add(floor);
  const key = new THREE.PointLight(0xbfe0ff, 0, 120, 1.0); key.position.set(-6, 22, 18); X.add(key);
  const rim = new THREE.PointLight(0x7a9aff, 0, 120, 1.0); rim.position.set(20, 30, -16); X.add(rim);
  const L = { X, key, rim };
  // the press profile: how squashed each x is (1 = not at all)
  let press = 0, bounce = 0;
  const bump = (x) => Math.exp(-(((x - PRESS_X) / 2.6) ** 2));
  const sq = (x) => (1 - 0.6 * press * bump(x)) * (1 + bounce * bump(x));
  // the see-through skin: a foot (toes at -12) and a shin (to x 12)
  const skinM = new THREE.MeshStandardMaterial({ color: SKIN, transparent: true, opacity: 0.3, roughness: 0.4, emissive: new THREE.Color(0xffb890), emissiveIntensity: 0.2, depthWrite: false, side: THREE.DoubleSide });
  const shellM = new THREE.MeshBasicMaterial({ color: 0xffd8c0, transparent: true, opacity: 0.18, wireframe: true, depthWrite: false });
  const parts = [];
  const limb = (w, h, d, x0, sx = 1) => {
    const gm = new THREE.BoxGeometry(w, h, d, Math.round(w * 3), 4, 3); gm.translate(x0 + w / 2, h / 2, 0);
    const m = new THREE.Mesh(gm, skinM); m.renderOrder = 2; X.add(m); parts.push(deformable(gm));
    void sx; return m;
  };
  limb(6.2, 3.0, 4.6, -12.0);                     // the foot
  limb(18.0, 3.8, 3.8, -6.2);                     // the shin
  { const gm = new THREE.SphereGeometry(1.9, 20, 14); gm.scale(1, 1, 1.1); gm.translate(-6.4, 1.6, 0); const m = new THREE.Mesh(gm, skinM); X.add(m); parts.push(deformable(gm)); }   // the heel
  for (let k = 0; k < 5; k++) { const r = 0.62 - k * 0.06; const gm = new THREE.SphereGeometry(r, 14, 10); gm.translate(-12.1, r, -1.7 + k * 0.85); const m = new THREE.Mesh(gm, skinM); X.add(m); parts.push(deformable(gm)); }   // toes
  // a faint wire outline of the foot for shape
  { const gm = new THREE.BoxGeometry(6.2, 3.0, 4.6, 6, 3, 4); gm.translate(-12 + 3.1, 1.5, 0); const m = new THREE.Mesh(gm, shellM); X.add(m); parts.push(deformable(gm));
    const g2 = new THREE.BoxGeometry(18, 3.8, 3.8, 18, 3, 3); g2.translate(-6.2 + 9, 1.9, 0); const m2 = new THREE.Mesh(g2, shellM); X.add(m2); parts.push(deformable(g2)); }
  // the bones (soft white, inside)
  const boneM = new THREE.MeshStandardMaterial({ color: 0xf4f0e6, transparent: true, opacity: 0.35, roughness: 0.6, depthWrite: false });
  { const gm = new THREE.CylinderGeometry(0.55, 0.6, 17, 14); gm.rotateZ(Math.PI / 2); gm.translate(3, 2.6, -0.4); X.add(new THREE.Mesh(gm, boneM)); parts.push(deformable(gm)); }
  // the nerve: a glowing yellow tube from the toes, along the leg, and up to the brain
  const NPTS = [[-11.6, 1.2, 0.9], [-9, 1.4, 0.9], [-6.5, 1.55, 0.8], [-3, 1.7, 0.6], [4, 1.9, 0.6], [10, 2.0, 0.6], [13.5, 2.1, 0.6], [16.2, 3.6, 0.5], [17.4, 8, 0.3], [17.5, 18, 0.2], [17.5, 28, 0.1], [17.5, BRAIN[1] - 3.6, 0]];
  const ncurve = curvePts(NPTS); L.ncurve = ncurve;
  const nM = new THREE.MeshStandardMaterial({ color: 0xffd84d, emissive: new THREE.Color(0xffb000), emissiveIntensity: 0.9, roughness: 0.35 });
  const ngm = new THREE.TubeGeometry(ncurve, 240, 0.42, 12, false); const nerve = new THREE.Mesh(ngm, nM); nerve.renderOrder = 1; X.add(nerve); parts.push(deformable(ngm));
  // little nerve branches into the toes
  for (let k = 0; k < 5; k++) { const c = curvePts([[-9.5, 1.35, 0.9], [-11, 1.0, -1.7 + k * 0.85 + 0.5], [-12.2, 0.6, -1.7 + k * 0.85]]); const gm = new THREE.TubeGeometry(c, 20, 0.14, 8, false); X.add(new THREE.Mesh(gm, nM)); parts.push(deformable(gm)); }
  // the blood vessel: a red tube alongside (and its little red cells)
  const VPTS = [[-11.2, 0.9, -0.9], [-8, 1.1, -0.9], [-5, 1.2, -0.9], [2, 1.4, -1.0], [9, 1.5, -1.0], [13.5, 1.6, -1.0], [15.5, 0.8, -1.0], [16.0, 0.0, -1.0]];
  const vcurve = curvePts(VPTS); L.vcurve = vcurve;
  const vM = new THREE.MeshStandardMaterial({ color: 0xff3a4a, emissive: new THREE.Color(0xc01020), emissiveIntensity: 0.35, roughness: 0.4, transparent: true, opacity: 0.5, depthWrite: false });
  const vgm = new THREE.TubeGeometry(vcurve, 200, 0.36, 12, false); X.add(new THREE.Mesh(vgm, vM)); parts.push(deformable(vgm));
  const cellM = mat(0xc8102a, { roughness: 0.4, emissive: 0x800010, emissiveIntensity: 0.3 });
  const cells = Array.from({ length: 34 }, () => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.1, 14), cellM); X.add(m); return m; });
  // the bottom that sits on the leg: big green shorts (two rounded halves and a waistband)
  const bot = new THREE.Group(); X.add(bot); L.bot = bot;
  for (const sz of [-1, 1]) box(bot, 7.4, 5.2, 3.8, 0x3a7a4a, 0, 2.6, sz * 1.95, { r: 1.4 });
  box(bot, 7.8, 1.2, 8.2, 0x2f6a3e, 0, 5.2, 0, { r: 0.4 });
  box(bot, 2.2, 1.4, 0.2, 0xffd34d, 0, 5.2, 4.1, { r: 0.1 });
  // the brain at the top of the nerve, with a face and a stem
  const br = new THREE.Group(); br.position.set(BRAIN[0], BRAIN[1], 0); X.add(br); L.brain = br;
  const bm = new THREE.MeshStandardMaterial({ map: brainTex(), roughness: 0.55, emissive: new THREE.Color(0xff6a9a), emissiveIntensity: 0.25 });
  for (const sx of [-1, 1]) { const h = new THREE.Mesh(new THREE.SphereGeometry(3.2, 32, 22), bm); h.scale.set(0.95, 0.85, 1.15); h.position.set(sx * 1.55, 0, 0); br.add(h); }
  { const st = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.5, 2.6, 14), mat(0xff9ec0, { roughness: 0.6 })); st.position.set(0, -3.0, 0); br.add(st); }
  const FACES = { happy: brainFace('happy'), huh: brainFace('huh'), shock: brainFace('shock'), sleep: brainFace('sleep') };
  const bf = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 4.2), new THREE.MeshBasicMaterial({ map: FACES.happy, transparent: true, depthWrite: false })); bf.position.set(0, -0.3, 3.75); br.add(bf);
  L.face = (k) => { bf.material.map = FACES[k]; bf.material.needsUpdate = true; };
  // bubbles round the brain
  const BT = { '?': bubbleTex('?', '#ffffff', '#3a5aff', 130), 'HEY!': bubbleTex('HEY!'), '!!!': bubbleTex('!!!', '#ffe11f', '#c0303a', 120), 'OUCH!': bubbleTex('OUCH!', '#ffffff', '#c0303a', 84),
    'TINGLE!': bubbleTex('TINGLE!', '#9fe8ff', '#1a3a6a', 70), 'MOVE!': bubbleTex('MOVE!', '#3ecf8e', '#ffffff', 92), 'FOOT HERE!': bubbleTex('FOOT!', '#ffffff', '#1a1a2a', 96) };
  const bubs = Array.from({ length: 8 }, () => { const s = sprite(X, BT['HEY!'], 0xb8b8b8, false, 0); s.renderOrder = 5; return s; });
  L.bubbles = (list, T) => bubs.forEach((s, i) => {
    const b = list[i]; s.visible = !!b && b.k > 0.01; if (!s.visible) return;
    if (s.material.map !== BT[b.text]) { s.material.map = BT[b.text]; s.material.needsUpdate = true; }
    const pop = b.k < 1 ? easeBack(b.k) : 1; const sc = (b.size || 3.2) * pop;
    s.scale.set(sc, sc * 220 / 320, 1); s.position.set(BRAIN[0] + b.x + Math.sin(T * 6 + i) * 0.08, BRAIN[1] + b.y, b.z ?? 2.5); s.material.opacity = clamp(b.k * 3);
  });
  // message pulses along the nerve
  const PN = 40;
  const pulses = Array.from({ length: PN }, () => { const s = sprite(X, GLOW, 0xfff6c0, true, 0); s.renderOrder = 4; return s; });
  const tmp = new THREE.Vector3();
  const len = ncurve.getLength(); const uPress = (() => { let best = 0, bd = 1e9; for (let i = 0; i <= 400; i++) { ncurve.getPointAt(i / 400, tmp); const d = Math.abs(tmp.x - PRESS_X); if (d < bd && tmp.y < 5) { bd = d; best = i / 400; } } return best; })();
  L.uPress = uPress;
  // mode: 'flow' (steady), 'block' (stopped at the squeeze, piling up), 'rush' (all at once), 'none'
  L.pulse = (mode, T, { n = 10, speed = 0.11, size = 1.1, t0 = 0, color = 0xfff6c0 } = {}) => pulses.forEach((s, i) => {
    let show = false, u = 0, sc = size, op = 1;
    if (mode === 'flow' && i < n) { u = ((T * speed) + i / n) % 1; show = true; op = Math.sin(Math.PI * Math.min(1, u * 8)) * Math.min(1, (1 - u) * 6); }
    if (mode === 'block' && i < n) {
      const raw = (T - t0) * speed + i / n - 1 + uPress;   // each pulse starts somewhere before the squeeze
      const stopAt = uPress - 0.014 - (i % n) * 0.016;
      u = Math.min(raw, stopAt); show = raw > 0; op = 0.85;
      if (raw >= stopAt) { sc = size * (0.6 + 0.1 * Math.sin(T * 10 + i)); op = 0.55; }
    }
    if (mode === 'rush' && i < n) {
      const st = t0 + (i / n) * 0.35; u = ((T - t0) * speed + i / n) % 1; show = T >= st; op = Math.min(1, (1 - u) * 8); sc = size * (0.9 + 0.3 * Math.sin(i));
      s.material.color.setHex([0xfff6c0, 0x9fe8ff, 0xffb0e0, 0xfff6c0][i % 4]);
    } else s.material.color.setHex(color);
    s.visible = show && op > 0.01; if (!s.visible) return;
    ncurve.getPointAt(clamp(u, 0, 1), tmp);
    if (tmp.y < 5) tmp.y *= sq(tmp.x);
    s.position.set(tmp.x, tmp.y, tmp.z + 0.62); s.scale.set(sc * 1.4, sc * 1.4, 1); s.material.opacity = op;
  });
  void len;
  // red cells along the vessel (flowing toward the foot), stopping at the squeeze when pressed
  const vlen = vcurve.getLength(); const vPress = (() => { let best = 0, bd = 1e9; for (let i = 0; i <= 400; i++) { vcurve.getPointAt(i / 400, tmp); const d = Math.abs(tmp.x - PRESS_X); if (d < bd) { bd = d; best = i / 400; } } return best; })();
  L.cells = (on, T, block = 0, speed = 0.06) => cells.forEach((m, i) => {
    m.visible = on; if (!on) return;
    let u = 1 - ((T * speed + i / cells.length) % 1);    // from the knee end toward the toes
    if (block > 0.5 && u < vPress + 0.02 + (i % 6) * 0.004) u = Math.max(u, vPress + 0.02 + (i % 9) * 0.012);
    vcurve.getPointAt(clamp(u, 0, 1), tmp); tmp.y *= sq(tmp.x);
    m.position.copy(tmp); m.rotation.set(i * 0.7 + T, i, Math.PI / 2 + i * 0.3); void vlen;
  });
  // apply the squash
  L.setPress = (p, b = 0) => { press = p; bounce = b; parts.forEach((f) => f(sq)); bot.position.set(PRESS_X, 3.8 * (1 - 0.6 * p) - 0.05 + (1 - Math.min(1, p * 1.0)) * 0, 0); };
  L.botAt = (y) => { bot.position.set(PRESS_X, y, 0); };
  L.numb = (k) => { skinM.color.setHex(SKIN).lerp(new THREE.Color(0x8fa0c8), k); skinM.emissive.setHex(0xffb890).lerp(new THREE.Color(0x4a5a90), k); nM.emissiveIntensity = 0.9 - 0.6 * k; nM.color.setHex(0xffd84d).lerp(new THREE.Color(0xa0a8b8), k); };
  L.on = (on) => { X.visible = on; key.intensity = on ? 45 : 0; rim.intensity = on ? 30 : 0; };
  L.reset = () => { L.on(true); L.setPress(0); bot.visible = false; L.pulse('none', 0); L.cells(false, 0); L.bubbles([], 0); L.face('happy'); L.numb(0); };
  S.xr = L;
}
function easeBack(k) { const c = 1.9; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); }

// ---------- the backyard and the garden hose ----------
function makeYard(scene, S) {
  const Y = new THREE.Group(); Y.position.set(HOSE[0], 0, HOSE[1]); scene.add(Y);
  const gr = new THREE.Mesh(new THREE.CircleGeometry(90, 48), new THREE.MeshStandardMaterial({ map: K.grassTex(), roughness: 0.95 })); gr.rotation.x = -Math.PI / 2; gr.position.y = 0.02; gr.receiveShadow = true; Y.add(gr);
  // the house wall with a tap, a fence, flowers, a bush
  box(Y, 30, 12, 1, 0xf3dcae, 0, 6, -8, { material: new THREE.MeshStandardMaterial({ map: K.sidingTex(), color: 0xf3dcae, roughness: 0.9 }) });
  box(Y, 0.9, 0.6, 0.9, 0xb0bac4, -6, 2.8, -7.2, { r: 0.1, matOpts: { metalness: 0.4, roughness: 0.3 } });
  box(Y, 0.3, 0.8, 0.3, 0xe0453a, -6, 3.4, -7.2, { r: 0.08 });
  for (let k = -14; k <= 14; k++) box(Y, 0.5, 3.2, 0.3, 0xffffff, -16.5, 1.6, k * 1.6 - 2, { r: 0.08 });
  box(Y, 0.25, 0.35, 46, 0xffffff, -16.4, 2.6, -2, { r: 0.05 });
  K.flowerBed(Y, 3, -5.6, 8, 2.4); K.bush(Y, -12, -5.5, 1.3);
  // the hose: from the tap, down, across the grass in an S, to a nozzle
  const HP = [[-6, 2.6, -6.8], [-6, 0.6, -6.2], [-5, 0.3, -4.0], [-4, 0.3, -1.0], [-2, 0.3, 1.8], [0.5, 0.3, 3.2], [2.4, 0.4, 3.2], [3.3, 0.8, 2.7]];
  const hc = curvePts(HP); const hg = new THREE.TubeGeometry(hc, 160, 0.3, 10, false);
  const hm = new THREE.Mesh(hg, mat(0x2fb84a, { roughness: 0.45 })); hm.castShadow = true; Y.add(hm);
  const hdef = deformable(hg);
  const nz = new THREE.Group(); nz.position.set(3.3, 0.8, 2.7); nz.rotation.set(0, Math.PI / 2, 0.5); Y.add(nz);
  box(nz, 1.4, 0.45, 0.45, 0xffd34d, 0.6, 0, 0, { r: 0.15 }); box(nz, 0.4, 0.55, 0.55, 0xe0453a, 1.35, 0, 0, { r: 0.12 });
  // the water: drops flying out in an arc onto the flowers
  const WN = 120; const wm = new THREE.MeshStandardMaterial({ color: 0x9fdcff, transparent: true, opacity: 0.75, roughness: 0.05, emissive: new THREE.Color(0x3a8ad0), emissiveIntensity: 0.3, depthWrite: false });
  const water = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6), wm, WN); water.frustumCulled = false; Y.add(water);
  const wr = rng(5); const wd = Array.from({ length: WN }, () => [wr(), wr() * 2 - 1, wr() * 2 - 1, 0.7 + wr() * 0.6]);
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), P3 = new THREE.Vector3(), SC = new THREE.Vector3();
  const L = { Y };
  L.flow = (k, T) => {   // k: 0 = nothing, 1 = spraying, up to 1.6 = gushing
    wd.forEach(([ph, a, b, sp], i) => {
      const f = (T * 1.6 * sp + ph) % 1; const v = 9 * Math.min(k, 1.6);
      const t = f * 0.9; const z = 1.2 - v * 0.85 * t, y = 1.6 + v * 0.6 * t - 9.8 * t * t * 0.9 + a * 0.15 * t, x = 3.3 + b * 0.5 * t * (0.5 + k);
      const show = k > 0.03 && y > 0 && i / WN < Math.min(1, k * 1.2);
      const s = show ? 0.13 + 0.06 * Math.sin(i) : 0; P3.set(x, Math.max(y, 0), z); SC.set(s, s * 1.4, s); M.compose(P3, Q, SC); water.setMatrixAt(i, M);
    });
    water.instanceMatrix.needsUpdate = true;
  };
  L.step = (k) => { hdef((x) => 1 - 0.75 * k * Math.exp(-(((x + 0.1) / 0.9) ** 2))); };
  L.reset = () => { L.flow(0, 0); L.step(0); };
  S.yard = L;
}
