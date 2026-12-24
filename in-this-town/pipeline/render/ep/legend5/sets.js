// Sets for "Town Legends #5: The Lost and Found" (a snowy winter legend).
// The little snowy train station: a long wooden platform of planks (the very last board at the far end lifts up), a
// canopy with a hanging clock, the station building with the LOST & FOUND chest by the door, a ticket booth, benches,
// lamps and the tracks; the frozen pond with its skaters; a snowy night street of houses; Mr. Pip's flashlight, his
// sack, the little silver watch; and for the flashback, a steam train.
// Moods: a white winter day, a blue dusk, night; the flashback uses the dusk with a sepia grade.
import * as THREE from 'three';
import { box, mat, geo, canvasTex, rng, clamp, lerp, glowSprite } from '/src/lib.js';
import { Character } from '/src/char.js';
import * as K from '/src/kit.js';

export const PLAT = [0, 0];           // the platform centre; it runs along x, from x = -PL to +PL, z from -PD to +PD
export const PL = 32, PD = 4, PY = 1.2;
export const BOARD_W = 1.6;           // the planks run across the platform (along z); the last one is at x = PL - BOARD_W / 2
export const BOOTH = [-14, -1.2];     // the ticket booth (Mia hides on its west side)
export const BOX = [-5, -3.0];        // the Lost & Found chest, against the station wall (its front faces +z)
export const RAIL_Z = [6.6, 8.6];     // the two rails (the track bed is at ground level, in front of the platform)
export const POND = [0, 160];         // the frozen pond (centre), across town
export const STREET = [220, 0];       // the night street (runs along z)

const LOOK = {
  mia: { roblox: true, skin: 0xf3c9a2, hair: 0x5a2e1a, hairStyle: 'pigtails', shirt: 0xffd34d, jacket: 0x3a6ad9, pants: 0x34405e, jeans: true,
    sneakers: 0xffffff, sole: 0xd9303d, hat: 'beanie', hatColor: 0xd9303d, scale: 0.72 },
  pip: { roblox: true, skin: 0xf0c8a8, hair: 0xe8e8ec, hairStyle: 'short', shirt: 0xf4efe2, jacket: 0x1e2a5a, pants: 0x1e2a5a, glasses: true,
    mustache: 0xe8e8ec, buttons: 0xffd34d, hat: 'cap', hatColor: 0x1e2a5a, shoes: 0x1e1e22, scale: 0.94 },
  boy: { roblox: true, skin: 0xf0c8a8, hair: 0x6a4228, hairStyle: 'messy', shirt: 0xf4efe2, jacket: 0x9a8670, pants: 0x6a5c4e, hat: 'cap', hatColor: 0x7a6a56,
    shoes: 0x2a1c14, scale: 0.66 },
  pdad: { roblox: true, skin: 0xf0c8a8, hair: 0x4a3020, hairStyle: 'short', shirt: 0xf4efe2, jacket: 0x6a6a78, pants: 0x50505c, mustache: 0x4a3020,
    hat: 'tophat', hatColor: 0x1e1e22, bowtie: 0x8a1f2a, shoes: 0x1e1e22, scale: 1.02 },
  bro: { roblox: true, skin: 0xf3c9a2, hair: 0x5a2e1a, hairStyle: 'spiky', shirt: 0x3ecf8e, jacket: 0xd9303d, pants: 0x2a2d35, sneakers: 0x2f8fd6, scale: 0.6 },
};
const CROWD = [
  { skin: 0xf3c9a2, hair: 0x7a3e1e, hairStyle: 'long', shirt: 0xf4efe2, jacket: 0xd94a3d, pants: 0x3a2f45, shoes: 0x2a1c14, hat: 'beanie', hatColor: 0xffd34d, scale: 0.96 },
  { skin: 0xc68a5e, hair: 0x2a1c14, hairStyle: 'short', shirt: 0xf4efe2, jacket: 0x2f5d8a, pants: 0x2e2e38, hat: 'beanie', hatColor: 0xffd34d, shoes: 0x1e1e22, scale: 1.0 },
  { skin: 0x8a5a3a, hair: 0x1a1a1e, hairStyle: 'afro', shirt: 0xffd34d, jacket: 0x3a8a4a, pants: 0x2a2d35, shoes: 0x1e1e22, scale: 1.02 },
  { skin: 0xf0c8a8, hair: 0xd8b070, hairStyle: 'ponytail', shirt: 0xf4efe2, jacket: 0x2fa8a0, pants: 0x34405e, shoes: 0x2a1c14, hat: 'beanie', hatColor: 0xff6f91, scale: 0.94 },
  { skin: 0xe8b48a, hair: 0x4a2a17, hairStyle: 'messy', shirt: 0xd9303d, jacket: 0xf4efe2, pants: 0x34405e, sneakers: 0x3ecf8e, scale: 0.74 },
  { skin: 0xf3c9a2, hair: 0xd8d8dc, hairStyle: 'short', shirt: 0xf4efe2, jacket: 0x6b4630, pants: 0x2e2e38, glasses: true, mustache: 0xd8d8dc, hat: 'tophat', hatColor: 0x1e1e22, shoes: 0x1e1e22, scale: 1.0 },
  { skin: 0x9c6a45, hair: 0x2a1c14, hairStyle: 'bun', shirt: 0xf4efe2, jacket: 0xb68cf0, pants: 0x3a2f45, shoes: 0x2a1c14, scale: 0.95 },
  { skin: 0xf3c9a2, hair: 0x1f1a18, hairStyle: 'curly', shirt: 0x2f8fd6, jacket: 0xffd34d, pants: 0x2a2d35, sneakers: 0xffffff, hat: 'beanie', hatColor: 0x3ecf8e, scale: 0.72 },
  { skin: 0xc68a5e, hair: 0x7a3e1e, hairStyle: 'bob', shirt: 0xf4efe2, jacket: 0x3a4a8a, pants: 0x2e2e38, shoes: 0x1e1e22, scale: 0.97 },
  { skin: 0xf0c8a8, hair: 0x3a2414, hairStyle: 'short', shirt: 0xf4efe2, jacket: 0x8a1f2a, pants: 0x2a2d35, beard: 0x3a2414, hat: 'beanie', hatColor: 0x2f8fd6, shoes: 0x1e1e22, scale: 1.04 },
  { skin: 0x8a5a3a, hair: 0x1a1a1e, hairStyle: 'pigtails', shirt: 0xffd34d, jacket: 0xff6f91, pants: 0x34405e, sneakers: 0xb68cf0, scale: 0.68 },
  { skin: 0xf3c9a2, hair: 0xb5602a, hairStyle: 'long', shirt: 0xf4efe2, jacket: 0x3ecf8e, pants: 0x3a2f45, shoes: 0x2a1c14, hat: 'beanie', hatColor: 0x2f8fd6, scale: 0.93 },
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

// the platform planks: warm weathered wood with grain, the gaps between boards dark
const plankTex = () => canvasTex(128, 512, (g, w, h) => {
  g.fillStyle = '#9a6a43'; g.fillRect(0, 0, w, h);
  const r = rng(21);
  for (let k = 0; k < 60; k++) { g.strokeStyle = `rgba(${60 + r() * 40},${35 + r() * 25},20,${0.25 + r() * 0.3})`; g.lineWidth = 1 + r() * 2; const x = r() * w; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + 6, h * 0.3, x - 6, h * 0.7, x + 2, h); g.stroke(); }
  g.fillStyle = 'rgba(255,255,255,0.5)'; for (let k = 0; k < 160; k++) g.fillRect(r() * w, r() * h, 2 + r() * 5, 2 + r() * 4);
  g.fillStyle = '#3a2416'; g.fillRect(0, 0, 3, h); g.fillRect(w - 3, 0, 3, h);
});
const stationSign = (t, bg = '#1e2a5a', fg = '#ffd34d', w = 1024, h = 200, px = 110) => canvasTex(w, h, (g) => {
  g.fillStyle = bg; g.fillRect(0, 0, w, h); g.strokeStyle = fg; g.lineWidth = 12; g.strokeRect(10, 10, w - 20, h - 20);
  g.fillStyle = fg; g.font = `700 ${px}px "DejaVu Serif"`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, w / 2, h / 2 + 6);
});
const clockTex = () => canvasTex(256, 256, (g, w) => {
  const c = w / 2; g.fillStyle = '#fffaf0'; g.beginPath(); g.arc(c, c, c - 2, 0, 7); g.fill();
  g.strokeStyle = '#1e1a18'; g.lineWidth = 8; g.beginPath(); g.arc(c, c, c - 8, 0, 7); g.stroke();
  for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; g.lineWidth = k % 3 ? 4 : 9; g.beginPath(); g.moveTo(c + Math.sin(a) * (c - 16), c - Math.cos(a) * (c - 16)); g.lineTo(c + Math.sin(a) * (c - 34), c - Math.cos(a) * (c - 34)); g.stroke(); }
});
const homeworkTex = () => canvasTex(256, 320, (g, w, h) => {
  g.fillStyle = '#fbfbf4'; g.fillRect(0, 0, w, h); g.strokeStyle = '#9ec4f0'; g.lineWidth = 2; for (let y = 50; y < h; y += 22) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
  g.strokeStyle = '#ff8a8a'; g.beginPath(); g.moveTo(34, 0); g.lineTo(34, h); g.stroke();
  g.fillStyle = '#2a2a6a'; g.font = '700 30px Montserrat'; g.fillText('HOMEWORK', 48, 36); g.font = '600 20px Montserrat'; ['2 + 2 = ?', '7 x 3 = ?', 'Spell: train'].forEach((t, k) => g.fillText(t, 48, 92 + k * 44));
});

// a flashlight (pointing along +z of its group): body, lens, a soft beam cone and a real spotlight
let GLOW = null;
function flashlight(p, store, real = false) {
  GLOW = GLOW || glowSprite();
  const g = new THREE.Group(); p.add(g);
  const bm = mat(0x2a2a30, { roughness: 0.4, metalness: 0.6 });
  const bd = new THREE.Mesh(geo('l5fl', () => new THREE.CylinderGeometry(0.16, 0.16, 0.9, 10)), bm); bd.rotation.x = Math.PI / 2; g.add(bd);
  const hd = new THREE.Mesh(geo('l5flh', () => new THREE.CylinderGeometry(0.26, 0.18, 0.3, 12)), bm); hd.rotation.x = Math.PI / 2; hd.position.z = 0.55; g.add(hd);
  const ln = new THREE.Mesh(geo('l5fll', () => new THREE.CircleGeometry(0.22, 14)), new THREE.MeshBasicMaterial({ color: 0xfff4d0, toneMapped: false })); ln.position.z = 0.71; g.add(ln);
  const beamM = new THREE.MeshBasicMaterial({ color: 0xfff0c8, transparent: true, opacity: 0.05, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false });
  const cone = new THREE.Mesh(geo('l5beam', () => { const c = new THREE.ConeGeometry(1.0, 8, 24, 1, true); c.translate(0, -4, 0); c.rotateX(-Math.PI / 2); return c; }), beamM); cone.position.z = 0.72; g.add(cone);
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW, color: 0xfff0c8, transparent: true, opacity: 0.45, depthWrite: false, blending: THREE.AdditiveBlending })); glow.scale.set(0.4, 0.4, 1); glow.position.z = 0.8; g.add(glow);
  let spot = null;
  if (real) { spot = new THREE.SpotLight(0xfff0c8, 0, 26, 0.38, 0.6, 1.3); spot.position.set(0, 0, 0.7); const tg = new THREE.Object3D(); tg.position.set(0, 0, 10); g.add(tg); spot.target = tg; g.add(spot); }
  const F = { g, cone, beamM, glow, spot, on: (k = 1) => { cone.visible = glow.visible = k > 0; beamM.opacity = 0.05 * k; if (spot) spot.intensity = 20 * k; } };
  store.push(F); return F;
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
  S.fairy = []; S.winGlow = []; S.lampHeads = []; S.flash = [];
  // ---------- the station ----------
  const P0 = new THREE.Group(); P0.position.set(PLAT[0], 0, PLAT[1]); scene.add(P0); S.P0 = P0;
  const stone = mat(0xd8d0c0, { roughness: 0.85 });
  // the platform: a stone edge and planks across it; the very last plank is its own group (it lifts up)
  box(P0, 2 * PL - BOARD_W + 0.5, PY - 0.2, PD * 2, 0xbcb4a6, -(BOARD_W + 0.5) / 2, (PY - 0.2) / 2, 0, { r: 0.05, material: stone });
  // under the last board: a shallow dark pit (stone walls on three sides, a dirt floor)
  box(P0, BOARD_W + 0.1, 0.45, PD * 2, 0x2a1c12, PL - BOARD_W / 2, 0.225, 0, { r: 0.02 });
  for (const sz of [-1, 1]) box(P0, BOARD_W + 0.1, PY - 0.2, 0.3, 0xbcb4a6, PL - BOARD_W / 2, (PY - 0.2) / 2, sz * (PD - 0.15), { r: 0.02, material: stone });
  const plankM = new THREE.MeshStandardMaterial({ map: plankTex(), roughness: 0.8 });
  const NB = Math.round(PL * 2 / BOARD_W);
  for (let k = 0; k < NB - 1; k++) { const x = -PL + BOARD_W * (k + 0.5); const b = box(P0, BOARD_W - 0.08, 0.2, PD * 2, 0x9a6a43, x, PY - 0.1, 0, { r: 0.02, material: plankM }); b.receiveShadow = true; }
  S.lastBoard = new THREE.Group(); S.lastBoard.position.set(PL, PY, 0); P0.add(S.lastBoard);   // hinged on its east edge (rotation.z < 0 lifts the west end)
  { const b = box(S.lastBoard, BOARD_W - 0.45, 0.2, PD * 2, 0x9a6a43, -(BOARD_W - 0.45) / 2, -0.1, 0, { r: 0.02, material: plankM }); b.receiveShadow = true; }   // a wide crack on its west side
  // the dark gap under the last board, and the watch lying in it
  box(P0, 0.5, PY - 0.2, PD * 2, 0x6a5a4a, PL + 0.25, (PY - 0.2) / 2, 0, { r: 0.03 });
  // the yellow safety line along the edge, and snow drifted on the far side
  box(P0, PL * 2 - BOARD_W, 0.03, 0.35, 0xffd34d, -BOARD_W / 2, PY + 0.02, PD - 0.5, { r: 0.01, cast: false });
  box(S.lastBoard, BOARD_W - 0.45, 0.03, 0.35, 0xffd34d, -(BOARD_W - 0.45) / 2, 0.02, PD - 0.5, { r: 0.01, cast: false });
  for (let k = 0; k < 13; k++) { const m = new THREE.Mesh(geo('l5drift', () => new THREE.SphereGeometry(1, 12, 8)), mat(0xf6f9ff, { roughness: 0.9 })); m.scale.set(2.2, 0.35, 0.9); m.position.set(-PL + 2 + k * 4.6, PY, -PD + 0.7); P0.add(m); }
  // the track: ballast, sleepers, two rails, and a buffer stop at the end
  box(P0, 260, 0.2, 6, 0x8a8478, 0, 0.1, (RAIL_Z[0] + RAIL_Z[1]) / 2, { r: 0.02, cast: false });
  for (let x = -128; x < 128; x += 1.6) box(P0, 0.6, 0.2, 4.0, 0x5a4030, x, 0.3, (RAIL_Z[0] + RAIL_Z[1]) / 2, { r: 0.02, cast: false });
  for (const z of RAIL_Z) box(P0, 260, 0.22, 0.22, 0x9aa0a8, 0, 0.5, z, { r: 0.02, matOpts: { metalness: 0.4, roughness: 0.3 } });
  // the station building behind the platform: brick, a door, two windows, a canopy roof on posts, the name board
  const brick = new THREE.MeshStandardMaterial({ color: 0xc87a5a, map: K.brickTex(), roughness: 0.85 });
  const bld = new THREE.Group(); bld.position.set(0, 0, -PD - 5); P0.add(bld);
  { const w_ = new THREE.Mesh(new THREE.BoxGeometry(24, 9, 10), brick); w_.position.y = 4.5; w_.castShadow = w_.receiveShadow = true; bld.add(w_);
    const RQ = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, 1), new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 1, 0)));
    const rf = new THREE.Mesh(new THREE.CylinderGeometry(7.0, 7.0, 25.6, 3, 1), mat(0x5a3a3a, { roughness: 0.8, flatShading: true })); rf.quaternion.copy(RQ); rf.scale.set(1, 1, 0.45); rf.position.set(0, 10.4, 0); bld.add(rf);
    const sn = new THREE.Mesh(new THREE.CylinderGeometry(7.3, 7.3, 25.8, 3, 1), mat(0xf6f9ff, { roughness: 0.85, flatShading: true })); sn.quaternion.copy(RQ); sn.scale.set(1, 1, 0.45); sn.position.set(0, 10.8, 0); bld.add(sn);
    box(bld, 3.0, 5.6, 0.3, 0x2f5d8a, 2.5, 2.8 + PY, 5.05, { r: 0.04 }); box(bld, 3.4, 0.3, 0.5, 0xf4efe2, 2.5, 5.75 + PY, 5.1, { r: 0.04 });
    box(bld, 0.25, 0.25, 0.3, 0xffd34d, 3.6, 2.9 + PY, 5.25, { r: 0.1 });
    for (const wx of [-9.5, 8.6]) { box(bld, 4.2, 3.6, 0.3, 0xf4efe2, wx, 5.0 + PY, 5.04, { r: 0.04 });
      const gm = new THREE.MeshStandardMaterial({ color: 0x3a3040, emissive: new THREE.Color(0xffc878), emissiveIntensity: 0 }); S.winGlow.push(gm);
      const gp = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 3.0), gm); gp.position.set(wx, 5.0 + PY, 5.22); bld.add(gp);
      box(bld, 4.4, 0.35, 0.8, 0xf6f9ff, wx, 3.1 + PY, 5.4, { r: 0.12 }); }
    const nb = new THREE.Mesh(new THREE.PlaneGeometry(5.4, 1.05), new THREE.MeshStandardMaterial({ map: stationSign('SNOWBROOK'), roughness: 0.6, emissive: new THREE.Color(0xffffff), emissiveMap: stationSign('SNOWBROOK'), emissiveIntensity: 0 }));
    nb.position.set(-9, PY + 6.0, 9 + PD - 1.2); bld.add(nb); S.nameMat = nb.material; nb.material.side = THREE.DoubleSide;
    for (const sx of [-2.2, 2.2]) box(bld, 0.08, 1.3, 0.08, 0x1e1a18, -9 + sx, PY + 7.1, 9 + PD - 1.2, { r: 0.02 });
    // the LOST & FOUND sign on the wall above the chest
    const lf = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 0.95), new THREE.MeshStandardMaterial({ map: stationSign('LOST & FOUND', '#8a1f2a', '#fff2c0', 1024, 230, 120), roughness: 0.6 }));
    lf.position.set(BOX[0], 5.4 + PY, 5.2); bld.add(lf); }
  // the canopy over the platform
  { const cm = mat(0x2f5d4a, { roughness: 0.6 });
    for (const x of [-19, -13, -1, 5, 12, 19]) { box(P0, 0.35, 7.2, 0.35, 0x2f5d4a, x, PY + 3.6, -PD + 0.3, { r: 0.04, material: cm }); const br = box(P0, 0.2, 0.3, 6.4, 0x2f5d4a, x, PY + 6.4, -PD + 3.3, { r: 0.03, material: cm }); br.rotation.x = 0.28; }
    const roof = box(P0, 40, 0.3, PD * 2 + 1.0, 0x2f5d4a, 0, PY + 7.4, -0.3, { r: 0.04, material: cm }); roof.rotation.x = -0.06;
    box(P0, 40.4, 0.5, PD * 2 + 1.4, 0xf6f9ff, 0, PY + 7.85, -0.4, { r: 0.2 }).rotation.x = -0.06;
    for (let x = -19.5; x <= 19.5; x += 1.3) box(P0, 0.6, 0.35, 0.12, 0xf4efe2, x, PY + 7.05, PD + 0.4, { r: 0.04 }); }
  // the hanging clock (two-sided)
  S.clock = new THREE.Group(); S.clock.position.set(0, PY + 5.7, PD - 1.2); P0.add(S.clock);
  { box(S.clock, 0.1, 0.9, 0.1, 0x1e1a18, 0, 1.3, 0, { r: 0.02 });
    const cy = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.05, 0.5, 28), mat(0x2f5d4a, { metalness: 0.4, roughness: 0.4 })); cy.rotation.x = Math.PI / 2; S.clock.add(cy);
    S.clockHands = [];
    for (const sz of [1, -1]) { const f = new THREE.Mesh(new THREE.CircleGeometry(0.92, 28), new THREE.MeshStandardMaterial({ map: clockTex(), roughness: 0.5, emissive: new THREE.Color(0xfff0c8), emissiveIntensity: 0 })); f.position.z = sz * 0.26; if (sz < 0) f.rotation.y = Math.PI; S.clock.add(f); S.clockFaces = (S.clockFaces || []).concat(f.material);
      const hh = hand(S.clock, 0.5, 0.16, 0x1e1a18, 0.03); hh.position.z = sz * 0.29; if (sz < 0) hh.rotation.y = Math.PI; const mh = hand(S.clock, 0.78, 0.12, 0x1e1a18, 0.03); mh.position.z = sz * 0.31; if (sz < 0) mh.rotation.y = Math.PI;
      S.clockHands.push([hh, mh, sz]); } }
  S.setClock = (h, m) => { for (const [hh, mh] of S.clockHands) { mh.rotation.z = -(m / 60) * Math.PI * 2; hh.rotation.z = -(((h % 12) + m / 60) / 12) * Math.PI * 2; } };
  // the ticket booth: a little wooden kiosk with a lit window and a sign
  { const g = new THREE.Group(); g.position.set(BOOTH[0], PY, BOOTH[1]); P0.add(g);
    box(g, 3.0, 4.6, 2.6, 0x2f5d8a, 0, 2.3, 0, { r: 0.06 }); box(g, 3.4, 0.4, 3.0, 0xf4efe2, 0, 4.8, 0, { r: 0.06 }); box(g, 3.6, 0.5, 3.2, 0xf6f9ff, 0, 5.2, 0, { r: 0.2 });
    box(g, 2.2, 1.4, 0.1, 0xf4efe2, 0, 2.9, 1.32, { r: 0.03 });
    const gm = new THREE.MeshStandardMaterial({ color: 0x3a3040, emissive: new THREE.Color(0xffc878), emissiveIntensity: 0 }); S.boothGlow = gm;
    const gp = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.15), gm); gp.position.set(0, 2.9, 1.39); g.add(gp);
    const sg = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.6), new THREE.MeshStandardMaterial({ map: stationSign('TICKETS', '#ffd34d', '#1e2a5a', 512, 120, 80), roughness: 0.6 })); sg.position.set(0, 4.25, 1.34); g.add(sg); }
  // the Lost & Found chest: legs, a body, a lid hinged at the back; things inside
  { const g = new THREE.Group(); g.position.set(BOX[0], PY, BOX[1]); P0.add(g); S.boxG = g;
    const wm = new THREE.MeshStandardMaterial({ map: K.woodTex(), color: 0xc88a5a, roughness: 0.7 });
    for (const sx of [-1.1, 1.1]) for (const sz of [-0.55, 0.55]) box(g, 0.25, 0.8, 0.25, 0x5a3a24, sx, 0.4, sz, { r: 0.04 });
    box(g, 2.8, 0.15, 1.5, 0x8a5a3a, 0, 0.85, 0, { r: 0.03, material: wm });
    for (const [x, z, w, d] of [[0, -0.7, 2.8, 0.12], [0, 0.7, 2.8, 0.12], [-1.36, 0, 0.12, 1.5], [1.36, 0, 0.12, 1.5]]) box(g, w, 1.3, d, 0x8a5a3a, x, 1.55, z, { r: 0.03, material: wm });
    for (const x of [-1.0, 1.0]) box(g, 0.3, 1.32, 0.14, 0xc8a050, x, 1.55, 0.72, { r: 0.02, matOpts: { metalness: 0.4, roughness: 0.3 } });
    S.lid = new THREE.Group(); S.lid.position.set(0, 2.2, -0.72); g.add(S.lid);
    box(S.lid, 2.9, 0.18, 1.55, 0x8a5a3a, 0, 0.09, 0.75, { r: 0.04, material: wm }); box(S.lid, 0.4, 0.3, 0.12, 0xc8a050, 0, -0.02, 1.52, { r: 0.04, matOpts: { metalness: 0.4 } });
    // the contents (a heap): a toy car, keys, a scarf, a teddy, an umbrella; the folded red mitten (S.boxMitten); the homework (S.homework)
    S.boxItems = new THREE.Group(); S.boxItems.position.y = 0.32; g.add(S.boxItems);
    box(S.boxItems, 2.5, 0.5, 1.3, 0x6a4a3a, 0, 1.15, 0, { r: 0.1 });
    box(S.boxItems, 0.8, 0.3, 0.45, 0x2f8fd6, -0.8, 1.55, 0.2, { r: 0.08 });
    for (const x of [-0.95, -0.65]) { const w_ = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.08, 10), mat(0x1e1e22)); w_.rotation.x = Math.PI / 2; w_.position.set(x, 1.42, 0.44); S.boxItems.add(w_); }
    box(S.boxItems, 1.9, 0.18, 0.5, 0x3ecf8e, 0.1, 1.48, -0.35, { r: 0.08 }).rotation.y = 0.3;
    { const ring = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.03, 6, 14), mat(0xc8a050, { metalness: 0.4 })); ring.position.set(0.85, 1.48, 0.25); ring.rotation.x = Math.PI / 2; S.boxItems.add(ring);
      box(S.boxItems, 0.08, 0.04, 0.4, 0xc0c4cc, 0.95, 1.47, 0.5, { r: 0.01, matOpts: { metalness: 0.4 } }); }
    { const ted = new THREE.Group(); ted.position.set(0.75, 1.35, -0.2); ted.scale.setScalar(0.7); ted.rotation.x = -1.0; S.boxItems.add(ted); const tm = mat(0xb8865a, { roughness: 1 });
      const b_ = new THREE.Mesh(new THREE.SphereGeometry(0.42, 12, 10), tm); b_.position.y = 0.3; ted.add(b_); const h_ = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 10), tm); h_.position.y = 0.85; ted.add(h_);
      for (const sx of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 6), tm); e.position.set(sx * 0.24, 1.1, 0); ted.add(e); const ey = new THREE.Mesh(new THREE.SphereGeometry(0.04, 6, 4), mat(0x1e1e22)); ey.position.set(sx * 0.11, 0.9, 0.28); ted.add(ey); } }
    S.boxMitten = new THREE.Group(); S.boxMitten.position.set(-0.2, 1.8, 0.25); g.add(S.boxMitten);
    box(S.boxMitten, 0.9, 0.16, 0.6, 0xd9303d, 0, 0, 0, { r: 0.08 }); box(S.boxMitten, 0.3, 0.14, 0.25, 0xd9303d, 0.42, 0.02, 0.28, { r: 0.06 }); box(S.boxMitten, 0.92, 0.17, 0.12, 0xf4efe2, -0.1, 0, -0.26, { r: 0.04 });
    S.homework = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.1), new THREE.MeshStandardMaterial({ map: homeworkTex(), roughness: 0.8, side: THREE.DoubleSide })); S.homework.rotation.x = -Math.PI / 2 + 0.25; S.homework.rotation.z = 0.3; S.homework.position.set(0.1, 1.98, 0.1); g.add(S.homework);
    S.boxLight = new THREE.PointLight(0xffd8a0, 0, 7, 1.5); S.boxLight.position.set(0, 3.2, 1.2); g.add(S.boxLight); }
  // steam wisps over the mitten ("still warm")
  S.steam = [0, 1, 2, 3, 4, 5].map((k) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: K.puffTex(), color: 0xffffff, transparent: true, opacity: 0, depthWrite: false })); scene.add(s); return s; });
  S.steamAt = (p, T, k) => S.steam.forEach((s, i) => { const f = (i / 6 + T * 0.35) % 1; s.visible = k > 0; s.position.set(p.x + Math.sin(T * 2 + i) * 0.15, p.y + f * 1.2, p.z); const sc = 0.18 + f * 0.32; s.scale.set(sc, sc, 1); s.material.opacity = k * 0.4 * Math.sin(f * Math.PI); });
  // benches and lamps along the platform
  const PG = new THREE.Group(); PG.position.y = PY; scene.add(PG);   // things standing on the platform
  for (const x of [8.5, 17, -23]) K.bench(PG, PLAT[0] + x, PLAT[1] - PD + 1.3, 0, 0x9a6a43);
  S.benchY = PY;
  const LAMPS = [[-27, PD - 0.8], [21, PD - 0.8]];
  for (const [x, z] of LAMPS) { const h = K.lampPost(PG, PLAT[0] + x, PLAT[1] + z); S.lampHeads.push(h); }
  S.lampLights = [[-27, 3.2, 11], [21, 3.2, 11]].map(([x, z, y]) => { const l = new THREE.PointLight(0xffc070, 0, 30, 1.4); l.position.set(PLAT[0] + x, PY + y, PLAT[1] + z); scene.add(l); return l; });
  // pendant lamps under the canopy
  for (const x of [-13, 6, 14]) {
    box(PG, 0.06, 0.5, 0.06, 0x1e1a18, x, 7.1, 0.6, { r: 0.02 });
    const hm = new THREE.MeshStandardMaterial({ color: 0xfff3d6, roughness: 0.3, emissive: new THREE.Color(0xffc56b), emissiveIntensity: 0 }); S.lampHeads.push(hm);
    const sh = new THREE.Mesh(geo('l5shade', () => new THREE.ConeGeometry(0.75, 0.6, 14, 1, true)), mat(0x2f5d4a, { side: THREE.DoubleSide })); sh.position.set(x, 6.75, 0.6); PG.add(sh);
    const bl = new THREE.Mesh(geo('l5bulb', () => new THREE.SphereGeometry(0.28, 10, 8)), hm); bl.position.set(x, 6.5, 0.6); PG.add(bl);
    const l = new THREE.PointLight(0xffc070, 0, 22, 1.4); l.position.set(PLAT[0] + x, PY + 6.1, PLAT[1] + 0.6); scene.add(l); S.lampLights.push(l); l.userData.pendant = true;
  }
  // the snowy fields and pines beyond the track; houses behind the station
  for (const [x, z, s] of [[-50, 26, 1.2], [-34, 34, 1.0], [-58, 40, 1.3], [40, 40, 1.1], [44, 26, 1.2], [62, 14, 1.0], [-64, 12, 1.1], [40, -30, 1.2], [-40, -28, 1.0]]) snowyPine(scene, x, z, s);
  for (const [x, z, ry, wall, door] of [[-30, -22, 0, 0xe8c8c8, 0x2f6b3a], [26, -24, 0, 0xf6e0b0, 0x8a1f2a], [52, -16, -0.6, 0xc8e8c8, 0xd94a3d]]) house(scene, { x, z, ry, wall, door, glow: S.winGlow });
  K.mountains(scene, { r0: 700, r1: 950, n: 26 });

  // ---------- the frozen pond, across town ----------
  { const g = new THREE.Group(); g.position.set(POND[0], 0, POND[1]); scene.add(g); S.pondG = g;
    const ice = new THREE.Mesh(new THREE.CircleGeometry(1, 64), new THREE.MeshStandardMaterial({ color: 0xbfe4f4, roughness: 0.12, metalness: 0.15, map: canvasTex(256, 256, (gg, w, h) => {
      gg.fillStyle = '#d8f0fa'; gg.fillRect(0, 0, w, h); const r = rng(14); gg.strokeStyle = 'rgba(255,255,255,0.8)'; gg.lineWidth = 2;
      for (let k = 0; k < 40; k++) { gg.beginPath(); const x = r() * w, y = r() * h; gg.arc(x, y, 10 + r() * 60, r() * 6, r() * 6 + 1.5); gg.stroke(); } }) }));
    ice.rotation.x = -Math.PI / 2; ice.scale.set(26, 16, 1); ice.position.y = 0.05; ice.receiveShadow = true; g.add(ice);
    const br = rng(3);
    for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2; const m = new THREE.Mesh(geo('l5mound', () => new THREE.SphereGeometry(1, 12, 8)), mat(0xf6f9ff, { roughness: 0.9 }));
      m.scale.set(2.2 + br() * 1.5, 0.6 + br() * 0.5, 1.2 + br() * 0.6); m.position.set(Math.cos(a) * 27, 0, Math.sin(a) * 17); m.rotation.y = -a; g.add(m); }
    for (const [x, z, s] of [[-34, -14, 1.1], [32, -18, 1.3], [-38, 10, 1.0], [40, 8, 1.2], [-12, -28, 1.2], [14, -30, 1.0]]) snowyPine(g, x, z, s);
    K.bench(g, -6, -19, 0, 0x9a6a43); S.pondLamp = K.lampPost(g, 6, -19); }

  // ---------- the night street, for Mr. Pip's walk ----------
  { const g = new THREE.Group(); g.position.set(STREET[0], 0, STREET[1]); scene.add(g); S.streetG = g;
    const rd = new THREE.Mesh(new THREE.PlaneGeometry(10, 160), new THREE.MeshStandardMaterial({ map: cobbleTex(), roughness: 0.85 })); rd.rotation.x = -Math.PI / 2; rd.position.y = 0.03; rd.receiveShadow = true; g.add(rd);
    const cols = [[0xe8c8c8, 0x2f6b3a], [0xf6e0b0, 0x8a1f2a], [0xd8c8f0, 0x2f5d8a], [0xc8e8c8, 0xd94a3d], [0xf0d0b0, 0x2f5d8a]];
    for (let k = 0; k < 6; k++) { const [wall, door] = cols[k % 5]; house(g, { x: -15, z: -50 + k * 18, ry: Math.PI / 2, wall, door, glow: S.winGlow }); const [w2, d2] = cols[(k + 2) % 5]; house(g, { x: 15, z: -41 + k * 18, ry: -Math.PI / 2, wall: w2, door: d2, glow: S.winGlow }); }
    S.streetLamps = [];
    for (let k = 0; k < 5; k++) { S.lampHeads.push(K.lampPost(g, k % 2 ? 6 : -6, -40 + k * 20)); const l = new THREE.PointLight(0xffc070, 0, 28, 1.4); l.position.set(k % 2 ? 4.5 : -4.5, 9.5, -40 + k * 20); g.add(l); S.streetLamps.push(l); }
    K.bench(g, -6.5, 8, Math.PI / 2, 0x9a6a43);
    // a little snowman, and things to find: a teddy on the bench, keys under a lamp, a mitten on a fence
    { const sm = new THREE.Group(); sm.position.set(7, 0, 20); g.add(sm); const sw = mat(0xf6f9ff, { roughness: 0.85 });
      for (const [y, r] of [[1.2, 1.3], [3.0, 0.95], [4.4, 0.65]]) { const b = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), sw); b.position.y = y; b.castShadow = true; sm.add(b); }
      const nose = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.6, 8), mat(0xff8a2a)); nose.rotation.x = -Math.PI / 2; nose.position.set(0, 4.4, 0.85); sm.add(nose); }
    S.streetTed = new THREE.Group(); S.streetTed.position.set(-6.3, 1.9, 8); g.add(S.streetTed);
    { const tm = mat(0xb8865a, { roughness: 1 }); const b_ = new THREE.Mesh(new THREE.SphereGeometry(0.5, 12, 10), tm); b_.position.y = 0.4; S.streetTed.add(b_); const h_ = new THREE.Mesh(new THREE.SphereGeometry(0.38, 12, 10), tm); h_.position.y = 1.05; S.streetTed.add(h_);
      for (const sx of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 6), tm); e.position.set(sx * 0.28, 1.35, 0); S.streetTed.add(e); } }
    S.streetKeys = new THREE.Group(); S.streetKeys.position.set(5.2, 0.08, -20.6); g.add(S.streetKeys);
    { const ring = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.04, 6, 14), mat(0xc8a050, { metalness: 0.4 })); ring.rotation.x = Math.PI / 2; S.streetKeys.add(ring);
      for (const a of [0.4, -0.5]) { const k = box(S.streetKeys, 0.1, 0.05, 0.6, 0xc0c4cc, Math.sin(a) * 0.4, 0, Math.cos(a) * 0.4, { r: 0.02, matOpts: { metalness: 0.4 } }); k.rotation.y = a; } } }

  // ---------- the flashback's steam train ----------
  S.train = new THREE.Group(); scene.add(S.train);
  { const tz = (RAIL_Z[0] + RAIL_Z[1]) / 2;
    const loco = new THREE.Group(); loco.position.set(-8, 0.6, tz); S.train.add(loco);
    const blk = mat(0x2a2a30, { roughness: 0.5, metalness: 0.5 }), red = mat(0x8a1f2a, { roughness: 0.5 });
    const boiler = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 8, 20), blk); boiler.rotation.z = Math.PI / 2; boiler.position.set(1, 3.0, 0); loco.add(boiler);
    box(loco, 4.2, 4.6, 3.6, 0x8a1f2a, -4.4, 3.4, 0, { r: 0.08, material: red }); box(loco, 4.8, 0.4, 4.2, 0x2a2a30, -4.4, 5.9, 0, { r: 0.08 });
    const chim = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.4, 2.2, 12), blk); chim.position.set(4, 5.2, 0); loco.add(chim);
    box(loco, 11, 0.6, 3.2, 0x1e1e22, -1, 1.1, 0, { r: 0.05 });
    for (const x of [-4.5, -2.0, 1.0, 3.8]) for (const z of [-1.4, 1.4]) { const wh = new THREE.Mesh(new THREE.CylinderGeometry(x > 0 ? 1.0 : 0.8, x > 0 ? 1.0 : 0.8, 0.3, 18), red); wh.rotation.x = Math.PI / 2; wh.position.set(x, 0.9, z); loco.add(wh); }
    const car = new THREE.Group(); car.position.set(-21, 0.6, tz); S.train.add(car);
    box(car, 12, 4.8, 3.6, 0x2f5d4a, 0, 3.6, 0, { r: 0.08 }); box(car, 12.4, 0.4, 4.0, 0x1e1e22, 0, 6.2, 0, { r: 0.08 });
    for (let k = 0; k < 4; k++) box(car, 1.8, 1.6, 0.1, 0xffe0a0, -4.2 + k * 2.8, 4.2, -1.82, { r: 0.03, matOpts: { emissive: new THREE.Color(0xffc070), emissiveIntensity: 0.6 } });
    for (const x of [-4, 4]) for (const z of [-1.4, 1.4]) { const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.8, 0.3, 16), blk); wh.rotation.x = Math.PI / 2; wh.position.set(x, 0.9, z); car.add(wh); }
    S.smoke = [0, 1, 2, 3, 4, 5, 6, 7].map(() => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: K.puffTex(), color: 0xeeeeee, transparent: true, opacity: 0.6, depthWrite: false })); S.train.add(s); return s; });
    S.tickTrain = (T) => S.smoke.forEach((s, i) => { const f = (i / 8 + T * 0.25) % 1; s.position.set(-4 + 4 - f * 8, 6.4 + f * 6, tz + Math.sin(i * 2.3) * f * 2); const sc = 1.5 + f * 4; s.scale.set(sc, sc, 1); s.material.opacity = 0.6 * (1 - f); }); }
  // falling snow, instanced, in a box around a point
  const flakeM = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85 });
  const NF = 1100, flakes = new THREE.InstancedMesh(geo('l5flake', () => new THREE.SphereGeometry(0.055, 6, 4)), flakeM, NF);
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
      const near = (x - cp.x) ** 2 + (yy - cp.y) ** 2 + (z - cp.z) ** 2 < 42.0;
      const inTower = Math.abs(x - PLAT[0]) < 12 && z < PLAT[1] - 3.6 && z > PLAT[1] - 15 && yy < 9;   // not inside the station
      M4.makeTranslation(x, near || inTower ? -200 : yy, z);
      flakes.setMatrixAt(i, M4);
    });
    flakes.instanceMatrix.needsUpdate = true;
  };
  // ---------- people ----------
  const mk = (k, look) => { const c = new Character(look); c.root.visible = false; scene.add(c.root); S.chars[k] = c; return c; };
  S.mia = mk('mia', LOOK.mia); S.pip = mk('pip', LOOK.pip); S.boy = mk('boy', LOOK.boy); S.pdad = mk('pdad', LOOK.pdad); S.bro = mk('bro', LOOK.bro);
  S.crowd = CROWD.map((l, i) => mk('crowd' + i, l));
  // Mia's red mittens and scarf; Pip's scarf; scarves for the crowd
  S.mittens = [S.mia.shL, S.mia.shR].map((sh) => box(sh, 1.06, 0.6, 1.06, 0xd9303d, 0, -1.82, 0, { r: 0.12 }));
  box(S.mia.torso, 2.25, 0.42, 1.25, 0xf4efe2, 0, 2.02, 0, { r: 0.14 });
  box(S.pip.torso, 2.3, 0.45, 1.3, 0x8a1f2a, 0, 2.02, 0, { r: 0.14 });
  for (const c of [...S.crowd, S.bro]) box(c.torso, 2.25, 0.42, 1.25, [0xf4efe2, 0xd9303d, 0x2f8fd6, 0x3ecf8e][c.root.id % 4], 0, 2.02, 0, { r: 0.14 });
  // Pip's sack (on his back), a flying mitten, the silver watch (with its chain), flashlights
  S.sack = new THREE.Group(); S.pip.torso.add(S.sack); S.sack.position.set(0.3, 2.6, -1.4);
  { const sm = mat(0xb8955a, { roughness: 1 }); const b = new THREE.Mesh(new THREE.SphereGeometry(1.5, 16, 12), sm); b.scale.set(1, 1.15, 0.85); S.sack.add(b);
    const tie = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.6, 0.7, 10), sm); tie.position.y = 1.7; S.sack.add(tie); const rope = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.07, 6, 12), mat(0x6a4a2a)); rope.rotation.x = Math.PI / 2; rope.position.y = 1.45; S.sack.add(rope);
    const tedEar = new THREE.Mesh(new THREE.SphereGeometry(0.28, 8, 6), mat(0xb8865a)); tedEar.position.set(0.25, 2.15, 0); S.sack.add(tedEar); }
  S.flyMitten = new THREE.Group(); scene.add(S.flyMitten); box(S.flyMitten, 0.75, 0.9, 0.5, 0xd9303d, 0, 0, 0, { r: 0.14 }); box(S.flyMitten, 0.3, 0.4, 0.3, 0xd9303d, 0.45, 0.1, 0, { r: 0.1 }); box(S.flyMitten, 0.78, 0.22, 0.54, 0xf4efe2, 0, -0.5, 0, { r: 0.06 });
  S.watch = new THREE.Group(); scene.add(S.watch);
  { const sv = mat(0xe4e8f0, { roughness: 0.3, metalness: 0.35, emissive: new THREE.Color(0x30343c) });
    const c = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.14, 28), sv); c.rotation.x = Math.PI / 2; S.watch.add(c);
    const f = new THREE.Mesh(new THREE.CircleGeometry(0.34, 24), new THREE.MeshStandardMaterial({ map: clockTex(), roughness: 0.3 })); f.position.z = 0.075; S.watch.add(f);
    const st = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.18, 8), sv); st.position.y = 0.5; S.watch.add(st);
    const lp = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.03, 6, 12), sv); lp.position.y = 0.66; S.watch.add(lp);
    const pts = []; for (let k = 0; k <= 12; k++) pts.push(new THREE.Vector3(Math.sin(k * 0.5) * 0.25, 0.75 + k * 0.06, -k * 0.04));
    S.watch.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 20, 0.025, 4), sv));
    const mh = hand(S.watch, 0.26, 0.05, 0x1e1a18, 0.01); mh.position.z = 0.08; mh.rotation.z = -0.4; const hh = hand(S.watch, 0.18, 0.06, 0x1e1a18, 0.01); hh.position.z = 0.085; hh.rotation.z = 1.9; }
  S.glint = K.sparkle(scene, 0xffffff);
  // a teddy and a bunch of keys for Mr. Pip's hands
  S.handTed = new THREE.Group(); scene.add(S.handTed);
  { const tm = mat(0xb8865a, { roughness: 1 }); const b_ = new THREE.Mesh(new THREE.SphereGeometry(0.42, 12, 10), tm); b_.position.y = 0.3; S.handTed.add(b_); const h_ = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 10), tm); h_.position.y = 0.85; S.handTed.add(h_);
    for (const sx of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 6), tm); e.position.set(sx * 0.24, 1.1, 0); S.handTed.add(e); const ey = new THREE.Mesh(new THREE.SphereGeometry(0.045, 6, 4), mat(0x1e1e22)); ey.position.set(sx * 0.11, 0.9, 0.29); S.handTed.add(ey); }
    const bw = box(S.handTed, 0.4, 0.16, 0.1, 0xd9303d, 0, 0.62, 0.3, { r: 0.04 }); }
  // the crowd's flashlights together light the platform
  S.crowdGlow = new THREE.PointLight(0xfff0c8, 0, 40, 1.2); scene.add(S.crowdGlow);
  S.pipLight = flashlight(scene, S.flash, true); S.miaLight = flashlight(scene, S.flash, true);
  S.crowdLights = S.crowd.map(() => flashlight(scene, S.flash, false));
  // a flashlight in a hand, pointing at a world point
  S.aimLight = (F, c, at, right = true, k = 1) => { const h = S.hand(c, right); F.g.visible = true; F.g.position.copy(h); F.g.lookAt(at); F.on(k); return F; };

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
    S.lampLights.forEach((l) => { l.intensity = (night ? 60 : dusk ? 26 : 0) * (l.userData.pendant ? 0.55 : 1); });
    S.streetLamps.forEach((l) => { l.intensity = night ? 60 : dusk ? 26 : 0; });
    S.lampHeads.forEach((h) => { h.emissiveIntensity = night ? 1.4 : dusk ? 0.9 : 0; });
    S.boothGlow.emissiveIntensity = night ? 0.3 : dusk ? 0.3 : 0; S.boothGlow.color.setHex(night || dusk ? 0x3a3040 : 0x8fa8c8);
    S.winGlow.forEach((g_) => { g_.emissiveIntensity = night ? 0.7 : dusk ? 0.6 : 0; g_.color.setHex(night || dusk ? 0x3a3040 : 0x8fa8c8); });
    S.clockFaces.forEach((f) => { f.emissiveIntensity = night ? 0.5 : dusk ? 0.3 : 0; });
    S.nameMat.emissiveIntensity = night ? 0.35 : 0;
  };
  S.put = (c, x, z, ry, pose = {}, face = 'neutral', y = 0) => { c.root.visible = true; c.at(x, y, z, ry); c.pose(pose); if (face) c.setFace(face); return c; };
  S.hand = (c, right = true) => { c.root.updateMatrixWorld(true); const v = new THREE.Vector3(0, -1.85, 0.12); (right ? c.shR : c.shL).localToWorld(v); return v; };
  S.reset = (m = 'day') => {
    for (const c of Object.values(S.chars)) c.root.visible = false;
    S.flash.forEach((F) => { F.g.visible = false; F.on(0); });
    S.lid.rotation.x = 0; S.boxMitten.visible = false; S.homework.visible = false; S.boxLight.intensity = 0; S.steamAt(new THREE.Vector3(), 0, 0);
    S.lastBoard.rotation.z = 0; S.watch.visible = false; S.handTed.visible = false; S.crowdGlow.intensity = 0; S.train.position.set(0, 0, 0); S.glint([0, 0, 0], 1, 0); S.flyMitten.visible = false; S.train.visible = false;
    S.mittens.forEach((m) => { m.visible = true; }); S.sack.visible = false; S.streetTed.visible = true; S.streetKeys.visible = true; S.streetKeys.position.set(5.2, 0.08, -20.6); S.streetKeys.rotation.set(0, 0, 0);
    S.snowfall(null, 0, null, false); S.setClock(10, 10);
    S.mode(m);
  };
  S.reset('day');
  return S;
}
