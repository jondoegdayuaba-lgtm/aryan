// Sets for "In This Town - The Cookie Heist" (Part 42).
// One 'bakery' set: Mrs. Crumb's bakery inside and out. Inside (x -17..17, z -12..12, floor y 0): the counter along x
// at z -3 with the glass jar ("TAKE ONE... IF YOU CAN"), Captain's perch at its left end, a glass case of cakes, bread
// shelves and the clock on the back wall, the oven (right of the back wall), the kitchen door (back left) with the light
// switch, three lamps over the counter, the squeaky board on the path from the front door. The front wall (z 12) has
// the door with a big cat flap (left) and the shop window (right). Outside: the sidewalk, the street (along x, z 18..30),
// a lamp post, the hedge across the street where we hide, the neighbours' shops and houses (their windows can light up).
// Lighting modes: 'day', 'dusk' (closing time), 'night' (moonlight through the window, flashlights) and 'lights'
// (night outside, the lamps inside on).
import * as THREE from 'three';
import { box, mat, rng, clamp, lerp, canvasTex, glowSprite } from '/src/lib.js';
import { Character } from '/src/char.js';
import * as K from '/src/kit.js';

export const JAR = [-1, -3];            // the cookie jar on the counter (x, z); counter top at y TOP
export const TOP = 3.0;
export const PERCH = [-4.5, -3];          // Captain's perch on the counter; he stands at y PERCH_Y
export const PERCH_Y = 5.7;
export const DOORX = -9.5;              // the front door's middle (x); the door is in the front wall at z FRONT
export const FRONT = 12;
export const BOARD = [-6.5, 5];         // the squeaky board (x, z)
export const OVEN = [10.5, -10.6];      // the oven's front middle (x, z)
export const KDOOR = [-13, -11.6];      // the kitchen door (Mrs. Crumb comes in here); the light switch at x -10.9
export const HEDGE = [2, 31];           // where we hide across the street (we crouch at z 32.5, looking -z)
export const LAMP = [14, 16.5];          // the street lamp in front of the bakery
const FONT = 'Montserrat, Arial Black, sans-serif';

const L = {
  me: { roblox: true, skin: 0xf3c9a2, hair: 0x4a2a16, hairStyle: 'messy', shirt: 0x24242e, hoodie: true, pants: 0x1e1e26, jeans: true,
    sneakers: 0x2b2b33, sole: 0xd6d6d6, hat: 'beanie', hatColor: 0xd9303d, scale: 0.8 },
  lily: { roblox: true, skin: 0x9c6a45, hair: 0x1f1a18, hairStyle: 'pigtails', shirt: 0x5a3a8a, hoodie: true, pants: 0x24243a, sneakers: 0xb68cf0, sole: 0xffffff,
    glasses: true, scale: 0.76 },
  jake: { roblox: true, skin: 0xe8b48a, hair: 0xd8a040, hairStyle: 'short', shirt: 0x2f4a2f, hoodie: true, pants: 0x1e2a1e, jeans: true,
    sneakers: 0x333333, sole: 0xd6d6d6, hat: 'beanie', hatColor: 0x2f4a2f, scale: 0.92 },
  max: { roblox: true, skin: 0xf3c9a2, hair: 0x4a2a16, hairStyle: 'messy', shirt: 0x2a2a34, hoodie: true, pants: 0x1e1e26, sneakers: 0xd9303d, sole: 0xffffff, scale: 0.56 },
  crumb: { roblox: true, skin: 0xf0c8a8, hair: 0xe8e6ea, hairStyle: 'bun', shirt: 0xffffff, pants: 0x6a4a5a, apron: 0xffc2d4, glasses: true, shoes: 0x3a2418, scale: 0.95 },
  crumbN: { roblox: true, skin: 0xf0c8a8, hair: 0xe8e6ea, hairStyle: 'bun', shirt: 0xff9cc0, jacket: 0xff9cc0, pants: 0xff9cc0, glasses: true, slippers: 0xffffff, scale: 0.95 },
  sneak: { roblox: true, skin: 0xe8c0a0, hair: 0x2a1c14, hairStyle: 'short', shirt: 0x3a4a6a, hoodie: true, pants: 0x2a2a3a, sneakers: 0xffffff, sole: 0xd6d6d6, scale: 0.95 },
  man: { roblox: true, skin: 0xc68a5e, hair: 0x1a1414, hairStyle: 'short', shirt: 0x8a6a3a, jacket: 0x8a6a3a, pants: 0x3a3030, mustache: 0x1a1414, hat: 'cap', hatColor: 0x2a2a2a, shoes: 0x1e1e22, scale: 1.0 },
  shopper: { roblox: true, skin: 0xf6d2b0, hair: 0xc8902a, hairStyle: 'long', shirt: 0x3ecf8e, pants: 0x34405e, shoes: 0xf4f4f4, sole: 0xd6d6d6, scale: 0.95 },
};

const tex = (w, h, draw) => canvasTex(w, h, draw);
const skyTex = (top, mid, bot) => canvasTex(16, 512, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, top); gr.addColorStop(0.55, mid); gr.addColorStop(1, bot);
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
});
// a word on a transparent canvas (window lettering, labels)
const wordTex = (lines, { w = 512, h = 256, fg = '#ffffff', stroke = null, size = 120, font = 900, bg = null } = {}) => canvasTex(w, h, (g) => {
  if (bg) { g.fillStyle = bg; g.fillRect(0, 0, w, h); } else g.clearRect(0, 0, w, h);
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `${font} ${size}px ${FONT}`;
  lines.forEach((t, i) => { const y = h / 2 + (i - (lines.length - 1) / 2) * size * 1.05;
    if (stroke) { g.lineWidth = size * 0.16; g.strokeStyle = stroke; g.lineJoin = 'round'; g.strokeText(t, w / 2, y); }
    g.fillStyle = fg; g.fillText(t, w / 2, y); });
});
const tileTex = () => canvasTex(256, 256, (g, w, h) => {
  for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { g.fillStyle = (i + j) % 2 ? '#f6f0e6' : '#e86a8a'; g.fillRect(i * 32, j * 32, 32, 32); }
  g.strokeStyle = 'rgba(0,0,0,0.12)'; g.lineWidth = 2; for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * 32, 0); g.lineTo(i * 32, h); g.stroke(); g.beginPath(); g.moveTo(0, i * 32); g.lineTo(w, i * 32); g.stroke(); }
});
// the blueprint Lily draws: the bakery from above, the cat flap, the squeaky board (X), the jar, Captain, 3:00
const blueprintTex = () => canvasTex(768, 512, (g, w, h) => {
  g.fillStyle = '#1f4f9a'; g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(255,255,255,0.14)'; g.lineWidth = 1; for (let x = 0; x < w; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } for (let y = 0; y < h; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
  g.strokeStyle = '#ffffff'; g.lineWidth = 6; g.strokeRect(80, 70, 600, 380);
  g.lineWidth = 4; g.strokeRect(180, 190, 400, 50);   // the counter
  g.font = `800 30px ${FONT}`; g.fillStyle = '#ffffff'; g.textAlign = 'center';
  g.fillText('COUNTER', 380, 225);
  g.beginPath(); g.arc(360, 170, 22, 0, 6.3); g.stroke(); g.fillText('JAR', 360, 130);   // the jar
  g.fillStyle = '#ffd23f'; g.font = `900 34px ${FONT}`; g.fillText('🦜 CAPTAIN', 220, 150);
  g.fillStyle = '#ffffff'; g.font = `800 28px ${FONT}`;
  g.fillText('CAT FLAP', 190, 480); g.strokeRect(160, 440, 60, 14);
  g.strokeStyle = '#ff5a5a'; g.lineWidth = 8; g.beginPath(); g.moveTo(250, 330); g.lineTo(300, 380); g.moveTo(300, 330); g.lineTo(250, 380); g.stroke();
  g.fillStyle = '#ff8a8a'; g.fillText('SQUEAKY!', 275, 410);
  g.setLineDash([14, 10]); g.strokeStyle = '#ffd23f'; g.lineWidth = 5; g.beginPath(); g.moveTo(190, 440); g.quadraticCurveTo(160, 330, 330, 300); g.quadraticCurveTo(380, 280, 360, 195); g.stroke(); g.setLineDash([]);
  g.fillStyle = '#ffd23f'; g.font = `900 46px ${FONT}`; g.textAlign = 'left'; g.fillText('3:00 → 3:04', 470, 400);
  g.font = `900 40px ${FONT}`; g.fillText('OPERATION COOKIE', 90, 50);
});
// the clock face (hands are meshes)
const clockTex = () => canvasTex(256, 256, (g) => {
  g.fillStyle = '#fffaf0'; g.beginPath(); g.arc(128, 128, 120, 0, 6.3); g.fill();
  g.strokeStyle = '#3a2418'; g.lineWidth = 10; g.stroke();
  g.fillStyle = '#3a2418'; g.font = `800 34px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle';
  for (let i = 1; i <= 12; i++) { const a = i / 12 * Math.PI * 2; g.fillText(String(i), 128 + Math.sin(a) * 92, 128 - Math.cos(a) * 92); }
});
const cookieTex = (name) => canvasTex(256, 256, (g) => {
  g.fillStyle = '#d8964a'; g.beginPath(); g.arc(128, 128, 124, 0, 6.3); g.fill();
  g.fillStyle = '#c07a34'; for (let i = 0; i < 20; i++) { const a = i * 2.4, r = 30 + (i * 37) % 80; g.beginPath(); g.arc(128 + Math.cos(a) * r, 128 + Math.sin(a) * r, 6, 0, 6.3); g.fill(); }
  g.fillStyle = '#4a2a16'; for (const [x, y] of [[70, 80], [180, 70], [60, 170], [190, 180], [128, 200], [128, 60]]) { g.beginPath(); g.arc(x, y, 11, 0, 6.3); g.fill(); }
  if (name) { g.font = `900 ${name.length > 3 ? 64 : 80}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 12; g.strokeStyle = '#ffffff'; g.lineJoin = 'round';
    g.fillStyle = '#ff5f9e'; g.strokeText(name, 128, 132); g.fillText(name, 128, 132); }
});
const zTex = () => wordTex(['Z'], { w: 128, h: 128, size: 110, fg: '#ffffff', stroke: '#2f5d8a' });

// ---------- Captain: a green parrot. Feet at the root; faces +z. ----------
function makeParrot() {
  const root = new THREE.Group();
  const G = 0x2fbf4f, G2 = 0x23a043, Y = 0xffd34d, R = 0xe0453a, B = 0x2f6fd6, BEAK = 0xf2b233;
  const body = new THREE.Group(); body.position.y = 0.45; root.add(body);
  for (const s of [-1, 1]) { box(root, 0.16, 0.5, 0.16, 0x8a8a90, s * 0.25, 0.25, 0.05, { r: 0.05 }); box(root, 0.42, 0.14, 0.5, 0x8a8a90, s * 0.25, 0.06, 0.12, { r: 0.05 }); }
  const torso = new THREE.Group(); body.add(torso); torso.rotation.x = -0.15;
  box(torso, 1.3, 1.7, 1.2, G, 0, 0.8, 0, { r: 0.45 });
  const belly = box(torso, 0.95, 1.1, 0.3, 0x9be06a, 0, 0.65, 0.5, { r: 0.3 });
  const wings = [];
  for (const s of [-1, 1]) { const w = new THREE.Group(); w.position.set(s * 0.66, 1.3, -0.05); torso.add(w);
    box(w, 0.26, 1.4, 1.0, G2, 0, -0.55, 0, { r: 0.12 }); box(w, 0.28, 0.4, 0.95, B, 0, -1.1, -0.05, { r: 0.1 }); box(w, 0.28, 0.3, 0.7, R, 0, -1.4, -0.12, { r: 0.1 }); wings.push({ g: w, s }); }
  const tail = new THREE.Group(); tail.position.set(0, 0.15, -0.5); torso.add(tail); tail.rotation.x = 0.5;
  box(tail, 0.42, 1.7, 0.14, R, -0.12, -0.75, 0, { r: 0.06 }); box(tail, 0.4, 1.5, 0.14, B, 0.14, -0.65, -0.06, { r: 0.06 });
  const head = new THREE.Group(); head.position.set(0, 1.85, 0.12); torso.add(head);
  box(head, 1.1, 1.0, 1.0, G, 0, 0.35, 0, { r: 0.4 });
  box(head, 0.8, 0.3, 0.6, Y, 0, 0.78, 0.15, { r: 0.14 });
  for (const [x, c, h, rz] of [[-0.18, R, 0.6, 0.35], [0, Y, 0.75, 0], [0.18, R, 0.6, -0.35]]) box(head, 0.18, h, 0.18, c, x, 0.95 + h / 2, -0.15, { r: 0.07 }).rotation.z = rz;
  // eyes: a white patch, the eyeball, the pupil, and a lid (a green ball squashed from the top)
  const eyes = [];
  for (const s of [-1, 1]) {
    { const pt = new THREE.Mesh(new THREE.SphereGeometry(0.3, 18, 12), mat(0xffffff, { roughness: 0.6 })); pt.position.set(s * 0.3, 0.42, 0.44); pt.scale.set(1, 1.05, 0.35); head.add(pt); }
    const e = new THREE.Group(); e.position.set(s * 0.3, 0.42, 0.5); head.add(e);
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.17, 18, 12), mat(0xffffff, { roughness: 0.3 })); e.add(ball);
    const pup = new THREE.Mesh(new THREE.SphereGeometry(0.09, 14, 10), mat(0x111111, { roughness: 0.2 })); pup.position.z = 0.12; e.add(pup);
    const glint = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff })); glint.position.set(0.03, 0.04, 0.2); e.add(glint);
    const lid = new THREE.Mesh(new THREE.SphereGeometry(0.2, 18, 12), mat(G, { roughness: 0.6 })); e.add(lid);
    eyes.push({ e, pup, glint, lid });
  }
  // beak: the upper hook and the lower jaw (opens)
  const beak = new THREE.Group(); beak.position.set(0, 0.12, 0.5); head.add(beak);
  box(beak, 0.42, 0.42, 0.42, BEAK, 0, 0.02, 0.12, { r: 0.16 });
  box(beak, 0.26, 0.3, 0.2, 0xd89a20, 0, -0.14, 0.32, { r: 0.08 }).rotation.x = 0.4;
  const jaw = new THREE.Group(); jaw.position.set(0, -0.14, -0.05); beak.add(jaw);
  box(jaw, 0.4, 0.2, 0.4, 0xc88a1a, 0, -0.08, 0.16, { r: 0.07 }); box(jaw, 0.24, 0.08, 0.26, 0xff5a7a, 0, 0.03, 0.14, { r: 0.04 });
  root.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
  // eyeL/eyeR: 0 closed .. 1 open; look: [x, y] pupil offset (-1..1); beak 0..1; wings 0..1 (raised); puff (burp) 0..1
  const set = ({ eyeL = 1, eyeR = 1, look = [0, 0], beak: bk = 0, wings: wg = 0, puff = 0, head: hd = [0, 0, 0], lean = 0, hop = 0 } = {}) => {
    eyes.forEach((E, i) => { const o = clamp(i === 0 ? eyeL : eyeR);
      E.pup.position.set(look[0] * 0.06, look[1] * 0.05, 0.12); E.glint.position.set(0.03 + look[0] * 0.06, 0.04 + look[1] * 0.05, 0.2);
      // closed: the lid covers the whole eye; open: a thin cap at the top
      const k = 1 - o; E.lid.visible = k > 0.02; E.pup.visible = E.glint.visible = k < 0.6; E.lid.scale.set(1, Math.max(0.05, k), 1); E.lid.position.set(0, 0.2 * (1 - k), 0.01); });
    jaw.rotation.x = clamp(bk) * 0.95;
    wings.forEach((W) => { W.g.rotation.z = W.s * clamp(wg) * 1.1; W.g.rotation.x = -clamp(wg) * 0.2; });
    belly.scale.set(1 + puff * 0.35, 1 + puff * 0.25, 1 + puff * 1.8); torso.scale.set(1 + puff * 0.12, 1, 1 + puff * 0.12);
    head.rotation.set(hd[0], hd[1], hd[2]); torso.rotation.x = -0.15 + lean; body.position.y = 0.45 + hop;
  };
  set();
  return { root, head, set };
}

// ---------- the set ----------
export function makeBakery() {
  const scene = new THREE.Scene();
  const S = { scene, chars: {} };
  Object.assign(S, K.daylight(scene, { top: 0x2f86e0, bottom: 0xcfe8ff, fog: 0xcfe6fb, near: 120, far: 700, sun: 2.4, hemi: 1.2, shadow: 45 }));
  S.sky.visible = false;
  const skyM = new THREE.MeshBasicMaterial({ side: THREE.BackSide, fog: false, depthWrite: false });
  scene.add(new THREE.Mesh(new THREE.SphereGeometry(900, 32, 16), skyM));
  const SKY = { day: skyTex('#3a8ee8', '#8cc4f2', '#e6f4ff'), dusk: skyTex('#3a3a7a', '#e0709a', '#ffc27a'), night: skyTex('#060a1c', '#0e1838', '#1e2a52') };
  const starM = new THREE.PointsMaterial({ color: 0xffffff, size: 2.2, sizeAttenuation: false, transparent: true, opacity: 0, fog: false });
  { const r = rng(8), n = 500, pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { const a = r() * Math.PI * 2, e = 0.12 + r() * 1.2; pos[i * 3] = Math.cos(a) * Math.cos(e) * 850; pos[i * 3 + 1] = Math.sin(e) * 850; pos[i * 3 + 2] = Math.sin(a) * Math.cos(e) * 850; }
    const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); scene.add(new THREE.Points(gg, starM)); }
  const moon = new THREE.Mesh(new THREE.SphereGeometry(22, 24, 16), new THREE.MeshBasicMaterial({ color: 0xfff6dc, fog: false })); moon.position.set(160, 330, 700); scene.add(moon);

  // ground outside: sidewalks and the street (along x)
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(1600, 1600), mat(0x6fbf5a, { roughness: 0.95 })); ground.rotation.x = -Math.PI / 2; ground.position.y = -0.05; ground.receiveShadow = true; scene.add(ground);
  const walk = (z0, z1) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(260, z1 - z0), mat(0xc9c4bc, { roughness: 0.9 })); m.rotation.x = -Math.PI / 2; m.position.set(0, 0.0, (z0 + z1) / 2); m.receiveShadow = true; scene.add(m); };
  walk(12, 18); walk(30, 36);
  { const rd = new THREE.Mesh(new THREE.PlaneGeometry(260, 12), mat(0x4a4d55, { roughness: 0.85 })); rd.rotation.x = -Math.PI / 2; rd.position.set(0, 0.01, 24); rd.receiveShadow = true; scene.add(rd);
    for (let x = -120; x < 120; x += 7) { const d = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 0.35), mat(0xf4f0d8)); d.rotation.x = -Math.PI / 2; d.position.set(x, 0.02, 24); scene.add(d); }
    for (const z of [18, 30]) box(scene, 260, 0.3, 0.5, 0xb0aaa0, 0, 0.15, z, { r: 0.04 }); }

  // ---------- the bakery: the room, the front wall ----------
  const W = 34, D = 24, H = 14;
  const rm = K.room(scene, 0, 0, { W, D, H, wall: 0xfff0f4, trim: 0xffffff, window: false });
  // tiled floor over the room's wood, except a strip of planks (where the squeaky board is)
  { const t = tileTex(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(4, 3);
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(W - 1, D - 1), new THREE.MeshStandardMaterial({ map: t, roughness: 0.5 })); fl.rotation.x = -Math.PI / 2; fl.position.set(0, 0.01, 0); fl.receiveShadow = true; scene.add(fl);
    // the old wooden runner from the door to the counter
    const wt = K.woodTex();
    const run = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 14), new THREE.MeshStandardMaterial({ map: wt, roughness: 0.6, color: 0xd8b088 })); run.rotation.x = -Math.PI / 2; run.position.set(BOARD[0], 0.02, 4.5); run.receiveShadow = true; scene.add(run); }
  S.board = new THREE.Group(); S.board.position.set(BOARD[0], 0.03, BOARD[1]); scene.add(S.board);
  box(S.board, 1.3, 0.12, 3.6, 0x8a5a34, 0, 0.06, 0, { r: 0.02, material: new THREE.MeshStandardMaterial({ map: K.woodTex(), color: 0xa06a40, roughness: 0.6 }) });
  for (const z of [-1.5, 1.5]) box(S.board, 0.12, 0.05, 0.12, 0x5a5a5a, 0, 0.14, z, { r: 0.02 });
  // a wainscot band around the walls
  box(scene, W - 0.8, 3.0, 0.15, 0xff9cc0, 0, 1.5, -D / 2 + 0.38, { r: 0.03 });
  for (const s of [-1, 1]) box(scene, 0.15, 3.0, D - 0.8, 0xff9cc0, s * (W / 2 - 0.38), 1.5, 0, { r: 0.03 });
  // the front wall, with the door opening (x -11.5..-7.5, up to 8.5) and the window (x -3..13, y 3..10)
  const wallM = mat(0xfff0f4, { roughness: 0.9 });
  const fw = (w, h, x, y) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.6), wallM); m.position.set(x, y, FRONT); m.castShadow = m.receiveShadow = true; scene.add(m); return m; };
  fw(5.5, H, -14.25, H / 2); fw(4, H - 8.5, -9.5, 8.5 + (H - 8.5) / 2); fw(4.5, H, -5.25, H / 2); fw(16, 3, 5, 1.5); fw(16, H - 10, 5, 10 + (H - 10) / 2); fw(4, H, 15, H / 2);
  // outside face: brick-pink facade, awning over the window, the sign
  { const bm = new THREE.MeshStandardMaterial({ color: 0xffc8d8, map: K.brickTex(), roughness: 0.85 });
    for (const [w, h, x, y] of [[5.5, H, -14.25, H / 2], [4, H - 8.5, -9.5, 8.5 + (H - 8.5) / 2], [4.5, H, -5.25, H / 2], [16, 3, 5, 1.5], [16, H - 10, 5, 10 + (H - 10) / 2], [4, H, 15, H / 2]]) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), bm); m.position.set(x, y, FRONT + 0.31); m.receiveShadow = true; scene.add(m); }
    box(scene, W + 1, 1.0, 1.2, 0xffffff, 0, H + 0.5, FRONT, { r: 0.05 });
    for (let k = 0; k < 9; k++) { const st = box(scene, 18 / 9, 0.18, 3.6, k % 2 ? 0xffffff : 0xff6f9a, -4 + (k + 0.5) * 2, 11.0, FRONT + 1.9, { r: 0.02 }); st.rotation.x = 0.38;
      box(scene, 2, 0.7, 0.1, k % 2 ? 0xffffff : 0xff6f9a, -4 + (k + 0.5) * 2, 10.0, FRONT + 3.6, { r: 0.02 }); }
    K.signBoard(scene, "CRUMB'S BAKERY", 3, 12.5, FRONT + 0.4, 12, 2.4, { bg: '#ff6f9a', fg: '#ffffff', border: '#ffffff' });
    box(scene, 16.4, 0.5, 0.9, 0xffffff, 5, 3.0, FRONT + 0.3, { r: 0.04 }); box(scene, 16.4, 0.4, 0.5, 0xffffff, 5, 10.0, FRONT + 0.3, { r: 0.04 });
    for (const x of [-3, 13]) box(scene, 0.4, 7.4, 0.7, 0xffffff, x, 6.5, FRONT, { r: 0.04 });
    box(scene, 0.25, 7, 0.4, 0xffffff, 5, 6.5, FRONT, { r: 0.03 });
    box(scene, 4.6, 0.4, 0.8, 0xffffff, -9.5, 8.7, FRONT + 0.2, { r: 0.04 }); for (const x of [-11.7, -7.3]) box(scene, 0.4, 8.6, 0.8, 0xffffff, x, 4.3, FRONT + 0.1, { r: 0.04 });
  }
  // the window glass and the lettering on it
  { const gm = new THREE.MeshStandardMaterial({ color: 0xbfe4ff, transparent: true, opacity: 0.16, roughness: 0.05, metalness: 0.1, depthWrite: false });
    const gl = new THREE.Mesh(new THREE.PlaneGeometry(16, 7), gm); gl.position.set(5, 6.5, FRONT); scene.add(gl);
    const lt = new THREE.Mesh(new THREE.PlaneGeometry(9, 2.2), new THREE.MeshBasicMaterial({ map: wordTex(['FRESH COOKIES'], { w: 1024, h: 256, size: 120, fg: '#ffffff', stroke: '#ff6f9a' }), transparent: true, depthWrite: false, side: THREE.DoubleSide }));
    lt.position.set(1, 8.4, FRONT + 0.05); scene.add(lt); }
  // the door: hinged on its left (x -11.5); a glass pane up top, the big cat flap at the bottom, the lock
  S.door = new THREE.Group(); S.door.position.set(-11.5, 0, FRONT); scene.add(S.door);
  { const dm = mat(0x2f8f8a, { roughness: 0.6 });
    box(S.door, 4, 2.4, 0.35, 0x2f8f8a, 2, 7.3, 0, { r: 0.04, material: dm }); box(S.door, 4, 4.6, 0.35, 0x2f8f8a, 2, 3.95, 0, { r: 0.04, material: dm });
    box(S.door, 1.15, 1.65, 0.35, 0x2f8f8a, 0.575, 0.83, 0, { r: 0.04, material: dm }); box(S.door, 1.15, 1.65, 0.35, 0x2f8f8a, 3.425, 0.83, 0, { r: 0.04, material: dm });
    const pane = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.9), new THREE.MeshStandardMaterial({ color: 0xbfe4ff, transparent: true, opacity: 0.25, roughness: 0.05 })); pane.position.set(2, 7.4, 0.05); S.door.add(pane);
    box(S.door, 3.4, 0.25, 0.42, 0xffffff, 2, 6.25, 0, { r: 0.03 });
    box(S.door, 0.35, 0.35, 0.6, 0xd9b44a, 3.55, 4.2, 0, { r: 0.08, matOpts: { metalness: 0.7, roughness: 0.3 } });
    S.lock = box(S.door, 0.5, 0.18, 0.12, 0xd9b44a, 3.55, 5.0, -0.3, { r: 0.04, matOpts: { metalness: 0.7, roughness: 0.3 } });
    // the cat flap frame and its flap (hinged at the top)
    box(S.door, 1.9, 0.22, 0.45, 0x1e6a66, 2, 1.62, 0, { r: 0.03 }); for (const x of [1.04, 2.96]) box(S.door, 0.22, 1.5, 0.45, 0x1e6a66, x, 0.85, 0, { r: 0.03 });
    S.flap = new THREE.Group(); S.flap.position.set(2, 1.55, 0); S.door.add(S.flap);
    box(S.flap, 1.7, 1.45, 0.1, 0xcfe6f2, 0, -0.73, 0, { r: 0.03, matOpts: { roughness: 0.3 } }); K.signBoard(S.flap, '🐱', 0, -0.73, 0.07, 0.9, 0.9, {});
    K.signBoard(S.door, 'CLOSED', 2, 5.4, 0.25, 2.2, 0.75, { bg: '#ffffff', fg: '#d9303d', border: '#d9303d' }); }

  // ---------- inside ----------
  // the counter (pink front, white marble top) along x at z -3
  { box(scene, 20, TOP - 0.25, 3, 0xff8fb0, 0, (TOP - 0.25) / 2, -3, { r: 0.08 });
    for (let x = -9; x <= 9; x += 3) box(scene, 2.4, 1.8, 0.1, 0xffc2d4, x, 1.3, -1.45, { r: 0.05 });
    box(scene, 20.6, 0.3, 3.4, 0xffffff, 0, TOP - 0.1, -3, { r: 0.05, matOpts: { roughness: 0.25 } });
    // the glass case of cakes (right half)
    const gm = new THREE.MeshStandardMaterial({ color: 0xdff2ff, transparent: true, opacity: 0.22, roughness: 0.05, depthWrite: false });
    const cs = new THREE.Mesh(new THREE.BoxGeometry(7, 2.4, 2.6), gm); cs.position.set(5.5, TOP + 1.2, -3); scene.add(cs);
    box(scene, 7.1, 0.12, 2.7, 0xffffff, 5.5, TOP + 2.45, -3, { r: 0.03 });
    const r = rng(5);
    for (let i = 0; i < 4; i++) { const x = 2.8 + i * 1.8; const c = [0xff6f9a, 0xffd34d, 0x8a5a34, 0xb68cf0][i];
      const cake = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 0.8, 20), mat(c, { roughness: 0.6 })); cake.position.set(x, TOP + 0.45, -3.4); cake.castShadow = true; scene.add(cake);
      const ic = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.72, 0.12, 20), mat(0xffffff)); ic.position.set(x, TOP + 0.88, -3.4); scene.add(ic);
      const ch = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8), mat(0xd9303d)); ch.position.set(x, TOP + 1.0, -3.4); scene.add(ch);
      for (let j = 0; j < 2; j++) { const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.2, 0.35, 12), mat(0xffffff)); cup.position.set(x - 0.4 + j * 0.8, TOP + 0.18, -2.4); scene.add(cup);
        const fr = new THREE.Mesh(new THREE.SphereGeometry(0.3, 12, 8), mat([0xff9cc0, 0xfff1b0, 0xb6e3ff][(i + j) % 3])); fr.position.set(x - 0.4 + j * 0.8, TOP + 0.45, -2.4); fr.scale.y = 0.8; scene.add(fr); } }
    // a cash register and a bell
    box(scene, 2.0, 1.2, 1.6, 0x3a3a44, -8.2, TOP + 0.6, -3.2, { r: 0.1 }); box(scene, 1.8, 0.5, 0.2, 0x8fe0a0, -8.2, TOP + 1.0, -2.4, { r: 0.04, matOpts: { emissive: new THREE.Color(0x2a8a3a), emissiveIntensity: 0.5 } });
  }
  // the jar (glass, a ceramic lid); full of cookies at closing time, empty (crumbs and a green feather) at 3 a.m.
  S.jar = new THREE.Group(); scene.add(S.jar);
  { const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.8, 1.6, 28, 1, true), new THREE.MeshStandardMaterial({ color: 0xfff4ec, roughness: 0.3, side: THREE.DoubleSide })); glass.castShadow = true;
    for (const y of [0.3, 1.45]) { const band = new THREE.Mesh(new THREE.CylinderGeometry(0.87, 0.86, 0.16, 28, 1, true), mat(0xff8fb0, { side: THREE.DoubleSide })); band.position.y = y; S.jar.add(band); }
    glass.position.y = 0.85; S.jar.add(glass);
    const bottom = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.8, 0.1, 28), mat(0xfff4ec, { roughness: 0.3 })); bottom.position.y = 0.05; S.jar.add(bottom);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.05, 8, 28), mat(0xffffff, { roughness: 0.2 })); rim.rotation.x = Math.PI / 2; rim.position.y = 1.65; S.jar.add(rim);
    const lab = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.5), new THREE.MeshBasicMaterial({ map: wordTex(['COOKIES'], { w: 512, h: 220, size: 110, fg: '#d9303d', bg: '#ffffff' }) }));
    lab.position.set(0, 0.88, 0.87); S.jar.add(lab);
    S.jarLid = new THREE.Group(); S.jarLid.position.y = 1.7; S.jar.add(S.jarLid);
    const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.92, 0.22, 28), mat(0xff9cc0, { roughness: 0.4 })); lid.castShadow = true; S.jarLid.add(lid);
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.22, 14, 10), mat(0xffffff, { roughness: 0.3 })); knob.position.y = 0.22; S.jarLid.add(knob);
    S.jarFull = new THREE.Group(); S.jar.add(S.jarFull);
    const ck = mat(0xd8964a, { roughness: 0.7 });
    for (let i = 0; i < 9; i++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.14, 18), ck); c.position.set(Math.sin(i * 2.1) * 0.18, 0.18 + i * 0.15, Math.cos(i * 2.1) * 0.18); c.rotation.set(Math.sin(i) * 0.25, 0, Math.cos(i * 1.3) * 0.25); S.jarFull.add(c); }
    S.jarEmpty = new THREE.Group(); S.jar.add(S.jarEmpty);
    const r = rng(12);
    for (let i = 0; i < 18; i++) { const c = new THREE.Mesh(new THREE.BoxGeometry(0.08 + r() * 0.08, 0.05, 0.08 + r() * 0.08), ck); c.position.set((r() - 0.5) * 1.1, 0.13, (r() - 0.5) * 1.1); c.rotation.y = r() * 3; S.jarEmpty.add(c); }
    S.feather = new THREE.Group(); S.feather.position.set(0.12, 0.16, 0.05); S.feather.rotation.set(-Math.PI / 2, 0, 0.6); S.jarEmpty.add(S.feather);
    const fsh = new THREE.Shape(); fsh.moveTo(0, -0.5); fsh.quadraticCurveTo(0.22, -0.1, 0.06, 0.5); fsh.quadraticCurveTo(-0.2, 0.1, 0, -0.5);
    const fm = new THREE.Mesh(new THREE.ShapeGeometry(fsh), mat(0x2fbf4f, { side: THREE.DoubleSide, emissive: new THREE.Color(0x1a6a2a), emissiveIntensity: 0.25 })); S.feather.add(fm);
    box(S.feather, 0.03, 1.0, 0.03, 0xe8f0d0, 0.02, 0, 0.01, { r: 0.01 });
  }
  S.jarAt = (p, ry = 0, full = false, lid = 0) => { S.jar.visible = true; S.jar.position.set(...p); S.jar.rotation.set(0, ry, 0); S.jarFull.visible = full; S.jarEmpty.visible = !full;
    S.jarLid.visible = lid < 1.5; S.jarLid.position.set(0, 1.7 + lid * 1.1, lid * 0.25); S.jarLid.rotation.set(-lid * 0.5, 0, 0); };
  // the sign next to the jar
  S.sign = new THREE.Group(); S.sign.position.set(JAR[0] + 1.9, TOP, JAR[1] + 0.7); S.sign.rotation.y = -0.2; scene.add(S.sign);
  { const st = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.15), new THREE.MeshStandardMaterial({ map: wordTex(['TAKE ONE...', 'IF YOU CAN 😏'], { w: 512, h: 350, size: 64, fg: '#3a2418', bg: '#fff6dc' }), roughness: 0.8 }));
    st.position.set(0, 0.66, 0.06); st.rotation.x = -0.25; S.sign.add(st);
    box(S.sign, 1.86, 1.3, 0.08, 0x9a6a43, 0, 0.64, 0, { r: 0.03 }).rotation.x = -0.25; box(S.sign, 1.7, 1.2, 0.06, 0x9a6a43, 0, 0.6, -0.45, { r: 0.03 }).rotation.x = 0.35; }
  // Captain's perch on the counter
  { box(scene, 1.4, 0.2, 1.4, 0x9a6a43, PERCH[0], TOP + 0.1, PERCH[1], { r: 0.05 });
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, PERCH_Y - TOP, 10), mat(0x9a6a43)); pole.position.set(PERCH[0], (TOP + PERCH_Y) / 2, PERCH[1]); pole.castShadow = true; scene.add(pole);
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 2.2, 10), mat(0x7a4a26)); bar.rotation.z = Math.PI / 2; bar.position.set(PERCH[0], PERCH_Y - 0.05, PERCH[1]); bar.castShadow = true; scene.add(bar);
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.25, 0.3, 12), mat(0x2f6fd6)); cup.position.set(PERCH[0] + 0.9, PERCH_Y + 0.1, PERCH[1]); scene.add(cup); }
  S.cap = makeParrot(); scene.add(S.cap.root);
  S.capAt = (x, y, z, ry = 0, o = {}, s = 0.8) => { S.cap.root.visible = true; S.cap.root.scale.setScalar(s); S.cap.root.position.set(x, y, z); S.cap.root.rotation.set(0, ry, 0); S.cap.set(o); };
  // a second (flashback) parrot pose uses the same Captain
  // back wall: bread shelves, the menu board, the clock, the kitchen door
  { const BZ = -D / 2 + 0.9;
    for (const y of [5.0, 7.6, 10.2]) { box(scene, 11, 0.3, 1.5, 0x9a6a43, -7.5, y, BZ, { r: 0.04 });
      const r = rng(Math.round(y * 10));
      for (let x = -12.4; x < -2.6; x += 1.25 + r() * 0.3) { const l = new THREE.Mesh(new THREE.CapsuleGeometry(0.42, 0.7, 4, 10), mat(r() > 0.5 ? 0xd99a50 : 0xc07a34, { roughness: 0.7 })); l.rotation.z = Math.PI / 2; l.position.set(x, y + 0.55, BZ); l.castShadow = true; scene.add(l); } }
    for (const [x, y] of [[-12.4, 12.4], [-9.2, 12.4]]) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.5, 0.8, 14), mat(0xc8a070)); b.position.set(x, y, BZ); scene.add(b);
      for (let k = 0; k < 3; k++) { const bg = new THREE.Mesh(new THREE.CapsuleGeometry(0.12, 1.6, 3, 8), mat(0xe0a860)); bg.position.set(x - 0.2 + k * 0.2, y + 0.8, BZ); bg.rotation.z = (k - 1) * 0.25; scene.add(bg); } }
    K.signBoard(scene, ['MENU', 'COOKIES 50¢', 'CAKES $3'], 2.5, 9.8, BZ - 0.3, 5.5, 3.6, { bg: '#2a2a30', fg: '#ffffff', border: '#9a6a43' });
    // the clock (hands set by S.clock(hours))
    S.clockG = new THREE.Group(); S.clockG.position.set(PERCH[0], 12.3, BZ - 0.35); S.clockG.scale.setScalar(0.85); scene.add(S.clockG);
    const face = new THREE.Mesh(new THREE.CircleGeometry(1.5, 32), new THREE.MeshStandardMaterial({ map: clockTex(), roughness: 0.6 })); S.clockG.add(face);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.52, 0.14, 8, 32), mat(0x9a6a43)); S.clockG.add(ring);
    S.hourH = new THREE.Group(); S.clockG.add(S.hourH); box(S.hourH, 0.14, 0.85, 0.05, 0x3a2418, 0, 0.38, 0.06, { r: 0.02 });
    S.minH = new THREE.Group(); S.clockG.add(S.minH); box(S.minH, 0.1, 1.25, 0.05, 0x3a2418, 0, 0.58, 0.08, { r: 0.02 });
    S.clock = (h) => { S.hourH.rotation.z = -(h % 12) / 12 * Math.PI * 2; S.minH.rotation.z = -((h % 1) * Math.PI * 2); };
    S.clock(3);
    // the kitchen door (Mrs. Crumb's), the light switch
    box(scene, 4.6, 9.2, 0.3, 0xffffff, KDOOR[0], 4.6, -D / 2 + 0.45, { r: 0.04 });
    S.kdoor = new THREE.Group(); S.kdoor.position.set(KDOOR[0] - 2, 0, -D / 2 + 0.7); scene.add(S.kdoor);
    box(S.kdoor, 4, 8.6, 0.3, 0xd98aa8, 2, 4.3, 0, { r: 0.04 }); box(S.kdoor, 1.6, 1.0, 0.32, 0xfff6dc, 2, 6.4, 0.02, { r: 0.04 });
    K.signBoard(S.kdoor, 'KITCHEN', 2, 6.4, 0.2, 1.5, 0.8, { bg: '#fff6dc', fg: '#3a2418' });
    S.kglow = new THREE.Mesh(new THREE.PlaneGeometry(4, 8.6), new THREE.MeshBasicMaterial({ color: 0xc89a68 })); S.kglow.position.set(KDOOR[0], 4.3, -D / 2 + 0.55); scene.add(S.kglow);
    box(scene, 0.6, 0.9, 0.12, 0xffffff, -10.6, 5.0, -D / 2 + 0.7, { r: 0.04 });
    S.switch = box(scene, 0.16, 0.36, 0.12, 0xe8e0d0, -10.6, 5.0, -D / 2 + 0.8, { r: 0.03 });
  }
  // the oven: steel, a glass door hinged at the bottom; inside, a tray of four cookies with our names
  S.oven = new THREE.Group(); S.oven.position.set(OVEN[0], 0, OVEN[1] + 0.35); S.oven.scale.setScalar(0.72); scene.add(S.oven);
  { const st = mat(0x6fd3bd, { metalness: 0.15, roughness: 0.35 });
    box(S.oven, 6.4, 7.4, 0.25, 0xc8ccd4, 0, 3.7, -2.0, { r: 0.06, material: st });
    for (const s2 of [-1, 1]) box(S.oven, 0.3, 7.4, 2.4, 0xc8ccd4, s2 * 3.05, 3.7, -0.9, { r: 0.08, material: st });
    box(S.oven, 6.4, 1.9, 2.4, 0xc8ccd4, 0, 6.45, -0.9, { r: 0.08, material: st }); box(S.oven, 6.4, 1.0, 2.4, 0xc8ccd4, 0, 0.5, -0.9, { r: 0.08, material: st });
    box(S.oven, 5.8, 0.08, 2.2, 0x2a140a, 0, 5.45, -0.9, { r: 0.02 }); for (const s2 of [-1, 1]) box(S.oven, 0.08, 4.5, 2.2, 0x2a140a, s2 * 2.86, 3.3, -0.9, { r: 0.02 });
    box(S.oven, 6.0, 1.0, 0.2, 0x2a2a30, 0, 6.6, 0.32, { r: 0.04 });
    for (const x of [-2, -0.7, 0.6, 1.9]) { const kb = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.2, 14), mat(0x1a1a1a)); kb.rotation.x = Math.PI / 2; kb.position.set(x, 6.6, 0.45); S.oven.add(kb); }
    S.ovenLight = box(S.oven, 0.3, 0.3, 0.1, 0xff7a3a, 2.6, 6.6, 0.45, { r: 0.05, matOpts: { emissive: new THREE.Color(0xff5a1a), emissiveIntensity: 1.5 } });
    // the inside: a glowing box, the tray
    S.ovenIn = box(S.oven, 5.6, 4.4, 0.1, 0x2a140a, 0, 3.3, -1.85, { r: 0.04, matOpts: { emissive: new THREE.Color(0xff7a2a), emissiveIntensity: 0.0 } });
    box(S.oven, 5.4, 0.15, 2.0, 0x1a1a1a, 0, 1.45, -0.9, { r: 0.02 });
    S.tray = new THREE.Group(); S.tray.position.set(0, 2.3, -0.9); S.oven.add(S.tray);
    box(S.tray, 4.6, 0.12, 1.8, 0x9aa0a8, 0, 0, 0, { r: 0.04, matOpts: { metalness: 0.7, roughness: 0.3 } });
    S.cookies = ['LILY', 'JAKE', 'MAX', 'BOSS'].map((n, i) => { const c = new THREE.Group(); c.position.set(-1.65 + i * 1.1, 0.12, 0); S.tray.add(c);
      const side = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.14, 24), mat(0xc0803a)); c.add(side);
      const top = new THREE.Mesh(new THREE.CircleGeometry(0.5, 24), new THREE.MeshStandardMaterial({ map: cookieTex(n), roughness: 0.7 })); top.rotation.set(-Math.PI / 2, 0, Math.PI / 2); top.position.y = 0.075; c.add(top); return c; });
    S.ovenDoor = new THREE.Group(); S.ovenDoor.position.set(0, 1.0, 0.32); S.oven.add(S.ovenDoor);
    box(S.ovenDoor, 6.0, 4.6, 0.25, 0xc8ccd4, 0, 2.3, 0, { r: 0.08, material: st });
    S.ovenGlass = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 3.0), new THREE.MeshStandardMaterial({ color: 0x1a1a22, transparent: true, opacity: 0.75, roughness: 0.05, emissive: new THREE.Color(0xff7a2a), emissiveIntensity: 0 }));
    S.ovenGlass.position.set(0, 2.4, 0.14); S.ovenDoor.add(S.ovenGlass);
    box(S.ovenDoor, 4.4, 0.3, 0.3, 0xd8dde4, 0, 4.3, 0.35, { r: 0.1, matOpts: { metalness: 0.8, roughness: 0.25 } });
    for (const s2 of [-1, 1]) box(S.oven, 0.2, 7.0, 0.2, 0xd8dde4, s2 * 3.15, 3.6, 0.3, { r: 0.06, matOpts: { metalness: 0.8, roughness: 0.25 } });
    for (const s2 of [-1, 1]) box(S.oven, 5.4, 3.9, 0.12, 0x2a140a, 0, 3.4, -0.1 + s2 * 0, { r: 0.02 }).visible = false; }
  // open: 0 shut .. 1 down; glow 0..1; trayOut 0..1
  S.ovenSet = (open = 0, glow = 0, trayOut = 0) => { S.ovenDoor.rotation.x = clamp(open) * 1.45; S.ovenGlass.material.emissiveIntensity = glow * 0.6; S.ovenIn.material.emissiveIntensity = glow * 0.8;
    S.tray.position.z = -0.9 + trayOut * 2.4; S.ovenGlow.intensity = glow * 7 * (0.4 + 0.6 * clamp(open)); };
  S.ovenGlow = new THREE.PointLight(0xff9a4a, 0, 14, 1.6); S.ovenGlow.position.set(OVEN[0], 2.8, OVEN[1] + 2.2); scene.add(S.ovenGlow);
  // flour sacks, a bread rack, a plant
  for (const [x, z, s] of [[15.6, -10.3, 1], [15.9, -8.5, 0.85], [15.3, -6.6, 0.9]]) { const sk = new THREE.Mesh(new THREE.CapsuleGeometry(0.9 * s, 1.2 * s, 4, 10), mat(0xf4ecd8, { roughness: 1 })); sk.position.set(x, 1.3 * s, z); sk.castShadow = true; scene.add(sk);
    const lb = new THREE.Mesh(new THREE.PlaneGeometry(0.9 * s, 0.6 * s), new THREE.MeshBasicMaterial({ map: wordTex(['FLOUR'], { w: 256, h: 128, size: 70, fg: '#2f5d8a' }), transparent: true })); lb.position.set(x, 1.4 * s, z + 0.92 * s); scene.add(lb); }
  { const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.7, 1.4, 14), mat(0xd9603a)); pot.position.set(15, 0.7, 9.5); scene.add(pot); K.bush(scene, 15, 9.5, 0.7, 0x3f9b3c); }
  // three lamps over the counter (emissive shades + point lights)
  S.lamps = [];
  for (const x of [-6, 0, 6]) {
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.4, 6), mat(0x2a2a2a)); cord.position.set(x, H - 1.2, -3); scene.add(cord);
    const sh = new THREE.Mesh(new THREE.ConeGeometry(1.0, 0.9, 20, 1, true), mat(0xff6f9a, { side: THREE.DoubleSide })); sh.position.set(x, H - 2.6, -3); scene.add(sh);
    const bm = new THREE.MeshStandardMaterial({ color: 0xfff6dc, emissive: new THREE.Color(0xffd88a), emissiveIntensity: 0 });
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 10), bm); bulb.position.set(x, H - 3.0, -3); scene.add(bulb);
    const l = new THREE.PointLight(0xffd8a8, 0, 30, 1.3); l.position.set(x, H - 3.4, -2.5); scene.add(l);
    S.lamps.push({ bm, l });
  }
  S.fill = new THREE.PointLight(0xffe8d0, 0, 60, 1.2); S.fill.position.set(0, 10, 7); scene.add(S.fill);
  S.key = new THREE.PointLight(0xffe6c8, 0, 18, 1.4); scene.add(S.key);
  S.nightFill = new THREE.PointLight(0x8fa8ff, 0, 60, 1.2); S.nightFill.position.set(0, 10, 6); scene.add(S.nightFill);
  // moonlight through the window: a soft shaft and a patch on the floor (additive), and a dim blue light
  S.moonFx = new THREE.Group(); scene.add(S.moonFx);
  { const sh = canvasTex(64, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(160,190,255,0.55)'); gr.addColorStop(1, 'rgba(160,190,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
    const sm = new THREE.MeshBasicMaterial({ map: sh, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, opacity: 0.12 });
    for (let i = 0; i < 3; i++) { const p = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 13), sm); p.position.set(1 + i * 4.5, 4.5, 7.5); p.rotation.set(-0.95, 0, 0); S.moonFx.add(p); }
    const pt = canvasTex(256, 128, (g, w, h) => { const gr = g.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w / 2); gr.addColorStop(0, 'rgba(170,200,255,0.55)'); gr.addColorStop(1, 'rgba(170,200,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
    const patch = new THREE.Mesh(new THREE.PlaneGeometry(18, 9), new THREE.MeshBasicMaterial({ map: pt, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); patch.rotation.x = -Math.PI / 2; patch.position.set(5, 0.05, 4); S.moonFx.add(patch); }
  S.moonL = new THREE.SpotLight(0x9fb8ff, 0, 60, 0.5, 0.6, 1.0); S.moonL.position.set(5, 16, 21); S.moonL.target.position.set(3, 0, 3); S.moonL.castShadow = true; S.moonL.shadow.mapSize.set(1024, 1024); scene.add(S.moonL); scene.add(S.moonL.target);

  // ---------- outside: the lamp post, the hedge across the street, the neighbours ----------
  S.lampHead = K.lampPost(scene, LAMP[0], LAMP[1]);
  S.lampL = new THREE.PointLight(0xffc070, 0, 30, 1.4); S.lampL.position.set(LAMP[0], 11, LAMP[1]); scene.add(S.lampL);
  K.lampPost(scene, -38, 16.5); K.lampPost(scene, 40, 33.5, Math.PI);
  { for (let x = HEDGE[0] - 9; x <= HEDGE[0] + 9; x += 1.6) { const b = new THREE.Mesh(new THREE.SphereGeometry(1.25, 12, 10), mat(0x3f9b3c, { roughness: 0.9 })); b.position.set(x, 1.3, HEDGE[1]); b.scale.set(1, 1.05, 0.9); b.castShadow = true; scene.add(b); }
    K.bench(scene, HEDGE[0] + 13, 33, Math.PI); }
  // the neighbours' windows (they light up when Captain screams): emissive materials in S.winGlow, each with a delay
  S.winGlow = [];
  const facade = (x, z, ry, w, h, wall, roof, wins) => {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g);
    box(g, w, h, 12, wall, 0, h / 2, -6, { r: 0.1, matOpts: { map: K.brickTex() } });
    box(g, w + 0.8, 0.8, 12.8, roof, 0, h + 0.4, -6, { r: 0.05 });
    for (const [wx, wy] of wins) { const m = new THREE.MeshStandardMaterial({ color: 0x2a3550, emissive: new THREE.Color(0xffc870), emissiveIntensity: 0, roughness: 0.3 });
      box(g, 2.6, 3.0, 0.3, 0xffffff, wx, wy, 0.05, { r: 0.04 }); const pane = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 2.6), m); pane.position.set(wx, wy, 0.22); g.add(pane); S.winGlow.push({ m, d: S.winGlow.length }); }
    box(g, 3, 6, 0.3, 0x6b4630, -w / 2 + 3, 3, 0.1, { r: 0.04 });
    return g;
  };
  facade(-27.5, FRONT, 0, 18, 16, 0xd8ecff, 0x2f5d8a, [[-2, 5], [3, 5], [-2, 11], [3, 11], [7, 11]]);
  facade(27, FRONT, 0, 18, 15, 0xfff0c8, 0x8a4a2a, [[-5, 5], [0, 5], [5, 11], [0, 11], [-5, 11]]);
  facade(-47, FRONT, 0, 18, 13, 0xe8d8f0, 0x5a3a8a, [[-3, 5], [3, 5], [-3, 10], [3, 10]]);
  facade(46, FRONT, 0, 18, 14, 0xd8f0d8, 0x2f6a3a, [[-3, 5], [3, 5], [-3, 10.5], [3, 10.5]]);
  facade(-30, 37, Math.PI, 20, 15, 0xf6d8c8, 0xb5473a, [[-5, 5], [0, 5], [5, 5], [-5, 11], [0, 11], [5, 11]]);
  facade(-4, 37, Math.PI, 18, 14, 0xd8e4f6, 0x2f5d8a, [[-4, 5], [4, 5], [-4, 10.5], [0, 10.5], [4, 10.5]]);
  facade(22, 37, Math.PI, 18, 16, 0xfff6d8, 0x8a1f2a, [[-4, 5], [4, 5], [-4, 11.5], [0, 11.5], [4, 11.5]]);
  facade(44, 37, Math.PI, 16, 13, 0xe8f0e8, 0x3a3a44, [[-3, 5], [3, 5], [-3, 10], [3, 10]]);
  S.wake = (k) => { S.winGlow.forEach((w, i) => { const on = k != null && k * 18 > ((i * 7) % S.winGlow.length); w.m.emissiveIntensity = on ? 1.4 : 0; w.m.color.setHex(on ? 0xffe0a0 : 0x2a3550); }); };
  for (const [x, z, s] of [[-60, 6, 1.3], [62, 6, 1.2], [-58, 44, 1.1], [60, 44, 1.2]]) K.leafyTree(scene, x, z, s, Math.round(x));

  // ---------- flashlights (me and Max), the Z's, sparkle ----------
  S.torches = [0, 1].map(() => {
    const g = new THREE.Group(); scene.add(g); g.visible = false;
    box(g, 0.22, 0.22, 0.7, 0x2a2a30, 0, 0, 0, { r: 0.05 }); const lens = box(g, 0.28, 0.28, 0.08, 0xffffff, 0, 0, 0.38, { r: 0.04, matOpts: { emissive: new THREE.Color(0xfff6c8), emissiveIntensity: 2 } });
    const cm = new THREE.MeshBasicMaterial({ map: canvasTex(64, 256, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,246,200,0.0)'); gr.addColorStop(0.15, 'rgba(255,246,200,0.35)'); gr.addColorStop(1, 'rgba(255,246,200,0)'); c.fillStyle = gr; c.fillRect(0, 0, w, h); }), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
    const cone = new THREE.Mesh(new THREE.ConeGeometry(1.8, 9, 24, 1, true), cm); cone.rotation.x = -Math.PI / 2; cone.position.z = 4.9; g.add(cone);
    const sp = new THREE.SpotLight(0xfff0c8, 0, 24, 0.4, 0.5, 1.3); sp.position.set(0, 0, 0.4); g.add(sp); const tg = new THREE.Object3D(); tg.position.set(0, 0, 10); g.add(tg); sp.target = tg;
    return { g, sp, cone };
  });
  // a flashlight in c's right hand, pointing along its facing, tilted down by pitch
  S.torch = (i, c, pitch = 0.25, yaw = 0) => { const t = S.torches[i]; const h = S.hand(c, true); t.g.visible = true; t.g.position.copy(h); t.g.rotation.set(pitch, c.root.rotation.y + yaw, 0, 'YXZ'); t.sp.intensity = 12; };
  S.zs = [0, 1, 2].map(() => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: zTex(), transparent: true, depthWrite: false, opacity: 0 })); s.visible = false; scene.add(s); return s; });
  // Z's rising from p (phase T)
  S.zzz = (p, T, on = 1) => S.zs.forEach((s, i) => { const k = ((T * 0.6 + i / 3) % 1); s.visible = on > 0; s.position.set(p[0] + k * 0.9, p[1] + k * 1.6, p[2]); const sz = 0.35 + k * 0.4; s.scale.set(sz, sz, 1); s.material.opacity = on * Math.sin(k * Math.PI); });
  S.burst = K.sparkle(scene, 0xfff1b0);
  // a blueprint (Lily's plan)
  S.plan = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 2.0), new THREE.MeshStandardMaterial({ map: blueprintTex(), roughness: 0.8, side: THREE.DoubleSide, emissive: new THREE.Color(0x2a4a8a), emissiveIntensity: 0.25 }));
  S.plan.visible = false; scene.add(S.plan);
  // cookies in hands at the end (one each)
  S.handCookies = [0, 1, 2, 3].map(() => { const c = new THREE.Group(); const side = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.13, 20), mat(0xc0803a)); side.rotation.x = Math.PI / 2; c.add(side);
    const top = new THREE.Mesh(new THREE.CircleGeometry(0.42, 20), new THREE.MeshStandardMaterial({ map: cookieTex(null), roughness: 0.7 })); top.position.z = 0.07; c.add(top); c.visible = false; scene.add(c); return c; });
  S.giveCookie = (i, c, ry = null) => { const k = S.handCookies[i]; const h = S.hand(c, true); k.visible = true; k.position.copy(h); k.position.y += 0.25; k.rotation.set(0, ry ?? c.root.rotation.y, 0); };
  // crumbs flying out of Captain's beak (the burp)
  S.crumbs = Array.from({ length: 6 }, () => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.08, 0.1), mat(0xd8964a)); m.visible = false; scene.add(m); return m; });

  // ---------- people ----------
  const mk = (k, look) => { const c = new Character(look); c.root.visible = false; scene.add(c.root); S.chars[k] = c; return c; };
  for (const k of Object.keys(L)) S[k] = mk(k, L[k]);
  // Mrs. Crumb at night: curlers in her hair; a long gown
  for (const [x, z] of [[-0.45, 0.2], [0, 0.35], [0.45, 0.2], [-0.25, -0.3], [0.25, -0.3]]) { const cu = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.5, 10), mat(0x7ac8ff)); cu.rotation.z = Math.PI / 2; cu.position.set(x, 1.38, z); S.crumbN.head.add(cu); }
  { const gown = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.55, 2.0, 16), mat(0xff9cc0, { roughness: 0.95 })); gown.position.y = 1.4; S.crumbN.body.add(gown);
    box(S.crumbN.torso, 0.3, 2.2, 0.06, 0xffffff, 0, 1.2, 0.55, { r: 0.04 }); }
  { const ht = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.82, 0.7, 18), mat(0xffffff)); ht.position.y = 1.35; S.crumb.head.add(ht); }   // a baker's hat

  S.put = (c, x, z, ry, pose = {}, face = 'neutral', y = 0) => { c.root.visible = true; c.at(x, y, z, ry); c.pose(pose); if (face) c.setFace(face); return c; };
  S.hand = (c, right = true) => { c.root.updateMatrixWorld(true); const v = new THREE.Vector3(0, -1.85, 0.12); (right ? c.shR : c.shL).localToWorld(v); return v; };

  S.mode = (m) => {
    const key = m === 'lights' ? 'night' : m;
    skyM.map = SKY[key]; skyM.needsUpdate = true;
    const night = key === 'night';
    scene.fog.color.setHex({ day: 0xcfe6fb, dusk: 0xd8a0a8, night: 0x101830 }[key]); scene.fog.near = night ? 70 : 120; scene.fog.far = night ? 380 : 700;
    S.sun.intensity = { day: 2.4, dusk: 1.4, night: 0.35 }[key]; S.sun.color.setHex({ day: 0xfff0d6, dusk: 0xffb08a, night: 0x8fa4e0 }[key]);
    S.hemi.intensity = m === 'lights' ? 0.75 : { day: 1.2, dusk: 0.95, night: 0.7 }[key];
    S.hemi.color.setHex(m === 'lights' ? 0xfff0e0 : { day: 0xdcefff, dusk: 0xffd0c0, night: 0x6676b8 }[key]); S.hemi.groundColor.setHex(m === 'lights' ? 0x9a8070 : { day: 0x9a8a7a, dusk: 0x8a6a6a, night: 0x252c58 }[key]);
    starM.opacity = night ? 0.9 : 0; moon.visible = night;
    const inside = m === 'day' ? 0.75 : m === 'dusk' ? 1 : m === 'lights' ? 1.15 : 0;
    S.lamps.forEach(({ bm, l }) => { bm.emissiveIntensity = inside > 0 ? 1.2 : 0; l.intensity = 13 * inside; });
    S.fill.intensity = 14 * inside; S.nightFill.intensity = m === 'night' ? 7 : 0;
    S.moonFx.visible = m === 'night'; S.moonL.intensity = m === 'night' ? 70 : 0;
    S.lampHead.emissiveIntensity = night || key === 'dusk' ? 1.4 : 0; S.lampL.intensity = night ? 40 : key === 'dusk' ? 14 : 0;
    S.kglow.visible = m === 'lights';
  };
  S.reset = (m = 'day') => {
    for (const c of Object.values(S.chars)) { c.root.visible = false; c.root.rotation.order = 'YXZ'; c.root.rotation.x = 0; }
    S.cap.root.visible = false; S.cap.set(); S.jar.visible = false; S.jarAt([JAR[0], TOP, JAR[1]], 0, true, 0);
    S.torches.forEach((t) => { t.g.visible = false; t.sp.intensity = 0; }); S.zs.forEach((s) => { s.visible = false; }); S.plan.visible = false; S.crumbs.forEach((c) => { c.visible = false; }); S.handCookies.forEach((c) => { c.visible = false; });
    S.door.rotation.y = 0; S.flap.rotation.x = 0; S.lock.rotation.z = 0; S.board.position.y = 0.03; S.board.rotation.set(0, 0, 0);
    S.kdoor.rotation.y = 0; S.ovenSet(0, 0, 0); S.key.intensity = 0; S.wake(null); S.clock(3); S.burst([0, 0, 0], 1, 0); S.sign.visible = true; S.switch.rotation.x = 0;
    S.mode(m);
  };
  S.reset('day');
  return S;
}
