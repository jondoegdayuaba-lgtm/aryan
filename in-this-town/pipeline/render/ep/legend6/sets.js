// Sets for "Town Legends #6: The Cat Who Rides the Bus" (a sunny winter-morning legend).
// One long town along a road that runs along x: Maple Street (cottages, the bus shelter, a street clock, Leo's
// house across the road), the busy town centre (shops), and the end of the line: the last stop, the bakery, the
// picket fence with a gap under it, the garden and the Sunny Hill care home, with Mrs. June's window and her room.
// The number 9 bus: a teal city bus with a working front door, seats, poles, the driver's cab and a fare box.
// Marmalade the ginger cat, her collar and (later) her bus pass. Moods: morning, evening (5 o'clock gold).
import * as THREE from 'three';
import { box, mat, geo, canvasTex, rng, clamp, lerp, glowSprite } from '/src/lib.js';
import { Character } from '/src/char.js';
import { Pet } from '/src/animals.js';
import * as K from '/src/kit.js';

export const LANE = 2.5;              // the bus drives +x in the lane at z = +LANE (and back, -x, at z = -LANE)
export const CURB = 7.0;              // the sidewalks are z 7..12 on both sides (top at y 0.5)
export const SW = 0.5;                // sidewalk top
export const MAPLE = [0, 10.2];       // the Maple Street shelter (the cat sits here); the bus door stops at x = 0
export const LEO_HOME = [-26, -24];   // Leo's front gate, across the road
export const END = [700, 9.6];        // the last stop (the pole); the bus door stops at x = 700
export const BAKERY = [724, 14];      // the bakery (front at z = 14, facing the road)
export const FENCE_Z = 13.4;          // the care home's picket fence runs along x at z = FENCE_Z, x 738..800
export const GAP_X = 745.5;           // where the cat squeezes under the fence
export const HOMEF = 34;              // the care home's front wall (it faces -z, the garden in front)
export const WIN = [772, 34];         // Mrs. June's window (centre x; the wall plane)
export const SILL = 3.2;              // the outside sill top (and the bottom of the window opening)
export const WIN_W = 4.8, WIN_TOP = 7.8;
export const CHAIR = [772.0, 36.6];   // June's armchair, just inside the window (facing the window, -z)
export const FL = 0.6;                // the care home's floor
export const DOOR_LX = 11.0;          // the bus door's centre (bus local x)
export const SEAT_Y = 3.3;            // bus seat tops (world y, the bus at ground level)

const LOOK = {
  leo: { roblox: true, skin: 0xe8b48a, hair: 0x5a3a22, hairStyle: 'messy', shirt: 0xffd34d, jacket: 0x3ecf8e, pants: 0x34405e, jeans: true,
    sneakers: 0xffffff, sole: 0xd9303d, scale: 0.68 },
  driver: { roblox: true, skin: 0x9c6a45, hair: 0x1f1a18, hairStyle: 'short', shirt: 0xbcd8f0, jacket: 0x24345a, pants: 0x24345a, mustache: 0x1f1a18,
    buttons: 0xffd34d, hat: 'cap', hatColor: 0x24345a, shoes: 0x1e1e22, scale: 1.0 },
  june: { roblox: true, skin: 0xefc6a6, hair: 0xdcdce4, hairStyle: 'curly', shirt: 0xf4efe2, jacket: 0xe89ab8, pants: 0x8a7aa0, glasses: true,
    shoes: 0x6b4630, scale: 0.88 },
  baker: { roblox: true, skin: 0xf0c8a8, hair: 0x7a3e1e, hairStyle: 'short', shirt: 0xffffff, pants: 0x34405e, apron: 0xffffff, mustache: 0x7a3e1e,
    hat: 'chef', hatColor: 0xffffff, shoes: 0x1e1e22, scale: 1.0 },
};
const CROWD = [
  { skin: 0xf3c9a2, hair: 0x7a3e1e, hairStyle: 'long', shirt: 0xf4efe2, jacket: 0xd94a3d, pants: 0x3a2f45, shoes: 0x2a1c14, scale: 0.96 },
  { skin: 0xc68a5e, hair: 0x2a1c14, hairStyle: 'short', shirt: 0xf4efe2, jacket: 0x2f5d8a, pants: 0x2e2e38, shoes: 0x1e1e22, glasses: true, scale: 1.0 },
  { skin: 0x8a5a3a, hair: 0x1a1a1e, hairStyle: 'afro', shirt: 0xffd34d, jacket: 0x3a8a4a, pants: 0x2a2d35, shoes: 0x1e1e22, scale: 1.02 },
  { skin: 0xf0c8a8, hair: 0xd8b070, hairStyle: 'ponytail', shirt: 0xf4efe2, jacket: 0x2fa8a0, pants: 0x34405e, shoes: 0x2a1c14, scale: 0.94 },
  { skin: 0xe8b48a, hair: 0x4a2a17, hairStyle: 'spiky', shirt: 0xd9303d, jacket: 0xf4efe2, pants: 0x34405e, sneakers: 0x3ecf8e, scale: 0.72 },
  { skin: 0xf3c9a2, hair: 0xd8d8dc, hairStyle: 'short', shirt: 0xf4efe2, jacket: 0x6b4630, pants: 0x2e2e38, glasses: true, mustache: 0xd8d8dc, hat: 'tophat', hatColor: 0x1e1e22, shoes: 0x1e1e22, scale: 1.0 },
  { skin: 0x9c6a45, hair: 0x2a1c14, hairStyle: 'bun', shirt: 0xf4efe2, jacket: 0xb68cf0, pants: 0x3a2f45, shoes: 0x2a1c14, scale: 0.95 },
  { skin: 0xf3c9a2, hair: 0x1f1a18, hairStyle: 'curly', shirt: 0x2f8fd6, jacket: 0xffd34d, pants: 0x2a2d35, sneakers: 0xffffff, scale: 0.7 },
  { skin: 0xc68a5e, hair: 0x7a3e1e, hairStyle: 'bob', shirt: 0xf4efe2, jacket: 0x3a4a8a, pants: 0x2e2e38, shoes: 0x1e1e22, scale: 0.97 },
  { skin: 0xf0c8a8, hair: 0x3a2414, hairStyle: 'short', shirt: 0xf4efe2, jacket: 0x8a1f2a, pants: 0x2a2d35, beard: 0x3a2414, shoes: 0x1e1e22, scale: 1.04 },
].map((o) => ({ roblox: true, ...o }));

const TEAL = 0x23a58e, TEAL_D = 0x167a69, CREAM = 0xf6efdc;

// ---------- textures ----------
const skyTex = (top, mid, bot) => canvasTex(16, 512, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, top); gr.addColorStop(0.55, mid); gr.addColorStop(1, bot);
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
});
const paw = (g, x, y, s, col) => {
  g.fillStyle = col;
  g.beginPath(); g.ellipse(x, y + s * 0.25, s * 0.42, s * 0.36, 0, 0, Math.PI * 2); g.fill();
  for (const [dx, dy] of [[-0.42, -0.25], [-0.15, -0.5], [0.15, -0.5], [0.42, -0.25]]) { g.beginPath(); g.ellipse(x + dx * s, y + dy * s, s * 0.14, s * 0.18, 0, 0, Math.PI * 2); g.fill(); }
};
const catFace = (g, x, y, s) => {   // a cartoon ginger cat face (photos, the pass, the paper)
  g.fillStyle = '#f08a2e';
  g.beginPath(); g.moveTo(x - s * 0.9, y - s * 0.2); g.lineTo(x - s * 0.75, y - s * 1.1); g.lineTo(x - s * 0.25, y - s * 0.7); g.fill();
  g.beginPath(); g.moveTo(x + s * 0.9, y - s * 0.2); g.lineTo(x + s * 0.75, y - s * 1.1); g.lineTo(x + s * 0.25, y - s * 0.7); g.fill();
  g.beginPath(); g.ellipse(x, y, s, s * 0.85, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#ffe8c8'; g.beginPath(); g.ellipse(x, y + s * 0.38, s * 0.5, s * 0.34, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#c96a1c'; for (const k of [-1, 0, 1]) { g.fillRect(x + k * s * 0.22 - s * 0.05, y - s * 0.8, s * 0.1, s * 0.32); }
  g.fillStyle = '#1e1a18'; for (const k of [-1, 1]) { g.beginPath(); g.ellipse(x + k * s * 0.38, y - s * 0.1, s * 0.13, s * 0.19, 0, 0, Math.PI * 2); g.fill(); }
  g.fillStyle = '#ffffff'; for (const k of [-1, 1]) { g.beginPath(); g.arc(x + k * s * 0.38 + s * 0.04, y - s * 0.17, s * 0.05, 0, Math.PI * 2); g.fill(); }
  g.fillStyle = '#ff7f95'; g.beginPath(); g.moveTo(x - s * 0.1, y + s * 0.18); g.lineTo(x + s * 0.1, y + s * 0.18); g.lineTo(x, y + s * 0.3); g.fill();
};
const stopTex = (top, name, sub) => canvasTex(512, 640, (g, w, h) => {
  g.fillStyle = '#ffffff'; g.beginPath(); g.roundRect(8, 8, w - 16, h - 16, 40); g.fill();
  g.fillStyle = '#23a58e'; g.beginPath(); g.roundRect(8, 8, w - 16, 250, [40, 40, 0, 0]); g.fill();
  g.fillStyle = '#ffffff'; g.font = '900 190px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(top, w / 2, 140);
  g.fillStyle = '#1e2a3a'; let sz = 86; g.font = `900 ${sz}px Montserrat`; while (g.measureText(name).width > w * 0.86) { sz -= 4; g.font = `900 ${sz}px Montserrat`; }
  g.fillText(name, w / 2, 360);
  g.fillStyle = '#5a6a7a'; g.font = '700 46px Montserrat'; g.fillText(sub, w / 2, 450);
  g.strokeStyle = '#23a58e'; g.lineWidth = 14; g.beginPath(); g.roundRect(8, 8, w - 16, h - 16, 40); g.stroke();
});
const newStopTex = () => canvasTex(640, 640, (g, w, h) => {
  g.fillStyle = '#fff6e6'; g.beginPath(); g.roundRect(8, 8, w - 16, h - 16, 50); g.fill();
  g.strokeStyle = '#f08a2e'; g.lineWidth = 22; g.beginPath(); g.roundRect(14, 14, w - 28, h - 28, 46); g.stroke();
  catFace(g, w / 2, 190, 105);
  g.fillStyle = '#e0702a'; g.textAlign = 'center'; g.textBaseline = 'middle';
  { let z = 104; g.font = `900 ${z}px Montserrat`; while (g.measureText("MARMALADE'S").width > w * 0.86) { z -= 4; g.font = `900 ${z}px Montserrat`; } g.fillText("MARMALADE'S", w / 2, 380); }
  g.font = '900 120px Montserrat'; g.fillText('STOP', w / 2, 495);
  for (const [x, y, s] of [[90, 90, 46], [550, 90, 46], [100, 575, 40], [540, 575, 40]]) paw(g, x, y, s, '#f3b27a');
});
const destTex = (txt) => canvasTex(512, 96, (g, w, h) => {
  g.fillStyle = '#121418'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#ffb21a'; g.font = '900 70px Montserrat'; g.textBaseline = 'middle';
  g.textAlign = 'left'; g.fillText('9', 22, h / 2 + 3);
  g.textAlign = 'center'; g.font = '800 54px Montserrat'; g.fillText(txt, w / 2 + 34, h / 2 + 3);
  g.fillStyle = 'rgba(0,0,0,0.35)'; for (let y = 0; y < h; y += 4) g.fillRect(0, y, w, 1);
}, {});
const clockFaceTex = () => canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#fffdf6'; g.beginPath(); g.arc(128, 128, 124, 0, Math.PI * 2); g.fill();
  g.strokeStyle = '#1e2a3a'; g.lineWidth = 10; g.beginPath(); g.arc(128, 128, 118, 0, Math.PI * 2); g.stroke();
  g.fillStyle = '#1e2a3a'; g.font = '800 34px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'middle';
  for (let k = 1; k <= 12; k++) { const a = k / 12 * Math.PI * 2; g.fillText(String(k), 128 + Math.sin(a) * 92, 128 - Math.cos(a) * 92); }
});
const passTex = () => canvasTex(512, 320, (g, w, h) => {
  g.fillStyle = '#ffffff'; g.beginPath(); g.roundRect(4, 4, w - 8, h - 8, 34); g.fill();
  g.fillStyle = '#23a58e'; g.beginPath(); g.roundRect(4, 4, w - 8, 84, [34, 34, 0, 0]); g.fill();
  g.fillStyle = '#ffffff'; g.font = '900 50px Montserrat'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText('BUS PASS', 30, 48);
  g.textAlign = 'right'; g.font = '900 56px Montserrat'; g.fillText('9', w - 30, 50);
  g.fillStyle = '#ffe8c8'; g.beginPath(); g.roundRect(30, 110, 150, 170, 18); g.fill(); catFace(g, 105, 205, 52);
  g.textAlign = 'left'; g.fillStyle = '#7a8a9a'; g.font = '700 26px Montserrat'; g.fillText('NAME', 204, 128); g.fillText('VALID', 204, 214);
  g.fillStyle = '#1e2a3a'; g.font = '900 44px Montserrat'; g.fillText('MARMALADE', 204, 168);
  g.fillStyle = '#e0702a'; g.font = '900 44px Montserrat'; g.fillText('FOREVER', 204, 254);
  paw(g, 450, 250, 42, 'rgba(224,112,42,0.85)');
});
const paperTex = () => canvasTex(512, 680, (g, w, h) => {
  g.fillStyle = '#f2eee2'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#1e1a18'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = '900 52px Georgia, serif'; g.fillText('The Town Times', w / 2, 52);
  g.fillRect(24, 90, w - 48, 5); g.fillRect(24, 100, w - 48, 2);
  g.font = '900 64px Montserrat'; g.fillText('CAT RIDES', w / 2, 168); g.fillText('BUS TO SEE', w / 2, 238); g.fillText('OLD FRIEND!', w / 2, 308);
  g.fillStyle = '#d8d2c2'; g.fillRect(40, 350, w - 80, 220);
  g.fillStyle = '#23a58e'; g.fillRect(70, 400, w - 140, 120); g.fillStyle = '#9fd3f2'; for (let k = 0; k < 4; k++) g.fillRect(90 + k * 88, 415, 70, 55);
  catFace(g, 160, 445, 26);
  g.fillStyle = '#1e1a18'; g.fillRect(100, 520, 40, 40); g.fillRect(w - 140, 520, 40, 40);
  g.fillStyle = '#6a6458'; for (let k = 0; k < 4; k++) { g.fillRect(40, 595 + k * 20, w - 80 - (k === 3 ? 160 : 0), 9); }
});
const photoTex = () => canvasTex(256, 320, (g, w, h) => {   // an old photo: June on her garden bench, the cat on her lap, her house behind
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#c8dcea'); gr.addColorStop(1, '#f2e6cc'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = '#7fb0dc'; g.fillRect(120, 40, 130, 130); g.fillStyle = '#c0503a'; g.beginPath(); g.moveTo(108, 44); g.lineTo(185, 0); g.lineTo(262, 44); g.fill();
  g.fillStyle = '#ffffff'; g.fillRect(140, 70, 30, 30); g.fillStyle = '#8a4a2a'; g.fillRect(196, 110, 32, 60);
  g.fillStyle = '#8cc26a'; g.fillRect(0, 170, w, 150);
  g.fillStyle = '#9a6a43'; g.fillRect(30, 228, 196, 16); g.fillRect(40, 244, 12, 40); g.fillRect(204, 244, 12, 40); g.fillRect(30, 170, 196, 12);
  // June
  g.fillStyle = '#e89ab8'; g.fillRect(84, 150, 88, 82); g.fillStyle = '#8a7aa0'; g.fillRect(84, 226, 88, 30); g.fillRect(90, 256, 30, 40); g.fillRect(136, 256, 30, 40);
  g.fillStyle = '#efc6a6'; g.fillRect(96, 84, 64, 64); g.fillStyle = '#dcdce4'; g.fillRect(92, 72, 72, 20); g.fillRect(90, 80, 12, 40); g.fillRect(154, 80, 12, 40);
  g.fillStyle = '#1e1a18'; g.fillRect(110, 108, 8, 8); g.fillRect(138, 108, 8, 8); g.fillRect(116, 128, 24, 5);
  g.strokeStyle = '#1e1a18'; g.lineWidth = 3; g.strokeRect(104, 102, 20, 18); g.strokeRect(132, 102, 20, 18);
  catFace(g, 128, 206, 30);
  const v = g.createRadialGradient(w / 2, h / 2, 70, w / 2, h / 2, 210); v.addColorStop(0, 'rgba(120,80,30,0)'); v.addColorStop(1, 'rgba(120,80,30,0.45)'); g.fillStyle = v; g.fillRect(0, 0, w, h);
});
const hillsTex = () => canvasTex(256, 192, (g, w, h) => {
  g.fillStyle = '#a8d8f0'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffd34d'; g.beginPath(); g.arc(190, 50, 22, 0, 7); g.fill();
  g.fillStyle = '#7cc26a'; g.beginPath(); g.moveTo(0, 150); g.quadraticCurveTo(80, 80, 160, 130); g.quadraticCurveTo(210, 160, 256, 120); g.lineTo(256, 192); g.lineTo(0, 192); g.fill();
  g.fillStyle = '#5aa84f'; g.beginPath(); g.moveTo(0, 175); g.quadraticCurveTo(120, 120, 256, 170); g.lineTo(256, 192); g.lineTo(0, 192); g.fill();
});
const wallpaperTex = () => canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#f6ead0'; g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(214,150,140,0.35)'; for (let x = 0; x < w; x += 64) g.fillRect(x + 28, 0, 8, h);
  const r = rng(4); g.fillStyle = 'rgba(200,120,130,0.45)';
  for (let k = 0; k < 18; k++) { const x = Math.floor(r() * 4) * 64 + 8, y = r() * h; g.beginPath(); g.arc(x, y, 5, 0, Math.PI * 2); g.fill(); g.beginPath(); g.arc(x + 48, y + 20, 5, 0, Math.PI * 2); g.fill(); }
}, { repeat: [4, 2] });
const tartanTex = () => canvasTex(128, 128, (g, w, h) => {
  g.fillStyle = '#c0403a'; g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(30,40,80,0.55)'; for (let k = 0; k < 4; k++) { g.fillRect(k * 32 + 10, 0, 10, h); g.fillRect(0, k * 32 + 10, w, 10); }
  g.fillStyle = 'rgba(255,220,120,0.6)'; for (let k = 0; k < 4; k++) { g.fillRect(k * 32 + 24, 0, 2, h); g.fillRect(0, k * 32 + 24, w, 2); }
}, { repeat: [2, 2] });
const curtainTex = (col) => canvasTex(64, 128, (g, w, h) => { g.fillStyle = col; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(0,0,0,0.12)'; for (let x = 0; x < w; x += 12) g.fillRect(x, 0, 5, h); });

// ---------- the number 9 bus ----------
// Local frame: front at +x (x -14..14), door on the +z side (x 9.2..12.8), floor top at y 1.8, roof at y 11.
function makeBus(scene) {
  const g = new THREE.Group(); scene.add(g);
  const B = { g };
  const X0 = -14, X1 = 14, WZ = 4.5, WY0 = 4.6, WY1 = 9.0;
  const teal = mat(TEAL, { roughness: 0.45 }), tealD = mat(TEAL_D, { roughness: 0.5 }), cream = mat(CREAM, { roughness: 0.5 });
  const bx = (w, h, d, m, x, y, z, r = 0.08) => box(g, w, h, d, 0, x, y, z, { r, material: m });
  // floor, roof, skirt
  bx(X1 - X0, 0.5, 2 * WZ - 0.2, mat(0x30343c, { roughness: 0.9 }), 0, 1.55, 0, 0.02);
  for (let x = X0 + 1; x < X1 - 1; x += 3.2) box(g, 0.12, 0.04, 0.7, 0xf5d020, x, 1.82, 0, { r: 0.01, cast: false });
  bx(X1 - X0 + 0.3, 0.5, 2 * WZ + 0.3, mat(0xf4f4f2, { roughness: 0.5 }), 0, 11.15, 0, 0.25);
  bx(X1 - X0, 1.9, 2 * WZ - 0.4, cream, 0, 10.0, 0, 0.1);   // the ceiling band inside, over the windows
  for (const s of [-1, 1]) {
    const z = s * WZ;
    const xe = s > 0 ? 9.2 : X1;
    bx(xe - X0, 3.6, 0.36, teal, (X0 + xe) / 2, 2.8, z, 0.12);
    bx(X1 - X0, 2.0, 0.36, cream, 0, 10.0, z, 0.12);
    box(g, X1 - X0 + 0.02, 0.35, 0.38, 0xf08a2e, 0, 9.25, z, { r: 0.04, cast: false });   // an orange pinstripe under the cream
    for (const x of s > 0 ? [X0 + 0.2, -11.25, -7.85, -4.6, -1.85, 1.75, 5.35, xe - 0.2] : [X0 + 0.2, -11.25, -7.85, -4.45, -1.05, 2.35, 5.75, 9.2, X1 - 0.2]) bx(0.42, WY1 - WY0, 0.36, tealD, x, (WY0 + WY1) / 2, z, 0.04);
    box(g, xe - X0, 0.22, 0.4, 0, (X0 + xe) / 2, 4.5, z, { r: 0.03, material: tealD, cast: false });
  }
  // the side glass (one long pane per side, and the door glass)
  const glass = new THREE.MeshStandardMaterial({ color: 0xa8cfe4, roughness: 0.06, metalness: 0.1, transparent: true, opacity: 0.22, depthWrite: false });
  for (const s of [-1, 1]) {
    const xe = s > 0 ? 9.2 : X1;
    const p = new THREE.Mesh(new THREE.PlaneGeometry(xe - X0 - 0.4, WY1 - WY0), glass); p.position.set((X0 + xe) / 2, (WY0 + WY1) / 2, s * (WZ + 0.02)); if (s < 0) p.rotation.y = Math.PI; g.add(p);
  }
  // rear wall with its window
  bx(0.36, 9.0, 2 * WZ, teal, X0, 5.9, 0, 0.12);
  // front: the panel under the windshield, the windshield, the destination sign, lights, bumper
  bx(0.4, 2.6, 2 * WZ, teal, X1, 2.3, 0, 0.14);
  const ws = new THREE.Mesh(new THREE.PlaneGeometry(2 * WZ - 0.7, 5.6), new THREE.MeshStandardMaterial({ color: 0x9fc4dc, roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.2, depthWrite: false }));
  ws.position.set(X1 + 0.05, 6.4, 0); ws.rotation.y = Math.PI / 2; g.add(ws);
  bx(0.4, 0.5, 2 * WZ, tealD, X1, 3.55, 0, 0.06);
  for (const z of [-WZ + 0.2, WZ - 0.2]) bx(0.42, 5.8, 0.4, tealD, X1, 6.4, z, 0.05);
  bx(0.42, 0.3, 2 * WZ, tealD, X1, 9.3, 0, 0.05);
  bx(0.42, 1.6, 2 * WZ, mat(0x121418), X1, 10.1, 0, 0.06);
  const dm = new THREE.MeshStandardMaterial({ map: destTex('SUNNY HILL'), emissive: new THREE.Color(0xffffff), emissiveMap: destTex('SUNNY HILL'), emissiveIntensity: 0.55, roughness: 0.4 });
  const dest = new THREE.Mesh(new THREE.PlaneGeometry(6.6, 1.2), dm); dest.position.set(X1 + 0.23, 10.1, 0); dest.rotation.y = Math.PI / 2; g.add(dest);
  const destS = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 0.8), dm); destS.position.set(6.4, 9.98, WZ + 0.2); g.add(destS);
  B.headMats = [];
  for (const z of [-3.4, 3.4]) {
    const m = new THREE.MeshStandardMaterial({ color: 0xfff7dd, emissive: new THREE.Color(0xfff3d0), emissiveIntensity: 0.3, roughness: 0.2 });
    box(g, 0.3, 0.8, 1.4, 0, X1 + 0.12, 2.6, z, { r: 0.2, material: m }); B.headMats.push(m);
  }
  box(g, 0.7, 0.9, 2 * WZ + 0.2, 0x2a2d33, X1 + 0.3, 1.25, 0, { r: 0.2 });
  box(g, 0.7, 0.9, 2 * WZ + 0.2, 0x2a2d33, X0 - 0.3, 1.25, 0, { r: 0.2 });
  for (const z of [-3.4, 3.4]) box(g, 0.25, 0.7, 1.0, 0xd9261c, X0 - 0.12, 3.0, z, { r: 0.1, matOpts: { emissive: 0x801010, emissiveIntensity: 0.4 } });
  // mirrors
  for (const s of [-1, 1]) { box(g, 1.2, 0.18, 0.18, 0x1e2026, X1 + 0.5, 8.4, s * (WZ + 0.3), { r: 0.05 }); box(g, 0.25, 1.6, 0.9, 0x1e2026, X1 + 1.05, 7.6, s * (WZ + 0.75), { r: 0.1 }); }
  // the big 9 on the side and the back
  const nine = canvasTex(128, 128, (c, w, h) => { c.fillStyle = '#ffffff'; c.beginPath(); c.arc(64, 64, 60, 0, Math.PI * 2); c.fill(); c.fillStyle = '#167a69'; c.font = '900 92px Montserrat'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('9', 64, 70); });
  for (const [x, z, ry] of [[-9.5, WZ + 0.2, 0], [-9.5, -WZ - 0.2, Math.PI], [0, 0, 0]]) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 2.2), new THREE.MeshStandardMaterial({ map: nine, transparent: true, roughness: 0.5 }));
    if (x === 0) { m.position.set(X0 - 0.2, 7.5, 0); m.rotation.y = -Math.PI / 2; } else { m.position.set(x, 2.9, z); m.rotation.y = ry; }
    g.add(m);
  }
  // wheels
  B.wheels = [];
  const wg = geo('b9Wheel', () => { const c = new THREE.CylinderGeometry(1.6, 1.6, 1.0, 26); c.rotateX(Math.PI / 2); return c; });
  const hg = geo('b9Hub', () => { const c = new THREE.CylinderGeometry(0.8, 0.8, 1.06, 6); c.rotateX(Math.PI / 2); return c; });
  for (const wx of [-8.4, 6.4]) for (const s of [-1, 1]) {
    const w = new THREE.Mesh(wg, mat(0x16181d, { roughness: 0.9 })); w.position.set(wx, 1.6, s * (WZ - 0.4)); w.castShadow = true; g.add(w);
    const hb = new THREE.Mesh(hg, mat(0xd8dade, { roughness: 0.4, metalness: 0.3 })); hb.position.copy(w.position); g.add(hb);
    B.wheels.push(w, hb);
    box(g, 4.0, 0.5, 0.3, 0x111214, wx, 3.4, s * (WZ + 0.05), { r: 0.1, cast: false });
  }
  // the front door: two glass leaves that swing in (hinged at the outer edges)
  B.leaves = [];
  for (const [hx, s] of [[9.2, 1], [12.8, -1]]) {
    const h = new THREE.Group(); h.position.set(hx, 0, WZ - 0.05); g.add(h);
    box(h, 1.8, 7.2, 0.18, 0, s * 0.9, 5.6, 0, { r: 0.05, material: tealD });
    const p = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 6.4), glass); p.position.set(s * 0.9, 5.6, 0.1); h.add(p);
    box(h, 0.12, 6.0, 0.25, 0xd8dade, s * 1.65, 5.6, -0.1, { r: 0.04, cast: false });
    B.leaves.push({ h, s });
  }
  box(g, 3.8, 0.4, 1.3, 0x30343c, DOOR_LX, 0.95, WZ - 0.6, { r: 0.04 });   // the low step
  box(g, 3.8, 0.06, 0.12, 0xf5d020, DOOR_LX, 1.17, WZ + 0.02, { r: 0.01, cast: false });
  box(g, 0.4, 2.1, 0.36, 0, 13.6, 10.0, WZ, { r: 0.04, material: cream });
  B.door = (k) => { const a = clamp(k) * 1.45; for (const { h, s } of B.leaves) h.rotation.y = s * a; };
  // inside: seats (blue, facing +x), poles and rails, the driver's cab, the fare box
  const seatM = mat(0x2f5fa8, { roughness: 0.8 }), seatD = mat(0x24487e, { roughness: 0.8 }), poleM = mat(0xf5c518, { roughness: 0.35, metalness: 0.2 });
  const seat = (x, zc) => {
    box(g, 1.8, 0.6, 3.5, 0, x, SEAT_Y - 0.3, zc, { r: 0.18, material: seatM });
    box(g, 0.5, 2.6, 3.5, 0, x - 0.95, SEAT_Y + 1.1, zc, { r: 0.2, material: seatM });
    box(g, 0.6, 0.5, 3.5, 0, x - 0.95, SEAT_Y + 2.45, zc, { r: 0.2, material: seatD });
    box(g, 1.2, SEAT_Y - 2.4, 0.3, 0x3a3e46, x, (SEAT_Y + 1.5) / 2 + 0.4, zc - Math.sign(zc) * 1.4, { r: 0.05, cast: false });
  };
  B.seatsPZ = [6.6, 3.0, -0.6, -6.6, -10.0]; B.seatsNZ = [7.0, 3.6, 0.2, -3.2, -6.6, -10.0];
  B.seatsPZ.forEach((x) => seat(x, 2.4)); B.seatsNZ.forEach((x) => seat(x, -2.4));
  box(g, 1.8, 0.6, 2 * WZ - 0.6, 0, X0 + 1.4, SEAT_Y - 0.3, 0, { r: 0.18, material: seatM });
  box(g, 0.5, 2.6, 2 * WZ - 0.6, 0, X0 + 0.55, SEAT_Y + 1.1, 0, { r: 0.2, material: seatM });
  const pg = geo('b9Pole', () => new THREE.CylinderGeometry(0.09, 0.09, 9.0, 8));
  for (const [x, z] of [[4.8, 0.75], [-2.2, 0.75], [-2.2, -0.75], [-8.2, 0.75], [-8.2, -0.75]]) { const p = new THREE.Mesh(pg, poleM); p.position.set(x, 6.3, z); g.add(p); }
  for (const z of [-0.95, 0.95]) { const r_ = new THREE.Mesh(geo('b9Rail', () => { const c = new THREE.CylinderGeometry(0.08, 0.08, 24, 8); c.rotateZ(Math.PI / 2); return c; }), poleM); r_.position.set(-1, 8.9, z); g.add(r_); }
  // the ceiling light strip
  B.lightMat = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: new THREE.Color(0xfff6e0), emissiveIntensity: 0.6, roughness: 0.3 });
  box(g, 24, 0.12, 0.6, 0, -1, 9.0, 0, { r: 0.04, material: B.lightMat, cast: false });
  B.inLight = new THREE.PointLight(0xfff2dc, 0, 34, 1.2); B.inLight.position.set(2, 8.2, 0); g.add(B.inLight);
  B.inLight2 = new THREE.PointLight(0xfff2dc, 0, 30, 1.2); B.inLight2.position.set(-8, 8.2, 0); g.add(B.inLight2);
  // the driver's cab: a partition, the seat, the dashboard and wheel, the fare box
  box(g, 0.25, 4.0, 3.2, 0, 9.4, 3.8, -2.8, { r: 0.05, material: tealD });
  const glassP = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 3.0), glass); glassP.position.set(9.4, 7.3, -2.8); glassP.rotation.y = Math.PI / 2; g.add(glassP);
  box(g, 1.8, 0.6, 2.0, 0x2a2d33, 11.0, 3.1, -2.6, { r: 0.18 });
  box(g, 0.5, 2.8, 2.0, 0x2a2d33, 10.1, 4.6, -2.6, { r: 0.18 });
  box(g, 1.4, 1.6, 2 * WZ - 0.6, 0x2a2d33, 13.3, 3.2, 0, { r: 0.12 });
  B.wheel = new THREE.Group(); B.wheel.position.set(12.5, 4.9, -2.6); B.wheel.rotation.z = 1.05; g.add(B.wheel);
  { const t = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.1, 8, 22), mat(0x1e2026)); t.rotation.y = Math.PI / 2; B.wheel.add(t); box(B.wheel, 0.1, 1.4, 0.14, 0x1e2026, 0, 0, 0, { r: 0.03 }); }
  box(g, 0.2, 2.2, 0.2, 0x1e2026, 13.0, 4.0, -2.6, { r: 0.05 });
  const fb = box(g, 0.9, 3.0, 0.9, 0x8a8f98, 10.3, 3.3, 0.4, { r: 0.1, matOpts: { metalness: 0.3, roughness: 0.4 } });
  box(g, 0.95, 0.12, 0.4, 0x1e2026, 10.3, 4.82, 0.4, { r: 0.02, cast: false });
  B.coinSlot = [10.3, 4.9, 0.4];
  void fb;
  g.traverse((m) => { if (m.isMesh && m.material !== glass && !m.material.transparent) { m.castShadow = true; m.receiveShadow = true; } });
  // placing it: on the road at x (its centre), in the lane, heading +x (dir 1) or -x (dir -1)
  B.x = 0; B.dir = 1;
  B.at = (x, dir = 1, z = dir > 0 ? LANE : -LANE) => {
    B.x = x; B.dir = dir; g.position.set(x, 0, z); g.rotation.y = dir > 0 ? 0 : Math.PI; g.updateMatrixWorld(true);
    const a = -(x * dir) / 1.6; for (const w of B.wheels) w.rotation.z = a;
  };
  // a point in the bus (local) to the world
  B.pt = (lx, ly, lz) => { g.updateMatrixWorld(true); return g.localToWorld(new THREE.Vector3(lx, ly, lz)); };
  B.lights = (k) => { B.inLight.intensity = 26 * k; B.inLight2.intensity = 20 * k; B.lightMat.emissiveIntensity = 0.3 + 0.6 * k; };
  return B;
}

// ---------- the town ----------
export function makeTown() {
  const scene = new THREE.Scene();
  const S = { scene, chars: {} };
  Object.assign(S, K.daylight(scene, { top: 0x5aa0e0, bottom: 0xd8ecfa, fog: 0xd8e8f4, near: 140, far: 700, sun: 2.6, hemi: 1.25, shadow: 46 }));
  S.sky.visible = false;
  const skyM = new THREE.MeshBasicMaterial({ side: THREE.BackSide, fog: false, depthWrite: false });
  const skyMesh = new THREE.Mesh(new THREE.SphereGeometry(1500, 32, 16), skyM); scene.add(skyMesh);
  S.layout = (C) => { skyMesh.position.copy(C.position); };
  const SKY = { morning: skyTex('#3f86d8', '#8ec0ea', '#e6f2fa'), evening: skyTex('#4a5aa8', '#e89a8a', '#ffd9a0') };
  // ground and the road
  const grass = new THREE.Mesh(new THREE.PlaneGeometry(2400, 800), new THREE.MeshStandardMaterial({ map: K.grassTex(), color: 0xa8d080, roughness: 0.95 }));
  grass.material.map = grass.material.map.clone(); grass.material.map.needsUpdate = true; grass.material.map.wrapS = grass.material.map.wrapT = THREE.RepeatWrapping; grass.material.map.repeat.set(240, 80);
  grass.rotation.x = -Math.PI / 2; grass.position.set(350, 0, 0); grass.receiveShadow = true; scene.add(grass);
  K.roadX(scene, -300, 1000, 0, { w: 14, walk: 5 });
  // ---- Maple Street ----
  const houses = [];
  const HOUSE_COLS = [[0xf3dcae, 0xb5473a, 0xd94a3d, 0x2f5d8a], [0xcfe4f2, 0x3a4a6a, 0xffd34d, 0x2f5d8a], [0xf6d6d6, 0x7a4a6a, 0x3ecf8e, 0x7a4a6a],
    [0xdcefd0, 0x8a5a3a, 0x2f8fd6, 0x3a7a4a], [0xfff0c8, 0x5a6a8a, 0xd9303d, 0x5a6a8a]];
  let hs = 0;
  const house = (x, side) => { const c = HOUSE_COLS[hs % HOUSE_COLS.length]; hs++;
    houses.push(K.cottage(scene, { x, z: side * 31, ry: side > 0 ? Math.PI : 0, siding: c[0], roof: c[1], door: c[2], shutter: c[3], seed: hs, porch: hs % 3 === 0 })); };
  for (const x of [-100, -68, -36, 34, 66, 98, 130]) house(x, 1);
  for (const x of [-90, -58, -26, 6, 38, 70, 102]) house(x, -1);
  let ts = 0;
  for (let x = -116; x < 160; x += 32) { K.leafyTree(scene, x + 16, 14.5, 0.9, ++ts); K.leafyTree(scene, x, -14.5, 0.9, ++ts); }
  S.lampHeads = [];
  for (let x = -120; x < 180; x += 44) { S.lampHeads.push(K.lampPost(scene, x, 11.6, Math.PI)); S.lampHeads.push(K.lampPost(scene, x + 22, -11.6)); }
  // the shelter (glass back and sides, a bench, the roof, the stop sign) and the street clock
  { const sg = new THREE.Group(); sg.position.set(MAPLE[0], SW, MAPLE[1]); scene.add(sg);
    const frame = mat(0x2a3a4a, { roughness: 0.4, metalness: 0.2 });
    for (const [x, z] of [[-4.6, 1.6], [4.6, 1.6], [-4.6, -1.0], [4.6, -1.0]]) box(sg, 0.3, 8, 0.3, 0, x, 4, z, { r: 0.05, material: frame });
    box(sg, 10.2, 0.4, 3.8, 0, 0, 8.1, 0.3, { r: 0.1, material: mat(TEAL, { roughness: 0.4 }) });
    const sgl = new THREE.MeshStandardMaterial({ color: 0xb8dcec, roughness: 0.05, transparent: true, opacity: 0.25, depthWrite: false });
    const back = new THREE.Mesh(new THREE.PlaneGeometry(9.0, 6.2), sgl); back.position.set(0, 4.4, 1.6); sg.add(back);
    for (const sx of [-4.6, 4.6]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 6.2), sgl); p.position.set(sx, 4.4, 0.3); p.rotation.y = Math.PI / 2; sg.add(p); }
    K.bench(sg, 0, 0.6, Math.PI, 0x9a6a43);
    const ad = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 4.4), new THREE.MeshStandardMaterial({ map: K.signTex(['SUNNY', 'HILL', 'BAKERY'], { w: 256, h: 352, bg: '#ffd34d', fg: '#8a4a1a' }), roughness: 0.6 }));
    ad.position.set(-2.4, 4.6, 1.55); ad.rotation.y = Math.PI; sg.add(ad);
    box(scene, 0.3, 10, 0.3, 0x8a8f98, MAPLE[0] + 12.0, 5 + SW, 8.2, { r: 0.05 });
    const st = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 3.25), new THREE.MeshStandardMaterial({ map: stopTex('9', 'MAPLE ST', 'to Sunny Hill'), roughness: 0.6, side: THREE.DoubleSide }));
    st.position.set(MAPLE[0] + 11.8, 9.2 + SW, 8.2); st.rotation.y = -Math.PI / 2; scene.add(st);
  }
  S.clocks = [];
  const streetClock = (x, z) => {
    const g = new THREE.Group(); g.position.set(x, SW, z); scene.add(g);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.32, 9.6, 10), mat(0x1d2027, { roughness: 0.45 })); pole.position.y = 4.8; pole.castShadow = true; g.add(pole);
    const ring = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.45, 0.7, 30), mat(0x1d2027, { roughness: 0.4 })); ring.rotation.x = Math.PI / 2; ring.position.y = 10.6; g.add(ring);
    const fm = new THREE.MeshStandardMaterial({ map: clockFaceTex(), roughness: 0.4, emissive: new THREE.Color(0xfff2c8), emissiveIntensity: 0.05 });
    const hands = [];
    for (const s of [-1, 1]) {
      const f = new THREE.Mesh(new THREE.CircleGeometry(1.3, 30), fm); f.position.set(0, 10.6, s * 0.37); if (s < 0) f.rotation.y = Math.PI; g.add(f);
      const hh = new THREE.Group(); hh.position.set(0, 10.6, s * 0.42); g.add(hh); box(hh, 0.14, 0.7, 0.05, 0x1e2a3a, 0, 0.3, 0, { r: 0.02, cast: false });
      const mh = new THREE.Group(); mh.position.set(0, 10.6, s * 0.45); g.add(mh); box(mh, 0.09, 1.05, 0.05, 0x1e2a3a, 0, 0.46, 0, { r: 0.02, cast: false });
      hands.push({ hh, mh, s });
    }
    box(g, 0.7, 0.7, 0.7, 0xf5c518, 0, 12.2, 0, { r: 0.3 });
    S.clocks.push(hands);
  };
  streetClock(MAPLE[0] + 16.5, 8.6);
  streetClock(END[0] + 10, 9.0);
  S.setClock = (h, m) => { for (const hands of S.clocks) for (const { hh, mh, s } of hands) { hh.rotation.z = -s * ((h % 12) + m / 60) / 12 * Math.PI * 2; mh.rotation.z = -s * m / 60 * Math.PI * 2; } };
  // ---- the town centre (shops) ----
  const SHOPS = [['BOOKS', '#2f5d8a', [0x2f5d8a, 0xffffff]], ['FLOWERS', '#d9407a', [0xff6f91, 0xffffff]], ['TOYS', '#e0453a', [0xffd34d, 0xe0453a]], ['CAFE', '#6b4630', [0x6b4630, 0xf4e3c8]],
    ['SHOES', '#3a8a4a', [0x3ecf8e, 0xffffff]], ['MUSIC', '#7a4a9a', [0xb68cf0, 0xffffff]], ['ICE CREAM', '#2fa8a0', [0xff9ac4, 0xffffff]]];
  SHOPS.forEach(([n, bg, aw], i) => {
    K.shop(scene, { x: 250 + i * 24, z: 14, ry: Math.PI, W: 20, sign: n, signBg: bg, awning: aw, wall: [0xf4e3c8, 0xe8d4c0, 0xf0dcc8][i % 3] });
    K.shop(scene, { x: 262 + i * 24, z: -14, ry: 0, W: 20, sign: SHOPS[(i + 3) % 7][0], signBg: SHOPS[(i + 3) % 7][1], awning: SHOPS[(i + 3) % 7][2], wall: [0xe8d4c0, 0xf4e3c8, 0xf0dcc8][i % 3] });
  });
  for (let x = 236; x < 440; x += 24) { S.lampHeads.push(K.lampPost(scene, x, 11.6, Math.PI)); }
  for (let x = 180; x < 240; x += 26) { K.leafyTree(scene, x, 16, 1.0, ++ts); K.leafyTree(scene, x + 13, -16, 1.0, ++ts); }
  for (let x = 450; x < 690; x += 30) { K.leafyTree(scene, x, 16, 1.05, ++ts); K.leafyTree(scene, x + 15, -16, 1.0, ++ts); }
  for (const x of [470, 520, 570, 620]) house(x, -1);
  // ---- the end of the line ----
  box(scene, 0.3, 10, 0.3, 0x8a8f98, END[0], 5 + SW, END[1], { r: 0.05 });
  S.stopSign = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 3.25), new THREE.MeshStandardMaterial({ map: stopTex('9', 'SUNNY HILL', 'end of the line'), roughness: 0.6, side: THREE.DoubleSide }));
  S.stopSign.position.set(END[0] - 0.2, 9.2 + SW, END[1]); S.stopSign.rotation.y = -Math.PI / 2; scene.add(S.stopSign);
  // the new sign (Monday): a bigger board on the pole, under a red cloth
  S.newSign = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 4.2), new THREE.MeshStandardMaterial({ map: newStopTex(), roughness: 0.55, side: THREE.DoubleSide }));
  S.newSign.position.set(END[0] + 0.2, 8.6 + SW, END[1] - 0.25); S.newSign.rotation.y = Math.PI; scene.add(S.newSign);
  S.newSignBack = box(scene, 4.4, 4.4, 0.2, 0xf08a2e, END[0] + 0.2, 8.6 + SW, END[1] + 0.0, { r: 0.1 });
  S.cloth = new THREE.Group(); scene.add(S.cloth);
  { const cm = mat(0xc8303a, { roughness: 0.9 }); box(S.cloth, 4.8, 4.8, 0.3, 0, 0, 0, 0, { r: 0.2, material: cm }); box(S.cloth, 5.0, 0.9, 0.5, 0, 0, 2.2, 0, { r: 0.3, material: cm }); box(S.cloth, 0.6, 0.6, 0.6, 0xffd34d, 0, 2.7, -0.2, { r: 0.25 }); }
  S.ribbon = box(scene, 0.2, 0.5, 8, 0xd9303d, END[0] + 3, 3.6 + SW, END[1] + 0.1, { r: 0.05 });
  K.bench(scene, END[0] - 6, 10.9, Math.PI, 0x9a6a43);
  S.bunting = K.bunting(scene, [END[0], 10.4 + SW, END[1]], [END[0] + 14, 10.4 + SW, 11.6], { n: 12, sag: 1.6 });
  S.lampHeads.push(K.lampPost(scene, END[0] + 14, 11.6, Math.PI)); S.lampHeads.push(K.lampPost(scene, END[0] - 22, 11.6, Math.PI));
  // the bakery
  K.shop(scene, { x: BAKERY[0], z: BAKERY[1], ry: Math.PI, W: 20, sign: 'BAKERY', signBg: '#e0702a', awning: [0xff9ac4, 0xffffff], wall: 0xf6e2c8 });
  { const bg = new THREE.Group(); bg.position.set(BAKERY[0], 0, BAKERY[1] - 0.2); scene.add(bg);   // loaves and buns in the window
    for (let k = 0; k < 7; k++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.55, 12, 8), mat([0xd89a50, 0xc07a3a, 0xe8b070][k % 3], { roughness: 0.7 })); b.scale.set(1.5, 0.8, 0.9); b.position.set(-5.5 + k * 1.7, 2.4, 0.2); bg.add(b); }
    box(bg, 15, 0.3, 1.4, 0xf4efe2, -1, 1.9, 0.3, { r: 0.05 }); }
  // the care home garden: the lawn, the picket fence (with a gap under it), the gate, the path, beds, a bench, a bird bath, trees
  S.lawn = new THREE.Mesh(new THREE.PlaneGeometry(64, HOMEF - FENCE_Z), new THREE.MeshStandardMaterial({ map: K.grassTex(), color: 0xb0dc88, roughness: 0.95 }));
  S.lawn.rotation.x = -Math.PI / 2; S.lawn.position.set(769, 0.06, (FENCE_Z + HOMEF) / 2); S.lawn.receiveShadow = true; scene.add(S.lawn);
  { const fg = new THREE.Group(); fg.position.set(0, 0, FENCE_Z); scene.add(fg);
    for (let x = 738; x <= 800; x += 1.05) { if (x > 750.5 && x < 754.5) continue; box(fg, 0.42, 2.3, 0.22, 0xfbfbf8, x, 2.05, 0, { r: 0.04 }); }
    for (const y of [1.25, 2.6]) { box(fg, 12.6, 0.22, 0.16, 0xfbfbf8, 744.2, y, -0.16, { r: 0.03 }); box(fg, 45.6, 0.22, 0.16, 0xfbfbf8, 777.4, y, -0.16, { r: 0.03 }); }
    for (const x of [750.6, 754.4]) box(fg, 0.5, 3.4, 0.5, 0xfbfbf8, x, 1.7, 0, { r: 0.08 });
    S.gate = new THREE.Group(); S.gate.position.set(750.8, 0, 0); fg.add(S.gate);
    for (let k = 0; k < 4; k++) box(S.gate, 0.42, 2.3, 0.2, 0xfbfbf8, 0.5 + k * 0.95, 2.05, 0, { r: 0.04 });
    box(S.gate, 3.6, 0.22, 0.16, 0xfbfbf8, 1.9, 1.3, -0.15, { r: 0.03 }); box(S.gate, 3.6, 0.22, 0.16, 0xfbfbf8, 1.9, 2.6, -0.15, { r: 0.03 });
    S.homeSign = K.signBoard(scene, ['SUNNY HILL', 'CARE HOME'], 752.5, 4.6, FENCE_Z - 0.3, 6.0, 2.2, { bg: '#ffffff', fg: '#167a69', border: '#23a58e' }, Math.PI);
    box(scene, 0.25, 3.6, 0.25, 0xfbfbf8, 750.0, 1.8, FENCE_Z - 0.25, { r: 0.05 }); box(scene, 0.25, 3.6, 0.25, 0xfbfbf8, 755.0, 1.8, FENCE_Z - 0.25, { r: 0.05 }); }
  box(scene, 3.4, 0.12, HOMEF - FENCE_Z - 1, 0xe0d6c4, 752.6, 0.1, (FENCE_Z + HOMEF) / 2, { r: 0.03, cast: false });   // the path to the door
  for (const [x, w] of [[761, 6], [785, 7], [795, 6]]) K.flowerBed(scene, x, HOMEF - 2.2, w, 2.2);
  K.flowerBed(scene, 742, 20, 5, 3); K.flowerBed(scene, 764, 18, 6, 2.4);
  K.bench(scene, 786, 21.5, Math.PI * 0.95, 0x8a5a3a);
  { const bb = new THREE.Group(); bb.position.set(760, 0, 24); scene.add(bb); const st = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.6, 2.6, 10), mat(0xd8d2c6)); st.position.y = 1.3; bb.add(st);
    const bowl = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 0.9, 0.6, 18), mat(0xd8d2c6)); bowl.position.y = 2.8; bb.add(bowl); const wtr = new THREE.Mesh(new THREE.CircleGeometry(1.3, 18), mat(0x8fc8e8, { roughness: 0.1 })); wtr.rotation.x = -Math.PI / 2; wtr.position.y = 3.11; bb.add(wtr); }
  K.leafyTree(scene, 796, 20, 1.1, 77); K.leafyTree(scene, 739, 27, 0.9, 78); K.bush(scene, 765.5, 31.6, 1.0, 0x5dbb4f, 0xff9ac4); K.bush(scene, 779, 31.8, 0.9, 0x5dbb4f, 0xffd34d);
  // the care home: a long cream bungalow with a teal trim, a porch, a sign; June's window and her room
  { const H = 11, X0 = 738, X1 = 802, D = 22;
    const wm = new THREE.MeshStandardMaterial({ color: 0xfaf0dc, map: K.sidingTex(), roughness: 0.8 });
    const wb = (w, h, x, y) => box(scene, w, h, 0.8, 0, x, y, HOMEF + 0.4, { r: 0.04, material: wm });
    const wx0 = WIN[0] - WIN_W / 2, wx1 = WIN[0] + WIN_W / 2;
    wb(wx0 - X0, H, (X0 + wx0) / 2, H / 2); wb(X1 - wx1, H, (wx1 + X1) / 2, H / 2);
    wb(WIN_W, SILL, WIN[0], SILL / 2); wb(WIN_W, H - WIN_TOP, WIN[0], (WIN_TOP + H) / 2);
    const back = box(scene, X1 - X0, H, 0.8, 0, (X0 + X1) / 2, H / 2, HOMEF + D, { r: 0.04, material: wm }); void back;
    for (const x of [X0, X1]) box(scene, 0.8, H, D, 0, x, H / 2, HOMEF + D / 2, { r: 0.04, material: wm });
    box(scene, X1 - X0 + 0.8, 0.8, D + 0.8, 0x9b9189, (X0 + X1) / 2, 0.3, HOMEF + D / 2, { r: 0.05, cast: false });
    // the roof (a low hip) and the gutter
    const roofM = new THREE.MeshStandardMaterial({ color: 0x3a6a8a, map: K.shingleTex(), roughness: 0.85 });
    const rf = box(scene, X1 - X0 + 3, 0.8, D / 2 + 3, 0, (X0 + X1) / 2, H + 2.4, HOMEF + D / 4 - 0.6, { r: 0.06, material: roofM }); rf.rotation.x = -0.42;
    const rb = box(scene, X1 - X0 + 3, 0.8, D / 2 + 3, 0, (X0 + X1) / 2, H + 2.4, HOMEF + D * 0.75 + 0.6, { r: 0.06, material: roofM }); rb.rotation.x = 0.42;
    box(scene, X1 - X0 + 2, 0.5, 0.6, 0xffffff, (X0 + X1) / 2, H + 0.2, HOMEF - 0.3, { r: 0.05 });
    // the door, the porch roof on posts, the sign
    box(scene, 4.6, 7.8, 0.4, 0xfbfbf8, 752.6, 4.5, HOMEF - 0.05, { r: 0.05 }); box(scene, 3.6, 7.0, 0.3, 0x23a58e, 752.6, 4.2, HOMEF - 0.2, { r: 0.04 });
    box(scene, 8.4, 0.5, 5, 0xffffff, 752.6, 9.4, HOMEF - 2.4, { r: 0.08 }); for (const x of [749, 756.2]) box(scene, 0.45, 9.0, 0.45, 0xffffff, x, 4.6, HOMEF - 4.6, { r: 0.06 });
    box(scene, 6, 0.4, 4.6, 0xd8d2c6, 752.6, 0.3, HOMEF - 2.4, { r: 0.04, cast: false });
    // the other windows (glass, curtains)
    const gm = new THREE.MeshStandardMaterial({ color: 0x9fd3f2, roughness: 0.08, metalness: 0.1, emissive: new THREE.Color(0xffd27a), emissiveIntensity: 0 });
    S.homeWin = gm;
    for (const x of [744, 762, 784, 795]) {
      box(scene, 4.4, 4.8, 0.3, 0xffffff, x, 5.5, HOMEF - 0.1, { r: 0.04 }); box(scene, 3.8, 4.2, 0.2, 0, x, 5.5, HOMEF - 0.2, { r: 0.02, material: gm, cast: false });
      for (const s of [-1, 1]) { const c = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 4.0), new THREE.MeshStandardMaterial({ map: curtainTex(['#f6b8c8', '#bfe0f0', '#fff0b0', '#c8e8c0'][(x / 2) % 4 | 0]), roughness: 0.9 })); c.position.set(x + s * 1.35, 5.5, HOMEF - 0.33); scene.add(c); }
      box(scene, 4.8, 0.3, 1.0, 0xffffff, x, 3.0, HOMEF - 0.4, { r: 0.04 });
    }
    // June's window: the frame, the sill, two casement sashes (hinged at the sides, opening out)
    box(scene, WIN_W + 0.7, 0.35, 0.4, 0xffffff, WIN[0], WIN_TOP + 0.15, HOMEF - 0.05, { r: 0.04 });
    for (const s of [-1, 1]) box(scene, 0.35, WIN_TOP - SILL, 0.4, 0xffffff, WIN[0] + s * (WIN_W / 2 + 0.17), (SILL + WIN_TOP) / 2, HOMEF - 0.05, { r: 0.04 });
    S.sill = box(scene, WIN_W + 1.2, 0.32, 1.7, 0xffffff, WIN[0], SILL - 0.16, HOMEF - 0.55, { r: 0.05 });
    box(scene, WIN_W, 0.25, 1.0, 0xffffff, WIN[0], SILL - 0.12, HOMEF + 1.0, { r: 0.04 });   // the inside sill
    S.sashes = [];
    const sglass = new THREE.MeshStandardMaterial({ color: 0xb8e0f4, roughness: 0.04, metalness: 0.1, transparent: true, opacity: 0.3, depthWrite: false });
    for (const s of [-1, 1]) {
      const hg = new THREE.Group(); hg.position.set(WIN[0] + s * WIN_W / 2, 0, HOMEF - 0.1); scene.add(hg);
      const w = WIN_W / 2, h = WIN_TOP - SILL;
      for (const [bw, bh, bx_, by] of [[w, 0.3, -s * w / 2, SILL + 0.15], [w, 0.3, -s * w / 2, WIN_TOP - 0.15], [0.3, h, -s * 0.15, (SILL + WIN_TOP) / 2], [0.3, h, -s * (w - 0.15), (SILL + WIN_TOP) / 2], [w, 0.18, -s * w / 2, (SILL + WIN_TOP) / 2]])
        box(hg, bw, bh, 0.22, 0xffffff, bx_, by, 0, { r: 0.03 });
      const p = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.4, h - 0.4), sglass); p.position.set(-s * w / 2, (SILL + WIN_TOP) / 2, -0.02); hg.add(p);
      S.sashes.push({ hg, s });
    }
    S.openWin = (k) => { for (const { hg, s } of S.sashes) hg.rotation.y = s * clamp(k) * 1.75; };
    for (const s of [-1, 1]) { const sh = box(scene, 1.6, WIN_TOP - SILL + 0.6, 0.18, 0x23a58e, WIN[0] + s * (WIN_W / 2 + 1.25), (SILL + WIN_TOP) / 2, HOMEF - 0.15, { r: 0.04 }); void sh; }
    // window box of geraniums under the next window along, a little lamp over the door
    // June's room (x 764..780): wallpaper, a rug, the armchair, a side table with a lamp and the photo, a shelf, a clock, a plant
    const R0 = 763.4, R1 = 781.2, RZ1 = HOMEF + 15;
    const wp = new THREE.MeshStandardMaterial({ map: wallpaperTex(), roughness: 0.9 });
    box(scene, R1 - R0, H - FL, 0.4, 0, (R0 + R1) / 2, FL + (H - FL) / 2, RZ1, { r: 0.02, material: wp, cast: false });
    for (const x of [R0, R1]) box(scene, 0.4, H - FL, RZ1 - HOMEF - 0.8, 0, x, FL + (H - FL) / 2, (HOMEF + 0.8 + RZ1) / 2, { r: 0.02, material: wp, cast: false });
    box(scene, R1 - R0, 0.3, RZ1 - HOMEF, 0, (R0 + R1) / 2, FL - 0.15, HOMEF + (RZ1 - HOMEF) / 2, { r: 0.02, material: new THREE.MeshStandardMaterial({ map: K.woodTex(), color: 0xd0a070, roughness: 0.7 }), cast: false });
    box(scene, R1 - R0, 0.3, RZ1 - HOMEF, 0xf8f4ea, (R0 + R1) / 2, H - 0.3, HOMEF + (RZ1 - HOMEF) / 2, { r: 0.02, cast: false });
    const inner = box(scene, R1 - R0, H, 0.2, 0, (R0 + R1) / 2, H / 2, HOMEF + 0.85, { r: 0.02, material: wp, cast: false });
    inner.visible = false;   // (the facade's inside face is the facade itself)
    K.rug(scene, CHAIR[0], CHAIR[1] + 2.5, 8, 6, 0x8a5aa0);
    // the armchair (faces -z), a cushion
    { const ag = new THREE.Group(); ag.position.set(CHAIR[0], FL, CHAIR[1]); ag.rotation.y = Math.PI; scene.add(ag);
      const am = mat(0x7a9a6a, { roughness: 0.9 }), ad = mat(0x5f7d52, { roughness: 0.9 });
      box(ag, 3.4, 1.4, 3.0, 0, 0, 1.2, 0, { r: 0.3, material: am });
      box(ag, 3.6, 3.6, 0.8, 0, 0, 2.6, -1.4, { r: 0.35, material: am });
      for (const sx of [-1.75, 1.75]) box(ag, 0.7, 2.0, 3.0, 0, sx, 1.9, 0, { r: 0.3, material: ad });
      for (const [sx, sz] of [[-1.4, 1.2], [1.4, 1.2], [-1.4, -1.2], [1.4, -1.2]]) box(ag, 0.3, 0.6, 0.3, 0x5a3a22, sx, 0.3, sz, { r: 0.05 }); }
    S.chairSeat = FL + 1.9;
    // the side table with its lamp and the photo frame
    { const tx = CHAIR[0] + 3.6, tz = CHAIR[1] + 1.4;
      box(scene, 2.2, 0.25, 2.2, 0x8a5a3a, tx, FL + 3.2, tz, { r: 0.06 }); for (const [sx, sz] of [[-0.9, -0.9], [0.9, -0.9], [-0.9, 0.9], [0.9, 0.9]]) box(scene, 0.2, 3.1, 0.2, 0x6a4228, tx + sx, FL + 1.6, tz + sz, { r: 0.04 });
      const lb = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.55, 1.2, 12), mat(0xe8d8b0)); lb.position.set(tx + 0.55, FL + 3.95, tz + 0.55); scene.add(lb);
      const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 1.1, 1.3, 16, 1, true), new THREE.MeshStandardMaterial({ color: 0xfff0d0, emissive: new THREE.Color(0xffc870), emissiveIntensity: 0.6, side: THREE.DoubleSide, roughness: 0.7 }));
      sh.position.set(tx + 0.55, FL + 5.1, tz + 0.55); scene.add(sh);
      S.roomLamp = new THREE.PointLight(0xffd49a, 0, 26, 1.2); S.roomLamp.position.set(tx + 0.55, FL + 5.4, tz + 0.75); scene.add(S.roomLamp);
      S.photo = new THREE.Group(); S.photo.position.set(tx - 0.45, FL + 3.33, tz - 0.5); S.photo.rotation.set(0, Math.PI - 0.5, 0); scene.add(S.photo);
      box(S.photo, 1.25, 1.5, 0.12, 0xc8a060, 0, 0.75, 0, { r: 0.04, matOpts: { roughness: 0.4, metalness: 0.2 } });
      const pt = photoTex(); const ph = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.25), new THREE.MeshStandardMaterial({ map: pt, emissive: new THREE.Color(0xffffff), emissiveMap: pt, emissiveIntensity: 0.35, roughness: 0.5 })); ph.position.set(0, 0.75, 0.07); S.photo.add(ph);
      const st = box(S.photo, 0.12, 0.9, 0.12, 0xc8a060, 0, 0.42, -0.35, { r: 0.03 }); st.rotation.x = -0.4; }
    // a shelf with books, a wall clock, a framed picture, a plant, a little calendar
    K.shelf(scene, CHAIR[0] - 3.6, 6.6, RZ1 - 0.9, 5, 6, 3);
    // the inside face of the front wall: wallpaper around the window
    for (const [w, h, x, y] of [[wx0 - R0, H - FL, (R0 + wx0) / 2, FL + (H - FL) / 2], [R1 - wx1, H - FL, (wx1 + R1) / 2, FL + (H - FL) / 2], [WIN_W, SILL - FL, WIN[0], (FL + SILL) / 2], [WIN_W, H - WIN_TOP, WIN[0], (WIN_TOP + H) / 2]]) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), wp); m.position.set(x, y, HOMEF + 0.82); scene.add(m);
    }
    { const cf = new THREE.Mesh(new THREE.CircleGeometry(0.9, 24), new THREE.MeshStandardMaterial({ map: clockFaceTex(), roughness: 0.5 })); cf.position.set(CHAIR[0] - 2.5, 8.6, RZ1 - 0.25); cf.rotation.y = Math.PI; scene.add(cf); }
    box(scene, 2.9, 2.3, 0.2, 0x8a5a3a, CHAIR[0] + 3.0, 7.4, RZ1 - 0.3, { r: 0.04 });
    { const art = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.8), new THREE.MeshStandardMaterial({ map: hillsTex(), roughness: 0.6 })); art.position.set(CHAIR[0] + 3.0, 7.4, RZ1 - 0.42); art.rotation.y = Math.PI; scene.add(art); }
    { const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.55, 1.2, 12), mat(0xc0603a)); pot.position.set(R1 - 1.2, FL + 0.6, HOMEF + 2.2); scene.add(pot);
      for (let k = 0; k < 6; k++) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.6, 8, 6), mat(0x4fae45, { flatShading: true })); l.position.set(R1 - 1.2 + Math.sin(k) * 0.5, FL + 1.8 + k * 0.25, HOMEF + 2.2 + Math.cos(k) * 0.5); scene.add(l); } }
    S.roomFill = new THREE.PointLight(0xfff0dc, 0, 30, 1.2); S.roomFill.position.set(CHAIR[0] - 2, 8.5, HOMEF + 6); scene.add(S.roomFill);
  }
  // ---- the bus ----
  S.bus = makeBus(scene);
  // ---- people ----
  const mk = (k, look) => { const c = new Character(look); c.root.visible = false; scene.add(c.root); S.chars[k] = c; return c; };
  S.leo = mk('leo', LOOK.leo); S.driver = mk('driver', LOOK.driver); S.june = mk('june', LOOK.june); S.baker = mk('baker', LOOK.baker);
  S.crowd = CROWD.map((l, i) => mk('crowd' + i, l));
  // Leo's detective notepad and pencil (left / right hands)
  S.notepad = new THREE.Group(); S.leo.shL.add(S.notepad); S.notepad.position.set(0.0, -1.95, 0.45); S.notepad.rotation.x = -1.2;
  box(S.notepad, 0.9, 0.08, 1.2, 0xfff8e0, 0, 0, 0, { r: 0.02 }); box(S.notepad, 0.95, 0.1, 0.18, 0xd9303d, 0, 0.02, -0.55, { r: 0.03 });
  S.pencil = new THREE.Group(); S.leo.shR.add(S.pencil); S.pencil.position.set(0, -1.95, 0.35); S.pencil.rotation.x = -0.6;
  box(S.pencil, 0.12, 0.12, 0.9, 0xffd34d, 0, 0, 0, { r: 0.03 }); box(S.pencil, 0.13, 0.13, 0.15, 0xff9ac4, 0, 0, -0.5, { r: 0.03 });
  // June's blanket (put on her lap when she sits), the newspaper (a man's hands), the bus pass, a coin
  S.blanket = box(scene, 3.0, 0.35, 2.8, 0, 0, 0, 0, { r: 0.15, material: new THREE.MeshStandardMaterial({ map: tartanTex(), roughness: 0.95 }) });
  S.paper = new THREE.Group(); scene.add(S.paper);
  { const pm = new THREE.MeshStandardMaterial({ map: paperTex(), roughness: 0.9 }); const p = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 4.0), pm); S.paper.add(p);
    const bk = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 4.0), mat(0xe8e2d2, { roughness: 0.9 })); bk.rotation.y = Math.PI; bk.position.z = -0.01; S.paper.add(bk); }
  S.coin = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.06, 18), mat(0xf2c14e, { roughness: 0.3, metalness: 0.5 })); scene.add(S.coin);
  // ---- Marmalade ----
  S.cat = new Pet({ kind: 'cat', fur: 0xf08a2e, belly: 0xffe8c8, ear: 0xd06a1e, collar: 0x2f8fd6, tag: 0xf5c542, scale: 0.42 });
  scene.add(S.cat.root);
  // stripes on her back and head
  for (let k = 0; k < 3; k++) box(S.cat.body, 1.74, 0.2, 0.28, 0xc96a1c, 0, 0.62, 0.7 - k * 0.7, { r: 0.08 });
  for (let k = -1; k <= 1; k++) box(S.cat.head, 0.16, 0.12, 0.5, 0xc96a1c, k * 0.32, 0.86, -0.1, { r: 0.04 });
  // the bus pass on her collar (small), on a little ring
  S.pass = new THREE.Group(); S.cat.neck.add(S.pass); S.pass.position.set(0, -0.55, 0.95);
  { const pm = new THREE.MeshStandardMaterial({ map: passTex(), roughness: 0.4, transparent: true }); const p = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.0), pm); S.pass.add(p);
    const bk = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.0), mat(0xffffff)); bk.rotation.y = Math.PI; bk.position.z = -0.01; S.pass.add(bk); }
  // the same pass, in the driver's fingers (for the close-up)
  S.handPass = new THREE.Group(); scene.add(S.handPass);
  { const pm = new THREE.MeshStandardMaterial({ map: passTex(), roughness: 0.4, transparent: true }); const p = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.0), pm); S.handPass.add(p);
    const bk = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.0), mat(0xffffff)); bk.rotation.y = Math.PI; bk.position.z = -0.01; S.handPass.add(bk); }
  // confetti for Monday
  { const n = 160; const cm = new THREE.MeshStandardMaterial({ roughness: 0.6, side: THREE.DoubleSide });
    S.confettiMesh = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.3, 0.18), cm, n); S.confettiMesh.frustumCulled = false; scene.add(S.confettiMesh);
    const cols = [0xe0453a, 0xffd34d, 0x2f8fd6, 0x3ecf8e, 0xff6f91, 0xf08a2e].map((c) => new THREE.Color(c)); const r = rng(9);
    const seeds = Array.from({ length: n }, () => [r() * 2 - 1, r() * 2 - 1, r(), r() * 6]);
    for (let i = 0; i < n; i++) S.confettiMesh.setColorAt(i, cols[i % cols.length]);
    const M4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1);
    S.confetti = (T, t0, c) => {
      const d = T - t0; S.confettiMesh.visible = d > 0 && d < 5;
      if (!S.confettiMesh.visible) return;
      seeds.forEach(([a, b, h, ph], i) => {
        const up = Math.min(d, 0.5) * 2;
        v.set(c[0] + a * 8 * up + Math.sin(d * 2 + ph) * 0.6, c[1] + 6 * up * (0.6 + h * 0.6) - Math.max(0, d - 0.5) * (1.6 + h), c[2] + b * 5 * up);
        e.set(d * 5 + ph, d * 3 + ph * 2, ph); q.setFromEuler(e); M4.compose(v, q, one); S.confettiMesh.setMatrixAt(i, M4);
      });
      S.confettiMesh.instanceMatrix.needsUpdate = true;
    };
  }
  S.glint = K.sparkle(scene, 0xffffff);

  // ---------- helpers ----------
  S.put = (c, x, z, ry, pose = {}, face = 'neutral', y = 0) => { c.root.visible = true; c.at(x, y, z, ry); c.pose(pose); if (face) c.setFace(face); return c; };
  S.hand = (c, right = true) => { c.root.updateMatrixWorld(true); const v = new THREE.Vector3(0, -1.85, 0.12); (right ? c.shR : c.shL).localToWorld(v); return v; };
  // a character inside the bus: local position and facing (relative to the bus)
  S.inBus = (c, lx, lz, lry, pose = {}, face = 'neutral', ly = 1.8) => { const p = S.bus.pt(lx, ly, lz); return S.put(c, p.x, p.z, S.bus.g.rotation.y + lry, pose, face, p.y); };
  S.sitBus = (c, lx, lz, pose = {}, face = 'neutral', lry = Math.PI / 2) => S.inBus(c, lx, lz, lry, { sit: true, ...pose }, face, SEAT_Y - 2 * c.o.scale + 0.05);
  S.catAt = (x, y, z, ry, pose = {}, face = null) => { S.cat.root.visible = true; S.cat.at(x, y, z, ry); S.cat.pose(pose); if (face) S.cat.setFace(face); return S.cat; };
  S.catInBus = (lx, ly, lz, lry, pose = {}, face = null) => { const p = S.bus.pt(lx, ly, lz); return S.catAt(p.x, p.y, p.z, S.bus.g.rotation.y + lry, pose, face); };
  S.mode = (m) => {
    const eve = m === 'evening';
    skyM.map = SKY[eve ? 'evening' : 'morning']; skyM.needsUpdate = true;
    scene.fog.color.setHex(eve ? 0xf0c8a8 : 0xd8e8f4);
    S.sun.intensity = eve ? 2.0 : 2.6; S.sun.color.setHex(eve ? 0xffb070 : 0xfff2dc);
    S.hemi.intensity = eve ? 1.0 : 1.25; S.hemi.color.setHex(eve ? 0xffd0b0 : 0xdcefff); S.hemi.groundColor.setHex(eve ? 0x8a6a5a : 0x7fae5a);
    S.lampHeads.forEach((h) => { h.emissiveIntensity = eve ? 0.5 : 0; });
    S.homeWin.emissiveIntensity = eve ? 0.35 : 0;
    S.eve = eve;
  };
  // the sun over what the camera looks at: high and bright in the morning, low and gold in the evening
  S.sunOn = (x, z, k = 0.6) => {
    if (S.eve) { S.sun.position.set(x - 70 * k, 40 * k, z - 55 * k); S.sun.target.position.set(x, 0, z); const sc = S.sun.shadow.camera; sc.left = sc.bottom = -46 * k; sc.right = sc.top = 46 * k; sc.updateProjectionMatrix(); }
    else S.sunAt(x, z, k);
  };
  S.reset = (m = 'morning') => {
    for (const c of Object.values(S.chars)) c.root.visible = false;
    S.cat.root.visible = false; S.pass.visible = false; S.handPass.visible = false; S.paper.visible = false; S.coin.visible = false; S.blanket.visible = false;
    S.notepad.visible = false; S.pencil.visible = false; S.confettiMesh.visible = false; S.glint([0, 0, 0], 1, 0);
    S.bus.at(-2000, 1); S.bus.door(0); S.bus.lights(0); S.bus.wheel.rotation.x = 0;
    S.openWin(0); S.gate.rotation.y = 0; S.roomLamp.intensity = 0; S.roomFill.intensity = 0;
    S.cloth.visible = false; S.newSign.visible = false; S.newSignBack.visible = false; S.ribbon.visible = false; S.bunting.visible = false; S.stopSign.visible = true;
    S.setClock(8, 0);
    S.mode(m);
  };
  S.reset('morning');
  return S;
}
