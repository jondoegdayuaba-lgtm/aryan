// Sets for "Can You Beat It? #2: Rising Water" (the gaming series, genre 2: survival; an original game in our look).
// A tower in the open sea. A square pillar (half-size PH) rises from the water; the lobby (floor 0) is a ring round its
// foot, and floors 1..9 spiral up it, one platform per side, FH apart: floor n is floor 0's +z side turned n quarter
// turns about y (so floor 1 is on +x, 2 on -z, 3 on -x, 4 on +z again...). Four floating step blocks in the corner lead
// from each floor to the next. Floor 9 has the last door (two halves that slide apart, a glow behind) with a button on
// each side, too far apart for one player. The sea is one big plane that rises (S.water); if it touches a player, they
// turn into a rubber duck (S.duck). lil_bean is tiny, and his name tag has a small gold gear by it (the clue): at the
// end it turns into a GAME DEV tag.
import * as THREE from 'three';
import { box, mat, geo, canvasTex, rng, clamp, lerp } from '/src/lib.js';
import { Character } from '/src/char.js';
import * as K from '/src/kit.js';
import { ME } from '../shelly44/sets.js';

export const FH = 5;              // floor height
export const PH = 5;              // the pillar's half-size
export const WATER0 = -1.4;       // the sea before the round starts
export const TOP = 56;            // the pillar's top
const STEP_R = 3.0;
// floor n's frame: floor 0's coordinates turned n quarter turns about y, raised n * FH
export const rotN = (n, x, z) => { const a = n * Math.PI / 2, c = Math.cos(a), s = Math.sin(a); return [x * c + z * s, -x * s + z * c]; };
export const F = (n, x, z, y = 0) => { const [X, Z] = rotN(n, x, z); return [X, n * FH + y, Z]; };
export const RY = (n, ry) => ry + n * Math.PI / 2;
// the way up from floor n to n+1, in floor n's frame: k 0 (on floor n), 1..4 (the step blocks), 5 (on floor n+1)
export const stepLocal = (k) => {
  if (k <= 0) return [5.4, 8.5, 0];
  if (k >= 5) return [8.5, 5.4, FH];
  const a = k * Math.PI / 10; return [7 + STEP_R * Math.sin(a), 7 + STEP_R * Math.cos(a), k];
};
export const stepW = (n, k) => { const [x, z, y] = stepLocal(k); return F(n, x, z, y); };
export const BTN_X = 4.7;           // floor 9's buttons, at local x = -BTN_X and +BTN_X
export const FLOOR_COL = [0xffffff, 0xff5c8a, 0xffd34d, 0x3ecf8e, 0x4aa0ff, 0xb68cf0, 0xff8a3d, 0x2fc4c4, 0xe0453a, 0xffd34d];

const PLAYERS = [
  { name: 'Jellybean', shirt: 0xff5c8a, hair: 0x5a3418, hairStyle: 'pigtails', skin: 0xf3c9a2, hat: 'bow', hatColor: 0xffd34d },
  { name: 'ZoomZoom', shirt: 0x3ecf8e, hair: 0x1f1a18, hairStyle: 'spiky', skin: 0xc68a5e, hat: 'cap', hatColor: 0x1d4fb0 },
  { name: 'Captain_K', shirt: 0xffd34d, hair: 0x2a1a12, hairStyle: 'short', skin: 0x9c6a45, hat: 'beanie', hatColor: 0xe0453a },
  { name: 'Mo', shirt: 0xb68cf0, hair: 0x3a2416, hairStyle: 'messy', skin: 0xe8b894 },
  { name: 'PixelPie', shirt: 0xff8a3d, hair: 0x8a4a22, hairStyle: 'long', skin: 0xf0c09a, hat: 'headband', hatColor: 0xffffff },
  { name: 'Noodle', shirt: 0x4aa0ff, hair: 0xf2c75c, hairStyle: 'messy', skin: 0xf3c9a2 },
  { name: 'Rocket_Rae', shirt: 0xe0453a, hair: 0x2a1a12, hairStyle: 'bob', skin: 0xc68a5e },
  { name: 'Waffles', shirt: 0xf2c75c, hair: 0x6a3a1a, hairStyle: 'curly', skin: 0xf3c9a2, hat: 'cap', hatColor: 0xe0453a },
  { name: 'SkyKid', shirt: 0x2fc4c4, hair: 0x1f1a18, hairStyle: 'short', skin: 0x9c6a45 },
];
export const NAMES = PLAYERS.map((p) => p.name);

// a small gold gear (the dev's mark)
const gear = (g, cx, cy, r, col = '#ffc93a') => {
  g.save(); g.translate(cx, cy); g.fillStyle = col;
  for (let i = 0; i < 8; i++) { g.save(); g.rotate(i * Math.PI / 4); g.fillRect(-r * 0.22, -r * 1.18, r * 0.44, r * 0.5); g.restore(); }
  g.beginPath(); g.arc(0, 0, r * 0.86, 0, 6.3); g.fill(); g.fillStyle = 'rgba(30,30,40,0.95)'; g.beginPath(); g.arc(0, 0, r * 0.36, 0, 6.3); g.fill(); g.restore();
};
const tagTex = (text, { bg = 'rgba(20,20,30,0.7)', fg = '#ffffff', dev = false, big = false } = {}) => canvasTex(512, 128, (g, w, h) => {
  g.font = `800 ${big ? 60 : 64}px Montserrat, sans-serif`; const tw = g.measureText(text).width; const gw = dev ? 70 : 0; const bw = tw + 60 + gw;
  g.fillStyle = bg; g.beginPath(); g.roundRect((w - bw) / 2, 14, bw, 100, 50); g.fill();
  if (big) { g.strokeStyle = '#ffffff'; g.lineWidth = 6; g.beginPath(); g.roundRect((w - bw) / 2 + 3, 17, bw - 6, 94, 47); g.stroke(); }
  if (dev) gear(g, (w - bw) / 2 + 30 + 26, 64, 24, big ? '#ffffff' : '#ffc93a');
  g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, w / 2 + gw / 2, 66);
});
const quackTex = () => canvasTex(512, 256, (g, w, h) => {
  g.fillStyle = '#ffffff'; g.strokeStyle = '#222'; g.lineWidth = 10;
  g.beginPath(); g.roundRect(20, 20, w - 40, h - 80, 60); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(150, h - 64); g.lineTo(120, h - 14); g.lineTo(210, h - 64); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#ffffff'; g.fillRect(140, h - 70, 80, 14);
  g.fillStyle = '#ff8a1a'; g.font = '900 104px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 12; g.strokeStyle = '#222';
  g.strokeText('QUACK!', w / 2, (h - 60) / 2 + 12); g.fillText('QUACK!', w / 2, (h - 60) / 2 + 12);
});
const gridTex = (c1, c2) => canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = c1; g.fillRect(0, 0, w, h);
  g.strokeStyle = c2; g.lineWidth = 6; g.strokeRect(3, 3, w - 6, h - 6);
  g.fillStyle = 'rgba(255,255,255,0.14)'; g.fillRect(10, 10, w - 20, 26);
}, { repeat: [1, 1] });
// a wavy normal map for the sea (sum of sines), tiling
const waveNormals = () => {
  const N = 256, cv = document.createElement('canvas'); cv.width = cv.height = N; const g = cv.getContext('2d'); const im = g.createImageData(N, N);
  const h = (x, y) => Math.sin((x * 3 + y * 2) / N * 6.283) * 0.5 + Math.sin((x * -2 + y * 5) / N * 6.283) * 0.35 + Math.sin((x * 7 - y * 3) / N * 6.283) * 0.2 + Math.sin((x * 11 + y * 9) / N * 6.283) * 0.1;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const dx = h(x + 1, y) - h(x - 1, y), dy = h(x, y + 1) - h(x, y - 1), k = 2.4;
    let nx = -dx * k, ny = -dy * k, nz = 1; const l = Math.hypot(nx, ny, nz); nx /= l; ny /= l; nz /= l;
    const i = (y * N + x) * 4; im.data[i] = (nx * 0.5 + 0.5) * 255; im.data[i + 1] = (ny * 0.5 + 0.5) * 255; im.data[i + 2] = (nz * 0.5 + 0.5) * 255; im.data[i + 3] = 255;
  }
  g.putImageData(im, 0, 0);
  const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
};
const stripeTex = () => canvasTex(256, 512, (g, w, h) => {
  g.fillStyle = '#f4efe2'; g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(0,0,0,0.05)'; for (let y = 0; y < h; y += 64) g.fillRect(0, y, w, 6);
  g.fillStyle = 'rgba(0,0,0,0.04)'; for (let x = 0; x < w; x += 128) g.fillRect(x, 0, 6, h);
}, { repeat: [2, 12] });

export function makeTower() {
  const scene = new THREE.Scene();
  const S = { scene, chars: {} };
  Object.assign(S, K.daylight(scene, { top: 0x2a86e8, bottom: 0xd9f0ff, fog: 0xd2ecfb, near: 220, far: 1500, sun: 3.0, hemi: 1.3, shadow: 40 }));
  // the sun from the south-east, high; the shadow box follows the action
  S.light = (x, y, z, ax = 0.45, az = 0.75, k = 1) => {
    S.sun.position.set(x + 70 * ax * k, y + 90 * k, z + 70 * az * k); S.sun.target.position.set(x, y, z);
    const c = S.sun.shadow.camera; c.left = c.bottom = -32 * k; c.right = c.top = 32 * k; c.near = 1; c.far = 400 * k; c.updateProjectionMatrix();
  };
  S.light(0, 0, 0);

  // ---- the sea ----
  const wn = waveNormals(); wn.repeat.set(140, 140);
  S.seaM = new THREE.MeshStandardMaterial({ color: 0x2aa3e6, roughness: 0.14, metalness: 0.08, normalMap: wn, normalScale: new THREE.Vector2(0.55, 0.55), transparent: true, opacity: 0.86 });
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(3600, 3600), S.seaM); sea.rotation.x = -Math.PI / 2; sea.receiveShadow = true; scene.add(sea);
  // the deep: a dark floor far below, so the water reads deep away from the tower
  { const d = new THREE.Mesh(new THREE.PlaneGeometry(3600, 3600), new THREE.MeshBasicMaterial({ color: 0x0f4f86 })); d.rotation.x = -Math.PI / 2; d.position.y = -42; scene.add(d); }
  // foam round the pillar at the waterline
  const foamM = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.8, depthWrite: false });
  const foam = new THREE.Mesh(new THREE.RingGeometry(PH + 0.05, PH + 1.1, 4, 1), foamM); foam.rotation.set(-Math.PI / 2, 0, Math.PI / 4); foam.scale.setScalar(Math.SQRT2); scene.add(foam);
  S.water = (y, T = 0) => {
    sea.position.y = y; foam.position.y = y + 0.04; wn.offset.set(T * 0.018, T * 0.011);
    foam.visible = y > -30 && y < TOP; S.waterY = y;
  };
  S.water(WATER0);
  // far islands and clouds
  { const r = rng(17);
    const isl = (x, z, s, seed) => { const g = new THREE.Group(); g.position.set(x, -1.0, z); g.scale.setScalar(s); scene.add(g);
      const sand = new THREE.Mesh(geo('r2sand', () => new THREE.CylinderGeometry(14, 16, 2.4, 9)), mat(0xf3dca2, { roughness: 1 })); g.add(sand);
      const hill = new THREE.Mesh(geo('r2hill', () => new THREE.CylinderGeometry(6, 11, 6, 8)), mat(0x5cc65a, { roughness: 0.9 })); hill.position.y = 3.6; g.add(hill);
      const rr = rng(seed); for (let k = 0; k < 4; k++) K.leafyTree(g, (rr() - 0.5) * 10, (rr() - 0.5) * 10, 0.32 + rr() * 0.18, seed + k); };
    [[-260, -420, 2.2], [340, -520, 2.8], [520, 120, 2.4], [-480, 260, 2.6], [120, 560, 2.0], [-90, -700, 3.4]].forEach(([x, z, s], i) => isl(x, z, s, i + 5));
    for (let i = 0; i < 34; i++) {
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: K.cloudTex(), color: 0xffffff, transparent: true, depthWrite: false, opacity: 0.92 }));
      const a = r() * Math.PI * 2, rr = 280 + r() * 420; s.position.set(Math.cos(a) * rr, 40 + r() * 90, Math.sin(a) * rr); const k = 60 + r() * 70; s.scale.set(k, k * 0.45, 1); scene.add(s); }
  }

  // ---- the tower ----
  const C = new THREE.Group(); scene.add(C); S.C = C;
  // the pillar, with a coloured band at every floor
  const pil = new THREE.Mesh(new THREE.BoxGeometry(PH * 2, TOP + 42, PH * 2), new THREE.MeshStandardMaterial({ map: stripeTex(), roughness: 0.85 }));
  pil.position.y = (TOP - 42) / 2; pil.castShadow = pil.receiveShadow = true; C.add(pil);
  for (let n = 0; n < 10; n++) box(C, PH * 2 + 0.3, 0.6, PH * 2 + 0.3, FLOOR_COL[n] === 0xffffff ? 0x4aa0ff : FLOOR_COL[n], 0, n * FH + 4.2, 0, { r: 0.1 });
  // the top: a cap and a flag
  box(C, PH * 2 + 1.6, 1.0, PH * 2 + 1.6, 0x2f5d8a, 0, TOP + 0.5, 0, { r: 0.2 });
  box(C, 0.35, 8, 0.35, 0xffffff, 0, TOP + 5, 0, { r: 0.1 });
  { const f = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 2.6), new THREE.MeshStandardMaterial({ map: K.signTex(['SAFE!'], { w: 512, h: 320, bg: '#3ecf8e', fg: '#ffffff' }), side: THREE.DoubleSide, roughness: 0.7 }));
    f.position.set(2.1, TOP + 7.4, 0); C.add(f); S.flag = f; }
  // the lobby: a ring round the pillar's foot
  const lobM = new THREE.MeshStandardMaterial({ map: gridTex('#f4f6fb', '#c9d3e2'), roughness: 0.7 });
  lobM.map.repeat.set(1, 1);
  const lob = (w, d, x, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, 1.4, d), lobM); m.position.set(x, -0.7, z); m.castShadow = m.receiveShadow = true; C.add(m); return m; };
  lob(24, 7, 0, 8.5); lob(24, 7, 0, -8.5); lob(7, 10, 8.5, 0); lob(7, 10, -8.5, 0);
  // the spawn ring and the start sign on the lobby (+z side)
  { const ring = new THREE.Mesh(new THREE.RingGeometry(2.4, 2.9, 40), new THREE.MeshBasicMaterial({ color: 0x4aa0ff, transparent: true, opacity: 0.8 })); ring.rotation.x = -Math.PI / 2; ring.position.set(-3, 0.03, 8.6); C.add(ring); }
  K.signBoard(C, ['RISING WATER'], 0, 3.0, PH + 0.06, 8.6, 1.9, { bg: '#2a86e8', fg: '#ffffff', size: 120, border: '#ffffff' }, 0);
  // floors 1..9 and the steps
  S.steps = [];
  for (let n = 0; n < 10; n++) {
    const g = new THREE.Group(); g.rotation.y = n * Math.PI / 2; g.position.y = n * FH; C.add(g);
    const col = FLOOR_COL[n];
    if (n > 0) {
      const pm = new THREE.MeshStandardMaterial({ map: gridTex('#' + new THREE.Color(col).getHexString(), '#' + new THREE.Color(K.shadeHex(col, 0.78)).getHexString()), roughness: 0.6 });
      pm.map.repeat.set(3, 1.5);
      const m = new THREE.Mesh(new THREE.BoxGeometry(14, 1.0, 7), pm); m.position.set(0, -0.5, 8.5); m.castShadow = m.receiveShadow = true; g.add(m);
      box(g, 14.2, 0.35, 0.35, 0xffffff, 0, -0.1, 12.05, { r: 0.08 });
      // the floor number on the pillar (left of the middle)
      K.signBoard(g, [`FLOOR ${n}`], -4.0, 2.6, PH + 0.06, 4.6, 1.3, { bg: '#ffffff', fg: '#' + new THREE.Color(n === 2 || n === 9 ? 0xd9a21a : K.shadeHex(col, 0.85)).getHexString(), size: 120, border: '#' + new THREE.Color(col).getHexString() }, 0);
    }
    if (n < 9) {
      const st = [];
      for (let k = 1; k <= 4; k++) { const [x, z, y] = stepLocal(k); const s = box(g, 2.1, 0.8, 2.1, k % 2 ? 0xffffff : (n === 0 ? 0x4aa0ff : col), x, y - 0.4, z, { r: 0.12 }); st.push(s); }
      S.steps.push(st);
    }
  }
  // the step blocks can fall: S.stepAt(n, k, t) drops floor n's step k (t: seconds since it went)
  S.stepAt = (n, k, t) => { const s = S.steps[n][k - 1]; const [x, z, y] = stepLocal(k); s.visible = t < 4; if (t <= 0) { s.position.set(x, y - 0.4, z); s.rotation.set(0, 0, 0); return; }
    const tt = Math.max(0, t - 0.12); s.position.set(x, y - 0.4 - 9 * tt * tt - (t < 0.12 ? Math.sin(t * 160) * 0.05 : 0), z); s.rotation.set(tt * 1.6, 0, tt * 1.1); };
  // floor 9: the last door, the sign and the two buttons
  { const g = new THREE.Group(); g.rotation.y = 9 * Math.PI / 2; g.position.y = 9 * FH; C.add(g); S.g9 = g;
    box(g, 5.6, 7.2, 0.5, 0x2f3a4a, 0, 3.6, PH + 0.1, { r: 0.12 });
    S.glow = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 6.4), new THREE.MeshBasicMaterial({ color: 0xfff3c4 })); S.glow.position.set(0, 3.25, PH + 0.37); g.add(S.glow);
    const dm = mat(0x8a96a8, { roughness: 0.5, metalness: 0.2 });
    S.doorL = box(g, 2.2, 6.4, 0.3, 0, -1.1, 3.25, PH + 0.5, { r: 0.06, material: dm }); S.doorR = box(g, 2.2, 6.4, 0.3, 0, 1.1, 3.25, PH + 0.5, { r: 0.06, material: dm });
    [S.doorL, S.doorR].forEach((d) => { box(d, 1.9, 0.18, 0.08, 0xffd34d, 0, 1.6, 0.17, { r: 0.04 }); box(d, 1.9, 0.18, 0.08, 0xffd34d, 0, -1.6, 0.17, { r: 0.04 }); });
    S.need = K.signBoard(g, ['NEEDS', '2 PLAYERS'], 0, 8.4, PH + 0.08, 5.2, 2.0, { bg: '#1e1e2a', fg: '#ffd34d', border: '#ffd34d' }, 0);
    S.cnt = ['0 / 2', '1 / 2', '2 / 2'].map((s, i) => { const m = K.signBoard(g, [s], 0, 9.95, PH + 0.1, 2.4, 0.9, { bg: i === 2 ? '#3ecf8e' : '#e0453a', fg: '#ffffff' }, 0); m.visible = false; return m; });
    S.btns = [-BTN_X, BTN_X].map((x) => { box(g, 1.5, 1.7, 1.5, 0xffffff, x, 0.85, PH + 1.3, { r: 0.15 });
      const b = new THREE.Mesh(geo('r2btn', () => new THREE.CylinderGeometry(0.62, 0.62, 0.36, 24)), new THREE.MeshStandardMaterial({ color: 0xe0453a, emissive: new THREE.Color(0x000000), roughness: 0.4 }));
      b.position.set(x, 1.88, PH + 1.3); b.castShadow = true; g.add(b); return b; });
  }
  S.doorAt = (k, g = 1.6) => { S.doorL.position.x = -1.1 - 2.3 * k; S.doorR.position.x = 1.1 + 2.3 * k; S.glow.material.color.setRGB(1, 0.95, 0.77).multiplyScalar(1 + g * k); };
  S.btnAt = (i, k) => { const b = S.btns[i]; b.position.y = 1.88 - 0.16 * k; b.material.color.setHex(k > 0.5 ? 0x3ecf8e : 0xe0453a); b.material.emissive.setHex(k > 0.5 ? 0x1f8a52 : 0x000000); };
  S.count = (n) => S.cnt.forEach((m, i) => { m.visible = i === n; });

  // ---- people ----
  const mk = (k, look) => { const c = new Character(look); c.root.visible = false; scene.add(c.root); S.chars[k] = c; return c; };
  S.me = mk('me', { ...ME, sneakers: 0xffffff, sole: 0x2f8fd6 });
  S.bean = mk('bean', { roblox: true, shirt: 0x6fd36f, pants: 0x3a6a3a, skin: 0xf3c9a2, hair: 0x6a3a1a, hairStyle: 'short', hat: 'beanie', hatColor: 0xff8a3d, sneakers: 0xffffff, sole: 0xff8a3d, scale: 0.58 });
  S.players = PLAYERS.map((p, i) => mk('p' + i, { roblox: true, pants: K.shadeHex(p.shirt, 0.45), sneakers: 0xffffff, sole: p.shirt, scale: 0.82, ...p }));
  const tag = (c, tex, sx = 3.0, y = 7.0) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, fog: false })); s.scale.set(sx, sx / 4, 1); s.position.set(0, y, 0); s.userData.tag = true; c.root.add(s); return s; };
  S.players.forEach((c, i) => tag(c, tagTex(PLAYERS[i].name)));
  S.myTag = tag(S.me, tagTex('YOU', { bg: 'rgba(47,143,214,0.9)' }));
  // the bean's tags (in his own scale: he is 0.58, so they sit lower and are drawn bigger to read the same)
  S.beanTag = tag(S.bean, tagTex('lil_bean', { dev: true }), 3.0 / 0.58 * 0.9, 8.4);
  S.devTag = tag(S.bean, tagTex('GAME DEV', { dev: true, big: true, bg: 'rgba(205,128,0,0.97)' }), 3.0 / 0.58 * 1.15, 8.6); S.devTag.visible = false; S.devTag.userData.tag = false;
  S.put = (c, x, y, z, ry, pose = {}, face = 'neutral') => { c.root.visible = true; c.at(x, y, z, ry); c.root.rotation.x = 0; c.root.rotation.z = 0; c.pose(pose); if (face) c.setFace(face); return c; };

  // ---- the rubber ducks ----
  S.ducks = [];
  { const yel = mat(0xffd23f, { roughness: 0.35 }), org = mat(0xff8a1a, { roughness: 0.4 }), blk = mat(0x1e1e24, { roughness: 0.3 }), wht = mat(0xffffff, { roughness: 0.3 });
    for (let i = 0; i < 16; i++) {
      const g = new THREE.Group(); g.visible = false; scene.add(g);
      box(g, 1.9, 1.15, 1.5, 0, 0, 0.45, 0, { r: 0.45, material: yel });
      box(g, 0.7, 0.7, 1.0, 0, -0.95, 0.95, 0, { r: 0.3, material: yel });   // the tail, up at the back (-x)
      box(g, 1.1, 1.05, 1.05, 0, 0.55, 1.45, 0, { r: 0.4, material: yel }); // the head
      box(g, 0.55, 0.26, 0.62, 0, 1.25, 1.32, 0, { r: 0.1, material: org });  // the beak (+x)
      [-1, 1].forEach((s) => { box(g, 0.2, 0.26, 0.16, 0, 0.95, 1.62, s * 0.45, { r: 0.06, material: wht }); box(g, 0.12, 0.16, 0.1, 0, 1.03, 1.62, s * 0.5, { r: 0.04, material: blk }); });
      g.userData = { tag: null };
      S.ducks.push(g);
    }
    S.duckTags = PLAYERS.map((p) => tagTex(p.name, { bg: 'rgba(255,170,20,0.85)' }));
    S.ducks.forEach((g) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: S.duckTags[0], transparent: true, depthWrite: false, fog: false })); s.scale.set(2.6, 0.65, 1); s.position.set(0, 3.0, 0); g.add(s); g.userData.tag = s; });
  }
  // duck i at (x, z) on the water (pop: seconds since it popped up; name: a player's index, or -1 for none)
  S.duck = (i, x, z, T, pop = 9, name = -1, s = 1, ry = 0) => {
    const g = S.ducks[i]; g.visible = pop > 0; if (!g.visible) return g;
    const k = clamp(pop / 0.35), sc = s * (k < 1 ? 0.3 + 0.7 * Math.sin(k * Math.PI / 2) * (1 + 0.25 * Math.sin(k * Math.PI)) : 1);
    g.scale.setScalar(sc); g.position.set(x, S.waterY - 0.2 + Math.sin(T * 2.6 + i * 1.7) * 0.14 + (k < 1 ? (1 - k) * 0.8 : 0), z);
    g.rotation.set(Math.sin(T * 2.1 + i) * 0.08, ry + Math.sin(T * 0.4 + i) * 0.3, Math.sin(T * 1.7 + i * 2) * 0.07);
    const t = g.userData.tag; t.visible = name >= 0; if (name >= 0) t.material.map = S.duckTags[name];
    return g;
  };
  { S.qk = new THREE.Sprite(new THREE.SpriteMaterial({ map: quackTex(), transparent: true, depthWrite: false, fog: false })); S.qk.visible = false; scene.add(S.qk); }
  S.quack = (p, k, s = 1) => { S.qk.visible = k > 0 && k < 1; if (!S.qk.visible) return; const a = clamp(k / 0.15), sc = s * (0.6 + 0.4 * a) * (1 + 0.06 * Math.sin(k * 30));
    S.qk.position.set(p[0], p[1] + k * 0.8, p[2]); S.qk.scale.set(4.2 * sc, 2.1 * sc, 1); S.qk.material.opacity = k < 0.8 ? 1 : (1 - k) / 0.2; };

  // ---- effects ----
  S.burst = K.sparkle(scene, 0xfff1b0);
  S.burst2 = K.sparkle(scene, 0x9fe8ff);
  S.puffs = []; for (let i = 0; i < 12; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: K.puffTex(), color: 0xffffff, transparent: true, depthWrite: false })); s.visible = false; scene.add(s); S.puffs.push(s); }
  S.puff = (c, k, size = 1) => S.puffs.forEach((s, i) => { s.visible = k > 0 && k < 1; if (!s.visible) return; const a = i / 12 * Math.PI * 2, r0 = (0.5 + 2.5 * k) * size;
    s.position.set(c[0] + Math.cos(a) * r0, c[1] + 0.4 + k * 0.8, c[2] + Math.sin(a) * r0); s.scale.setScalar((1 + 1.5 * k) * size); s.material.opacity = 0.8 * (1 - k); });
  // splashes: a few pools of spray drops
  { S.spl = []; const r = rng(41);
    for (let j = 0; j < 4; j++) { const drops = [];
      for (let i = 0; i < 22; i++) { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: K.puffTex(), color: 0xe8f8ff, transparent: true, depthWrite: false })); m.visible = false; scene.add(m);
        m.userData = { a: r() * Math.PI * 2, v: 1.5 + r() * 3.5, up: 5 + r() * 7, s: 0.5 + r() * 0.7 }; drops.push(m); }
      S.spl.push(drops); }
    S.splash = (j, c, t, size = 1) => S.spl[j].forEach((m) => { const u = m.userData; m.visible = t > 0 && t < 1.2; if (!m.visible) return;
      m.position.set(c[0] + Math.cos(u.a) * u.v * t * size, c[1] + (u.up * t - 14 * t * t) * size, c[2] + Math.sin(u.a) * u.v * t * size);
      m.scale.setScalar(u.s * size * (1 + t)); m.material.opacity = 0.9 * (1 - t / 1.2); });
  }
  { const n = 220, r = rng(31); S.conf = [];
    const cols = [0xff5c8a, 0xffd34d, 0x3ecf8e, 0x4aa0ff, 0xb68cf0, 0xff8a3d, 0xffffff];
    const g = geo('r2conf', () => new THREE.PlaneGeometry(0.32, 0.18));
    for (let i = 0; i < n; i++) { const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: cols[i % cols.length], side: THREE.DoubleSide })); m.visible = false; scene.add(m);
      m.userData = { a: r() * Math.PI * 2, v: 6 + r() * 10, up: 8 + r() * 10, sp: r() * 8, ph: r() * 6 }; S.conf.push(m); }
    S.confetti = (c, t) => S.conf.forEach((m) => { const u = m.userData; m.visible = t > 0 && t < 6;
      if (!m.visible) return; const tt = Math.min(t, 6), drag = 1 - Math.exp(-tt * 1.6);
      m.position.set(c[0] + Math.cos(u.a) * u.v * drag * 0.6, c[1] + u.up * drag - 2.2 * tt, c[2] + Math.sin(u.a) * u.v * drag);
      m.rotation.set(tt * u.sp + u.ph, tt * 3 + u.ph, tt * 2); });
  }
  { S.streaks = []; const g = new THREE.PlaneGeometry(0.06, 3.2); const r = rng(9);
    for (let i = 0; i < 36; i++) { const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false })); m.userData = { x: (r() - 0.5) * 9, z: (r() - 0.5) * 9, ph: r() }; scene.add(m); S.streaks.push(m); }
    S.streak = (c, T, op, cam, dir = 1) => S.streaks.forEach((m) => { const u = m.userData; m.visible = op > 0.01; if (!m.visible) return;
      m.position.set(c[0] + u.x, c[1] + (((T * 3 * dir + u.ph) % 1 + 1) % 1 - 0.5) * 14, c[2] + u.z); if (cam) m.lookAt(cam.position.x, m.position.y, cam.position.z); m.material.opacity = op * 0.6; });
  }
  // a ring on the water (the clue: the water at the bean's feet)
  { S.clue = new THREE.Mesh(new THREE.RingGeometry(1.3, 1.65, 40), new THREE.MeshBasicMaterial({ color: 0xffd34d, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide })); S.clue.rotation.x = -Math.PI / 2; scene.add(S.clue); }
  // the memory tint (for the flash back)
  S.tint = (k) => { S.hemi.color.setRGB(lerp(1, 1.0, k), lerp(1, 0.9, k), lerp(1, 0.7, k)); };

  S.reset = () => {
    for (const c of Object.values(S.chars)) { c.root.visible = false; c.root.rotation.set(0, 0, 0); }
    S.ducks.forEach((g) => { g.visible = false; }); S.qk.visible = false;
    S.burst([0, 0, 0], 1, 0); S.burst2([0, 0, 0], 1, 0); S.puff([0, 0, 0], 0); S.confetti([0, 0, 0], 0); S.streak([0, 0, 0], 0, 0);
    S.spl.forEach((d, j) => S.splash(j, [0, 0, 0], 0));
    S.steps.forEach((st, n) => st.forEach((s, k) => S.stepAt(n, k + 1, 0)));
    S.doorAt(0); S.btnAt(0, 0); S.btnAt(1, 0); S.count(0); S.water(WATER0); S.tint(0);
    S.clue.material.opacity = 0; S.myTag.visible = true; S.beanTag.visible = true; S.devTag.visible = false;
    S.players.forEach((c) => { c.root.children.forEach((ch) => { if (ch.isSprite) ch.visible = true; }); });
  };
  S.reset();
  return S;
}
