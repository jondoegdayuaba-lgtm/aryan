// Sets for "Town Legends #4: The Clock That's Always Early" (a New Year's Eve legend).
// The snowy town square with its old brick clock tower (four glowing faces, a bell in the belfry, a padlocked back
// door), shops, string lights and a HAPPY NEW YEAR banner; inside the tower, the spiral back stairs (two hundred of
// them) and, at the top, the clock room behind the giant glowing face: brass gears, the pendulum, the big iron
// setting hand, Mrs. Hale's chair, her lantern and a photo of Arthur. Fireworks for midnight.
// Moods: a white winter day, a blue dusk, New Year's Eve night; the flashback uses the night with a sepia grade.
import * as THREE from 'three';
import { box, mat, geo, canvasTex, rng, clamp, lerp, glowSprite } from '/src/lib.js';
import { Character } from '/src/char.js';
import * as K from '/src/kit.js';

export const TW = [0, -16];          // the tower (centre of its 9 x 9 base); its front (south) face is at z = TW1 + 4.5
export const TW_S = 9, TW_H = 34;    // base size, the top of the brick shaft
export const CY = 25.5, CR = 3.4;    // clock centre height and radius (outside)
export const BACKDOOR = [0, -20.6];  // the back (north) door, padlocked
export const STAIRS = [600, 0];      // the spiral stair shaft (a separate set, far away)
export const ROOM = [1200, 0];       // the clock room at the top (separate set); its face is on the +z wall
export const RF = 7;                 // the room's half size: the face wall at z = ROOM1 + RF
export const RFY = 5.6, RFR = 4.5;   // the inside face: centre height and radius
export const STEP_H = 0.42, STEP_A = Math.PI / 9, STEP_R = 3.9;   // the stairs: rise, turn per step, the walking radius

const LOOK = {
  leo: { roblox: true, skin: 0xe8b48a, hair: 0x3a2414, hairStyle: 'messy', shirt: 0xffd34d, jacket: 0x2f8fd6, pants: 0x34405e, jeans: true,
    sneakers: 0xff5c5c, sole: 0xffffff, hat: 'beanie', hatColor: 0x3ecf8e, scale: 0.78 },
  hale: { roblox: true, skin: 0xf0c8a8, hair: 0xe0e0e6, hairStyle: 'bun', shirt: 0xf4efe2, jacket: 0x8a3a5a, pants: 0x3a2f45, glasses: true,
    shoes: 0x3a2418, scale: 0.9 },
  arthur: { roblox: true, skin: 0xf0c8a8, hair: 0x9a9aa2, hairStyle: 'short', shirt: 0xf4efe2, jacket: 0x5a4a3a, pants: 0x2e2e38, glasses: true,
    mustache: 0x9a9aa2, bowtie: 0xd9303d, shoes: 0x1e1e22, scale: 1.0 },
  fix1: { roblox: true, skin: 0xc68a5e, hair: 0x2a1c14, hairStyle: 'short', shirt: 0x2f5d8a, apron: 0xe8a040, pants: 0x2f5d8a, hat: 'cap', hatColor: 0xe8a040, shoes: 0x1e1e22, scale: 1.0 },
  fix2: { roblox: true, skin: 0xf3c9a2, hair: 0xb5602a, hairStyle: 'short', shirt: 0x3a8a4a, apron: 0x6b4630, pants: 0x34405e, beard: 0xb5602a, hat: 'cap', hatColor: 0x3a8a4a, shoes: 0x1e1e22, scale: 1.05 },
  fix3: { roblox: true, skin: 0x8a5a3a, hair: 0x1a1a1e, hairStyle: 'buzz', shirt: 0xd9303d, apron: 0x2a2a2e, pants: 0x2e2e38, glasses: true, hat: 'helmet', hatColor: 0xffd34d, shoes: 0x1e1e22, scale: 0.98 },
  kidA: { roblox: true, skin: 0x9c6a45, hair: 0x1f1a18, hairStyle: 'pigtails', shirt: 0xff6f91, jacket: 0xb68cf0, pants: 0x34405e, sneakers: 0xffffff, hat: 'beanie', hatColor: 0xff6f91, scale: 0.72 },
  kidB: { roblox: true, skin: 0xf3c9a2, hair: 0xe8c060, hairStyle: 'spiky', shirt: 0x3ecf8e, jacket: 0xd94a3d, pants: 0x2a2d35, sneakers: 0x2f8fd6, scale: 0.7 },
};
// the crowd in the square on New Year's Eve
const CROWD = [
  { skin: 0xf3c9a2, hair: 0x7a3e1e, hairStyle: 'long', shirt: 0xf4efe2, jacket: 0xd94a3d, pants: 0x3a2f45, shoes: 0x2a1c14, hat: 'paper', hatColor: 0xffd34d, scale: 0.96 },
  { skin: 0xc68a5e, hair: 0x2a1c14, hairStyle: 'short', shirt: 0xf4efe2, jacket: 0x2f5d8a, pants: 0x2e2e38, hat: 'beanie', hatColor: 0xffd34d, shoes: 0x1e1e22, scale: 1.0 },
  { skin: 0x8a5a3a, hair: 0x1a1a1e, hairStyle: 'afro', shirt: 0xffd34d, jacket: 0x3a8a4a, pants: 0x2a2d35, shoes: 0x1e1e22, scale: 1.02 },
  { skin: 0xf0c8a8, hair: 0xd8b070, hairStyle: 'ponytail', shirt: 0xf4efe2, jacket: 0x2fa8a0, pants: 0x34405e, shoes: 0x2a1c14, hat: 'paper', hatColor: 0xff6f91, scale: 0.94 },
  { skin: 0xe8b48a, hair: 0x4a2a17, hairStyle: 'messy', shirt: 0xd9303d, jacket: 0xf4efe2, pants: 0x34405e, sneakers: 0x3ecf8e, scale: 0.74 },
  { skin: 0xf3c9a2, hair: 0xd8d8dc, hairStyle: 'short', shirt: 0xf4efe2, jacket: 0x6b4630, pants: 0x2e2e38, glasses: true, mustache: 0xd8d8dc, hat: 'tophat', hatColor: 0x1e1e22, shoes: 0x1e1e22, scale: 1.0 },
  { skin: 0x9c6a45, hair: 0x2a1c14, hairStyle: 'bun', shirt: 0xf4efe2, jacket: 0xb68cf0, pants: 0x3a2f45, shoes: 0x2a1c14, scale: 0.95 },
  { skin: 0xf3c9a2, hair: 0x1f1a18, hairStyle: 'curly', shirt: 0x2f8fd6, jacket: 0xffd34d, pants: 0x2a2d35, sneakers: 0xffffff, hat: 'paper', hatColor: 0x3ecf8e, scale: 0.72 },
  { skin: 0xc68a5e, hair: 0x7a3e1e, hairStyle: 'bob', shirt: 0xf4efe2, jacket: 0x3a4a8a, pants: 0x2e2e38, shoes: 0x1e1e22, scale: 0.97 },
  { skin: 0xf0c8a8, hair: 0x3a2414, hairStyle: 'short', shirt: 0xf4efe2, jacket: 0x8a1f2a, pants: 0x2a2d35, beard: 0x3a2414, hat: 'beanie', hatColor: 0x2f8fd6, shoes: 0x1e1e22, scale: 1.04 },
  { skin: 0x8a5a3a, hair: 0x1a1a1e, hairStyle: 'pigtails', shirt: 0xffd34d, jacket: 0xff6f91, pants: 0x34405e, sneakers: 0xb68cf0, scale: 0.68 },
  { skin: 0xf3c9a2, hair: 0xb5602a, hairStyle: 'long', shirt: 0xf4efe2, jacket: 0x3ecf8e, pants: 0x3a2f45, shoes: 0x2a1c14, hat: 'paper', hatColor: 0x2f8fd6, scale: 0.93 },
].map((o) => ({ roblox: true, ...o }));

const snowTex = () => canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#f4f8ff'; g.fillRect(0, 0, w, h);
  const r = rng(5);
  for (let i = 0; i < 900; i++) { g.fillStyle = r() < 0.5 ? 'rgba(170,190,225,0.18)' : 'rgba(255,255,255,0.7)'; g.fillRect(r() * w, r() * h, 1 + r() * 2, 1 + r() * 2); }
}, { repeat: [120, 120] });
const skyTex = (top, mid, bot) => canvasTex(16, 512, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, top); gr.addColorStop(0.55, mid); gr.addColorStop(1, bot);
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
});
const cobbleTex = () => canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#e6ebf4'; g.fillRect(0, 0, w, h);
  const r = rng(12);
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { const v = 200 + Math.floor(r() * 30); g.fillStyle = `rgb(${v - 30},${v - 22},${v - 10})`; g.beginPath(); g.roundRect(x * 32 + 2 + (y % 2) * 16, y * 32 + 2, 28, 28, 7); g.fill(); }
  g.fillStyle = 'rgba(255,255,255,0.55)'; for (let i = 0; i < 500; i++) g.fillRect(r() * w, r() * h, 2 + r() * 4, 2 + r() * 3);
}, { repeat: [10, 10] });
const ROMAN = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
// a clock dial: cream glass with Roman numerals and minute ticks (mirror = as seen from behind, through the glass)
const dialTex = (mirror = false, back = false) => canvasTex(512, 512, (g, w, h) => {
  const c = w / 2;
  if (mirror) { g.translate(w, 0); g.scale(-1, 1); }
  const gr = g.createRadialGradient(c, c, 10, c, c, c); gr.addColorStop(0, back ? '#fff6dc' : '#fffaf0'); gr.addColorStop(1, back ? '#f8e2b0' : '#f2e6cc');
  g.fillStyle = gr; g.beginPath(); g.arc(c, c, c, 0, 7); g.fill();
  g.strokeStyle = back ? 'rgba(90,60,30,0.55)' : '#2a2420'; g.lineWidth = 10; g.beginPath(); g.arc(c, c, c - 14, 0, 7); g.stroke();
  g.lineWidth = 3; g.beginPath(); g.arc(c, c, c - 62, 0, 7); g.stroke();
  for (let k = 0; k < 60; k++) { const a = k / 60 * Math.PI * 2; const r0 = c - 20, r1 = k % 5 ? c - 36 : c - 52;
    g.lineWidth = k % 5 ? 3 : 7; g.beginPath(); g.moveTo(c + Math.sin(a) * r0, c - Math.cos(a) * r0); g.lineTo(c + Math.sin(a) * r1, c - Math.cos(a) * r1); g.stroke(); }
  g.fillStyle = back ? 'rgba(90,60,30,0.6)' : '#2a2420'; g.textAlign = 'center'; g.textBaseline = 'middle';
  ROMAN.forEach((t, k) => { const a = k / 12 * Math.PI * 2; g.save(); g.translate(c + Math.sin(a) * (c - 105), c - Math.cos(a) * (c - 105)); g.rotate(a); g.font = '700 58px "DejaVu Serif"'; g.fillText(t, 0, 0); g.restore(); });
  if (!back) { g.font = '700 26px "DejaVu Serif"'; g.fillText('HALE & SON', c, c + 120); g.font = '700 20px "DejaVu Serif"'; g.fillText('1902', c, c + 150); }
});
const photoTex = () => canvasTex(256, 320, (g, w, h) => {
  g.fillStyle = '#efe2c4'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#c8b48c'; g.fillRect(16, 16, w - 32, h - 80);
  const sky = g.createLinearGradient(0, 16, 0, h - 64); sky.addColorStop(0, '#5a4a3a'); sky.addColorStop(1, '#a8906a'); g.fillStyle = sky; g.fillRect(16, 16, w - 32, h - 80);
  // fireworks
  for (const [x, y, r] of [[70, 70, 30], [190, 60, 24], [140, 40, 16]]) { g.strokeStyle = 'rgba(255,240,210,0.8)'; g.lineWidth = 2; for (let k = 0; k < 12; k++) { const a = k / 12 * 7; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); g.stroke(); } }
  // the couple: block figures, dancing
  const fig = (x, coat, hair, hat) => { g.fillStyle = '#e8c8a0'; g.fillRect(x - 15, 120, 30, 30); g.fillStyle = hair; g.fillRect(x - 16, 112, 32, 12); g.fillStyle = coat; g.fillRect(x - 22, 152, 44, 60); g.fillStyle = '#3a3030'; g.fillRect(x - 18, 212, 16, 34); g.fillRect(x + 2, 212, 16, 34); if (hat) { g.fillStyle = '#2a2420'; g.fillRect(x - 14, 98, 28, 16); } };
  fig(100, '#6a5040', '#5a4a3a', true); fig(158, '#8a5060', '#4a3020', false);
  g.fillStyle = '#e8c8a0'; g.fillRect(118, 165, 22, 12);
  g.fillStyle = '#3a3028'; g.font = 'italic 700 24px "DejaVu Serif"'; g.textAlign = 'center'; g.fillText('A + M · 1974', w / 2, h - 30);
});
const bannerTex = () => canvasTex(1024, 160, (g, w, h) => {
  g.fillStyle = '#1e2a5a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#ffd34d'; g.lineWidth = 10; g.strokeRect(8, 8, w - 16, h - 16);
  g.fillStyle = '#ffd34d'; g.font = '900 92px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('HAPPY NEW YEAR!', w / 2, h / 2 + 4);
  g.fillStyle = '#ffffff'; for (const x of [60, w - 60]) { g.beginPath(); for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2 - Math.PI / 2, r = k % 2 ? 14 : 34; g.lineTo(x + Math.cos(a) * r, h / 2 + Math.sin(a) * r); } g.fill(); }
});
const signTxt = (t, bg, fg) => canvasTex(512, 160, (g, w, h) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = fg; g.font = '900 64px "DejaVu Serif"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, w / 2, h / 2 + 4); });

function snowyPine(p, x, z, s = 1) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); p.add(g);
  const tr = new THREE.Mesh(geo('l4Trunk', () => new THREE.CylinderGeometry(0.5, 0.7, 3, 8)), mat(0x5a3a24, { roughness: 0.9 })); tr.position.y = 1.5; g.add(tr);
  for (let k = 0; k < 4; k++) {
    const r = 5 - k * 1.1, y = 3 + k * 3.2;
    const c = new THREE.Mesh(geo('l4pc' + k, () => new THREE.ConeGeometry(r, 4.2, 9)), mat(0x2f6b3a, { roughness: 0.85, flatShading: true })); c.position.y = y + 2; c.castShadow = true; g.add(c);
    const sn = new THREE.Mesh(geo('l4ps' + k, () => new THREE.ConeGeometry(r * 0.72, 1.6, 9)), mat(0xf6f9ff, { roughness: 0.85, flatShading: true })); sn.position.y = y + 3.6; g.add(sn);
  }
  return g;
}
const LIGHT_COLS = [0xff4040, 0x40ff70, 0xffd040, 0x4aa0ff, 0xff70e0];
function fairyLights(p, a, b, n, store, sag = 0.5, seed = 0) {
  const pts = [];
  for (let k = 0; k <= n; k++) { const u = k / n; pts.push(new THREE.Vector3(lerp(a[0], b[0], u), lerp(a[1], b[1], u) - sag * 4 * u * (1 - u), lerp(a[2], b[2], u))); }
  p.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 30, 0.04, 4), mat(0x2a2a2a)));
  for (let k = 1; k < n; k++) { const c = LIGHT_COLS[(k + seed) % LIGHT_COLS.length]; const m = new THREE.MeshStandardMaterial({ color: c, emissive: new THREE.Color(c), emissiveIntensity: 0.3 }); store.push(m);
    const b_ = new THREE.Mesh(geo('l4bulb', () => new THREE.SphereGeometry(0.22, 8, 6)), m); b_.position.copy(pts[k]); b_.position.y -= 0.2; p.add(b_); }
}
// a snowy house front for the edges of the square
function house(p, { x, z, ry = 0, W = 14, D = 12, H = 10, wall = 0xd9b48a, door = 0x8a1f2a, glow }) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; p.add(g);
  const wm = new THREE.MeshStandardMaterial({ color: wall, map: K.sidingTex ? K.sidingTex() : null, roughness: 0.85 });
  const b = new THREE.Mesh(new THREE.BoxGeometry(W, H, D), wm); b.position.y = H / 2; b.castShadow = b.receiveShadow = true; g.add(b);
  const RQ = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, 1), new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 1, 0)));
  const r1 = (D / 2 + 1.2) / 0.866;
  const rf = new THREE.Mesh(new THREE.CylinderGeometry(r1, r1, W + 1.4, 3, 1), mat(0x8a3a2a, { roughness: 0.8, flatShading: true })); rf.quaternion.copy(RQ); rf.scale.set(1, 1, 0.5); rf.position.set(0, H + 0.25 * r1, 0); g.add(rf);
  const sn = new THREE.Mesh(new THREE.CylinderGeometry(r1 + 0.25, r1 + 0.25, W + 1.6, 3, 1), mat(0xf6f9ff, { roughness: 0.85, flatShading: true })); sn.quaternion.copy(RQ); sn.scale.set(1, 1, 0.5); sn.position.set(0, H + 0.25 * r1 + 0.4, 0); g.add(sn);
  box(g, 2.6, 5.6, 0.3, door, W / 2 - 3.2, 2.8, D / 2 + 0.1, { r: 0.05 });
  for (const wx of [-W / 2 + 3.2, -0.4]) {
    box(g, 3.4, 3.4, 0.3, 0xf6f0e4, wx, 5.6, D / 2 + 0.08, { r: 0.04 });
    const gm = new THREE.MeshStandardMaterial({ color: 0x3a3040, emissive: new THREE.Color(0xffc878), emissiveIntensity: 0 }); glow.push(gm);
    const gp = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 2.8), gm); gp.position.set(wx, 5.6, D / 2 + 0.26); g.add(gp);
    box(g, 3.6, 0.35, 0.8, 0xf6f9ff, wx, 3.8, D / 2 + 0.4, { r: 0.12 });
  }
  return g;
}
// a brass gear: a disc with teeth and spokes, in the XY plane (turns about z)
function gear(p, r, teeth, color = 0xc89a3a, thick = 0.35) {
  const g = new THREE.Group(); p.add(g);
  const m = mat(color, { roughness: 0.35, metalness: 0.75 });
  const rim = new THREE.Mesh(new THREE.TorusGeometry(r * 0.88, r * 0.1, 6, 40), m); g.add(rim);
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.18, r * 0.18, thick * 1.6, 14), m); hub.rotation.x = Math.PI / 2; g.add(hub);
  for (let k = 0; k < 5; k++) { const sp = box(g, r * 0.12, r * 1.6, thick * 0.7, color, 0, 0, 0, { r: 0.02, material: m }); sp.rotation.z = k / 5 * Math.PI; }
  for (let k = 0; k < teeth; k++) { const a = k / teeth * Math.PI * 2; const t = box(g, r * 0.16, r * 0.2, thick, color, Math.cos(a) * r, Math.sin(a) * r, 0, { r: 0.02, material: m }); t.rotation.z = a - Math.PI / 2; }
  return g;
}
// a clock hand (pointing up along +y from the pivot), as a flat iron shape
function hand(p, len, wid, color = 0x1e1a18, depth = 0.12) {
  const s = new THREE.Shape(); s.moveTo(-wid * 0.5, -len * 0.18); s.lineTo(wid * 0.5, -len * 0.18); s.lineTo(wid * 0.32, len * 0.78); s.lineTo(wid * 0.9, len * 0.8); s.lineTo(0, len); s.lineTo(-wid * 0.9, len * 0.8); s.lineTo(-wid * 0.32, len * 0.78); s.lineTo(-wid * 0.5, -len * 0.18);
  const m = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false }), mat(color, { roughness: 0.4, metalness: 0.5 }));
  const g = new THREE.Group(); g.add(m); p.add(g); return g;
}

export function makeTown() {
  const scene = new THREE.Scene();
  const S = { scene, chars: {} };
  Object.assign(S, K.daylight(scene, { top: 0x9fb6d0, bottom: 0xe6eefa, fog: 0xdfe7f2, near: 90, far: 520, sun: 2.0, hemi: 1.3, shadow: 50 }));
  S.sky.visible = false;
  const skyM = new THREE.MeshBasicMaterial({ side: THREE.BackSide, fog: false, depthWrite: false });
  scene.add(new THREE.Mesh(new THREE.SphereGeometry(1500, 32, 16), skyM));
  const SKY = { day: skyTex('#8fa8c8', '#c8d6e6', '#eef2f8'), dusk: skyTex('#1a2a5a', '#5a6aa8', '#e8a080'), night: skyTex('#060a1c', '#101a3a', '#24305a') };
  const starM = new THREE.PointsMaterial({ color: 0xffffff, size: 2.2, sizeAttenuation: false, transparent: true, opacity: 0, fog: false });
  { const r = rng(8), n = 600, pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { const a = r() * Math.PI * 2, e = 0.12 + r() * 1.2; pos[i * 3] = Math.cos(a) * Math.cos(e) * 1400; pos[i * 3 + 1] = Math.sin(e) * 1400; pos[i * 3 + 2] = Math.sin(a) * Math.cos(e) * 1400; }
    const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); scene.add(new THREE.Points(gg, starM)); }
  const moon = new THREE.Mesh(new THREE.SphereGeometry(30, 24, 16), new THREE.MeshBasicMaterial({ color: 0xfff6dc, fog: false })); moon.position.set(-500, 600, -1000); scene.add(moon);

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000), new THREE.MeshStandardMaterial({ map: snowTex(), roughness: 0.92 }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  // the square: swept cobbles in a circle in front of the tower
  const sq = new THREE.Mesh(new THREE.CircleGeometry(22, 48), new THREE.MeshStandardMaterial({ map: cobbleTex(), roughness: 0.85 })); sq.rotation.x = -Math.PI / 2; sq.position.set(0, 0.02, 4); sq.receiveShadow = true; scene.add(sq);
  const br = rng(17);
  for (let i = 0; i < 46; i++) { const a = i / 46 * Math.PI * 2; const m = new THREE.Mesh(geo('l4mound', () => new THREE.SphereGeometry(1, 14, 10)), mat(0xf6f9ff, { roughness: 0.9 }));
    m.scale.set(1.6 + br() * 1.5, 0.4 + br() * 0.4, 1 + br() * 0.6); m.position.set(Math.cos(a) * 23, 0, 4 + Math.sin(a) * 23); m.rotation.y = -a; if (Math.abs(Math.cos(a) * 23) < 6 && Math.sin(a) < 0) continue; scene.add(m); }

  S.fairy = []; S.winGlow = []; S.lampHeads = [];
  // ---------- the clock tower ----------
  const brick = new THREE.MeshStandardMaterial({ color: 0xb8664a, map: K.brickTex(), roughness: 0.85 });
  const stone = mat(0xe8dcc4, { roughness: 0.8 });
  const T0 = new THREE.Group(); T0.position.set(TW[0], 0, TW[1]); scene.add(T0);
  { const shaft = new THREE.Mesh(new THREE.BoxGeometry(TW_S, TW_H, TW_S), brick); shaft.position.y = TW_H / 2; shaft.castShadow = shaft.receiveShadow = true; T0.add(shaft);
    box(T0, TW_S + 1.2, 1.2, TW_S + 1.2, 0xe8dcc4, 0, 0.6, 0, { r: 0.08, material: stone });
    for (const y of [12, 20, TW_H - 0.4]) box(T0, TW_S + 0.8, 0.8, TW_S + 0.8, 0xe8dcc4, 0, y, 0, { r: 0.06, material: stone });
    // corner pilasters
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(T0, 1.0, TW_H, 1.0, 0xa85a40, sx * (TW_S / 2), TW_H / 2, sz * (TW_S / 2), { r: 0.05 });
    // the front: an arched door and two narrow windows (lit at night)
    S.frontLeaf = new THREE.Group(); S.frontLeaf.position.set(-1.6, 0, TW_S / 2 + 0.1); T0.add(S.frontLeaf);
    box(S.frontLeaf, 3.2, 5.8, 0.4, 0x5a3a24, 1.6, 2.9, 0, { r: 0.05 });
    for (const y of [1.2, 4.6]) box(S.frontLeaf, 3.3, 0.2, 0.12, 0x2a2420, 1.6, y, 0.22, { r: 0.03, matOpts: { metalness: 0.6, roughness: 0.4 } });
    box(T0, 3.0, 5.6, 0.2, 0xffc878, 0, 2.9, TW_S / 2 - 0.1, { r: 0.02, matOpts: { emissive: new THREE.Color(0xffb060), emissiveIntensity: 0.9 } });
    box(T0, 3.8, 0.6, 0.6, 0xe8dcc4, 0, 6.0, TW_S / 2 + 0.1, { r: 0.05, material: stone });
    S.towerWin = new THREE.MeshStandardMaterial({ color: 0x3a3040, emissive: new THREE.Color(0xffc878), emissiveIntensity: 0 });
    for (const y of [9, 16]) { const wn = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 2.6), S.towerWin); wn.position.set(0, y, TW_S / 2 + 0.03); T0.add(wn); box(T0, 1.8, 0.4, 0.5, 0xe8dcc4, 0, y - 1.5, TW_S / 2 + 0.1, { r: 0.04, material: stone }); }
    // the belfry: four arches on posts, a bell, a copper spire with a weathervane
    const by = TW_H + 0.4;
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(T0, 1.4, 6.2, 1.4, 0xe8dcc4, sx * 3.6, by + 3.1, sz * 3.6, { r: 0.06, material: stone });
    box(T0, TW_S + 1, 1.0, TW_S + 1, 0xe8dcc4, 0, by + 6.6, 0, { r: 0.06, material: stone });
    S.bell = new THREE.Group(); S.bell.position.set(0, by + 5.6, 0); T0.add(S.bell);
    { const bm = mat(0xd8a838, { roughness: 0.3, metalness: 0.85 });
      const pts = []; for (let k = 0; k <= 12; k++) { const u = k / 12; pts.push(new THREE.Vector2(0.4 + 1.6 * Math.pow(u, 2.2) + (u > 0.9 ? (u - 0.9) * 3 : 0), -u * 3.2)); }
      const bl = new THREE.Mesh(new THREE.LatheGeometry(pts, 24), bm); S.bell.add(bl);
      const cl = new THREE.Mesh(new THREE.SphereGeometry(0.35, 10, 8), mat(0x6a5a3a, { metalness: 0.6 })); cl.position.y = -3.0; S.bell.add(cl);
      box(S.bell, 0.4, 0.8, 0.4, 0x5a3a24, 0, 0.3, 0, { r: 0.05 }); }
    box(T0, 7.6, 0.4, 0.6, 0x5a3a24, 0, by + 6.0, 0, { r: 0.05 });
    const sp = new THREE.Mesh(new THREE.ConeGeometry(6.6, 9, 4), mat(0x4a9a86, { roughness: 0.55, metalness: 0.35, flatShading: true })); sp.rotation.y = Math.PI / 4; sp.position.y = by + 11.6; sp.castShadow = true; T0.add(sp);
    const vane = new THREE.Group(); vane.position.y = by + 16.5; T0.add(vane);
    box(vane, 0.12, 2.6, 0.12, 0x2a2420, 0, 0, 0, { r: 0.02 }); box(vane, 2.2, 0.12, 0.1, 0x2a2420, 0.4, 0.6, 0, { r: 0.02 });
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.3, 10, 8), mat(0xd8a838, { metalness: 0.8, roughness: 0.3 })); ball.position.y = 1.4; vane.add(ball);
    // the back door, chained and padlocked
    const bd = new THREE.Group(); bd.position.set(0, 0, -TW_S / 2 - 0.05); bd.rotation.y = Math.PI; T0.add(bd); S.backDoor = bd;
    S.backDoorLeaf = new THREE.Group(); S.backDoorLeaf.position.set(-1.4, 0, 0); bd.add(S.backDoorLeaf);
    box(S.backDoorLeaf, 2.8, 5.4, 0.3, 0x6a4630, 1.4, 2.7, 0.05, { r: 0.04 });
    for (const y of [1.0, 2.7, 4.4]) box(S.backDoorLeaf, 2.9, 0.22, 0.12, 0x2a2420, 1.4, y, 0.25, { r: 0.03, matOpts: { metalness: 0.6, roughness: 0.4 } });
    box(bd, 3.6, 0.5, 0.6, 0xe8dcc4, 0, 5.7, 0.1, { r: 0.04, material: stone });
    box(bd, 3.4, 0.5, 1.4, 0xf6f9ff, 0, 0.25, 0.8, { r: 0.2 });   // snow drifted against it
    { const lp = new THREE.Group(); lp.position.set(2.3, 4.6, 0.45); bd.add(lp); box(lp, 0.6, 0.9, 0.6, 0x2a2420, 0, 0, 0, { r: 0.05 }); const gl = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.6, 0.44), new THREE.MeshBasicMaterial({ color: 0xffd080 })); gl.position.z = 0.1; lp.add(gl); }
    S.backLamp = new THREE.PointLight(0xffb868, 0, 16, 1.5); S.backLamp.position.set(0, 4.8, 2.2); bd.add(S.backLamp);
    S.chain = new THREE.Group(); bd.add(S.chain);
    const chm = mat(0x8a8f98, { roughness: 0.35, metalness: 0.8 });
    for (let k = 0; k < 11; k++) { const l = new THREE.Mesh(geo('l4link', () => new THREE.TorusGeometry(0.16, 0.05, 6, 10)), chm); const u = k / 10; l.position.set(-1.3 + u * 2.6, 2.9 - Math.sin(u * Math.PI) * 0.45, 0.45); l.rotation.y = k % 2 ? Math.PI / 2 : 0; S.chain.add(l); }
    S.lock = new THREE.Group(); S.lock.position.set(0, 2.42, 0.5); bd.add(S.lock);
    box(S.lock, 0.7, 0.62, 0.3, 0xc89a3a, 0, 0, 0, { r: 0.08, matOpts: { metalness: 0.8, roughness: 0.3 } });
    S.shackle = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.06, 6, 14, Math.PI), chm); S.shackle.position.set(0, 0.3, 0); S.lock.add(S.shackle);
    const kh = new THREE.Mesh(new THREE.CircleGeometry(0.07, 10), mat(0x1a1a1e)); kh.position.set(0, -0.05, 0.16); S.lock.add(kh);
  }
  // the four clock faces (lit from behind at night) and their hands
  S.faceMats = []; S.hands = [];
  const dialT = dialTex();
  for (const [ry, dx, dz] of [[0, 0, 1], [Math.PI / 2, 1, 0], [-Math.PI / 2, -1, 0], [Math.PI, 0, -1]]) {
    const g = new THREE.Group(); g.position.set(TW[0] + dx * (TW_S / 2 + 0.05), CY, TW[1] + dz * (TW_S / 2 + 0.05)); g.rotation.y = ry; scene.add(g);
    const surround = new THREE.Mesh(new THREE.CylinderGeometry(CR + 0.55, CR + 0.55, 0.5, 40), stone); surround.rotation.x = Math.PI / 2; surround.position.z = 0.05; g.add(surround);
    const fm = new THREE.MeshStandardMaterial({ map: dialT, roughness: 0.5, emissive: new THREE.Color(0xfff0c8), emissiveMap: dialT, emissiveIntensity: 0.05 }); S.faceMats.push(fm);
    const f = new THREE.Mesh(new THREE.CircleGeometry(CR, 48), fm); f.position.z = 0.32; g.add(f);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(CR + 0.05, 0.16, 8, 48), mat(0x2a2420, { metalness: 0.6, roughness: 0.4 })); rim.position.z = 0.34; g.add(rim);
    const hh = hand(g, CR * 0.55, 0.5); hh.position.z = 0.36; const mh = hand(g, CR * 0.86, 0.36); mh.position.z = 0.5;
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.3, 14), mat(0xd8a838, { metalness: 0.8, roughness: 0.3 })); cap.rotation.x = Math.PI / 2; cap.position.z = 0.65; g.add(cap);
    S.hands.push({ hh, mh });
    if (dz === 1) S.face = g;
  }
  S.faceLight = new THREE.PointLight(0xffe0a8, 0, 22, 1.6); S.faceLight.position.set(TW[0], CY, TW[1] + TW_S / 2 + 2.5); scene.add(S.faceLight);
  S.time = { h: 3, m: 14 };
  S.setTime = (h, m) => {   // h in hours (0-12), m in minutes (0-60); the inside setting hand follows the minute hand
    S.time = { h, m };
    const mh = m / 60, hh = ((h % 12) + m / 60) / 12;
    for (const { hh: H_, mh: M_ } of S.hands) { M_.rotation.z = -mh * Math.PI * 2; H_.rotation.z = -hh * Math.PI * 2; }
    if (S.inHand) { S.inHand.rotation.z = mh * Math.PI * 2; S.inHour.rotation.z = hh * Math.PI * 2; }
  };

  // ---------- the square: shops, houses, lamps, the tree, string lights, the banner ----------
  K.shop(scene, { x: -24, z: -10, ry: Math.PI / 2.6, W: 16, H: 14, D: 12, wall: 0xf0dcc0, awning: [0x8a5a2a, 0xf4efe2], sign: 'BAKERY', signBg: '#8a5a2a', signFg: '#f4efe2' });
  K.shop(scene, { x: 24, z: -10, ry: -Math.PI / 2.6, W: 16, H: 14, D: 12, wall: 0xc8e0f0, awning: [0x2f5d8a, 0xf4efe2], sign: 'TOYS', signBg: '#2f5d8a', signFg: '#ffd34d' });
  for (const [x, z, ry, wall, door] of [[-34, 10, Math.PI / 2, 0xe8c8c8, 0x2f6b3a], [34, 10, -Math.PI / 2, 0xf6e0b0, 0x8a1f2a], [-28, 30, Math.PI * 0.8, 0xd8c8f0, 0x2f5d8a], [28, 30, -Math.PI * 0.8, 0xc8e8c8, 0xd94a3d], [-16, -30, 0, 0xf0d0b0, 0x2f5d8a], [16, -30, 0, 0xe0e8f6, 0xd94a3d]])
    house(scene, { x, z, ry, wall, door, glow: S.winGlow });
  const LAMPS = [[-14, 8], [14, 8], [-9, 20], [9, 20], [-18, -4], [18, -4]];
  for (const [x, z] of LAMPS) S.lampHeads.push(K.lampPost(scene, x, z));
  S.lampLights = [[-14, 8], [14, 8], [0, 22]].map(([x, z]) => { const l = new THREE.PointLight(0xffc070, 0, 34, 1.4); l.position.set(x, 11, z); scene.add(l); return l; });
  // string lights from the tower to the lamps, and around
  for (const [x, z] of LAMPS) fairyLights(scene, [TW[0] + Math.sign(x) * 3, 18, TW[1] + 4.6], [x, 12.6, z], 18, S.fairy, 1.4, (x * 7 + z) & 3);
  fairyLights(scene, [-14, 12.6, 8], [-9, 12.6, 20], 10, S.fairy, 0.6, 1); fairyLights(scene, [14, 12.6, 8], [9, 12.6, 20], 10, S.fairy, 0.6, 2);
  // the banner between two lamps at the front of the square
  { const bm = new THREE.MeshStandardMaterial({ map: bannerTex(), roughness: 0.7, emissive: new THREE.Color(0xffffff), emissiveMap: null, emissiveIntensity: 0, side: THREE.DoubleSide });
    S.bannerMat = bm; const b = new THREE.Mesh(new THREE.PlaneGeometry(8.4, 1.32), bm); S.banner = b; b.position.set(TW[0], 13.7, TW[1] + TW_S / 2 + 0.5); scene.add(b); }
  for (const [x, z, s] of [[-40, -22, 1.2], [40, -22, 1.1], [-46, 26, 1.0], [46, 24, 1.3], [-10, -40, 1.0], [12, -42, 1.2], [-52, 0, 1.1], [52, 2, 1.0]]) snowyPine(scene, x, z, s);
  for (const [x, z, ry] of [[-11, -2, Math.PI / 2], [11, -2, -Math.PI / 2]]) K.bench(scene, x, z, ry, 0x9a6a43);
  for (const [x, y, z, c] of [[-14.6, 15.0, 8.4, 0xd9303d], [-13.4, 15.6, 7.7, 0xffd34d], [14.6, 15.0, 8.4, 0x2f8fd6], [13.4, 15.6, 7.7, 0x3ecf8e]]) K.balloon(scene, x, y, z, c, 0.6);
  K.mountains(scene, { r0: 700, r1: 950, n: 26 });

  // falling snow, instanced, in a box around a point
  const flakeM = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85 });
  const NF = 1100, flakes = new THREE.InstancedMesh(geo('l4flake', () => new THREE.SphereGeometry(0.07, 6, 4)), flakeM, NF);
  flakes.frustumCulled = false; scene.add(flakes);
  const fr = rng(31), fb = Array.from({ length: NF }, () => [fr(), fr(), fr(), fr()]);
  const M4 = new THREE.Matrix4();
  let SNOW = null;
  S.snowfall = (c, T, size = [40, 24, 40], on = true) => { flakes.visible = !!on; SNOW = on ? { c, T, size } : null; };
  S.snowLayout = (C) => {
    if (!SNOW) return;
    const { c, T, size } = SNOW, cp = C.position;
    fb.forEach(([a, b, d, ph], i) => {
      const y = ((b - T * (0.04 + ph * 0.035)) % 1 + 1) % 1;
      const x = c[0] + (a - 0.5) * size[0] + Math.sin(T * 0.7 + ph * 9) * 0.6, yy = c[1] + (y - 0.15) * size[1], z = c[2] + (d - 0.5) * size[2];
      const near = (x - cp.x) ** 2 + (yy - cp.y) ** 2 + (z - cp.z) ** 2 < 18.0;
      const inTower = Math.abs(x - TW[0]) < TW_S / 2 + 0.3 && Math.abs(z - TW[1]) < TW_S / 2 + 0.3 && yy < TW_H + 8;
      M4.makeTranslation(x, near || inTower ? -200 : yy, z);
      flakes.setMatrixAt(i, M4);
    });
    flakes.instanceMatrix.needsUpdate = true;
  };

  // fireworks: bursts of glowing sparks over the square (each: a time, a place, a colour)
  const NB = 12, NP = 90;
  const spark = new THREE.InstancedMesh(geo('l4spark', () => new THREE.SphereGeometry(0.42, 6, 4)), new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false, toneMapped: false }), NB * NP);
  spark.frustumCulled = false; scene.add(spark);
  const BC = [0xff5060, 0xffd040, 0x50c0ff, 0x70ff90, 0xff80e0, 0xffffff];
  const pr = rng(77); const dirs = Array.from({ length: NP }, () => { const u = pr() * 2 - 1, a = pr() * Math.PI * 2, s = Math.sqrt(1 - u * u); return new THREE.Vector3(Math.cos(a) * s, u, Math.sin(a) * s).multiplyScalar(0.75 + pr() * 0.35); });
  const col = new THREE.Color();
  for (let b = 0; b < NB; b++) for (let k = 0; k < NP; k++) { col.setHex(BC[(b + (k % 7 === 0 ? 2 : 0)) % BC.length]).multiplyScalar(2.2); spark.setColorAt(b * NP + k, col); }
  S.fwLight = new THREE.PointLight(0xffd8a0, 0, 160, 1.2); scene.add(S.fwLight);
  S.fireworks = (T, t0, on = true, place = [0, 0, 4]) => {
    spark.visible = on; S.fwLight.intensity = 0; if (!on) return;
    let best = 0;
    for (let b = 0; b < NB; b++) {
      const bt = t0 + b * 0.42 + (b % 3) * 0.13, age = T - bt;
      const cx = place[0] + ((b * 37) % 11 - 5) * 4.2, cy = 34 + ((b * 13) % 7) * 3.4, cz = place[2] - 24 - ((b * 5) % 4) * 6;
      const R = 7 + (b % 3) * 2.5;
      for (let k = 0; k < NP; k++) {
        const i = b * NP + k;
        if (age < 0 || age > 2.2) { M4.makeScale(0.0001, 0.0001, 0.0001); spark.setMatrixAt(i, M4); continue; }
        const e = 1 - Math.exp(-age * 3.2), d = dirs[k];
        const s = (1 - age / 2.2) * (k % 5 === 0 ? 1.5 : 1);
        M4.makeScale(s, s, s); M4.setPosition(cx + d.x * R * e, cy + d.y * R * e - age * age * 1.6, cz + d.z * R * e);
        spark.setMatrixAt(i, M4);
      }
      if (age > 0 && age < 1.2) { const k = (1 - age / 1.2) ** 2; if (k > best) { best = k; S.fwLight.position.set(cx, cy, cz); S.fwLight.color.setHex(BC[b % BC.length]); } }
    }
    S.fwLight.intensity = 900 * best;
    spark.instanceMatrix.needsUpdate = true;
  };

  // ---------- the spiral stairs (inside the tower) ----------
  { const g = new THREE.Group(); g.position.set(STAIRS[0], 0, STAIRS[1]); scene.add(g); S.stairsG = g;
    const wallM = new THREE.MeshStandardMaterial({ color: 0xb87a5a, map: K.brickTex(), roughness: 0.9, side: THREE.BackSide });
    const sh = new THREE.Mesh(new THREE.CylinderGeometry(5.6, 5.6, 70, 28, 1, true), wallM); sh.position.y = 33; g.add(sh);
    const stepM = mat(0x8a5a3a, { roughness: 0.8 }), nose = mat(0x6a4228, { roughness: 0.8 });
    for (let k = 0; k < 150; k++) {
      const a = k * STEP_A, y = k * STEP_H;
      const st = new THREE.Group(); st.position.set(0, y, 0); st.rotation.y = -a; g.add(st);
      const m = new THREE.Mesh(geo('l4step', () => { const s = new THREE.Shape(); s.moveTo(2.2, -0.62); s.lineTo(5.6, -1.4); s.lineTo(5.6, 1.4); s.lineTo(2.2, 0.62); s.lineTo(2.2, -0.62); return new THREE.ExtrudeGeometry(s, { depth: 0.3, bevelEnabled: false }); }), stepM);
      m.rotation.x = -Math.PI / 2; m.position.y = -0.3; m.castShadow = m.receiveShadow = true; st.add(m);
      box(st, 3.4, 0.08, 0.12, 0, 3.9, 0.02, 1.2, { r: 0.02, material: nose });
      box(st, 0.12, 2.2, 0.12, 0x5a3a24, 2.32, 1.1, 0, { r: 0.02 });   // the inner banister's spindle
      if (k % 9 === 4) {   // a lantern on the wall and a slit window, every half turn
        const lp = new THREE.Group(); lp.position.set(5.3, 2.6, 0); st.add(lp);
        box(lp, 0.5, 0.7, 0.5, 0x2a2420, 0, 0, 0, { r: 0.05 });
        const gl = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.46, 0.36), new THREE.MeshBasicMaterial({ color: 0xffd080 })); lp.add(gl);
        if (k % 18 === 4) { const l = new THREE.PointLight(0xffb060, 40, 16, 1.6); l.position.set(4.6, 2.6, 0); st.add(l); }
        else { const wn = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 1.8), new THREE.MeshBasicMaterial({ color: 0x5a78c8 })); wn.position.set(5.55, 3.2, 0.9); wn.rotation.y = -Math.PI / 2; st.add(wn); }
      }
    }
    // a rope handrail on the wall
    const pts = []; for (let k = 0; k <= 150; k += 2) pts.push(new THREE.Vector3(Math.cos(k * STEP_A) * 5.35, k * STEP_H + 2.0, Math.sin(k * STEP_A) * 5.35));
    g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 400, 0.09, 6), mat(0xc8a060, { roughness: 0.8 })));
    const pin = []; for (let k = 0; k <= 150; k += 1) pin.push(new THREE.Vector3(Math.cos(k * STEP_A) * 2.32, k * STEP_H + 2.2, Math.sin(k * STEP_A) * 2.32));
    g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pin), 600, 0.12, 6), mat(0x6a4228, { roughness: 0.6 })));
    S.stairFill = new THREE.PointLight(0xffc890, 0, 22, 1.4); g.add(S.stairFill);
  }
  // a point on the stairs: step k (fractional), a little in from the walking radius
  S.stairAt = (k, r = STEP_R) => { const a = k * STEP_A, f = k - Math.floor(k); const y = (Math.floor(k) + f * f * (3 - 2 * f)) * STEP_H; return new THREE.Vector3(STAIRS[0] + Math.cos(a) * r, y, STAIRS[1] + Math.sin(a) * r); };
  S.stairFace = (k, down = false) => { const a = k * STEP_A; return Math.atan2(-Math.sin(a), Math.cos(a)) + (down ? Math.PI : 0); };

  // ---------- the clock room (behind the front face, at the top) ----------
  { const g = new THREE.Group(); g.position.set(ROOM[0], 0, ROOM[1]); scene.add(g); S.roomG = g;
    const W = RF * 2;
    const wm = new THREE.MeshStandardMaterial({ color: 0xb87a5a, map: K.brickTex(), roughness: 0.9 });
    for (const [x, z, ry] of [[0, -RF, 0], [-RF, 0, Math.PI / 2], [RF, 0, -Math.PI / 2]]) { const w = new THREE.Mesh(new THREE.PlaneGeometry(W, 12), wm); w.position.set(x, 6, z); w.rotation.y = ry; w.receiveShadow = true; g.add(w); }
    // the face wall: brick around a round hole, the glowing glass dial seen from behind
    { const s = new THREE.Shape(); s.moveTo(-RF, 0); s.lineTo(RF, 0); s.lineTo(RF, 12); s.lineTo(-RF, 12); s.lineTo(-RF, 0);
      const hole = new THREE.Path(); hole.absarc(0, RFY, RFR + 0.1, 0, Math.PI * 2, true); s.holes.push(hole);
      const fw = new THREE.Mesh(new THREE.ShapeGeometry(s, 48), wm); fw.position.z = RF; fw.rotation.y = Math.PI; g.add(fw); }
    S.inFaceMat = new THREE.MeshStandardMaterial({ map: dialTex(true, true), emissive: new THREE.Color(0xffffff), emissiveMap: dialTex(true, true), emissiveIntensity: 0.3, roughness: 0.6, side: THREE.DoubleSide });
    const dial = new THREE.Mesh(new THREE.CircleGeometry(RFR, 64), S.inFaceMat); dial.position.set(0, RFY, RF - 0.05); dial.rotation.y = Math.PI; g.add(dial);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(RFR + 0.12, 0.2, 8, 60), mat(0x3a2a20, { metalness: 0.5, roughness: 0.5 })); ring.position.set(0, RFY, RF - 0.15); g.add(ring);
    // iron spokes of the dial frame
    for (let k = 0; k < 4; k++) { const b = box(g, 0.14, RFR * 2, 0.1, 0x3a2a20, 0, RFY, RF - 0.12, { r: 0.02 }); b.rotation.z = k * Math.PI / 4; }
    // the big setting hands, inside (mirrored: they turn the other way, seen from in here)
    const piv = new THREE.Group(); piv.position.set(0, RFY, RF - 0.8); piv.rotation.y = Math.PI; g.add(piv);
    S.inHour = hand(piv, RFR * 0.55, 0.62, 0x1a1614, 0.16); S.inHour.position.z = -0.1;
    S.inHand = hand(piv, RFR * 0.86, 0.46, 0x1a1614, 0.16); S.inHand.position.z = -0.4;
    { const arb = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 2.6, 12), mat(0xc89a3a, { metalness: 0.8, roughness: 0.3 })); arb.rotation.x = Math.PI / 2; arb.position.set(0, RFY, RF - 1.6); g.add(arb); }
    // the floor (boards), a ceiling of beams
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(W, W), new THREE.MeshStandardMaterial({ map: K.woodTex(), roughness: 0.8 })); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; g.add(fl);
    for (let k = -2; k <= 2; k++) box(g, W, 0.6, 0.7, 0x5a3a24, 0, 11.7, k * 2.8, { r: 0.04 });
    const ce = new THREE.Mesh(new THREE.PlaneGeometry(W, W), mat(0x3a2a20)); ce.rotation.x = Math.PI / 2; ce.position.y = 12; g.add(ce);
    // the movement: a big iron frame with brass gears, turning; the drive shaft to the hands; the pendulum
    S.gears = [];
    const fr_ = new THREE.Group(); fr_.position.set(-5.6, 0, -0.6); fr_.rotation.y = Math.PI / 2; g.add(fr_);
    for (const sx of [-2.6, 2.6]) box(fr_, 0.35, 7.5, 0.35, 0x2a2420, sx, 3.75, 0, { r: 0.04 });
    box(fr_, 5.6, 0.35, 0.35, 0x2a2420, 0, 7.4, 0, { r: 0.04 }); box(fr_, 5.6, 0.35, 1.6, 0x2a2420, 0, 0.3, 0, { r: 0.04 });
    for (const [x, y, r, n, sp] of [[-1.0, 5.2, 1.6, 24, 0.25], [1.25, 4.3, 0.95, 14, -0.42], [1.4, 6.3, 0.6, 10, 0.66], [-0.6, 2.4, 1.1, 16, -0.36]]) {
      const ge = gear(fr_, r, n, n % 2 ? 0xc89a3a : 0xd8b050); ge.position.set(x, y, 0.3); S.gears.push([ge, sp]); }
    S.pend = new THREE.Group(); S.pend.position.set(-4.8, 7.2, -5.2); g.add(S.pend);
    { const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 6.4, 6), mat(0x8a8f98, { metalness: 0.8 })); rod.position.y = -3.2; S.pend.add(rod);
      const bob = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 0.22, 24), mat(0xd8a838, { metalness: 0.85, roughness: 0.25 })); bob.rotation.x = Math.PI / 2; bob.position.y = -6.4; S.pend.add(bob); }
    box(g, 4, 0.2, 1.2, 0x2a2420, -4.8, 0.11, -5.2, { r: 0.02 });   // the slot it swings over
    // Mrs. Hale's corner: her chair with a blanket, a little table with a teacup and her lantern, Arthur's photo
    const chairG = new THREE.Group(); chairG.position.set(3.6, 0, 1.0); chairG.rotation.y = -Math.PI / 2.3; g.add(chairG); S.chairG = chairG;
    box(chairG, 2.6, 0.5, 2.4, 0x8a3a3a, 0, 1.7, 0, { r: 0.15 }); box(chairG, 2.6, 3.0, 0.5, 0x8a3a3a, 0, 3.1, -1.05, { r: 0.15 });
    for (const sx of [-1.2, 1.2]) box(chairG, 0.45, 1.0, 2.4, 0x7a2e2e, sx, 2.3, 0, { r: 0.12 });
    for (const sx of [-1.0, 1.0]) for (const sz of [-0.9, 0.9]) box(chairG, 0.3, 1.45, 0.3, 0x5a3a24, sx, 0.72, sz, { r: 0.05 });
    box(chairG, 2.2, 0.25, 1.6, 0xe8c070, 0.1, 2.05, 0.2, { r: 0.1 });   // the folded blanket
    const tb = new THREE.Group(); tb.position.set(5.3, 0, -1.6); g.add(tb);
    box(tb, 1.6, 0.18, 1.6, 0x6a4630, 0, 2.6, 0, { r: 0.05 }); box(tb, 0.25, 2.6, 0.25, 0x5a3a24, 0, 1.3, 0, { r: 0.04 }); box(tb, 1.0, 0.18, 1.0, 0x5a3a24, 0, 0.09, 0, { r: 0.04 });
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.17, 0.35, 12), mat(0xf4efe2)); cup.position.set(-0.35, 2.87, 0.3); tb.add(cup);
    S.lantern = new THREE.Group(); S.lantern.position.set(0.3, 2.7, -0.2); tb.add(S.lantern);
    box(S.lantern, 0.6, 0.12, 0.6, 0x2a2420, 0, 0.06, 0, { r: 0.03 }); box(S.lantern, 0.6, 0.12, 0.6, 0x2a2420, 0, 1.0, 0, { r: 0.03 });
    { const gl = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.8, 0.46), new THREE.MeshBasicMaterial({ color: 0xffd080 })); gl.position.y = 0.53; S.lantern.add(gl);
      const hd = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.03, 6, 12, Math.PI), mat(0x2a2420)); hd.position.y = 1.08; S.lantern.add(hd); }
    S.lanternLight = new THREE.PointLight(0xffb060, 16, 14, 1.6); S.lanternLight.position.set(5.6, 3.6, -1.8); g.add(S.lanternLight);
    { const ph = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.9), new THREE.MeshStandardMaterial({ map: photoTex(), roughness: 0.6 }));
      box(g, 1.8, 2.2, 0.12, 0x8a5a3a, RF - 0.08, 6.2, -2.4, { r: 0.04 }).rotation.y = -Math.PI / 2; ph.position.set(RF - 0.16, 6.2, -2.4); ph.rotation.y = -Math.PI / 2; g.add(ph); S.photo = ph; }
    // a small side window looking down on the square (moonlit)
    { const wn = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 2.2), new THREE.MeshBasicMaterial({ color: 0x2a3a6a })); wn.position.set(RF - 0.05, 3.5, 3.6); wn.rotation.y = -Math.PI / 2; g.add(wn);
      box(g, 0.4, 0.25, 2.2, 0xe8dcc4, RF - 0.2, 2.3, 3.6, { r: 0.04 }); box(g, 0.3, 0.2, 2.2, 0xe8dcc4, RF - 0.15, 4.7, 3.6, { r: 0.04 });
      for (const dz of [-0.9, 0.9]) box(g, 0.3, 2.6, 0.2, 0xe8dcc4, RF - 0.15, 3.5, 3.6 + dz, { r: 0.04 }); }
    // the top of the stairs: a hole in the floor with a rail
    box(g, 3.2, 0.06, 3.2, 0x1a1210, -4.2, 0.03, 4.2, { r: 0.01, cast: false });
    for (const [x, z, w, d] of [[-4.2, 2.5, 3.4, 0.2], [-2.5, 4.2, 0.2, 3.4]]) box(g, w, 0.2, d, 0x5a3a24, x, 2.6, z, { r: 0.03 });
    for (const [x, z] of [[-5.8, 2.5], [-2.5, 2.5], [-2.5, 5.8]]) box(g, 0.2, 2.6, 0.2, 0x5a3a24, x, 1.3, z, { r: 0.03 });
    // the dial's glow lights the room; a cool fill from the window
    S.dialLight = new THREE.PointLight(0xffe6b8, 40, 30, 1.4); S.dialLight.position.set(0, RFY, RF - 2.2); g.add(S.dialLight);
    S.roomFill = new THREE.PointLight(0x8aa0e0, 22, 30, 1.2); S.roomFill.position.set(0, 9, -3); g.add(S.roomFill);
    S.dustM = new THREE.PointsMaterial({ color: 0xffeacc, size: 0.06, transparent: true, opacity: 0.55 });
    { const r = rng(9), n = 500, pos = new Float32Array(n * 3); for (let i = 0; i < n; i++) { pos[i * 3] = (r() - 0.5) * 12; pos[i * 3 + 1] = r() * 11; pos[i * 3 + 2] = (r() - 0.5) * 12; }
      const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); S.dust = new THREE.Points(gg, S.dustM); g.add(S.dust); }
  }
  S.stool = new THREE.Group(); scene.add(S.stool);
  box(S.stool, 2.2, 0.3, 2.2, 0x8a5a3a, 0, 1.25, 0, { r: 0.06 }); for (const sx of [-0.85, 0.85]) for (const sz of [-0.85, 0.85]) box(S.stool, 0.25, 1.2, 0.25, 0x6a4228, sx, 0.6, sz, { r: 0.04 });
  S.roomAt = (x, z) => [ROOM[0] + x, ROOM[1] + z];
  S.tickRoom = (T) => { for (const [ge, sp] of S.gears) ge.rotation.z = T * sp; S.pend.rotation.z = Math.sin(T * Math.PI * 0.9) * 0.22; S.dust.rotation.y = T * 0.02; S.dust.position.y = Math.sin(T * 0.3) * 0.2; };

  // ---------- people ----------
  const mk = (k, look) => { const c = new Character(look); c.root.visible = false; scene.add(c.root); S.chars[k] = c; return c; };
  S.leo = mk('leo', LOOK.leo); S.hale = mk('hale', LOOK.hale); S.arthur = mk('arthur', LOOK.arthur);
  S.fix = [mk('fix1', LOOK.fix1), mk('fix2', LOOK.fix2), mk('fix3', LOOK.fix3)];
  S.kidA = mk('kidA', LOOK.kidA); S.kidB = mk('kidB', LOOK.kidB);
  S.crowd = CROWD.map((l, i) => mk('crowd' + i, l));
  // Mrs. Hale: a shawl, a long skirt and her cane; Leo's scarf; scarves for the crowd
  box(S.hale.torso, 2.5, 0.5, 1.4, 0xe8c070, 0, 1.95, 0, { r: 0.18 });
  { const sk = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.5, 1.6, 16), mat(0x5a3a6a, { roughness: 0.9 })); sk.position.y = 1.75; S.hale.body.add(sk); }
  S.cane = new THREE.Group(); scene.add(S.cane);
  { const cm = mat(0x5a3a24, { roughness: 0.5 }); const st = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 4.2, 8), cm); st.position.y = -2.1; S.cane.add(st);
    const hk = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.09, 6, 14, Math.PI), cm); hk.position.set(0.32, 0, 0); S.cane.add(hk);
    const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.25, 8), mat(0x1a1a1e)); tip.position.y = -4.2; S.cane.add(tip); }
  // the cane in a hand, pointing along dir (a world direction); held at the crook
  S.caneAt = (p, dir, len = 4.2) => { S.cane.visible = true; S.cane.position.copy(p); S.cane.scale.set(1, len / 4.2, 1); S.cane.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), dir.clone().normalize()); };
  // the tip of the inside setting hand, in world space
  S.inTip = (f = 0.86) => { S.inHand.updateMatrixWorld(true); return S.inHand.localToWorld(new THREE.Vector3(0, RFR * f, 0.08)); };
  for (const c of [S.leo, ...S.crowd, S.kidA, S.kidB]) box(c.torso, 2.25, 0.42, 1.25, c === S.leo ? 0xd9303d : [0xf4efe2, 0xd9303d, 0x2f8fd6, 0x3ecf8e][c.root.id % 4], 0, 2.02, 0, { r: 0.14 });
  // the fixers' toolboxes and a ladder
  S.toolbox = [0, 1, 2].map((i) => { const g = new THREE.Group(); scene.add(g); box(g, 1.3, 0.7, 0.6, [0xd9303d, 0x2f5d8a, 0x3a8a4a][i], 0, 0, 0, { r: 0.06 }); const h = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.05, 6, 12, Math.PI), mat(0x2a2a2a)); h.position.y = 0.35; g.add(h); return g; });
  S.ladder = new THREE.Group(); scene.add(S.ladder);
  for (const sx of [-0.7, 0.7]) box(S.ladder, 0.18, 22, 0.18, 0xc8a060, sx, 11, 0, { r: 0.03 });
  for (let k = 0; k < 28; k++) box(S.ladder, 1.4, 0.12, 0.14, 0xc8a060, 0, 0.6 + k * 0.78, 0, { r: 0.02 });
  S.burst = K.sparkle(scene, 0xfff1b0);

  S.mode = (m) => {
    skyM.map = SKY[m]; skyM.needsUpdate = true;
    const night = m === 'night', dusk = m === 'dusk';
    scene.fog.color.setHex({ day: 0xdfe7f2, dusk: 0x6a6a98, night: 0x1a2440 }[m]); scene.fog.near = night ? 70 : 90; scene.fog.far = night ? 320 : 520;
    S.sun.intensity = { day: 1.9, dusk: 0.9, night: 0.6 }[m];
    S.sun.color.setHex({ day: 0xf4f6fa, dusk: 0xffb890, night: 0x8fa4e0 }[m]);
    S.hemi.intensity = { day: 1.5, dusk: 1.0, night: 0.9 }[m];
    S.hemi.color.setHex({ day: 0xe8f0ff, dusk: 0x8a90d0, night: 0x5a6aa8 }[m]);
    S.hemi.groundColor.setHex({ day: 0xb8c4d8, dusk: 0x5a5070, night: 0x2a3050 }[m]);
    flakeM.color.setHex(night ? 0xa8b4cc : 0xffffff);
    starM.opacity = night ? 0.9 : dusk ? 0.3 : 0; moon.visible = night || dusk;
    S.lampLights.forEach((l) => { l.intensity = night ? 70 : dusk ? 30 : 0; });
    S.lampHeads.forEach((h) => { h.emissiveIntensity = night ? 1.4 : dusk ? 0.9 : 0; });
    S.fairy.forEach((f) => { f.emissiveIntensity = night ? 1.6 : dusk ? 1.0 : 0.25; });
    S.winGlow.forEach((g_) => { g_.emissiveIntensity = night ? 1.1 : dusk ? 0.8 : 0; g_.color.setHex(night || dusk ? 0x3a3040 : 0x8fa8c8); });
    S.faceMats.forEach((f) => { f.emissiveIntensity = night ? 0.48 : dusk ? 0.38 : 0.05; });
    S.faceLight.intensity = night ? 22 : dusk ? 14 : 0;
    S.backLamp.intensity = night ? 30 : dusk ? 26 : 0;
    S.banner.visible = night;
    S.towerWin.emissiveIntensity = night ? 0.9 : dusk ? 0.6 : 0;
    S.bannerMat.emissiveIntensity = 0;
  };
  S.put = (c, x, z, ry, pose = {}, face = 'neutral', y = 0) => { c.root.visible = true; c.at(x, y, z, ry); c.pose(pose); if (face) c.setFace(face); return c; };
  S.hand = (c, right = true) => { c.root.updateMatrixWorld(true); const v = new THREE.Vector3(0, -1.85, 0.12); (right ? c.shR : c.shL).localToWorld(v); return v; };
  S.reset = (m = 'day') => {
    for (const c of Object.values(S.chars)) c.root.visible = false;
    S.cane.visible = false; S.cane.scale.set(1, 1, 1); S.ladder.visible = false; S.stool.visible = false; S.frontLeaf.rotation.y = 0; S.toolbox.forEach((t) => { t.visible = false; });
    S.lock.position.set(0, 2.42, 0.5); S.lock.rotation.set(0, 0, 0); S.shackle.position.set(0, 0.3, 0); S.chain.visible = true; S.backDoorLeaf.rotation.y = 0;
    S.bell.rotation.set(0, 0, 0); S.burst([0, 0, 0], 1, 0); S.snowfall(null, 0, null, false); S.fireworks(0, 0, false);
    S.stairFill.intensity = 0; S.setTime(3, 14);
    S.mode(m);
  };
  S.reset('day');
  return S;
}
