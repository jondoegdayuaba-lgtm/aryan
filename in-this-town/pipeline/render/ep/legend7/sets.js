// Sets for "Town Legends #7: The Kite That Flies at Four" (a bright winter-afternoon legend).
// One valley, running along z. The town on the valley floor (the main street, cottages, shops, the town hall with
// its clock tower, its flagpole and a weathervane), the park, the creek with its stepping stones, the old water tower,
// and Hill Street climbing the west ridge to the very last house: Mr. Odell's little blue house, with a real room
// inside (his armchair by the open window, the fishing rod and reel, the big electric fan, the curtains blowing out,
// the photo, the wall clock, the cat). Across the valley, up on the east ridge, his granddaughter's house and garden.
// The yellow kite, the little red one and (at the end) a whole sky of kites, on fat-line strings that stay a few
// pixels wide at any distance. Moods: gold (the afternoon), rain, late (pink-gold). Also: a little classroom.
import * as THREE from 'three';
import { Line2 } from 'three/addons/lines/Line2.js';
import { LineGeometry } from 'three/addons/lines/LineGeometry.js';
import { LineMaterial } from 'three/addons/lines/LineMaterial.js';
import { box, mat, canvasTex, rng, clamp, lerp, smooth, glowSprite } from '/src/lib.js';
import { Character } from '/src/char.js';
import { Pet } from '/src/animals.js';
import * as K from '/src/kit.js';

export const WH = 40, EH = 44;                       // the west ridge (Hill Street) and the east ridge
export const G = (x) => WH * smooth(-200, -320, x) + EH * smooth(280, 400, x);
export const slope = (x) => G(x + 0.5) - G(x - 0.5);
export const OX = -334;                              // the front wall of Mr. Odell's house (it faces +x, down Hill Street)
export const OD = 16;                                // its depth (the back wall at x = OX - OD)
export const FL = 0.6;                               // his floor, above WH
export const DOORZ = -5, WINZ = 4.5;                 // his front door and his window (centre z)
export const SILL = 3.4, WTOP = 8.0, WINW = 5.0;     // the window opening (above his floor)
export const CHAIR = [OX - 6.2, 4.4];                // his armchair (faces +x, the window)
export const FAN = [OX - 2.4, 6.6];                  // the big fan (faces +x, blowing out of the window)
export const WP = [OX + 0.4, WH + FL + 7.3, WINZ - 0.6];   // where the string leaves the window
export const TOWER = [-140, -18];                    // the old water tower
export const CREEK = -80;                            // the creek runs along z at x = CREEK (10 wide)
export const STONES = [-83.8, -80.9, -78.0, -75.4];  // stepping stones across it (at z = 4)
export const HALL = [150, -24];                      // the town hall's front (it faces +z); its clock tower above
export const FLAG = [134, -17];                      // the flagpole in front of it
export const KY = [96, 86, 6];                       // where the yellow kite flies
export const KR = [109.5, 83.5, 3];                     // where the red kite flies, at the end, beside it
export const GD = 404;                               // the granddaughter's house (front wall at x = GD, faces -x)
export const GDY = [384, -2];                        // her garden, where she flies the red kite
export const RES = [1080, 1920];

const LOOK = {
  nora: { roblox: true, skin: 0xc68a5e, hair: 0x2a1c14, hairStyle: 'ponytail', shirt: 0xffffff, jacket: 0x2f8fd6, pants: 0x34405e, jeans: true,
    sneakers: 0xffd34d, sole: 0xffffff, hat: 'beanie', hatColor: 0xffd34d, scale: 0.72 },
  odell: { roblox: true, skin: 0xe0b08a, hair: 0xe8e8ec, hairStyle: 'short', mustache: 0xe8e8ec, glasses: true, shirt: 0xf4efe2, jacket: 0x9a6a43,
    buttons: 0xf4efe2, pants: 0x5a5a66, shoes: 0x2a1c14, scale: 0.95 },
  gd: { roblox: true, skin: 0xe8b48a, hair: 0xd8a050, hairStyle: 'pigtails', shirt: 0xffffff, jacket: 0xd9303d, pants: 0x3a2f45, sneakers: 0xff6f91,
    sole: 0xffffff, scale: 0.62 },
};
const CROWD = [
  { skin: 0xf3c9a2, hair: 0x7a3e1e, hairStyle: 'long', shirt: 0xf4efe2, jacket: 0xd94a3d, pants: 0x3a2f45, shoes: 0x2a1c14, scale: 0.96 },
  { skin: 0xc68a5e, hair: 0x2a1c14, hairStyle: 'short', shirt: 0xf4efe2, jacket: 0x2f5d8a, pants: 0x2e2e38, shoes: 0x1e1e22, glasses: true, scale: 1.0 },
  { skin: 0x8a5a3a, hair: 0x1a1a1e, hairStyle: 'afro', shirt: 0xffd34d, jacket: 0x3a8a4a, pants: 0x2a2d35, shoes: 0x1e1e22, scale: 1.02 },
  { skin: 0xf0c8a8, hair: 0xd8b070, hairStyle: 'ponytail', shirt: 0xf4efe2, jacket: 0x2fa8a0, pants: 0x34405e, shoes: 0x2a1c14, scale: 0.94 },
  { skin: 0xe8b48a, hair: 0x4a2a17, hairStyle: 'spiky', shirt: 0xd9303d, jacket: 0xf4efe2, pants: 0x34405e, sneakers: 0x3ecf8e, scale: 0.7 },
  { skin: 0xf3c9a2, hair: 0xd8d8dc, hairStyle: 'short', shirt: 0xf4efe2, jacket: 0x6b4630, pants: 0x2e2e38, glasses: true, mustache: 0xd8d8dc, hat: 'cap', hatColor: 0x2f5d8a, shoes: 0x1e1e22, scale: 1.0 },
  { skin: 0x9c6a45, hair: 0x2a1c14, hairStyle: 'bun', shirt: 0xf4efe2, jacket: 0xb68cf0, pants: 0x3a2f45, shoes: 0x2a1c14, scale: 0.95 },
  { skin: 0xf3c9a2, hair: 0x1f1a18, hairStyle: 'curly', shirt: 0x2f8fd6, jacket: 0xffd34d, pants: 0x2a2d35, sneakers: 0xffffff, scale: 0.68 },
  { skin: 0xc68a5e, hair: 0x7a3e1e, hairStyle: 'bob', shirt: 0xf4efe2, jacket: 0x3a4a8a, pants: 0x2e2e38, shoes: 0x1e1e22, scale: 0.97 },
  { skin: 0xf0c8a8, hair: 0x3a2414, hairStyle: 'short', shirt: 0xf4efe2, jacket: 0x8a1f2a, pants: 0x2a2d35, beard: 0x3a2414, shoes: 0x1e1e22, scale: 1.04 },
  { skin: 0xe8b48a, hair: 0xd9783a, hairStyle: 'pigtails', shirt: 0xff6f91, jacket: 0x7a4ad9, pants: 0x34405e, sneakers: 0xffd34d, scale: 0.66 },
  { skin: 0x8a5a3a, hair: 0x1f1a18, hairStyle: 'messy', shirt: 0x3ecf8e, jacket: 0xe0453a, pants: 0x34405e, sneakers: 0xffffff, scale: 0.7 },
].map((o) => ({ roblox: true, ...o }));

// ---------- textures ----------
const skyTex = (top, mid, bot) => canvasTex(16, 512, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, top); gr.addColorStop(0.55, mid); gr.addColorStop(1, bot);
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
});
const heart = (g, x, y, s) => { g.beginPath(); g.moveTo(x, y + s * 0.35); g.bezierCurveTo(x - s * 1.1, y - s * 0.35, x - s * 0.5, y - s * 1.05, x, y - s * 0.45); g.bezierCurveTo(x + s * 0.5, y - s * 1.05, x + s * 1.1, y - s * 0.35, x, y + s * 0.35); g.fill(); };
const KU0 = 0.605;   // the kite's cross bar, from the bottom (uv)
const kiteTex = (c1, c2, edge, deco) => canvasTex(256, 384, (g, w, h) => {
  const yc = h * (1 - KU0);
  g.fillStyle = c1; g.fillRect(0, 0, w / 2, yc); g.fillRect(w / 2, yc, w / 2, h - yc);
  g.fillStyle = c2; g.fillRect(w / 2, 0, w / 2, yc); g.fillRect(0, yc, w / 2, h - yc);
  if (deco === 'sun') {
    g.fillStyle = '#ff9a1a'; for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; g.save(); g.translate(w / 2, yc); g.rotate(a); g.fillRect(-7, -62, 14, 22); g.restore(); }
    g.beginPath(); g.arc(w / 2, yc, 36, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#7a3a0a'; g.beginPath(); g.arc(w / 2 - 12, yc - 8, 5, 0, 7); g.fill(); g.beginPath(); g.arc(w / 2 + 12, yc - 8, 5, 0, 7); g.fill();
    g.strokeStyle = '#7a3a0a'; g.lineWidth = 5; g.beginPath(); g.arc(w / 2, yc + 2, 16, 0.2, Math.PI - 0.2); g.stroke();
  } else if (deco === 'heart') { g.fillStyle = '#ffffff'; heart(g, w / 2, yc + 10, 44); }
  else if (deco === 'stripe') { g.fillStyle = 'rgba(255,255,255,0.85)'; g.fillRect(w / 2 - 14, 0, 28, h); g.fillRect(0, yc - 14, w, 28); }
  else if (deco === 'dot') { g.fillStyle = 'rgba(255,255,255,0.9)'; g.beginPath(); g.arc(w / 2, yc, 34, 0, 7); g.fill(); }
  g.strokeStyle = edge; g.lineWidth = 16; g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w, yc); g.lineTo(w / 2, h); g.lineTo(0, yc); g.closePath(); g.stroke();
});
const clockFaceTex = (hands = null) => canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#fffdf6'; g.beginPath(); g.arc(128, 128, 124, 0, Math.PI * 2); g.fill();
  g.strokeStyle = '#1e2a3a'; g.lineWidth = 10; g.beginPath(); g.arc(128, 128, 118, 0, Math.PI * 2); g.stroke();
  g.fillStyle = '#1e2a3a'; g.font = '800 34px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'middle';
  for (let k = 1; k <= 12; k++) { const a = k / 12 * Math.PI * 2; g.fillText(String(k), 128 + Math.sin(a) * 92, 128 - Math.cos(a) * 92); }
  if (hands) {
    const [hh, mm] = hands; g.strokeStyle = '#1e2a3a'; g.lineCap = 'round';
    const ha = ((hh % 12) + mm / 60) / 12 * Math.PI * 2, ma = mm / 60 * Math.PI * 2;
    g.lineWidth = 12; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.sin(ha) * 52, 128 - Math.cos(ha) * 52); g.stroke();
    g.lineWidth = 8; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.sin(ma) * 80, 128 - Math.cos(ma) * 80); g.stroke();
    g.fillStyle = '#d9303d'; g.beginPath(); g.arc(128, 128, 9, 0, 7); g.fill();
  }
});
const wallpaperTex = () => canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#f4ecd6'; g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(120,160,200,0.22)'; for (let x = 0; x < w; x += 64) g.fillRect(x + 28, 0, 8, h);
  const r = rng(6);
  for (let k = 0; k < 14; k++) {   // little kites on the wallpaper
    const x = Math.floor(r() * 4) * 64 + 12, y = r() * h; g.fillStyle = ['rgba(240,180,60,0.5)', 'rgba(220,90,90,0.45)', 'rgba(90,150,210,0.45)'][k % 3];
    g.beginPath(); g.moveTo(x, y - 9); g.lineTo(x + 6, y); g.lineTo(x, y + 13); g.lineTo(x - 6, y); g.closePath(); g.fill();
  }
}, { repeat: [4, 2] });
const curtainTex = (col) => canvasTex(64, 128, (g, w, h) => { g.fillStyle = col; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,255,255,0.35)'; for (let y = 8; y < h; y += 22) for (let x = 6; x < w; x += 20) g.fillRect(x, y, 6, 6); g.fillStyle = 'rgba(0,0,0,0.1)'; for (let x = 0; x < w; x += 12) g.fillRect(x, 0, 4, h); });
const photoTex = () => canvasTex(256, 320, (g, w, h) => {   // a photo: the granddaughter with her red kite, Mr. Odell beside her
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#9fd0f0'); gr.addColorStop(1, '#e8f4ff'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = '#8cc26a'; g.beginPath(); g.moveTo(0, 230); g.quadraticCurveTo(128, 190, 256, 230); g.lineTo(256, 320); g.lineTo(0, 320); g.fill();
  // the red kite
  g.fillStyle = '#e8333f'; g.beginPath(); g.moveTo(190, 30); g.lineTo(222, 70); g.lineTo(190, 128); g.lineTo(158, 70); g.closePath(); g.fill();
  g.fillStyle = '#ffffff'; heart(g, 190, 78, 12);
  g.strokeStyle = '#ffffff'; g.lineWidth = 2; g.beginPath(); g.moveTo(190, 128); g.quadraticCurveTo(150, 170, 112, 196); g.stroke();
  // Odell (left), the girl (right, smaller)
  g.fillStyle = '#9a6a43'; g.fillRect(36, 172, 62, 80); g.fillStyle = '#5a5a66'; g.fillRect(40, 252, 24, 50); g.fillRect(72, 252, 24, 50);
  g.fillStyle = '#e0b08a'; g.fillRect(42, 116, 50, 50); g.fillStyle = '#e8e8ec'; g.fillRect(38, 108, 58, 14); g.fillRect(56, 150, 22, 6);
  g.fillStyle = '#1e1a18'; g.fillRect(54, 134, 6, 6); g.fillRect(74, 134, 6, 6);
  g.fillStyle = '#d9303d'; g.fillRect(110, 200, 46, 56); g.fillStyle = '#3a2f45'; g.fillRect(112, 256, 18, 40); g.fillRect(136, 256, 18, 40);
  g.fillStyle = '#e8b48a'; g.fillRect(114, 158, 40, 40); g.fillStyle = '#d8a050'; g.fillRect(110, 150, 48, 12); g.fillRect(100, 160, 12, 26); g.fillRect(156, 160, 12, 26);
  g.fillStyle = '#1e1a18'; g.fillRect(124, 174, 5, 5); g.fillRect(140, 174, 5, 5); g.fillRect(128, 186, 14, 4);
  const v = g.createRadialGradient(w / 2, h / 2, 80, w / 2, h / 2, 210); v.addColorStop(0, 'rgba(120,80,30,0)'); v.addColorStop(1, 'rgba(120,80,30,0.35)'); g.fillStyle = v; g.fillRect(0, 0, w, h);
});
const tankTex = () => canvasTex(1024, 256, (g, w, h) => {
  g.fillStyle = '#a9c8d6'; g.fillRect(0, 0, w, h);
  const r = rng(3); for (let k = 0; k < 60; k++) { g.fillStyle = `rgba(150,90,50,${0.08 + r() * 0.14})`; g.fillRect(r() * w, r() * h * 0.6, 3 + r() * 6, 30 + r() * 120); }
  g.fillStyle = 'rgba(0,0,0,0.08)'; for (let x = 0; x < w; x += 64) g.fillRect(x, 0, 3, h);
  g.fillStyle = '#2f4f6a'; g.font = '900 96px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('WILLOW VALLEY', w * 0.25, h * 0.5);
});
const waterTex = () => canvasTex(128, 256, (g, w, h) => {
  g.fillStyle = '#4aa8d8'; g.fillRect(0, 0, w, h);
  const r = rng(11); for (let k = 0; k < 90; k++) { g.fillStyle = r() < 0.5 ? 'rgba(255,255,255,0.35)' : 'rgba(30,110,170,0.35)'; g.fillRect(r() * w, r() * h, 6 + r() * 20, 2 + r() * 2); }
}, { repeat: [1, 120] });
const flagTex = () => canvasTex(256, 160, (g, w, h) => {
  g.fillStyle = '#2f8fd6'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffffff'; g.fillRect(0, h * 0.62, w, h * 0.12); g.fillStyle = '#3ecf8e'; g.fillRect(0, h * 0.74, w, h * 0.26);
  g.fillStyle = '#ffd34d'; g.beginPath(); g.moveTo(130, 30); g.lineTo(156, 64); g.lineTo(130, 104); g.lineTo(104, 64); g.closePath(); g.fill();
});
const boardTex = () => canvasTex(1024, 420, (g, w, h) => {   // the chalkboard: Nora's drawing
  g.fillStyle = '#2c4a3a'; g.fillRect(0, 0, w, h);
  const r = rng(5); for (let k = 0; k < 300; k++) { g.fillStyle = `rgba(255,255,255,${r() * 0.05})`; g.fillRect(r() * w, r() * h, 20 + r() * 60, 2); }
  g.strokeStyle = 'rgba(255,255,255,0.85)'; g.fillStyle = 'rgba(255,255,255,0.9)'; g.lineWidth = 6; g.lineCap = 'round';
  g.font = '700 54px "Comic Neue", "Comic Sans MS", Montserrat'; g.textAlign = 'center'; g.fillText('THE KITE MYSTERY... SOLVED!', w / 2, 66);
  // the valley
  g.beginPath(); g.moveTo(40, 190); g.quadraticCurveTo(220, 200, 330, 340); g.lineTo(700, 340); g.quadraticCurveTo(800, 200, 984, 190); g.stroke();
  // two houses on the two hills
  for (const [x, y] of [[110, 190], [910, 190]]) { g.strokeRect(x - 34, y - 52, 68, 52); g.beginPath(); g.moveTo(x - 44, y - 50); g.lineTo(x, y - 86); g.lineTo(x + 44, y - 50); g.stroke(); }
  // the strings and the kites
  g.lineWidth = 4; g.beginPath(); g.moveTo(140, 160); g.quadraticCurveTo(330, 190, 470, 150); g.stroke(); g.beginPath(); g.moveTo(880, 160); g.quadraticCurveTo(690, 190, 560, 150); g.stroke();
  g.fillStyle = 'rgba(255,220,90,0.95)'; g.beginPath(); g.moveTo(470, 100); g.lineTo(500, 140); g.lineTo(470, 190); g.lineTo(440, 140); g.closePath(); g.fill();
  g.fillStyle = 'rgba(255,110,120,0.95)'; g.beginPath(); g.moveTo(560, 110); g.lineTo(584, 142); g.lineTo(560, 182); g.lineTo(536, 142); g.closePath(); g.fill();
  g.fillStyle = 'rgba(255,140,170,0.95)'; heart(g, 515, 238, 26);
  g.fillStyle = 'rgba(255,255,255,0.9)'; g.font = '700 34px "Comic Neue", "Comic Sans MS", Montserrat'; g.fillText('MR. ODELL', 110, 240); g.fillText('HIS GRANDDAUGHTER', 880, 240);
});
const bubbleTex = (text, bg = '#ffffff', fg = '#1e1a18') => canvasTex(512, 300, (g, w, h) => {
  g.fillStyle = bg; g.strokeStyle = '#1e1a18'; g.lineWidth = 12;
  g.beginPath(); g.roundRect(14, 14, w - 28, h - 80, 70); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(w * 0.38, h - 72); g.lineTo(w * 0.3, h - 12); g.lineTo(w * 0.52, h - 72); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = bg; g.fillRect(w * 0.37, h - 82, w * 0.16, 16);
  g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; let sz = 130; g.font = `900 ${sz}px Montserrat, 'Noto Color Emoji'`;
  while (g.measureText(text).width > w * 0.8) { sz -= 6; g.font = `900 ${sz}px Montserrat, 'Noto Color Emoji'`; }
  g.fillText(text, w / 2, (h - 66) / 2 + 6);
});
const streakTex = () => canvasTex(256, 32, (g, w, h) => { const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.5, 'rgba(255,255,255,0.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, h * 0.35, w, h * 0.3); });

// ---------- fat lines (strings): a few pixels wide at any distance ----------
function fatLine(scene, n, color, width) {
  const geom = new LineGeometry(); geom.setPositions(new Float32Array(n * 3));
  const m = new LineMaterial({ color, linewidth: width, worldUnits: false }); m.resolution.set(RES[0], RES[1]);
  const L = new Line2(geom, m); L.frustumCulled = false; scene.add(L);
  const arr = geom.attributes.instanceStart.data.array;
  L.n = n;
  L.setPts = (P) => {
    for (let i = 0; i < n - 1; i++) { const a = P[Math.min(i, P.length - 1)], b = P[Math.min(i + 1, P.length - 1)]; arr[i * 6] = a[0]; arr[i * 6 + 1] = a[1]; arr[i * 6 + 2] = a[2]; arr[i * 6 + 3] = b[0]; arr[i * 6 + 4] = b[1]; arr[i * 6 + 5] = b[2]; }
    geom.attributes.instanceStart.data.needsUpdate = true;
  };
  return L;
}

// ---------- kites ----------
// The group sits at the bridle (where the string ties on); the kite faces +z (toward whoever flies it), its top at +y.
const bowShape = (() => { const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(0.6, 0.32); s.lineTo(0.6, -0.32); s.closePath(); return s; })();
function makeKite(scene, { c1, c2, edge, deco = null, tail = [0xffffff, 0xd9303d], s = 1, width = 2.6, tailN = 9 }) {
  const g = new THREE.Group(); scene.add(g);
  const body = new THREE.Group(); g.add(body); body.position.set(0, 0.7 * s, -1.2 * s);
  const T = 3.0 * s, B = -4.6 * s, Wd = 2.7 * s, bow = 0.45 * s;
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, bow, 0, T, 0, Wd, 0, 0, 0, B, 0, -Wd, 0, 0], 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute([0.5, KU0, 0.5, 1, 1, KU0, 0.5, 0, 0, KU0], 2));
  geo.setIndex([1, 4, 0, 4, 3, 0, 3, 2, 0, 2, 1, 0]); geo.computeVertexNormals();
  const tx = kiteTex(c1, c2, edge, deco);
  const m = new THREE.MeshStandardMaterial({ map: tx, side: THREE.DoubleSide, roughness: 0.55, emissive: new THREE.Color(0xffffff), emissiveMap: tx, emissiveIntensity: 0.18 });
  const sail = new THREE.Mesh(geo, m); sail.castShadow = true; body.add(sail);
  box(body, 0.12 * s, T - B, 0.12 * s, 0x6b4630, 0, (T + B) / 2, -0.1 * s, { r: 0.03 * s });
  box(body, 2 * Wd, 0.12 * s, 0.12 * s, 0x6b4630, 0, 0, -0.12 * s, { r: 0.03 * s });
  const bows = [], bm = tail.map((c) => new THREE.MeshStandardMaterial({ color: c, side: THREE.DoubleSide, roughness: 0.6, emissive: new THREE.Color(c), emissiveIntensity: 0.12 }));
  const bg = new THREE.ShapeGeometry(bowShape);
  for (let i = 0; i < tailN; i++) {
    const b = new THREE.Group(); body.add(b);
    for (const sx of [-1, 1]) { const w = new THREE.Mesh(bg, bm[i % bm.length]); w.scale.set(sx * s, s, s); b.add(w); }
    bows.push(b);
  }
  const N = 40;
  const str = fatLine(scene, N, 0xffffff, width);
  const tl = fatLine(scene, tailN + 1, 0xf4f0e6, Math.max(1.2, width * 0.55));
  const pts = Array.from({ length: N }, () => [0, 0, 0]);
  const K_ = { g, body, str, tl, s, B };
  const v = new THREE.Vector3();
  K_.show = (on) => { g.visible = str.visible = tl.visible = on; };
  // P: where it flies; A: the hand (or the window) its string goes down to
  K_.set = (T_, P, A, o = {}) => {
    const ph = o.seed ?? 0, sw = o.sway ?? 1;
    const p = [P[0] + Math.sin(T_ * 0.9 + ph) * 1.1 * sw * s, P[1] + Math.sin(T_ * 1.4 + ph * 2) * 0.8 * sw * s, P[2] + Math.cos(T_ * 0.75 + ph) * 0.9 * sw * s];
    K_.show(true);
    g.position.set(p[0], p[1], p[2]);
    if (o.face) g.lookAt(o.face[0], o.face[1], o.face[2]); else g.lookAt(A[0], A[1], A[2]);
    g.rotateX(o.tilt ?? 0.45); g.rotateZ(Math.sin(T_ * 1.7 + ph) * 0.16 * sw + (o.roll ?? 0));
    bows.forEach((b, i) => {
      const q = i + 1, wv = Math.sin(T_ * 4.2 - q * 0.8 + ph);
      b.position.set(wv * 0.2 * q * s * sw, B - 0.2 * s - q * 0.9 * s, -q * 0.5 * s - Math.cos(T_ * 3 - q) * 0.08 * q * s);
      b.rotation.set(0, 0, wv * 0.5);
    });
    g.updateMatrixWorld(true);
    const tp = [body.localToWorld(v.set(0, B, 0)).toArray()];
    bows.forEach((b) => { tp.push(b.getWorldPosition(v).toArray()); });
    tl.setPts(tp);
    // o.via: the string runs straight from A (the rod tip) to via (the window), then hangs from there up to the kite
    const legs = o.via ? [A, ...(Array.isArray(o.via[0]) ? o.via : [o.via])] : [A];
    const M = (legs.length - 1) * 3, A1 = legs[legs.length - 1];
    for (let i = 0; i < M; i++) { const L = Math.floor(i / 3), u = (i % 3) / 3, a = legs[L], b = legs[L + 1]; pts[i][0] = lerp(a[0], b[0], u); pts[i][1] = lerp(a[1], b[1], u); pts[i][2] = lerp(a[2], b[2], u); }
    const dx = p[0] - A1[0], dy = p[1] - A1[1], dz = p[2] - A1[2], d = Math.hypot(dx, dy, dz), sag = (o.sag ?? 0.05) * d;
    for (let i = M; i < N; i++) { const u = (i - M) / (N - 1 - M); pts[i][0] = A1[0] + dx * u; pts[i][1] = A1[1] + dy * u - sag * 4 * u * (1 - u) * (1 - 0.4 * u); pts[i][2] = A1[2] + dz * u; }
    str.setPts(pts);
    return g.position;
  };
  K_.show(false);
  return K_;
}

// ---------- small builders ----------
const simpleHouse = (p, x, y, z, ry, [wall, roof, door], seed = 1, W = 18, D = 13, H = 12) => {
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; p.add(g);
  const wm = new THREE.MeshStandardMaterial({ color: wall, map: K.sidingTex(), roughness: 0.8 });
  const w = new THREE.Mesh(new THREE.BoxGeometry(W, H, D), wm); w.position.set(0, H / 2, -D / 2); w.castShadow = w.receiveShadow = true; g.add(w);
  const rm = new THREE.MeshStandardMaterial({ color: roof, map: K.shingleTex(), roughness: 0.85 });
  const ang = Math.atan2(5.5, W / 2), len = Math.hypot(W / 2, 5.5) + 1.2;
  for (const s of [-1, 1]) { const sl = new THREE.Mesh(new THREE.BoxGeometry(len, 0.5, D + 1.6), rm); sl.position.set(s * (W / 4), H + 2.75 + 0.35, -D / 2); sl.rotation.z = -s * ang; sl.castShadow = sl.receiveShadow = true; g.add(sl); }
  const tri = new THREE.Shape(); tri.moveTo(-W / 2, 0); tri.lineTo(W / 2, 0); tri.lineTo(0, 5.5); tri.closePath();
  const gb = new THREE.Mesh(new THREE.ExtrudeGeometry(tri, { depth: D, bevelEnabled: false }), wm); gb.position.set(0, H, -D); g.add(gb);
  box(g, 2, 5, 2, 0xa0523d, W / 2 - 4, H + 5, -D * 0.6, { r: 0.05 });
  for (const wx of [-5, 5]) for (const wy of [4.5, 9.2]) { box(g, 3.2, 3.0, 0.3, 0xf7f5ef, wx, wy, 0.05, { r: 0.04 }); box(g, 2.6, 2.4, 0.3, 0x9fd3f2, wx, wy, 0.12, { r: 0.02, cast: false, matOpts: { roughness: 0.1, emissive: new THREE.Color(0xffd27a), emissiveIntensity: 0.05 } }); }
  box(g, 3.0, 5.8, 0.3, door, 0, 2.9, 0.08, { r: 0.04 });
  void seed; return g;
};
function waterTower(p, x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z); p.add(g);
  const leg = mat(0x8a6a5a, { roughness: 0.7 });
  for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
    const l = new THREE.Mesh(new THREE.BoxGeometry(0.9, 25.5, 0.9), leg); l.position.set(sx * 5.6, 12.5, sz * 5.6); l.rotation.set(-sz * 0.07, 0, sx * 0.07); l.castShadow = true; g.add(l);
    box(g, 1.8, 0.6, 1.8, 0x9b9189, sx * 6.4, 0.3, sz * 6.4, { r: 0.05 });
  }
  for (const y of [7, 15]) for (const [a, b] of [[[-1, -1], [1, -1]], [[1, -1], [1, 1]], [[1, 1], [-1, 1]], [[-1, 1], [-1, -1]]]) {
    const k = 6.2 - y * 0.035, ax = a[0] * k, az = a[1] * k, bx = b[0] * k, bz = b[1] * k;
    const br = new THREE.Mesh(new THREE.BoxGeometry(Math.hypot(bx - ax, bz - az), 0.4, 0.4), leg); br.position.set((ax + bx) / 2, y, (az + bz) / 2); br.rotation.y = -Math.atan2(bz - az, bx - ax); g.add(br);
  }
  const tank = new THREE.Mesh(new THREE.CylinderGeometry(7, 7, 9, 32), new THREE.MeshStandardMaterial({ map: tankTex(), roughness: 0.6 })); tank.position.y = 29.5; tank.rotation.y = -0.7; tank.castShadow = true; g.add(tank);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(7.7, 4, 32), mat(0x6f8fa0, { roughness: 0.6 })); roof.position.y = 36; roof.castShadow = true; g.add(roof);
  box(g, 0.8, 0.8, 0.8, 0x6f8fa0, 0, 38.4, 0, { r: 0.3 });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(7.9, 0.18, 6, 40), leg); ring.rotation.x = Math.PI / 2; ring.position.y = 25.8; g.add(ring);
  const deck = new THREE.Mesh(new THREE.CylinderGeometry(8.0, 8.0, 0.3, 40, 1, true), mat(0x7a5a4a, { roughness: 0.8, side: THREE.DoubleSide })); deck.position.y = 25.0; g.add(deck);
  for (let k = 0; k < 24; k++) box(g, 0.14, 1.4, 0.14, 0x8a6a5a, Math.cos(k / 24 * Math.PI * 2) * 7.9, 25.7, Math.sin(k / 24 * Math.PI * 2) * 7.9, { r: 0.03, cast: false });
  for (let y = 1; y < 25; y += 1.1) box(g, 1.4, 0.12, 0.12, 0x6a5a4a, 6.0, y, 6.6, { r: 0.02, cast: false });
  for (const sx of [-0.7, 0.7]) box(g, 0.12, 25, 0.12, 0x6a5a4a, 6.0 + sx, 12.5, 6.6, { r: 0.02, cast: false });
  return g;
}
// the town hall: brick, white columns and steps, the clock tower (four faces) with its belfry, spire and weathervane
function townHall(p, S) {
  const g = new THREE.Group(); g.position.set(HALL[0], 0, HALL[1]); p.add(g);
  const wm = new THREE.MeshStandardMaterial({ color: 0xe8a080, map: K.brickTex(), roughness: 0.85 });
  const W = 36, D = 20, H = 16;
  const b = new THREE.Mesh(new THREE.BoxGeometry(W, H, D), wm); b.position.set(0, H / 2, -D / 2); b.castShadow = b.receiveShadow = true; g.add(b);
  box(g, W + 1.2, 1.0, D + 1.2, 0xf4efe2, 0, H + 0.5, -D / 2, { r: 0.08 });
  for (let k = 0; k < 3; k++) box(g, 14 - k * 1.2, 0.5, 4 - k * 1.2, 0xe8e2d4, 0, 0.25 + k * 0.5, 2 - k * 0.6, { r: 0.04, cast: false });
  for (const x of [-5.4, -1.8, 1.8, 5.4]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.62, 10, 14), mat(0xfbfbf8, { roughness: 0.5 })); c.position.set(x, 6.5, 1.6); c.castShadow = true; g.add(c); }
  box(g, 14, 1.2, 3.6, 0xfbfbf8, 0, 12.1, 1.4, { r: 0.06 });
  const tri = new THREE.Shape(); tri.moveTo(-7.4, 0); tri.lineTo(7.4, 0); tri.lineTo(0, 3.4); tri.closePath();
  const ped = new THREE.Mesh(new THREE.ExtrudeGeometry(tri, { depth: 3.6, bevelEnabled: false }), mat(0xfbfbf8)); ped.position.set(0, 12.7, -0.4); g.add(ped);
  box(g, 4.4, 7.2, 0.3, 0x6b3a1e, 0, 3.6 + 1.5, 0.05, { r: 0.04 });
  const gm = new THREE.MeshStandardMaterial({ color: 0x9fd3f2, roughness: 0.1, metalness: 0.1, emissive: new THREE.Color(0xffd27a), emissiveIntensity: 0.05 });
  for (const x of [-14, -10, 10, 14]) for (const y of [5, 11]) { box(g, 2.6, 3.8, 0.3, 0xfbfbf8, x, y, 0.05, { r: 0.04 }); box(g, 2.0, 3.2, 0.3, 0, x, y, 0.12, { r: 0.02, material: gm, cast: false }); }
  S.hallSign = K.signBoard(g, ['TOWN HALL'], 0, 14.0, 3.3, 7.6, 1.3, { bg: '#fbfbf8', fg: '#8a3a2a' });
  // the clock tower
  const tw = new THREE.Group(); tw.position.set(0, H, -D / 2); g.add(tw);
  const tb = new THREE.Mesh(new THREE.BoxGeometry(8, 16, 8), wm); tb.position.y = 8; tb.castShadow = true; tw.add(tb);
  box(tw, 9, 0.8, 9, 0xf4efe2, 0, 16.2, 0, { r: 0.06 });
  for (const [x, z] of [[-3.6, -3.6], [3.6, -3.6], [3.6, 3.6], [-3.6, 3.6]]) box(tw, 0.9, 6, 0.9, 0xfbfbf8, x, 19.4, z, { r: 0.06 });
  box(tw, 9, 0.8, 9, 0xf4efe2, 0, 22.6, 0, { r: 0.06 });
  const bell = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.7, 2.4, 18, 1, true), mat(0xd8a838, { metalness: 0.6, roughness: 0.3, side: THREE.DoubleSide })); bell.position.y = 19.6; tw.add(bell); S.bell = bell;
  const sp = new THREE.Mesh(new THREE.ConeGeometry(6.6, 10, 4), mat(0x3a5a7a, { roughness: 0.6 })); sp.rotation.y = Math.PI / 4; sp.position.y = 28; sp.castShadow = true; tw.add(sp);
  box(tw, 0.25, 3, 0.25, 0x2a2a30, 0, 34.4, 0, { r: 0.05 });
  S.vane = new THREE.Group(); S.vane.position.y = 35.4; tw.add(S.vane);
  box(S.vane, 4.2, 0.18, 0.12, 0x2a2a30, 0, 0, 0, { r: 0.04 });
  { const hd = new THREE.Mesh(new THREE.ConeGeometry(0.5, 1.0, 4), mat(0x2a2a30)); hd.rotation.z = -Math.PI / 2; hd.position.x = 2.4; S.vane.add(hd); box(S.vane, 0.12, 1.2, 1.0, 0x2a2a30, -2.0, 0.3, 0, { r: 0.03 }); }
  // four clock faces with hands
  S.clockHands = [];
  const fm = new THREE.MeshStandardMaterial({ map: clockFaceTex(), roughness: 0.4, emissive: new THREE.Color(0xfff2c8), emissiveIntensity: 0.08 });
  for (let k = 0; k < 4; k++) {
    const f = new THREE.Group(); f.rotation.y = k * Math.PI / 2; tw.add(f);
    const ring = new THREE.Mesh(new THREE.CylinderGeometry(3.1, 3.1, 0.4, 36), mat(0xf4efe2)); ring.rotation.x = Math.PI / 2; ring.position.set(0, 11, 4.05); f.add(ring);
    const face = new THREE.Mesh(new THREE.CircleGeometry(2.8, 36), fm); face.position.set(0, 11, 4.27); f.add(face);
    const hh = new THREE.Group(); hh.position.set(0, 11, 4.32); f.add(hh); box(hh, 0.3, 1.6, 0.08, 0x1e2a3a, 0, 0.7, 0, { r: 0.04, cast: false });
    const mh = new THREE.Group(); mh.position.set(0, 11, 4.38); f.add(mh); box(mh, 0.2, 2.35, 0.08, 0x1e2a3a, 0, 1.05, 0, { r: 0.04, cast: false });
    S.clockHands.push({ hh, mh });
  }
  S.setClock = (h, m) => { for (const { hh, mh } of S.clockHands) { hh.rotation.z = -((h % 12) + m / 60) / 12 * Math.PI * 2; mh.rotation.z = -m / 60 * Math.PI * 2; } };
  return g;
}

// ---------- Mr. Odell's house (and his room) ----------
function odellHouse(scene, S) {
  const B = WH, D = OD, Z0 = -11, Z1 = 11, H = 11;
  const ext = new THREE.MeshStandardMaterial({ color: 0x8cc0e8, map: K.sidingTex(), roughness: 0.8 });
  const wp = new THREE.MeshStandardMaterial({ map: wallpaperTex(), roughness: 0.9 });
  const wbox = (w, h, d, x, y, z, mats) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mats); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; scene.add(m); return m; };
  const FRONT = [ext, wp, ext, ext, ext, ext];
  const piece = (za, zb, ya, yb) => wbox(0.8, yb - ya, zb - za, OX - 0.4, B + (ya + yb) / 2, (za + zb) / 2, FRONT);
  const dz0 = DOORZ - 1.7, dz1 = DOORZ + 1.7, DT = FL + 6.8, wz0 = WINZ - WINW / 2, wz1 = WINZ + WINW / 2;
  piece(Z0, dz0, 0, H); piece(dz0, dz1, DT, H); piece(dz1, wz0, 0, H); piece(wz0, wz1, 0, FL + SILL); piece(wz0, wz1, FL + WTOP, H); piece(wz1, Z1, 0, H);
  wbox(D, H, 0.8, OX - D / 2, B + H / 2, Z0 + 0.4, [ext, ext, ext, ext, wp, ext]);
  wbox(D, H, 0.8, OX - D / 2, B + H / 2, Z1 - 0.4, [ext, ext, ext, ext, ext, wp]);
  wbox(0.8, H, Z1 - Z0, OX - D + 0.4, B + H / 2, 0, [wp, ext, ext, ext, ext, ext]);
  box(scene, D - 0.4, 0.3, Z1 - Z0 - 0.4, 0, OX - D / 2, B + FL - 0.15, 0, { r: 0.02, material: new THREE.MeshStandardMaterial({ map: K.woodTex(), color: 0xd8a878, roughness: 0.7 }), cast: false });
  box(scene, D + 0.8, 1.2, Z1 - Z0 + 0.8, 0x9b9189, OX - D / 2, B, 0, { r: 0.06, cast: false });
  box(scene, D - 1.2, 0.3, Z1 - Z0 - 1.2, 0xf8f4ea, OX - D / 2, B + H - 0.15, 0, { r: 0.02, cast: false });
  const roofM = new THREE.MeshStandardMaterial({ color: 0x3a4a6a, map: K.shingleTex(), roughness: 0.85 });
  const ang = Math.atan2(6, D / 2), len = Math.hypot(D / 2, 6) + 1.8;
  for (const s of [1, -1]) { const sl = new THREE.Mesh(new THREE.BoxGeometry(len, 0.6, Z1 - Z0 + 2.4), roofM); sl.position.set(OX - D / 2 + s * (D / 4 + 0.1), B + H + 3.4, 0); sl.rotation.z = -s * ang; sl.castShadow = sl.receiveShadow = true; scene.add(sl); }
  const tri = new THREE.Shape(); tri.moveTo(-D / 2, 0); tri.lineTo(D / 2, 0); tri.lineTo(0, 6); tri.closePath();
  for (const z of [Z0, Z1 - 0.8]) { const gm = new THREE.Mesh(new THREE.ExtrudeGeometry(tri, { depth: 0.8, bevelEnabled: false }), ext); gm.position.set(OX - D / 2, B + H, z); gm.castShadow = true; scene.add(gm); }
  box(scene, 2.2, 6, 2.2, 0xa0523d, OX - 12, B + H + 5.5, -6, { r: 0.05 }); box(scene, 2.6, 0.5, 2.6, 0x7c3e2e, OX - 12, B + H + 8.6, -6, { r: 0.05 });
  S.odellChimney = [OX - 12, B + H + 9.2, -6];
  // trim, the door (opens inward), the step and the mat, a porch lamp
  for (const z of [dz0 - 0.2, dz1 + 0.2]) box(scene, 0.4, DT + 0.2, 0.4, 0xffffff, OX + 0.05, B + (DT + 0.2) / 2, z, { r: 0.04 });
  box(scene, 0.4, 0.4, dz1 - dz0 + 0.8, 0xffffff, OX + 0.05, B + DT + 0.1, DOORZ, { r: 0.04 });
  S.doorG = new THREE.Group(); S.doorG.position.set(OX - 0.25, B, dz0); scene.add(S.doorG);
  box(S.doorG, 0.3, DT - FL, dz1 - dz0, 0xd94a3d, 0, FL + (DT - FL) / 2, (dz1 - dz0) / 2, { r: 0.04 });
  box(S.doorG, 0.3, 0.32, 0.32, 0xf2c14e, 0.22, FL + 3.3, dz1 - dz0 - 0.5, { r: 0.1, matOpts: { metalness: 0.6, roughness: 0.3 } });
  box(S.doorG, 0.1, 1.4, 1.6, 0x9fd3f2, 0.17, FL + 5.3, (dz1 - dz0) / 2, { r: 0.02, matOpts: { roughness: 0.1 } });
  S.openDoor = (k) => { S.doorG.rotation.y = -clamp(k) * 1.55; };
  box(scene, 2.6, 0.5, 4.2, 0xb9b2a8, OX + 1.3, B + 0.25, DOORZ, { r: 0.05 });
  box(scene, 1.6, 0.06, 2.6, 0x9a6a43, OX + 1.4, B + 0.52, DOORZ, { r: 0.02, cast: false });
  { const lm = new THREE.MeshStandardMaterial({ color: 0xfff1c2, emissive: new THREE.Color(0xffb85c), emissiveIntensity: 0.3 }); box(scene, 0.4, 0.9, 0.6, 0, OX + 0.3, B + 7.2, dz1 + 1.0, { r: 0.08, material: lm }); }
  // the window: frame, sills, the casement sashes (hinged at the sides, opening out)
  box(scene, 0.4, 0.35, WINW + 0.7, 0xffffff, OX + 0.05, B + FL + WTOP + 0.15, WINZ, { r: 0.04 });
  for (const s of [-1, 1]) box(scene, 0.4, WTOP - SILL, 0.35, 0xffffff, OX + 0.05, B + FL + (SILL + WTOP) / 2, WINZ + s * (WINW / 2 + 0.17), { r: 0.04 });
  box(scene, 1.7, 0.32, WINW + 1.2, 0xffffff, OX + 0.55, B + FL + SILL - 0.16, WINZ, { r: 0.05 });
  box(scene, 1.0, 0.25, WINW, 0xffffff, OX - 1.0, B + FL + SILL - 0.12, WINZ, { r: 0.04 });
  { const fb = new THREE.Group(); fb.position.set(OX + 1.0, B + FL + SILL - 0.6, WINZ); scene.add(fb); box(fb, 1.0, 0.7, WINW + 0.4, 0x8a5a3a, 0, 0, 0, { r: 0.05 });
    for (let k = 0; k < 7; k++) { const f = new THREE.Mesh(new THREE.SphereGeometry(0.28, 8, 6), mat([0xff5c8a, 0xffd34d, 0xffffff][k % 3])); f.position.set(0, 0.5, -WINW / 2 + 0.3 + k * 0.75); fb.add(f); } }
  S.sashes = [];
  const sglass = new THREE.MeshStandardMaterial({ color: 0xb8e0f4, roughness: 0.04, metalness: 0.1, transparent: true, opacity: 0.3, depthWrite: false });
  for (const s of [-1, 1]) {
    const hg = new THREE.Group(); hg.position.set(OX + 0.15, B, WINZ + s * WINW / 2); scene.add(hg);
    const w = WINW / 2, h = WTOP - SILL, y0 = FL + SILL, y1 = FL + WTOP;
    for (const [bz, bh, cz, cy] of [[w, 0.3, -s * w / 2, y0 + 0.15], [w, 0.3, -s * w / 2, y1 - 0.15], [0.3, h, -s * 0.15, (y0 + y1) / 2], [0.3, h, -s * (w - 0.15), (y0 + y1) / 2], [w, 0.18, -s * w / 2, (y0 + y1) / 2]])
      box(hg, 0.22, bh, bz, 0xffffff, 0, cy, cz, { r: 0.03 });
    const pn = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.4, h - 0.4), sglass); pn.rotation.y = Math.PI / 2; pn.position.set(0.02, (y0 + y1) / 2, -s * w / 2); hg.add(pn);
    S.sashes.push({ hg, s });
  }
  S.openWin = (k) => { for (const { hg, s } of S.sashes) hg.rotation.y = -s * clamp(k) * 1.55; };
  for (const s of [-1, 1]) box(scene, 0.18, WTOP - SILL + 0.6, 1.5, 0x2f5d8a, OX + 0.12, B + FL + (SILL + WTOP) / 2, WINZ + s * (WINW / 2 + 1.2), { r: 0.04 });
  // the curtains: hung inside, blowing out through the window when the fan is on
  S.curtains = [-1, 1].map((s) => {
    const pv = new THREE.Group(); pv.position.set(OX - 1.1, B + FL + WTOP + 0.4, WINZ + s * (WINW / 2 - 0.35)); scene.add(pv);
    const cm = new THREE.MeshStandardMaterial({ map: curtainTex('#f6c04a'), roughness: 0.9, side: THREE.DoubleSide });
    for (let k = 0; k < 3; k++) { const c = new THREE.Mesh(new THREE.BoxGeometry(0.12, 5.6, 0.55), cm); c.position.set(0, -2.8, (k - 1) * 0.5); c.rotation.y = (k - 1) * 0.3; c.castShadow = true; pv.add(c); }
    return pv;
  });
  box(scene, 0.15, 0.15, WINW + 1.6, 0x6b4630, OX - 1.1, B + FL + WTOP + 0.45, WINZ, { r: 0.04 });
  S.blow = (T, k) => S.curtains.forEach((pv, i) => { pv.rotation.z = k * (0.62 + Math.sin(T * 7 + i * 1.7) * 0.1 + Math.sin(T * 13 + i) * 0.05); pv.rotation.x = k * (i ? -0.12 : 0.12) * (1 + Math.sin(T * 5 + i) * 0.4); });
  // the room: the rug, the armchair (faces +x), the side table (the photo, a mug), the fan, a floor lamp, a shelf,
  // the wall clock (4:00), two spare kites on the back wall, a cat bed, a framed picture
  K.rug(scene, CHAIR[0] + 0.5, CHAIR[1] - 1.5, 9, 7, 0x3a6a8a);
  { const ag = new THREE.Group(); ag.position.set(CHAIR[0], B + FL, CHAIR[1]); ag.rotation.y = Math.PI / 2; scene.add(ag);
    const am = mat(0xb8553a, { roughness: 0.9 }), ad = mat(0x96432c, { roughness: 0.9 });
    box(ag, 3.4, 1.4, 3.0, 0, 0, 1.2, 0, { r: 0.3, material: am }); box(ag, 3.6, 3.8, 0.8, 0, 0, 2.7, -1.4, { r: 0.35, material: am });
    for (const sx of [-1.75, 1.75]) box(ag, 0.7, 2.0, 3.0, 0, sx, 1.9, 0, { r: 0.3, material: ad });
    for (const [sx, sz] of [[-1.4, 1.2], [1.4, 1.2], [-1.4, -1.2], [1.4, -1.2]]) box(ag, 0.3, 0.6, 0.3, 0x5a3a22, sx, 0.3, sz, { r: 0.05 });
    box(ag, 3.2, 0.3, 2.6, 0xf4efe2, 0, 2.6, -1.0, { r: 0.12 }).visible = false; }
  { const tx = CHAIR[0] + 0.6, tz = CHAIR[1] - 3.4;
    box(scene, 2.2, 0.25, 2.2, 0x8a5a3a, tx, B + FL + 3.2, tz, { r: 0.06 }); for (const [sx, sz] of [[-0.9, -0.9], [0.9, -0.9], [-0.9, 0.9], [0.9, 0.9]]) box(scene, 0.2, 3.1, 0.2, 0x6a4228, tx + sx, B + FL + 1.6, tz + sz, { r: 0.04 });
    S.photo = new THREE.Group(); S.photo.position.set(tx + 0.2, B + FL + 3.33, tz + 0.3); S.photo.rotation.set(0, 0.95, 0); scene.add(S.photo);
    box(S.photo, 1.25, 1.5, 0.12, 0xc8a060, 0, 0.75, 0, { r: 0.04, matOpts: { roughness: 0.4, metalness: 0.2 } });
    const pt = photoTex(); const ph = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.25), new THREE.MeshStandardMaterial({ map: pt, emissive: new THREE.Color(0xffffff), emissiveMap: pt, emissiveIntensity: 0.3, roughness: 0.5 })); ph.position.set(0, 0.75, 0.07); S.photo.add(ph);
    box(S.photo, 0.12, 0.9, 0.12, 0xc8a060, 0, 0.42, -0.35, { r: 0.03 }).rotation.x = -0.4;
    const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.27, 0.6, 14), mat(0x3ecf8e)); mug.position.set(tx - 0.5, B + FL + 3.63, tz - 0.3); scene.add(mug); }
  // the fan (faces +x): base, pole, motor, cage, the blades (and a blur disc when it spins)
  { const fg = new THREE.Group(); fg.position.set(FAN[0], B + FL, FAN[1]); fg.rotation.y = Math.PI / 2; scene.add(fg);
    const dk = mat(0x2f3a48, { roughness: 0.45, metalness: 0.3 }), cg = mat(0xd8dde4, { roughness: 0.35, metalness: 0.5 });
    const base = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.6, 0.35, 24), dk); base.position.y = 0.18; fg.add(base);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 3.8, 10), cg); pole.position.y = 2.1; fg.add(pole);
    const head = new THREE.Group(); head.position.set(0, 4.6, 0); head.rotation.x = -0.12; fg.add(head); S.fanHead = head;
    const mot = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.9, 1.5, 20), dk); mot.rotation.x = Math.PI / 2; mot.position.z = -0.9; head.add(mot);
    for (const z of [0.45, -0.25]) { const r = new THREE.Mesh(new THREE.TorusGeometry(2.25, 0.09, 8, 48), cg); r.position.z = z; head.add(r); }
    for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2; const wv = new THREE.Mesh(new THREE.BoxGeometry(0.05, 2.2, 0.05), cg); wv.position.set(Math.sin(a) * 1.15, Math.cos(a) * 1.15, 0.47); wv.rotation.z = -a; head.add(wv); }
    for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2; const st = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.7), cg); st.position.set(Math.sin(a) * 2.25, Math.cos(a) * 2.25, 0.1); head.add(st); }
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.12, 20), mat(0x2f8fd6, { roughness: 0.4 })); cap.rotation.x = Math.PI / 2; cap.position.z = 0.5; head.add(cap);
    S.fanBlades = new THREE.Group(); S.fanBlades.position.z = 0.1; head.add(S.fanBlades);
    const bm = new THREE.MeshStandardMaterial({ color: 0x7fc4f0, roughness: 0.3, transparent: true, opacity: 0.85 });
    for (let k = 0; k < 4; k++) { const bl = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 8), bm); bl.scale.set(0.6, 1.0, 0.06); bl.position.set(0, 1.05, 0); const p = new THREE.Group(); p.rotation.z = k * Math.PI / 2; p.add(bl); bl.rotation.y = 0.35; S.fanBlades.add(p); }
    S.fanBlur = new THREE.Mesh(new THREE.CircleGeometry(2.15, 40), new THREE.MeshBasicMaterial({ color: 0xbfe4fa, transparent: true, opacity: 0, depthWrite: false })); S.fanBlur.position.z = 0.15; head.add(S.fanBlur); }
  S.fanSpin = (T, on = 1) => { S.fanBlades.rotation.z = -T * 9.5 * on; S.fanBlur.material.opacity = 0.42 * on; S.fanHead.rotation.y = Math.sin(T * 0.6) * 0.05 * on; };
  // the wind streaming out of the window
  { const sm = new THREE.MeshBasicMaterial({ map: streakTex(), transparent: true, opacity: 0.0, depthWrite: false, side: THREE.DoubleSide });
    S.streaks = Array.from({ length: 10 }, (_, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(4.5, 0.5), sm.clone()); scene.add(m); m.userData.k = i; return m; }); }
  S.wind = (T, k = 1) => S.streaks.forEach((m) => {
    const i = m.userData.k, ph = ((T * 0.9 + i * 0.37) % 1 + 1) % 1;
    m.visible = k > 0; m.position.set(FAN[0] + 1.5 + ph * 16, B + FL + 4.2 + ((i * 7) % 5 - 2) * 0.55 + ph * 2.2, FAN[1] - 1.5 + ((i * 3) % 5 - 2) * 0.5 - ph * 1.2);
    m.rotation.set(0, 0, 0.14); m.material.opacity = 0.5 * k * Math.sin(ph * Math.PI);
  });
  // the floor lamp, the shelf, the clock (4:00), the spare kites, the cat bed, a picture
  { const lx = OX - 13.5, lz = 8.6; const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 6.4, 8), mat(0x2a2a30)); pole.position.set(lx, B + FL + 3.2, lz); scene.add(pole);
    const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 1.3, 1.5, 16, 1, true), new THREE.MeshStandardMaterial({ color: 0xfff0d0, emissive: new THREE.Color(0xffc870), emissiveIntensity: 0.7, side: THREE.DoubleSide })); sh.position.set(lx, B + FL + 6.8, lz); scene.add(sh);
    box(scene, 1.6, 0.25, 1.6, 0x2a2a30, lx, B + FL + 0.12, lz, { r: 0.1 });
    S.roomLamp = new THREE.PointLight(0xffd49a, 0, 34, 1.2); S.roomLamp.position.set(lx + 1, B + FL + 7.4, lz - 1); scene.add(S.roomLamp); }
  K.shelf(scene, OX - 8.5, B + FL + 6.4, Z0 + 1.2, 5, 6, 3);
  { const cf = new THREE.Mesh(new THREE.CircleGeometry(0.95, 28), new THREE.MeshStandardMaterial({ map: clockFaceTex([4, 0]), roughness: 0.5 })); cf.position.set(OX - 5.4, B + FL + 8.2, Z1 - 0.82); cf.rotation.y = Math.PI; scene.add(cf);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.12, 8, 28), mat(0x8a5a3a)); rim.position.set(OX - 5.4, B + FL + 8.2, Z1 - 0.84); scene.add(rim); S.roomClock = [OX - 5.4, B + FL + 8.2, Z1 - 0.82]; }
  S.wallKites = [
    makeKite(scene, { c1: '#3ecf8e', c2: '#9ef0c8', edge: '#1f8a5a', deco: 'dot', tail: [0xffffff, 0x3ecf8e], s: 0.42, tailN: 4 }),
    makeKite(scene, { c1: '#7a4ad9', c2: '#c0a0f8', edge: '#4a2a99', deco: 'stripe', tail: [0xffd34d, 0x7a4ad9], s: 0.42, tailN: 4 }),
  ];
  S.wallKites.forEach((k) => { k.str.visible = false; k.tl.visible = false; });
  { const bedM = mat(0x5a7aa0, { roughness: 0.95 }); const bed = new THREE.Mesh(new THREE.TorusGeometry(1.2, 0.5, 10, 24), bedM); bed.rotation.x = Math.PI / 2; bed.position.set(OX - 3.2, B + FL + 0.45, -2.2); scene.add(bed);
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 0.3, 20), mat(0xf4efe2)); pad.position.set(OX - 3.2, B + FL + 0.2, -2.2); scene.add(pad); }
  K.frame(scene, OX - D + 0.85, B + FL + 6.4, -4.5, 3.2, 2.4, 0x8a5a3a, '#ffd34d');
  S.roomFill = new THREE.PointLight(0xfff0dc, 0, 36, 1.2); S.roomFill.position.set(OX - 6, B + FL + 8.8, -1); scene.add(S.roomFill);
  // outside: the front garden, a little fence and gate, a mailbox, flower beds
  for (let z = -11; z <= 11; z += 1.05) { if (Math.abs(z - DOORZ) < 2.0) continue; box(scene, 0.22, 2.4, 0.42, 0xfbfbf8, OX + 11.5, B + 1.2, z, { r: 0.04 }); }
  for (const y of [0.7, 1.8]) for (const [za, zb] of [[-11, DOORZ - 2], [DOORZ + 2, 11]]) box(scene, 0.16, 0.22, zb - za, 0xfbfbf8, OX + 11.36, B + y, (za + zb) / 2, { r: 0.03 });
  box(scene, 10.5, 0.12, 3.2, 0xe0d6c4, OX + 6.2, B + 0.08, DOORZ, { r: 0.03, cast: false });
  K.mailbox(scene, OX + 12.4, DOORZ + 2.8, -Math.PI / 2, 0x2f8fd6).position.y = B;
  K.signBoard(scene, ['ODELL'], OX + 12.7, B + 4.7, DOORZ + 2.8, 2.2, 0.7, { bg: '#ffffff', fg: '#2f5d8a' }, Math.PI / 2);
  K.flowerBed(scene, OX + 3.2, 8.4, 4.6, 3).position.y = B;
  K.bush(scene, OX + 2.0, -9.0, 1.1, 0x5dbb4f, 0xffd34d).position.y = B;
}

// ---------- the valley ----------
export function makeValley() {
  const scene = new THREE.Scene();
  const S = { scene, chars: {} };
  Object.assign(S, K.daylight(scene, { top: 0x5aa0e0, bottom: 0xd8ecfa, fog: 0xe8e0d0, near: 420, far: 2600, sun: 2.7, hemi: 1.2, shadow: 50 }));
  S.sky.visible = false;
  const skyM = new THREE.MeshBasicMaterial({ side: THREE.BackSide, fog: false, depthWrite: false });
  const skyMesh = new THREE.Mesh(new THREE.SphereGeometry(3000, 32, 16), skyM); scene.add(skyMesh);
  const SKY = { gold: skyTex('#4a8ad8', '#a8cceb', '#ffe2b0'), rain: skyTex('#5a6878', '#8a96a4', '#b4bcc4'), late: skyTex('#5a70c0', '#f0a8a0', '#ffd8a0') };
  // the ground: one wide plane along x, bent up into the two ridges
  { const gg = new THREE.PlaneGeometry(2800, 1800, 280, 3); gg.rotateX(-Math.PI / 2); gg.translate(40, 0, 0);
    const p = gg.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, G(p.getX(i))); gg.computeVertexNormals();
    const t = K.grassTex().clone(); t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(280, 180);
    const gm = new THREE.Mesh(gg, new THREE.MeshStandardMaterial({ map: t, color: 0xb0d488, roughness: 0.95 })); gm.receiveShadow = true; scene.add(gm); }
  K.mountains(scene, { r0: 1500, r1: 1900, n: 30, seed: 17 });
  // strips that lie on the ground (roads, paths, the creek)
  const strip = (x0, x1, z, w, material, dy = 0.06, seg = 90) => {
    const g = new THREE.PlaneGeometry(x1 - x0, w, seg, 1); g.rotateX(-Math.PI / 2); g.translate((x0 + x1) / 2, 0, z);
    const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, G(p.getX(i)) + dy); g.computeVertexNormals();
    const m = new THREE.Mesh(g, material); m.receiveShadow = true; scene.add(m); return m;
  };
  const asph = (L, w) => { const t = K.asphaltTex().clone(); t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(L / 20, w / 20); return new THREE.MeshStandardMaterial({ map: t, roughness: 0.85 }); };
  // Hill Street (from the foot of the ridge to Mr. Odell's gate), sidewalks, dashes; then Tower Lane to the creek
  strip(-321, -100, 0, 12, asph(221, 12), 0.08, 160);
  for (const s of [-1, 1]) strip(-321, -100, s * 8.0, 4, mat(0xe8e2d6, { roughness: 0.85 }), 0.12, 160);
  for (let x = -316; x < -104; x += 8) { const b = box(scene, 4, 0.06, 0.45, 0xf8f3d8, x, G(x) + 0.13, 0, { r: 0.02, cast: false }); b.rotation.z = Math.atan(slope(x)); }
  S.streetSign = K.signBoard(scene, ['HILL ST'], -196, 6.4, 11.2, 3.4, 1.0, { bg: '#2f7a4a', fg: '#ffffff' }, -Math.PI / 2);
  box(scene, 0.2, 6.2, 0.2, 0x8a8f98, -196, 3.1, 11.4, { r: 0.05 });
  // the main street through the town, and a cross street
  K.roadX(scene, 18, 330, 0, { w: 14, walk: 5 });
  K.roadZ(scene, -180, 180, 290, { w: 12, walk: 4 });
  // the park path and the creek with its stepping stones and a little footbridge
  strip(-75, 18, 4, 3.6, mat(0xd8c4a0, { roughness: 0.95 }), 0.07, 40);
  strip(-100, -86, 0, 3.6, mat(0xd8c4a0, { roughness: 0.95 }), 0.07, 10);
  { const wm = new THREE.MeshStandardMaterial({ map: waterTex(), roughness: 0.15, metalness: 0.1 }); S.waterMap = wm.map;
    const wtr = new THREE.Mesh(new THREE.PlaneGeometry(10, 1400), wm); wtr.rotation.x = -Math.PI / 2; wtr.position.set(CREEK, 0.12, 0); wtr.receiveShadow = true; scene.add(wtr);
    for (const s of [-1, 1]) { const bk = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1400), mat(0xc8b48a, { roughness: 0.95 })); bk.rotation.x = -Math.PI / 2; bk.position.set(CREEK + s * 5.6, 0.1, 0); scene.add(bk); }
    const r = rng(21); for (let k = 0; k < 70; k++) { const z = (r() - 0.5) * 600; if (Math.abs(z - 4) < 4) continue; box(scene, 0.6 + r() * 0.8, 0.4, 0.6 + r() * 0.8, 0x9a9a94, CREEK + (r() < 0.5 ? -1 : 1) * (5 + r() * 1.4), 0.25, z, { r: 0.2 }); }
    S.stones = STONES.map((x, i) => box(scene, 2.2, 0.7, 2.0, [0xa8a49c, 0x9a968e][i % 2], x, 0.35, 4 + [0.2, -0.3, 0.3, -0.1][i], { r: 0.3 }));
    const fb = new THREE.Group(); fb.position.set(CREEK, 0, -60); scene.add(fb);
    box(fb, 14, 0.5, 4, 0x9a6a43, 0, 1.2, 0, { r: 0.05 }); for (const s of [-1, 1]) { box(fb, 14, 0.3, 0.3, 0x8a5a3a, 0, 3.0, s * 1.9, { r: 0.05 }); for (let x = -6; x <= 6; x += 3) box(fb, 0.3, 1.9, 0.3, 0x8a5a3a, x, 2.1, s * 1.9, { r: 0.05 }); } }
  // the park: trees, benches, flower beds, lamp posts
  let ts = 0;
  const tree = (x, z, s = 1, kind = 'round') => { const t = K.leafyTree(scene, x, z, s, ++ts, kind); t.position.y = G(x) - 0.2; return t; };
  for (const [x, z, s] of [[-64, -22, 1.1], [-66, 34, 1.0], [-36, -30, 1.2], [-28, 52, 1.0], [-10, -18, 1.1], [4, 28, 0.9], [-60, 40, 1.0], [-30, -52, 1.1], [-4, 46, 1.0], [-46, -10, 0.9], [-18, 40, 1.1], [8, -40, 1.0]]) tree(x, z, s);
  K.bench(scene, -40, 9.0, Math.PI, 0x9a6a43); K.bench(scene, -14, -1.0, 0, 0x9a6a43);
  K.flowerBed(scene, -30, 14, 6, 3); K.flowerBed(scene, -56, -6, 5, 3); K.flowerBed(scene, -6, 10, 4, 2.6);
  for (const x of [-60, -24, 10]) K.lampPost(scene, x, 7.6, Math.PI);
  // the water tower, and a few trees along the lane
  waterTower(scene, TOWER[0], TOWER[1]);
  for (const [x, z] of [[-110, 16], [-122, -36], [-164, 18], [-176, -40], [-96, -24]]) tree(x, z, 1.0);
  // Hill Street's houses: stepped up the slope on stone plinths
  const HC = [[0xf3dcae, 0xb5473a, 0xd94a3d], [0xcfe4f2, 0x3a4a6a, 0xffd34d], [0xf6d6d6, 0x7a4a6a, 0x3ecf8e], [0xdcefd0, 0x8a5a3a, 0x2f8fd6], [0xfff0c8, 0x5a6a8a, 0xd9303d], [0xe8d8f0, 0x5a4a7a, 0xff9ac4]];
  const plinthM = new THREE.MeshStandardMaterial({ color: 0xc8b8a4, map: K.brickTex(), roughness: 0.9 });
  let hs = 0;
  const slopeHouse = (x, side) => {
    const c = HC[hs % HC.length]; hs++;
    const top = Math.max(G(x - 10), G(x + 10)), low = Math.min(G(x - 10), G(x + 10));
    const zf = side * 21, zc = zf + side * 6.5;
    const pl = new THREE.Mesh(new THREE.BoxGeometry(21.5, top - low + 1.5, 18), plinthM); pl.position.set(x, (top + low) / 2 - 0.75 + 0.05, zc + side * 0.5); pl.receiveShadow = pl.castShadow = true; scene.add(pl);
    const h = K.cottage(scene, { x, z: zf, ry: side > 0 ? Math.PI : 0, siding: c[0], roof: c[1], door: c[2], shutter: c[1], seed: hs, fence: false, porch: hs % 3 === 0 });
    h.g.position.y = top - 0.4;
    // steps down to the sidewalk
    for (let k = 0; k < 4; k++) box(scene, 4.0, 0.5, 1.0, 0xc8c0b4, x, top - 0.4 - k * (top - 0.4 - G(x)) / 4 - 0.25, zf - side * (1.2 + k * 0.9), { r: 0.04, cast: false });
    return h;
  };
  for (const x of [-214, -244, -274, -302]) slopeHouse(x, 1);
  for (const x of [-226, -258, -290]) slopeHouse(x, -1);
  for (const [x, z] of [[-236, 48], [-268, -46], [-300, 46], [-206, -44], [-318, -40]]) tree(x, z, 1.0);
  for (const x of [-210, -250, -290]) { K.lampPost(scene, x, 10.4, Math.PI).parent; }
  // the town: cottages along the main street, the town hall, shops, simple houses behind
  const TC = [[0xf3dcae, 0xb5473a, 0xd94a3d, 0x2f5d8a], [0xcfe4f2, 0x3a4a6a, 0xffd34d, 0x2f5d8a], [0xf6d6d6, 0x7a4a6a, 0x3ecf8e, 0x7a4a6a], [0xdcefd0, 0x8a5a3a, 0x2f8fd6, 0x3a7a4a], [0xfff0c8, 0x5a6a8a, 0xd9303d, 0x5a6a8a]];
  S.houses = [];
  const house = (x, side) => { const c = TC[hs % TC.length]; hs++; const h = K.cottage(scene, { x, z: side * 31, ry: side > 0 ? Math.PI : 0, siding: c[0], roof: c[1], door: c[2], shutter: c[3], seed: hs, porch: hs % 3 === 0 }); S.houses.push(h); return h; };
  for (const x of [36, 68, 100, 132, 164, 196, 228, 260, 322]) house(x, 1);
  for (const x of [36, 68, 100, 228, 260, 322]) house(x, -1);
  townHall(scene, S);
  K.shop(scene, { x: 196, z: -31, ry: 0, W: 20, sign: 'BAKERY', signBg: '#e0702a', awning: [0xff9ac4, 0xffffff], wall: 0xf6e2c8 });
  for (let x = 30; x < 330; x += 34) { simpleHouse(scene, x, 0, 66, Math.PI, TC[(x / 34 | 0) % 5], 1); simpleHouse(scene, x + 14, 0, -66, 0, TC[(x / 34 + 2 | 0) % 5], 2); }
  for (let x = 40; x < 330; x += 40) { simpleHouse(scene, x + 6, 0, 104, Math.PI, TC[(x / 40 + 1 | 0) % 5], 3); simpleHouse(scene, x - 4, 0, -104, 0, TC[(x / 40 + 3 | 0) % 5], 4); }
  for (let x = 30; x < 330; x += 32) { tree(x + 16, 14.5, 0.85); tree(x, -14.5, 0.85); }
  S.lampHeads = [];
  for (let x = 24; x < 330; x += 44) { S.lampHeads.push(K.lampPost(scene, x, 11.6, Math.PI)); if (x + 22 !== 134) S.lampHeads.push(K.lampPost(scene, x + 22, -11.6)); }
  // the flagpole and its flag (limp, or flying)
  box(scene, 0.35, 24, 0.35, 0xe8e8ec, FLAG[0], 12, FLAG[1], { r: 0.1 }); box(scene, 0.8, 0.8, 0.8, 0xf2c14e, FLAG[0], 24.3, FLAG[1], { r: 0.35 });
  S.flag = new THREE.Group(); S.flag.position.set(FLAG[0] + 0.2, 23.2, FLAG[1]); scene.add(S.flag);
  { const fg = new THREE.PlaneGeometry(5, 3, 14, 4); fg.translate(2.5, -1.5, 0); S.flagGeo = fg; S.flagBase = fg.attributes.position.array.slice();
    const fm = new THREE.Mesh(fg, new THREE.MeshStandardMaterial({ map: flagTex(), side: THREE.DoubleSide, roughness: 0.8 })); fm.castShadow = true; S.flag.add(fm); }
  // limp = 1: it hangs straight down beside the pole (no wind at all); limp = 0: it flies
  S.setFlag = (T, limp) => {
    const p = S.flagGeo.attributes.position, b = S.flagBase;
    for (let i = 0; i < p.count; i++) {
      const x = b[i * 3], y = b[i * 3 + 1], u = x / 5;
      const fx = x, fy = y, fz = Math.sin(u * 4 - T * 7) * 0.45 * u;
      const hx = 0.25 * Math.sin(u * 2.2), hy = y * 0.55 - x * 0.98, hz = Math.sin(u * 3.0 + y) * 0.18;
      p.setXYZ(i, lerp(fx, hx, limp), lerp(fy, hy, limp), lerp(fz, hz, limp));
    }
    p.needsUpdate = true; S.flagGeo.computeVertexNormals();
  };
  // chimney smoke (straight up when there's no wind)
  { const pm = new THREE.SpriteMaterial({ map: K.puffTex(), color: 0xe8e8ee, transparent: true, opacity: 0.6, depthWrite: false });
    S.puffs = Array.from({ length: 36 }, () => { const s = new THREE.Sprite(pm.clone()); s.visible = false; scene.add(s); return s; }); }
  S.smoke = (T, srcs, wind = 0) => {
    S.puffs.forEach((s, i) => {
      const src = srcs[i % srcs.length]; if (!src) { s.visible = false; return; }
      const ph = ((T * 0.28 + (i / srcs.length | 0) * 0.17 + (i % srcs.length) * 0.31) % 1 + 1) % 1;
      s.visible = true; s.position.set(src[0] + wind * ph * 14 + Math.sin(T + i) * 0.3 * ph, src[1] + ph * 16, src[2] + Math.cos(T * 0.8 + i) * 0.3 * ph);
      const k = 1.4 + ph * 4.5; s.scale.set(k, k, 1); s.material.opacity = 0.55 * Math.sin(Math.PI * Math.min(1, ph * 1.2)) * (1 - ph * 0.3);
    });
  };
  S.chimneyOf = (h) => { h.g.updateMatrixWorld(true); return h.g.localToWorld(new THREE.Vector3(20 / 2 - 4.5, 14 + 8.9, -14 * 0.55)).toArray(); };
  // Mr. Odell's house, and the granddaughter's (pink, up on the east ridge) with her garden
  odellHouse(scene, S);
  { const gp = new THREE.Group(); gp.position.y = EH - 0.1; scene.add(gp);
    S.gdHouse = K.cottage(gp, { x: GD, z: 0, ry: -Math.PI / 2, siding: 0xf6c8d8, roof: 0x7a4a6a, door: 0x2f8fd6, shutter: 0x7a4a6a, seed: 77, fence: true, porch: true });
    for (const [x, z, s] of [[420, 30, 1.2], [416, -32, 1.1], [440, 6, 1.3]]) tree(x, z, s);
    K.flowerBed(gp, 388, 10, 5, 3); K.flowerBed(gp, 388, -12, 4, 2.6); }
  for (const [x, z] of [[350, 40], [362, -50], [330, 20], [372, 60], [338, -30]]) tree(x, z, 1.1);
  for (let k = 0; k < 10; k++) { const x = 420 + k * 22, z = -120 + (k % 4) * 70; simpleHouse(scene, x, G(x) - 0.2, z, -Math.PI / 2, TC[k % 5], k); }
  for (let k = 0; k < 8; k++) { const x = -370 - k * 26, z = -120 + (k % 4) * 75; if (Math.abs(z) < 30) continue; simpleHouse(scene, x, G(x) - 0.2, z, Math.PI / 2, TC[(k + 2) % 5], k); }
  { const r = rng(41); for (let k = 0; k < 70; k++) { const side = r() < 0.5 ? -1 : 1; const x = side < 0 ? -205 - r() * 180 : 285 + r() * 170; const z = (r() - 0.5) * 520; if (Math.abs(z) < 34 && side < 0) continue; if (Math.abs(z) < 26 && side > 0 && x > 370) continue; const t = r() < 0.4 ? K.pine(scene, x, z, 0.9 + r() * 0.5) : K.leafyTree(scene, x, z, 0.9 + r() * 0.4, 200 + k); t.position.y = G(x) - 0.2; } }
  // ---- people ----
  const mk = (k, look) => { const c = new Character(look); c.root.visible = false; scene.add(c.root); S.chars[k] = c; return c; };
  S.nora = mk('nora', LOOK.nora); S.odell = mk('odell', LOOK.odell); S.gd = mk('gd', LOOK.gd);
  S.crowd = CROWD.map((l, i) => mk('crowd' + i, l));
  S.cat = new Pet({ kind: 'cat', fur: 0x8a8f9a, belly: 0xf4f4f4, ear: 0x6a6f7a, collar: 0xd9303d, tag: 0xf5c542, scale: 0.4 }); scene.add(S.cat.root);
  for (let k = 0; k < 3; k++) box(S.cat.body, 1.74, 0.2, 0.28, 0x5f6470, 0, 0.62, 0.7 - k * 0.7, { r: 0.08 });
  // the fishing rod (in his right hand): cork grip, the rod, the guides, the reel with its crank
  S.rod = new THREE.Group(); scene.add(S.rod);
  { const rodM = mat(0x2a3a5a, { roughness: 0.35, metalness: 0.3 });
    const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 1.4, 10), mat(0xc8a070, { roughness: 0.9 })); grip.rotation.x = Math.PI / 2; grip.position.z = 0.1; S.rod.add(grip);
    const blank = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.07, 6.2, 8), rodM); blank.rotation.x = Math.PI / 2; blank.position.z = 3.9; S.rod.add(blank);
    for (let k = 0; k < 5; k++) { const gr = new THREE.Mesh(new THREE.TorusGeometry(0.1 - k * 0.012, 0.02, 6, 12), mat(0xd8dde4, { metalness: 0.6 })); gr.position.set(0, -0.12, 1.8 + k * 1.15); S.rod.add(gr); }
    S.reel = new THREE.Group(); S.reel.position.set(0, -0.4, 0.55); S.rod.add(S.reel);
    const spool = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.34, 18), mat(0xd9303d, { roughness: 0.4, metalness: 0.3 })); spool.rotation.z = Math.PI / 2; S.reel.add(spool);
    const line = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.36, 18), mat(0xf4f0e6)); line.rotation.z = Math.PI / 2; S.reel.add(line);
    S.crank = new THREE.Group(); S.crank.position.x = 0.24; S.reel.add(S.crank);
    box(S.crank, 0.08, 0.6, 0.12, 0xd8dde4, 0.02, 0.25, 0, { r: 0.03 }); box(S.crank, 0.22, 0.2, 0.2, 0x1e1e22, 0.14, 0.5, 0, { r: 0.08 }); }
  S.rodTip = () => { S.rod.updateMatrixWorld(true); return S.rod.localToWorld(new THREE.Vector3(0, 0, 7.0)).toArray(); };
  S.reelPt = () => { S.rod.updateMatrixWorld(true); return S.rod.localToWorld(new THREE.Vector3(0, -0.15, 0.55)).toArray(); };
  // Nora's binoculars (held to her eyes), her backpack
  S.binos = new THREE.Group(); S.nora.head.add(S.binos); S.binos.position.set(0, 0.5, 0.95);
  for (const sx of [-0.3, 0.3]) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 0.7, 12), mat(0x2a2a30, { roughness: 0.5 })); b.rotation.x = Math.PI / 2; b.position.x = sx; S.binos.add(b);
    const l = new THREE.Mesh(new THREE.CircleGeometry(0.2, 12), mat(0x7fc4f0, { roughness: 0.05, metalness: 0.4 })); l.position.set(sx, 0, 0.36); S.binos.add(l); }
  box(S.binos, 0.4, 0.16, 0.3, 0x2a2a30, 0, 0, 0, { r: 0.05 });
  S.pack = box(S.nora.torso || S.nora.body, 1.3, 1.5, 0.6, 0xe0453a, 0, 0, -0.75, { r: 0.2 });
  // an umbrella (for the rain): its pole held upright in a right hand
  S.umb = new THREE.Group(); scene.add(S.umb);
  { const can = new THREE.Mesh(new THREE.ConeGeometry(3.0, 1.3, 10, 1, true), mat(0xd9303d, { roughness: 0.6, side: THREE.DoubleSide })); can.position.y = 4.4; can.castShadow = true; S.umb.add(can);
    const pl = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 4.8, 6), mat(0x2a2a30)); pl.position.y = 2.4; S.umb.add(pl);
    box(S.umb, 0.12, 0.12, 0.5, 0x2a2a30, 0, 0, 0.2, { r: 0.04 }); }
  S.holdUmb = (c) => { c.root.updateMatrixWorld(true); const h = new THREE.Vector3(0, -1.8, 0.3); c.shR.localToWorld(h); S.umb.visible = true; S.umb.position.copy(h); S.umb.rotation.set(0, 0, 0.06); };
  // speech bubbles
  S.bubbles = Array.from({ length: 6 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthTest: false, depthWrite: false })); s.renderOrder = 10; s.visible = false; scene.add(s); return s; });
  const bubbleCache = {};
  S.say = (i, text, pos, k = 1, size = 1.6) => {
    const s = S.bubbles[i]; if (k <= 0) { s.visible = false; return; }
    if (!bubbleCache[text]) bubbleCache[text] = bubbleTex(text); s.material.map = bubbleCache[text]; s.material.needsUpdate = true;
    s.visible = true; s.position.set(pos[0], pos[1], pos[2]); const e = size * (0.6 + 0.4 * Math.min(1, k * 1.6)); s.scale.set(e * 1.7, e, 1); s.material.opacity = Math.min(1, k * 3);
  };
  // the kites
  S.ky = makeKite(scene, { c1: '#ffd23a', c2: '#ffe98a', edge: '#e89a10', deco: 'sun', tail: [0xff9a1a, 0xffffff, 0xd9303d], s: 1.0, width: 3.2 });
  S.kr = makeKite(scene, { c1: '#e8333f', c2: '#ff8a96', edge: '#a8202a', deco: 'heart', tail: [0xffffff, 0xff6f91], s: 0.78, width: 3.0, tailN: 8 });
  const KC = [['#2f8fd6', '#9fd0f8', '#1a5a9a', 'stripe'], ['#3ecf8e', '#a8f0d0', '#1f8a5a', 'dot'], ['#7a4ad9', '#c4a8f8', '#4a2a99', null], ['#ff6f91', '#ffc0d0', '#c0406a', 'dot'],
    ['#ff9a1a', '#ffd08a', '#c06a10', 'stripe'], ['#2fa8a0', '#a0e8e0', '#1a6a64', null], ['#ffffff', '#d8e8f8', '#8aa0b8', 'stripe'], ['#e0453a', '#ffd34d', '#a0302a', null]];
  S.kites = Array.from({ length: 28 }, (_, i) => { const c = KC[i % KC.length]; return makeKite(scene, { c1: c[0], c2: c[1], edge: c[2], deco: c[3], tail: [0xffffff, parseInt(c[0].slice(1), 16)], s: 0.8 + (i % 3) * 0.12, width: 2.0, tailN: 6 }); });
  { const r = rng(33); S.kiteSpots = S.kites.map((_, i) => {
      let x, y, z; do { x = -70 + r() * 280; y = 52 + r() * 66; z = -90 + r() * 140; } while (Math.hypot(x - 102, (y - 85) * 1.4, z - 3) < 30);
      const ax = x + (r() - 0.5) * 60, az = z + 30 + r() * 50;
      return { P: [x, y, z], A: [ax, G(ax) + 3, az], seed: r() * 6 };
    }); }
  // rain
  { const n = 900; S.rainMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(0.05, 1.6, 0.05), new THREE.MeshBasicMaterial({ color: 0xe4ecf4, transparent: true, opacity: 0.55, depthWrite: false }), n);
    S.rainMesh.frustumCulled = false; S.rainMesh.visible = false; scene.add(S.rainMesh);
    const r = rng(5); S.rainSeeds = Array.from({ length: n }, () => [r(), r(), r(), r()]); }
  const M4 = new THREE.Matrix4(), q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, 0.12)), one = new THREE.Vector3(1, 1, 1), v3 = new THREE.Vector3();
  S.rain = (T, C, on) => {
    S.rainMesh.visible = on; if (!on) return;
    const R = 22, Hh = 30;
    S.rainSeeds.forEach(([a, b, c, d], i) => {
      const ph = ((c - T * (1.1 + d * 0.4)) % 1 + 1) % 1;
      v3.set(C.position.x + (a - 0.5) * R * 2 + ph * 3, C.position.y - Hh / 2 + ph * Hh, C.position.z + (b - 0.5) * R * 2);
      M4.compose(v3, q, one); S.rainMesh.setMatrixAt(i, M4);
    });
    S.rainMesh.instanceMatrix.needsUpdate = true;
  };
  S.glint = K.sparkle(scene, 0xffffff);

  // ---------- helpers ----------
  S.put = (c, x, z, ry, pose = {}, face = 'neutral', y = null) => { c.root.visible = true; c.at(x, y ?? G(x), z, ry); c.pose(pose); if (face) c.setFace(face); return c; };
  S.hand = (c, right = true) => { c.root.updateMatrixWorld(true); const v = new THREE.Vector3(0, -1.85, 0.12); (right ? c.shR : c.shL).localToWorld(v); return v.toArray(); };
  S.headPos = (c, up = 0) => { c.root.updateMatrixWorld(true); const m = new THREE.Vector3(); c.head.getWorldPosition(m); m.y += up * c.root.scale.y; return m.toArray(); };
  S.catAt = (x, y, z, ry, pose = {}, face = null) => { S.cat.root.visible = true; S.cat.at(x, y, z, ry); S.cat.pose(pose); if (face) S.cat.setFace(face); return S.cat; };
  // the rod in Odell's right hand, pointing at `aim` (a world point)
  S.holdRod = (c, aim) => {
    c.root.updateMatrixWorld(true);
    const h = new THREE.Vector3(0, -1.8, 0.3); c.shR.localToWorld(h);
    S.rod.visible = true; S.rod.position.copy(h); S.rod.lookAt(aim[0], aim[1], aim[2]);
  };
  S.mode = (m) => {
    const rain = m === 'rain', late = m === 'late';
    skyM.map = SKY[m] || SKY.gold; skyM.needsUpdate = true;
    scene.fog.color.setHex(rain ? 0x9aa4ae : late ? 0xf0c8b0 : 0xf0e4cc);
    S.sun.intensity = rain ? 0.7 : late ? 2.2 : 2.7; S.sun.color.setHex(rain ? 0xc8d0d8 : late ? 0xffb880 : 0xffe8c8);
    S.hemi.intensity = rain ? 1.35 : 1.2; S.hemi.color.setHex(rain ? 0xb8c4d0 : late ? 0xffd0b8 : 0xdcefff); S.hemi.groundColor.setHex(rain ? 0x5a6a5a : 0x7fae5a);
    S.lampHeads.forEach((hd) => { if (hd && hd.emissiveIntensity !== undefined) hd.emissiveIntensity = rain ? 0.6 : 0; });
    S.waterMap.offset.y = 0;
    S.m = m;
  };
  S.sunOn = (x, z, k = 0.7) => {
    S.sun.position.set(x + 80 * k, 70 * k, z + 60 * k); S.sun.target.position.set(x, G(x), z);
    const sc = S.sun.shadow.camera; sc.left = sc.bottom = -50 * k; sc.right = sc.top = 50 * k; sc.near = 1; sc.far = 400; sc.updateProjectionMatrix();
  };
  S.layout = (C) => { skyMesh.position.copy(C.position); };
  S.reset = (m = 'gold') => { S.photo.visible = true;
    for (const c of Object.values(S.chars)) c.root.visible = false;
    S.cat.root.visible = false; S.rod.visible = false; S.binos.visible = false; S.umb.visible = false; S.pack.visible = true;
    S.ky.show(false); S.kr.show(false); S.kites.forEach((k) => k.show(false));
    S.wallKites.forEach((k, i) => { k.g.visible = true; k.str.visible = false; k.tl.visible = true; k.set(0, [OX - OD + 1.3, WH + FL + 6.8, -1.2 + i * 6.5 + 2.6], [OX + 20, WH + FL + 6.8, -1.2 + i * 6.5 + 2.6], { sway: 0, tilt: 0, sag: 0 }); k.str.visible = false; });
    S.bubbles.forEach((b) => { b.visible = false; });
    S.puffs.forEach((p) => { p.visible = false; });
    S.streaks.forEach((p) => { p.visible = false; });
    S.rainMesh.visible = false; S.glint([0, 0, 0], 1, 0);
    S.openWin(1); S.openDoor(0); S.blow(0, 0); S.fanSpin(0, 0);
    S.roomLamp.intensity = 0; S.roomFill.intensity = 0;
    S.setClock(3, 58); S.setFlag(0, 0); S.vane.rotation.y = 0;
    S.mode(m);
  };
  S.reset('gold');
  return S;
}

// ---------- the classroom ----------
const KIDS = [
  { skin: 0xf3c9a2, hair: 0x7a3e1e, hairStyle: 'bob', shirt: 0xff6f91, pants: 0x34405e, sneakers: 0xffffff, scale: 0.68 },
  { skin: 0x8a5a3a, hair: 0x1f1a18, hairStyle: 'afro', shirt: 0x3ecf8e, pants: 0x2e2e38, sneakers: 0xe0453a, scale: 0.7 },
  { skin: 0xe8b48a, hair: 0xd8b070, hairStyle: 'spiky', shirt: 0xffd34d, pants: 0x34405e, sneakers: 0x2f8fd6, scale: 0.7 },
  { skin: 0xc68a5e, hair: 0x2a1c14, hairStyle: 'pigtails', shirt: 0x7a4ad9, pants: 0x3a2f45, sneakers: 0xffd34d, scale: 0.66 },
  { skin: 0xf0c8a8, hair: 0x4a2a17, hairStyle: 'messy', shirt: 0xe0453a, pants: 0x34405e, sneakers: 0xffffff, glasses: true, scale: 0.7 },
  { skin: 0x9c6a45, hair: 0x1a1a1e, hairStyle: 'long', shirt: 0x2fa8a0, pants: 0x2e2e38, sneakers: 0xff6f91, scale: 0.68 },
].map((o) => ({ roblox: true, ...o }));
export const DESKS = [[-9, 2], [0, 2], [9, 2], [-9, 9], [0, 9], [9, 9]];
export function makeSchool() {
  const scene = new THREE.Scene();
  const S = { scene, chars: {} };
  scene.background = new THREE.Color(0xf6e7c8);
  const hemi = new THREE.HemisphereLight(0xfff4e6, 0xb89a7a, 1.3); scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xfff0d6, 1.6); sun.position.set(30, 40, 30); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, near: 1, far: 140 }); sun.shadow.bias = -0.0004; scene.add(sun);
  const fill = new THREE.PointLight(0xfff2dc, 40, 60, 1.2); fill.position.set(0, 13, 6); scene.add(fill);
  K.room(scene, 0, 0, { W: 40, D: 30, H: 15, wall: 0xf2e2c0, floor: 'wood' });
  // the board (Nora's drawing) on the back wall, the teacher's desk, posters, a globe
  box(scene, 22.6, 9.6, 0.4, 0x8a5a3a, -2, 8.2, -14.5, { r: 0.08 });
  { const bt = boardTex(); const bd = new THREE.Mesh(new THREE.PlaneGeometry(21.6, 8.8), new THREE.MeshStandardMaterial({ map: bt, emissive: new THREE.Color(0xffffff), emissiveMap: bt, emissiveIntensity: 0.12, roughness: 0.9 })); bd.position.set(-2, 8.2, -14.25); scene.add(bd); }
  box(scene, 21.6, 0.3, 0.8, 0x8a5a3a, -2, 3.6, -14.0, { r: 0.04 });
  K.table(scene, 13, -9, { W: 7, D: 4, H: 3.4, color: 0x8a5a3a });
  { const gl = new THREE.Mesh(new THREE.SphereGeometry(0.9, 20, 14), mat(0x2f8fd6, { roughness: 0.4 })); gl.position.set(14.5, 4.9, -9); scene.add(gl); }
  K.frame(scene, 14, 9, -14.6, 4, 3, 0x2f5d8a, '#ffd34d'); K.frame(scene, -17, 9, -14.6, 3, 4, 0xd9303d, '#3ecf8e');
  DESKS.forEach(([x, z]) => { K.table(scene, x, z, { W: 5, D: 3.2, H: 2.8, color: 0xc8a070 }); K.chair(scene, x, z + 2.4, Math.PI, 0x3a7bd5); });
  const mk = (k, look) => { const c = new Character(look); c.root.visible = false; scene.add(c.root); S.chars[k] = c; return c; };
  S.nora = mk('nora', LOOK.nora);
  S.teacher = mk('teacher', { roblox: true, skin: 0xf0c8a8, hair: 0x7a3e1e, hairStyle: 'bun', glasses: true, shirt: 0xf4efe2, jacket: 0x3a8a4a, pants: 0x34405e, shoes: 0x2a1c14, scale: 0.96 });
  S.kids = KIDS.map((l, i) => mk('kid' + i, l));
  S.pointer = new THREE.Group(); S.nora.shR.add(S.pointer); S.pointer.position.set(0, -1.85, 0.3);
  box(S.pointer, 0.1, 0.1, 3.4, 0x8a5a3a, 0, 0, 1.6, { r: 0.03 });
  S.put = (c, x, z, ry, pose = {}, face = 'neutral', y = 0) => { c.root.visible = true; c.at(x, y, z, ry); c.pose(pose); if (face) c.setFace(face); return c; };
  S.layout = () => {};
  S.reset = () => { for (const c of Object.values(S.chars)) c.root.visible = false; };
  return S;
}
