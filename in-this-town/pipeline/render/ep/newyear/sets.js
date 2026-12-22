// Sets for "Never Say Zero": Grandma's living room on New Year's Eve (couch facing the TV, wall clock,
// a window full of fireworks, confetti, Max) and the snowy street outside with fireworks that can freeze.
import * as THREE from 'three';
import { box, mat, geo, canvasTex, glowSprite, noise1, clamp, lerp, easeOut, rng } from '/src/lib.js';
import { Character, LOOKS } from '/src/char.js';
import * as SETS from '/src/sets.js';
import { partyHat, GRANDMA } from '/ep/cake/sets.js';
import { makeOutside } from '/ep/xmas/sets.js';

const FONT = 'Montserrat, Arial Black, sans-serif';
export const MAXL = { ...LOOKS.neighborB, shirt: 0x2f9e6e, scale: 0.92 };
export const MOMN = { ...LOOKS.mom, shirt: 0xc9a227 };
export const DADN = { ...LOOKS.dad, shirt: 0x3a5aa8 };
export const GIRLN = { ...LOOKS.girl };

export const COUCH = [0, 9.2];                       // couch centre (x, z); it faces +z, the TV
export const SEAT_Y = 2.8;
export const SEATS = { grandma: -3.6, mom: 0, dad: 3.6 };
export const TVP = [0, 5.65, 24.44];                 // screen centre
export const CLOCKP = [0, 10.4, 25.8];
export const MAXP = [4.6, 0, 19.4];                  // where Max stands (and stays), beside the TV
export const MAX_RY = Math.atan2(COUCH[0] - MAXP[0], COUCH[1] - MAXP[2]);
export const KIDS = { girl: [-1.5, 15.4], max: [1.7, 15.4] };   // kids sitting on the rug

// ---------------- fireworks ----------------
const FW_COLS = [0xff4d6d, 0xffd34d, 0x4dd2ff, 0x9dff7a, 0xff8af0, 0xffffff, 0xffa040];
export function burstList() {
  const r = rng(11);
  const B = [];
  // hand-placed bursts: the opening, the frozen sky (F = 30) and the restart
  const hand = [
    [2.4, -10, 50, -60, 0xff5a8a, 12], [3.5, 11, 58, -70, 0xffd34d, 14], [4.6, -2, 45, -55, 0x4dd2ff, 11],
    [28.6, -22, 66, -80, 0x9dff7a, 12], [29.0, 2, 44, -50, 0x4dd2ff, 10], [29.3, -14, 54, -60, 0xffd34d, 13],
    [29.6, 13, 60, -70, 0xff5a8a, 12], [30.45, 6, 52, -55, 0xffffff, 12],
    [30.9, -8, 58, -65, 0xffd34d, 15], [31.3, 16, 48, -60, 0xff4d6d, 13], [31.8, -2, 64, -75, 0xff8af0, 14],
    [32.4, -18, 50, -62, 0x4dd2ff, 12], [33.0, 10, 62, -72, 0x9dff7a, 13],
  ];
  for (const [t0, x, y, z, col, rad] of hand) B.push({ t0, c: [x, y, z], col, rad, n: 72, seed: B.length * 13 + 5 });
  // background bursts all night, kept clear of the frozen tableau
  for (let i = 0; i < 46; i++) {
    const t0 = i * 1.35 + r() * 0.6;
    if (t0 > 27.4 && t0 < 33.5) continue;
    B.push({ t0, c: [lerp(-50, 50, r()), lerp(40, 72, r()), lerp(-95, -50, r())], col: FW_COLS[i % FW_COLS.length], rad: 8 + r() * 5, n: 56, seed: 100 + i });
  }
  return B;
}

function sparkDirs(b) {
  const r = rng(b.seed); const D = [];
  for (let i = 0; i < b.n; i++) {
    const y = 1 - (2 * (i + 0.5)) / b.n, rr = Math.sqrt(1 - y * y), a = i * 2.39996 + r() * 0.3, s = 0.82 + r() * 0.32;
    D.push([Math.cos(a) * rr * s, y * s, Math.sin(a) * rr * s]);
  }
  return D;
}

const RISE = 1.0, LIFE = 3.3, TRAIL = 4;
export function makeFireworks(parent, B, { size = 2.6 } = {}) {
  const tex = glowSprite();
  const FW = { B, items: [] };
  for (const b of B) {
    const dirs = sparkDirs(b);
    const N = b.n * TRAIL;
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3));
    const m = new THREE.PointsMaterial({ map: tex, color: b.col, size, transparent: true, opacity: 1, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
    const pts = new THREE.Points(g, m); pts.frustumCulled = false; pts.visible = false; parent.add(pts);
    FW.items.push({ b, dirs, pts, g, m, N });
  }
  // F: firework time. Returns the flash (0..) and colour of the newest burst, for lighting.
  FW.at = (F, { dim = 1, sizeK = 1 } = {}) => {
    let flash = 0, col = 0xffffff;
    for (const it of FW.items) {
      const { b, dirs, pts, g, m } = it; const d = F - b.t0;
      if (d < -RISE || d > LIFE) { pts.visible = false; continue; }
      pts.visible = true; const P = g.attributes.position.array; let k = 0;
      const put = (x, y, z) => { P[k++] = x; P[k++] = y; P[k++] = z; };
      if (d < 0) {                                   // the rocket going up
        const u = 1 + d / RISE, y = lerp(b.c[1] - 32, b.c[1], easeOut(u));
        for (let j = 0; j < 7; j++) put(b.c[0] + Math.sin(j * 1.7) * 0.06 * j, y - j * 0.75, b.c[2]);
        g.setDrawRange(0, 7); m.opacity = 0.85 * dim; m.size = size * 0.75 * sizeK;
      } else {
        for (let t = 0; t < TRAIL; t++) {
          const dd = Math.max(0, d - t * 0.07), e = 1 - Math.exp(-dd * 2.6), sag = 1.5 * dd * dd;
          for (const v of dirs) put(b.c[0] + v[0] * b.rad * e, b.c[1] + v[1] * b.rad * e - sag, b.c[2] + v[2] * b.rad * e);
        }
        g.setDrawRange(0, b.n * TRAIL);
        const fade = Math.pow(clamp(1 - d / LIFE), 1.2), early = clamp(d / 0.35);
        const crackle = d > 1.6 ? 0.7 + 0.3 * noise1(F * 18, b.seed) : 1;
        m.opacity = clamp(dim * fade * crackle * 1.1 * (0.55 + 0.45 * early)); m.size = size * sizeK * (1.25 - 0.55 * d / LIFE) * (0.5 + 0.5 * early);
        if (d < 0.5) { const f = 1 - d / 0.5; if (f > flash) { flash = f; col = b.col; } }
      }
      g.attributes.position.needsUpdate = true;
    }
    return { flash, col };
  };
  return FW;
}

// The view through Grandma's window: sky, roofs, and the same fireworks drawn flat.
function makeWindowView(B) {
  const W = 512, H = 420;
  const bg = document.createElement('canvas'); bg.width = W; bg.height = H;
  const drawBg = (day) => {
    const g = bg.getContext('2d');
    const gr = g.createLinearGradient(0, 0, 0, H);
    if (day) { gr.addColorStop(0, '#8fc8f0'); gr.addColorStop(1, '#dff1ff'); } else { gr.addColorStop(0, '#060a1e'); gr.addColorStop(1, '#2a3566'); }
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    if (!day) { g.fillStyle = '#fff'; for (let i = 0; i < 50; i++) { g.globalAlpha = 0.35 + (i % 3) * 0.2; g.fillRect((i * 97) % W, (i * 61) % (H * 0.55), 2, 2); } g.globalAlpha = 1; }
    else { g.fillStyle = 'rgba(255,255,255,0.9)'; for (const [x, y, r] of [[90, 70, 28], [122, 62, 36], [160, 74, 26], [370, 100, 24], [402, 92, 32]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } }
    // houses across the street with snowy roofs
    const hs = [[-10, 120, 150], [150, 110, 130], [300, 140, 160], [455, 120, 140]];
    for (const [x, w, h] of hs) {
      g.fillStyle = day ? '#b9a48c' : '#121528'; g.fillRect(x, H - h, w, h);
      g.fillStyle = day ? '#6a4e5a' : '#0c0e1c'; g.beginPath(); g.moveTo(x - 10, H - h); g.lineTo(x + w / 2, H - h - 55); g.lineTo(x + w + 10, H - h); g.fill();
      g.fillStyle = '#f4f8ff'; g.beginPath(); g.moveTo(x - 10, H - h); g.lineTo(x + w / 2, H - h - 55); g.lineTo(x + w / 2, H - h - 45); g.lineTo(x + 2, H - h + 2); g.fill();
      g.beginPath(); g.moveTo(x + w + 10, H - h); g.lineTo(x + w / 2, H - h - 55); g.lineTo(x + w / 2, H - h - 45); g.lineTo(x + w - 2, H - h + 2); g.fill();
      g.fillStyle = day ? '#d8eefc' : '#ffcf7a';
      for (const [wx, wy] of [[0.2, 0.3], [0.62, 0.3], [0.2, 0.62]]) if (day || (x + wy * 100) % 3 < 2) g.fillRect(x + w * wx, H - h + h * wy, w * 0.18, h * 0.18);
    }
    g.fillStyle = '#eef3fb'; g.fillRect(0, H - 36, W, 36);
  };
  const tex = canvasTex(W, H, () => {});
  const cv = tex.image, g = cv.getContext('2d');
  const dirsCache = new Map();
  let lastKey = null, bgDay = null;
  const V = { tex };
  V.draw = (F, day = false) => {
    const key = day ? 'day' : F.toFixed(3);
    if (key === lastKey) return;
    lastKey = key;
    if (bgDay !== day) { drawBg(day); bgDay = day; }
    g.globalCompositeOperation = 'source-over'; g.drawImage(bg, 0, 0);
    if (!day) {
      g.globalCompositeOperation = 'lighter';
      for (const b of B) {
        const d = F - b.t0; if (d < -RISE || d > LIFE) continue;
        const cx = W / 2 + b.c[0] * 3.4, cy = H - 40 - (b.c[1] - 24) * 6.2, R = b.rad * 3.6;
        const col = '#' + new THREE.Color(b.col).getHexString();
        if (d < 0) {
          const u = 1 + d / RISE, y = lerp(H - 40, cy, easeOut(u));
          g.fillStyle = '#ffe9c0'; for (let j = 0; j < 5; j++) { g.globalAlpha = 0.8 - j * 0.15; g.beginPath(); g.arc(cx, y + j * 6, 3 - j * 0.4, 0, 7); g.fill(); }
          continue;
        }
        if (!dirsCache.has(b)) dirsCache.set(b, sparkDirs(b));
        const fade = Math.pow(clamp(1 - d / LIFE), 1.2);
        g.fillStyle = col;
        for (let t = 0; t < 3; t++) {
          const dd = Math.max(0, d - t * 0.08), e = 1 - Math.exp(-dd * 2.6), sag = 1.5 * dd * dd * 6.2;
          g.globalAlpha = fade * (1 - t * 0.3);
          for (const v of dirsCache.get(b)) { g.beginPath(); g.arc(cx + v[0] * R * e, cy - v[1] * R * e + sag, 3.2 - t * 0.8, 0, 7); g.fill(); }
        }
        if (d < 0.35) { g.globalAlpha = (1 - d / 0.35) * 0.6; const rg = g.createRadialGradient(cx, cy, 0, cx, cy, R * 1.6); rg.addColorStop(0, col); rg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = rg; g.fillRect(cx - R * 2, cy - R * 2, R * 4, R * 4); }
      }
      g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    }
    tex.needsUpdate = true;
  };
  return V;
}

// ---------------- TV pictures ----------------
const tvCache = new Map();
function tvTex(kind, n = 0) {
  const key = kind + ':' + n;
  if (tvCache.has(key)) return tvCache.get(key);
  const t = canvasTex(640, 384, (g, W, H) => {
    g.textAlign = 'center'; g.textBaseline = 'middle';
    if (kind === 'count') {
      const gr = g.createRadialGradient(W / 2, H / 2, 20, W / 2, H / 2, W * 0.7); gr.addColorStop(0, '#2a3f9a'); gr.addColorStop(1, '#0b1033');
      g.fillStyle = gr; g.fillRect(0, 0, W, H);
      g.fillStyle = '#ffffff'; for (let i = 0; i < 60; i++) { g.globalAlpha = 0.2 + (i % 4) * 0.15; g.beginPath(); g.arc((i * 131) % W, (i * 71) % H, 1.5 + (i % 3), 0, 7); g.fill(); } g.globalAlpha = 1;
      g.font = `900 30px ${FONT}`; g.fillStyle = '#ffd34d'; g.fillText("NEW YEAR'S EVE LIVE", W / 2, 38);
      g.font = `900 230px ${FONT}`; g.lineWidth = 22; g.strokeStyle = '#000'; g.strokeText(String(n), W / 2, H / 2 + 16);
      g.fillStyle = '#ffd34d'; g.fillText(String(n), W / 2, H / 2 + 16);
      g.fillStyle = '#d8323c'; g.fillRect(0, H - 46, W, 46); g.fillStyle = '#fff'; g.font = `900 24px ${FONT}`; g.fillText('COUNTDOWN  •  STOP AT ONE', W / 2, H - 22);
    } else if (kind === 'red') {
      g.fillStyle = '#060000'; g.fillRect(0, 0, W, H);
      const gr = g.createRadialGradient(W / 2, H / 2, 10, W / 2, H / 2, W * 0.6); gr.addColorStop(0, 'rgba(160,0,0,0.65)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = gr; g.fillRect(0, 0, W, H);
      g.font = `900 250px ${FONT}`; g.shadowColor = '#ff0000'; g.shadowBlur = 40; g.fillStyle = '#ff2a20'; g.fillText(String(n), W / 2, H / 2 + 14); g.shadowBlur = 0;
      g.fillStyle = 'rgba(0,0,0,0.35)'; for (let y = 0; y < H; y += 6) g.fillRect(0, y, W, 2);
    } else if (kind === 'hny') {
      const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#3a1a6a'); gr.addColorStop(1, '#0d0a2a'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
      const cols = ['#ff5a8a', '#ffd34d', '#4dd2ff', '#9dff7a'];
      for (let b = 0; b < 4; b++) { const cx = 90 + b * 155, cy = 80 + (b % 2) * 40; g.fillStyle = cols[b]; for (let i = 0; i < 18; i++) { const a = i / 18 * 6.283; g.beginPath(); g.arc(cx + Math.cos(a) * 46, cy + Math.sin(a) * 46, 4, 0, 7); g.fill(); } }
      g.font = `900 92px ${FONT}`; g.lineWidth = 14; g.strokeStyle = '#000';
      g.strokeText('HAPPY', W / 2, H / 2 + 10); g.fillStyle = '#ffd34d'; g.fillText('HAPPY', W / 2, H / 2 + 10);
      g.strokeText('NEW YEAR!', W / 2, H / 2 + 100); g.fillStyle = '#ffffff'; g.fillText('NEW YEAR!', W / 2, H / 2 + 100);
    } else if (kind === 'static') {
      const r = rng(n * 31 + 7); const im = g.createImageData(W, H);
      for (let i = 0; i < W * H; i++) { const v = r() * 200 + 20; im.data[i * 4] = v; im.data[i * 4 + 1] = v; im.data[i * 4 + 2] = v * 1.05; im.data[i * 4 + 3] = 255; }
      g.putImageData(im, 0, 0);
      g.fillStyle = 'rgba(0,0,0,0.5)'; g.fillRect(0, (n * 97) % H, W, 40);
    } else {
      const gr = g.createLinearGradient(0, 0, W, H); gr.addColorStop(0, '#16181e'); gr.addColorStop(0.5, '#0a0b0e'); gr.addColorStop(1, '#121318');
      g.fillStyle = gr; g.fillRect(0, 0, W, H);
    }
  });
  tvCache.set(key, t);
  return t;
}

function webTex() {
  return canvasTex(256, 256, (g, W, H) => {
    g.clearRect(0, 0, W, H); g.strokeStyle = 'rgba(255,255,255,0.85)'; g.lineWidth = 1.6;
    const cx = W * 0.15, cy = H * 0.15;
    const rays = 9;
    for (let i = 0; i < rays; i++) { const a = (i / (rays - 1)) * Math.PI / 2; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * W, cy + Math.sin(a) * H); g.stroke(); }
    for (let r = 18; r < W; r += 18) {
      g.beginPath();
      for (let i = 0; i < rays; i++) { const a = (i / (rays - 1)) * Math.PI / 2, rr = r * (0.92 + 0.08 * Math.sin(i * 2 + r)); const x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr; i ? g.lineTo(x, y) : g.moveTo(x, y); }
      g.stroke();
    }
  });
}

function bannerTex() {
  const word = 'HAPPY NEW YEAR';
  return canvasTex(2048, 360, (g, W, H) => {
    g.clearRect(0, 0, W, H);
    const n = word.length, pw = W / n, sag = (u) => 30 + Math.sin(u * Math.PI) * 40;
    g.strokeStyle = '#3a3030'; g.lineWidth = 7; g.beginPath();
    for (let i = 0; i <= 40; i++) { const u = i / 40; i ? g.lineTo(u * W, sag(u)) : g.moveTo(0, sag(0)); }
    g.stroke();
    const cols = ['#e8c34a', '#1e1e24', '#d8dde6'];
    let k = 0;
    for (let i = 0; i < n; i++) {
      if (word[i] === ' ') continue;
      const x0 = i * pw + 10, x1 = (i + 1) * pw - 10, y0 = sag((i + 0.5) / n), c = cols[k++ % 3];
      g.fillStyle = c; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y0); g.lineTo((x0 + x1) / 2, y0 + 260); g.closePath(); g.fill();
      g.fillStyle = c === '#1e1e24' ? '#e8c34a' : '#1e1e24'; g.font = `900 100px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(word[i], (x0 + x1) / 2, y0 + 88);
    }
  });
}

function clockTex() {
  return canvasTex(256, 256, (g, W) => {
    g.fillStyle = '#f6efdc'; g.beginPath(); g.arc(W / 2, W / 2, W / 2 - 2, 0, 7); g.fill();
    g.fillStyle = '#2a2420'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `900 30px ${FONT}`;
    for (let i = 1; i <= 12; i++) { const a = (i / 12) * Math.PI * 2; g.fillText(String(i), W / 2 + Math.sin(a) * 96, W / 2 - Math.cos(a) * 96); }
    for (let i = 0; i < 60; i++) { const a = (i / 60) * Math.PI * 2, r0 = i % 5 ? 116 : 110; g.fillRect(W / 2 + Math.sin(a) * r0 - 1.5, W / 2 - Math.cos(a) * r0 - 1.5, 3, 3); }
  });
}

// A party horn (blowout): mouthpiece along +z, a coiled paper tube that unrolls (k: 0 rolled .. 1 out).
function makeHorn(c1 = '#f7c948', c2 = '#e8443a') {
  const g = new THREE.Group();
  const mp = new THREE.Mesh(geo('hornMP', () => new THREE.CylinderGeometry(0.07, 0.1, 0.42, 10)), mat(0xffffff, { roughness: 0.4 }));
  mp.rotation.x = Math.PI / 2; mp.position.z = 0.21; g.add(mp);
  const stripe = canvasTex(64, 128, (x, W, H) => { x.fillStyle = c1; x.fillRect(0, 0, W, H); x.fillStyle = c2; for (let i = 0; i < 8; i++) x.fillRect(0, i * 16, W, 8); });
  const tm = new THREE.MeshStandardMaterial({ map: stripe, roughness: 0.6 });
  const tube = new THREE.Mesh(geo('hornTube', () => { const c = new THREE.CylinderGeometry(0.11, 0.12, 1, 12, 1); c.translate(0, 0.5, 0); c.rotateX(Math.PI / 2); return c; }), tm);
  tube.position.z = 0.4; g.add(tube);
  const coil = new THREE.Mesh(geo('hornCoil', () => new THREE.TorusGeometry(0.22, 0.08, 8, 20)), tm);
  coil.rotation.y = Math.PI / 2; g.add(coil);
  const tas = new THREE.Mesh(geo('hornTas', () => new THREE.ConeGeometry(0.18, 0.4, 8)), mat(0xffd34d, { roughness: 0.5 }));
  tas.rotation.x = Math.PI / 2; g.add(tas);
  g.traverse((m) => { if (m.isMesh) m.castShadow = true; });
  g.mats = [tm, mp.material];
  g.set = (k) => {
    const L = 0.08 + 2.3 * k;
    tube.scale.z = L; tube.visible = k > 0.03;
    coil.scale.setScalar(Math.max(0.15, 1 - k)); coil.position.set(0, -0.2 * (1 - k), 0.42 + (k > 0.03 ? L : 0));
    coil.visible = k < 0.92;
    tas.visible = k >= 0.92; tas.position.z = 0.42 + L + 0.15;
  };
  g.set(0);
  return g;
}

function makeDuster() {
  const g = new THREE.Group();
  box(g, 0.12, 1.8, 0.12, 0x6a4a32, 0, -0.9, 0, { r: 0.04 });
  const fm = mat(0xf0a0c0, { roughness: 1 });
  for (let i = 0; i < 9; i++) {
    const a = i * 2.4, r = 0.18 + (i % 3) * 0.08;
    const m = new THREE.Mesh(geo('dustf', () => new THREE.SphereGeometry(0.32, 10, 8)), fm);
    m.position.set(Math.cos(a) * r, -2.0 - (i % 4) * 0.22, Math.sin(a) * r); m.scale.set(1, 1.5, 1); g.add(m);
  }
  return g;
}

function addChar(S, name, look) { const c = new Character(look); c.root.visible = false; S.scene.add(c.root); S.chars[name] = c; return c; }
function wearHat(c, a, b, tilt = 0.12, y = 1.3) { const h = partyHat(a, b); h.position.set(0, y, 0.02); h.rotation.z = tilt; c.head.add(h); c.hat = h; return h; }

export function makeGrandma() {
  const scene = new THREE.Scene();
  const S = { scene, chars: {} };
  scene.background = new THREE.Color(0x050507);
  SETS.room(scene, { w: 32, d: 26, h: 14, wall: 0xd9c4a0, wainscot: 0x6a4a3a });
  // wallpaper stripes on the back wall
  const wp = canvasTex(256, 256, (g, W, H) => { g.fillStyle = '#d9c4a0'; g.fillRect(0, 0, W, H); g.fillStyle = 'rgba(150,100,70,0.16)'; for (let x = 0; x < W; x += 32) g.fillRect(x, 0, 12, H);
    g.fillStyle = 'rgba(150,80,90,0.18)'; for (let y = 16; y < H; y += 64) for (let x = 22; x < W; x += 32) { g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill(); } }, { repeat: [8, 3] });
  for (const [w, x, z, ry] of [[32, 0, 25.98, Math.PI], [26, -15.98, 13, Math.PI / 2], [26, 15.98, 13, -Math.PI / 2], [32, 0, 0.02, 0]]) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, 10.6), new THREE.MeshStandardMaterial({ map: wp, roughness: 0.9 }));
    m.position.set(x, 3.3 + 5.3, z); m.rotation.y = ry; m.receiveShadow = true; scene.add(m);
  }

  // lights
  S.hemi = new THREE.HemisphereLight(0xfff1dc, 0x6a4a3a, 1.0); scene.add(S.hemi);
  S.key = new THREE.DirectionalLight(0xfff0d8, 1.2); S.key.position.set(10, 26, 4); S.key.target.position.set(0, 0, 15);
  S.key.castShadow = true; S.key.shadow.mapSize.set(1024, 1024); Object.assign(S.key.shadow.camera, { left: -20, right: 20, top: 20, bottom: -20 });
  S.key.shadow.bias = -0.0005; scene.add(S.key); scene.add(S.key.target);
  S.sun = new THREE.DirectionalLight(0xfff4e0, 0); S.sun.position.set(-40, 22, 16); S.sun.target.position.set(4, 0, 17);
  S.sun.castShadow = true; S.sun.shadow.mapSize.set(1024, 1024); Object.assign(S.sun.shadow.camera, { left: -20, right: 20, top: 20, bottom: -20, far: 120 });
  scene.add(S.sun); scene.add(S.sun.target);
  S.tvL = new THREE.PointLight(0x6f8cff, 0, 30, 1.4); S.tvL.position.set(0, 5.6, 22.2); scene.add(S.tvL);
  S.winL = new THREE.PointLight(0xffffff, 0, 30, 1.4); S.winL.position.set(-13.8, 8, 17); scene.add(S.winL);
  S.fill = new THREE.PointLight(0xffd8b0, 0, 18, 1.5); scene.add(S.fill);

  // window (left wall) with the fireworks view
  S.B = burstList();
  S.view = makeWindowView(S.B);
  S.viewMat = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: new THREE.Color(0xffffff), emissiveMap: S.view.tex, emissiveIntensity: 1.0 });
  const win = SETS.windowWall(scene, -15.85, 7.4, 17, 7, 5.6, Math.PI / 2, { color: 0x000000 });
  const glass = win.children.find((m) => m.geometry && m.geometry.type === 'PlaneGeometry'); glass.material = S.viewMat;
  for (const dz of [-4.7, 4.7]) box(scene, 0.4, 9.6, 1.8, 0x7a2a3a, -15.55, 6.9, 17 + dz, { r: 0.2 });
  box(scene, 0.3, 0.3, 12.4, 0x5a3a22, -15.5, 11.9, 17, { r: 0.1 });

  // couch
  const cc = 0x7d4a5c, cl = 0x925a6e;
  const [CX, CZ] = COUCH;
  box(scene, 11.6, 1.6, 3.9, cc, CX, 1.2, CZ, { r: 0.2 });
  for (const sx of [-3.6, 0, 3.6]) box(scene, 3.5, 0.75, 3.1, cl, CX + sx, 2.42, CZ + 0.3, { r: 0.25 });
  box(scene, 11.6, 3.6, 1.2, cc, CX, 3.3, CZ - 1.85, { r: 0.25 });
  for (const sx of [-3.6, 0, 3.6]) box(scene, 3.4, 2.3, 0.8, cl, CX + sx, 4.0, CZ - 1.05, { r: 0.3 });
  for (const sx of [-6.2, 6.2]) box(scene, 1.0, 2.9, 4.0, cc, CX + sx, 2.0, CZ, { r: 0.3 });
  box(scene, 2.2, 1.6, 0.6, 0xe8c34a, CX - 4.6, 3.4, CZ - 0.55, { r: 0.25 }).rotation.z = 0.2;   // cushions
  box(scene, 2.0, 1.5, 0.6, 0x3a5a8a, CX + 4.7, 3.4, CZ - 0.55, { r: 0.25 }).rotation.z = -0.15;
  // knitted throw over the back
  box(scene, 3.4, 0.25, 2.2, 0xe8d8b0, CX - 2, 5.15, CZ - 1.6, { r: 0.1 });

  // side tables + table lamp + snacks
  for (const sx of [-8.4, 8.4]) { box(scene, 2.6, 2.8, 2.6, 0x6a4530, CX + sx, 1.4, CZ, { r: 0.08 }); }
  box(scene, 0.9, 0.5, 0.9, 0xd9c7a8, CX - 8.4, 3.05, CZ, { r: 0.1 });
  box(scene, 0.2, 1.6, 0.2, 0xd9c7a8, CX - 8.4, 3.9, CZ, { r: 0.05 });
  S.shadeMat = new THREE.MeshStandardMaterial({ color: 0xfff1d8, emissive: new THREE.Color(0xffc98a), emissiveIntensity: 1.6, side: THREE.DoubleSide, roughness: 0.6 });
  const shade = new THREE.Mesh(geo('tshade', () => new THREE.CylinderGeometry(0.7, 1.1, 1.3, 18, 1, true)), S.shadeMat); shade.position.set(CX - 8.4, 5.1, CZ); scene.add(shade);
  S.lampL = new THREE.PointLight(0xffc98a, 30, 26, 1.5); S.lampL.position.set(CX - 8.4, 5.0, CZ + 0.8); scene.add(S.lampL);
  const bowl = new THREE.Mesh(geo('bowl', () => new THREE.SphereGeometry(0.8, 18, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2)), mat(0xd8483f, { side: THREE.DoubleSide }));
  bowl.position.set(CX + 8.4, 3.6, CZ); scene.add(bowl);
  for (let i = 0; i < 10; i++) box(scene, 0.35, 0.08, 0.3, 0xf2c45a, CX + 8.4 + Math.cos(i) * 0.4, 3.45 + (i % 3) * 0.06, CZ + Math.sin(i * 1.7) * 0.4, { r: 0.03, cast: false }).rotation.set(i, i * 2, 0);
  const cup = (x, z, c) => { const m = new THREE.Mesh(geo('cupN', () => new THREE.CylinderGeometry(0.3, 0.24, 0.8, 14)), mat(c, { roughness: 0.4 })); m.position.set(x, 3.2, z); m.castShadow = true; scene.add(m); };
  cup(CX + 7.7, CZ + 0.9, 0xe8c34a); cup(CX + 9.1, CZ + 0.8, 0xd8dde6);

  // rug
  const rugT = canvasTex(256, 256, (g, W) => { g.fillStyle = '#8a3a3a'; g.beginPath(); g.arc(W / 2, W / 2, W / 2, 0, 7); g.fill();
    g.strokeStyle = '#e8c34a'; g.lineWidth = 8; for (const r of [110, 80, 40]) { g.beginPath(); g.arc(W / 2, W / 2, r, 0, 7); g.stroke(); }
    g.fillStyle = '#d8b07a'; for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; g.beginPath(); g.arc(W / 2 + Math.cos(a) * 96, W / 2 + Math.sin(a) * 96, 7, 0, 7); g.fill(); } });
  const rug = new THREE.Mesh(new THREE.CircleGeometry(1, 48), new THREE.MeshStandardMaterial({ map: rugT, roughness: 1, transparent: true }));
  rug.rotation.x = -Math.PI / 2; rug.scale.set(7.5, 5.4, 1); rug.position.set(0.3, 0.03, 15.4); rug.receiveShadow = true; scene.add(rug);

  // TV stand + TV
  box(scene, 10.4, 3.2, 2.4, 0x5a3a28, 0, 1.6, 24.6, { r: 0.1 });
  for (const sx of [-2.6, 2.6]) { box(scene, 4.6, 2.4, 0.1, 0x6a4632, sx, 1.6, 23.38, { r: 0.04 }); box(scene, 0.8, 0.18, 0.2, 0xc9a24a, sx, 2.1, 23.32, { r: 0.05 }); }
  box(scene, 7.9, 4.75, 0.5, 0x111114, 0, TVP[1], 24.75, { r: 0.12 });
  box(scene, 2.2, 0.4, 1.2, 0x111114, 0, 3.4, 24.75, { r: 0.08 });
  S.tvMat = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: new THREE.Color(0xffffff), emissiveMap: tvTex('off'), emissiveIntensity: 1.1, roughness: 0.3 });
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(7.3, 4.3), S.tvMat); screen.rotation.y = Math.PI; screen.position.set(TVP[0], TVP[1], 24.48); scene.add(screen);
  S.screen = screen;
  // little things on the stand
  const vase = new THREE.Mesh(geo('vase', () => new THREE.CylinderGeometry(0.35, 0.5, 1.4, 14)), mat(0x3a6a8a, { roughness: 0.3 })); vase.position.set(-4.4, 3.9, 24.6); scene.add(vase);
  for (let i = 0; i < 5; i++) { const s = new THREE.Mesh(geo('flw', () => new THREE.SphereGeometry(0.28, 10, 8)), mat([0xf26d9c, 0xffffff, 0xf7c948][i % 3])); s.position.set(-4.4 + Math.sin(i * 1.3) * 0.4, 5.0 + (i % 2) * 0.35, 24.6 + Math.cos(i * 1.3) * 0.3); scene.add(s); }
  const photo = new THREE.Group(); photo.position.set(4.3, 4.1, 24.7); photo.rotation.y = Math.PI + 0.2; scene.add(photo);
  box(photo, 1.4, 1.8, 0.15, 0xc9a24a, 0, 0, 0, { r: 0.04 });
  const ph = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.5), new THREE.MeshStandardMaterial({ map: canvasTex(64, 88, (g, W, H) => { g.fillStyle = '#9ad0f0'; g.fillRect(0, 0, W, H); g.fillStyle = '#6ab04c'; g.fillRect(0, H * 0.7, W, H); g.fillStyle = '#f3c9a2'; g.fillRect(14, 30, 14, 14); g.fillRect(36, 34, 12, 12); g.fillStyle = '#d8692a'; g.fillRect(36, 30, 12, 5); g.fillStyle = '#5b3420'; g.fillRect(13, 26, 16, 6); g.fillStyle = '#2f9e6e'; g.fillRect(34, 46, 16, 18); g.fillStyle = '#f2a93b'; g.fillRect(12, 44, 18, 20); }) }));
  ph.position.z = 0.09; photo.add(ph);

  // wall clock + banner above the TV
  const clock = new THREE.Group(); clock.position.set(...CLOCKP); clock.rotation.y = Math.PI; scene.add(clock);
  const rim = new THREE.Mesh(geo('crim', () => new THREE.TorusGeometry(1.35, 0.14, 10, 40)), mat(0x5a3a22, { roughness: 0.4 })); clock.add(rim);
  const face = new THREE.Mesh(new THREE.CircleGeometry(1.32, 40), new THREE.MeshStandardMaterial({ map: clockTex(), roughness: 0.7 })); face.position.z = -0.02; clock.add(face);
  const hand = (len, w, c, z) => { const p = new THREE.Group(); p.position.z = z; clock.add(p); box(p, w, len, 0.04, c, 0, len / 2 - 0.12, 0, { r: 0.015, cast: false }); return p; };
  S.hourH = hand(0.75, 0.12, 0x1c1a24, 0.04); S.minH = hand(1.08, 0.08, 0x1c1a24, 0.07); S.secH = hand(1.15, 0.035, 0xd8323c, 0.1);
  S.setClock = (h, m, s) => { S.secH.rotation.z = -(s / 60) * Math.PI * 2; S.minH.rotation.z = -((m + s / 60) / 60) * Math.PI * 2; S.hourH.rotation.z = -(((h % 12) + m / 60) / 12) * Math.PI * 2; };
  const ban = new THREE.Mesh(new THREE.PlaneGeometry(17, 17 * 360 / 2048), new THREE.MeshStandardMaterial({ map: bannerTex(), transparent: true, roughness: 0.8 }));
  ban.rotation.y = Math.PI; ban.position.set(0, 12.85, 25.9); scene.add(ban);

  // floor lamp, plant, bookshelf, pictures
  box(scene, 1.4, 0.3, 1.4, 0x2a2420, -12.6, 0.15, 23.4, { r: 0.1 }); box(scene, 0.22, 8.2, 0.22, 0x2a2420, -12.6, 4.2, 23.4, { r: 0.05 });
  const fshade = new THREE.Mesh(geo('fshade', () => new THREE.CylinderGeometry(1.0, 1.6, 1.8, 18, 1, true)), S.shadeMat); fshade.position.set(-12.6, 8.9, 23.4); scene.add(fshade);
  S.lampF = new THREE.PointLight(0xffc98a, 30, 26, 1.5); S.lampF.position.set(-12.2, 8.4, 22.4); scene.add(S.lampF);
  const pot = new THREE.Mesh(geo('pot', () => new THREE.CylinderGeometry(1.0, 0.75, 1.6, 14)), mat(0xb0603a)); pot.position.set(12.6, 0.8, 23.4); scene.add(pot);
  for (let i = 0; i < 7; i++) { const l = new THREE.Mesh(geo('leaf', () => new THREE.SphereGeometry(1, 10, 8)), mat(0x3f8a4a, { roughness: 0.8 })); l.scale.set(0.5, 1.6, 0.25); l.position.set(12.6 + Math.cos(i * 0.9) * 0.8, 3.0 + (i % 3) * 0.5, 23.4 + Math.sin(i * 0.9) * 0.8); l.rotation.set(Math.sin(i) * 0.5, i * 0.9, Math.cos(i * 1.3) * 0.5); scene.add(l); }
  const shelf = new THREE.Group(); shelf.position.set(15.2, 0, 11); shelf.rotation.y = -Math.PI / 2; scene.add(shelf);
  box(shelf, 6.4, 8.6, 1.6, 0x5a3a28, 0, 4.3, 0, { r: 0.08 });
  for (let r = 0; r < 4; r++) for (let i = 0; i < 9; i++) { const h = 1.2 + ((i * 7 + r) % 4) * 0.18; box(shelf, 0.5, h, 1.1, [0xd8483f, 0x3a6a8a, 0xe8c34a, 0x4f9a5a, 0x7a3b5c][(i + r) % 5], -2.6 + i * 0.62, 0.7 + r * 2.0 + h / 2, -0.15, { r: 0.04, cast: false }); }
  const pic = (x, y, z, ry, w, h, c) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; scene.add(g); box(g, w + 0.35, h + 0.35, 0.15, 0x8a6a3a, 0, 0, 0, { r: 0.05 }); box(g, w, h, 0.05, c, 0, 0, 0.08, { r: 0.02, cast: false }); };
  pic(-15.8, 8.0, 7.5, Math.PI / 2, 2.4, 3.0, 0x6a8ab0); pic(-15.8, 9.0, 10.6, Math.PI / 2, 2.0, 2.0, 0xb07a6a);
  pic(-5, 8.6, 0.12, 0, 3.2, 2.4, 0x7aa07a); pic(5, 8.6, 0.12, 0, 2.2, 2.8, 0xa08a6a); pic(0, 9.2, 0.12, 0, 1.6, 1.6, 0xc0a0b0);

  // balloons
  S.balloons = [];
  const balloon = (x, y, z, c, metal = 0.35) => {
    const g = new THREE.Group(); g.position.set(x, y, z); scene.add(g);
    const b = new THREE.Mesh(geo('bal', () => new THREE.SphereGeometry(0.9, 20, 16)), mat(c, { roughness: 0.25, metalness: metal })); b.scale.set(1, 1.18, 1); b.castShadow = true; g.add(b);
    const len = y - 3.2;
    const s = new THREE.Mesh(geo('str' + len.toFixed(1), () => new THREE.BoxGeometry(0.03, len, 0.03)), mat(0xeeeeee)); s.position.y = -1.1 - len / 2; g.add(s);
    S.balloons.push({ g, x, y, z, seed: S.balloons.length });
  };
  balloon(-11.0, 10.0, 24.2, 0xe8c34a); balloon(-10.0, 9.2, 25.0, 0xd8dde6); balloon(-11.8, 8.8, 25.0, 0x1e1e24, 0.1);
  balloon(10.6, 10.2, 24.4, 0x1e1e24, 0.1); balloon(9.6, 9.4, 25.0, 0xe8c34a); balloon(11.4, 9.0, 23.6, 0xd8dde6);
  balloon(-13.6, 9.6, 2.4, 0xe8c34a); balloon(13.2, 9.4, 2.6, 0xd8dde6);
  S.bob = (T) => S.balloons.forEach((b) => { b.g.position.set(b.x + noise1(T * 0.4, b.seed) * 0.12, b.y + noise1(T * 0.5, b.seed + 3) * 0.15, b.z); b.g.rotation.z = noise1(T * 0.45, b.seed + 7) * 0.06; });

  // ---------- people ----------
  S.girl = addChar(S, 'girl', GIRLN); wearHat(S.girl, '#f7c948', '#f26d9c');
  S.max = addChar(S, 'max', MAXL); wearHat(S.max, '#5aa9f0', '#ffffff', 0.22, 1.42);
  S.mom = addChar(S, 'mom', MOMN); wearHat(S.mom, '#9b6fe0', '#ffffff', -0.1);
  S.dad = addChar(S, 'dad', DADN); wearHat(S.dad, '#5fd3b0', '#ffffff', 0.15);
  S.grandma = addChar(S, 'grandma', GRANDMA); wearHat(S.grandma, '#f26d9c', '#ffffff', -0.18, 1.36);
  // Max's horns: one in his fist (rolled), one at his mouth (for blowing)
  S.hornHand = makeHorn(); S.hornHand.position.set(0, -1.85, 0.32); S.max.shR.add(S.hornHand);
  S.hornMouth = makeHorn('#5aa9f0', '#ffffff'); S.hornMouth.position.set(0, 0.36, 0.62); S.max.head.add(S.hornMouth);
  S.duster = makeDuster(); S.duster.position.set(0, -1.9, 0.1); S.grandma.shR.add(S.duster);

  // dust on Max: grey copies of all his materials
  S.maxMats = [];
  S.max.root.traverse((m) => {
    if (!m.isMesh || m.material === S.max.faceMat) return;
    const o = m.material; const d = o.clone();
    if (d.color) d.color.lerp(new THREE.Color(0x9a958c), 0.62); d.roughness = 1; if (d.map) d.color.set(0x9a958c);
    S.maxMats.push({ m, o, d });
  });
  S.setDust = (on) => { S.maxMats.forEach((e) => { e.m.material = on ? e.d : e.o; }); S.max.faceMat.color.set(on ? 0xa8a39a : 0xffffff); S.dusty = on; };
  // cobwebs (Max's local space)
  S.webs = new THREE.Group(); S.max.root.add(S.webs);
  const wt = webTex();
  const web = (x, y, z, s, rx, ry, rz) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(s, s), new THREE.MeshBasicMaterial({ map: wt, transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false }));
    m.position.set(x, y, z); m.rotation.set(rx, ry, rz); S.webs.add(m); return m; };
  web(1.05, 3.25, 0.75, 1.5, 0, -0.5, 0);
  web(-0.9, 5.5, 0.2, 1.4, 0, 0.6, Math.PI / 2);
  web(0, 1.1, 0.55, 1.3, 0, 0, 0);
  web(-1.4, 3.2, 0.3, 1.4, 0, 0.9, Math.PI);
  S.webs.visible = false;

  // ---------- confetti ----------
  const NC = 300;
  const cg = new THREE.PlaneGeometry(0.3, 0.18);
  const cm = new THREE.MeshStandardMaterial({ roughness: 0.45, metalness: 0.25, side: THREE.DoubleSide });
  S.conf = new THREE.InstancedMesh(cg, cm, NC); S.conf.frustumCulled = false; scene.add(S.conf);
  const ccol = [0xe8c34a, 0xd8dde6, 0xf26d9c, 0x5aa9f0, 0x9dff7a, 0xffffff];
  const cr = rng(42); S.cdata = [];
  for (let i = 0; i < NC; i++) {
    let grp, p0, v;
    if (i < 170) { grp = 0; p0 = [lerp(-5, 5, cr()), lerp(5.5, 7, cr()), lerp(9.6, 11, cr())]; v = [lerp(-2.4, 2.4, cr()), lerp(3.5, 6.5, cr()), lerp(0.5, 4, cr())]; }
    else if (i < 245) { grp = 1; p0 = [lerp(-2.6, 3, cr()), lerp(4, 5, cr()), lerp(14.5, 16.2, cr())]; v = [lerp(-2.2, 2.2, cr()), lerp(3, 6, cr()), lerp(-1.5, 2, cr())]; }
    else { grp = 2; p0 = [MAXP[0] + lerp(-0.8, 0.8, cr()), lerp(4.2, 5.2, cr()), MAXP[2] + lerp(-0.8, 0.8, cr())]; v = [lerp(-2.6, 2.6, cr()), lerp(2.5, 5.5, cr()), lerp(-2.6, 2.6, cr())]; }
    S.cdata.push({ grp, p0, v, fall: lerp(0.85, 1.35, cr()), ph: cr() * 6.28, sp: [lerp(-5, 5, cr()), lerp(-4, 4, cr()), lerp(-5, 5, cr())] });
    S.conf.setColorAt(i, new THREE.Color(ccol[i % ccol.length]));
  }
  const dummy = new THREE.Object3D();
  // s: seconds since the throw (<0 hidden); sMax: the same for the pieces around Max (kept frozen there)
  S.confAt = (s, sMax = s, onlyMax = false, clip = null) => {
    S.confLast = [s, sMax, onlyMax];
    S.conf.visible = s >= 0;
    if (s < 0) return;
    S.cdata.forEach((c, i) => {
      const t = c.grp === 2 ? sMax : s;
      const e = (1 - Math.exp(-2.4 * t)) / 2.4;
      let x = c.p0[0] + c.v[0] * e + Math.sin(t * 2.6 + c.ph) * 0.3 * Math.min(1, t);
      let y = c.p0[1] + c.v[1] * e - c.fall * t;
      let z = c.p0[2] + c.v[2] * e + Math.cos(t * 2.1 + c.ph) * 0.25 * Math.min(1, t);
      if (y <= 0.04) { y = 0.04; dummy.rotation.set(-Math.PI / 2, 0, c.ph); }
      else dummy.rotation.set(c.ph + c.sp[0] * t, c.sp[1] * t, c.sp[2] * t);
      dummy.position.set(x, y, z); const near = clip && (x - clip.x) ** 2 + (y - clip.y) ** 2 + (z - clip.z) ** 2 < 10;
      dummy.scale.setScalar((onlyMax && c.grp !== 2) || near ? 0.0001 : 1); dummy.updateMatrix(); S.conf.setMatrixAt(i, dummy.matrix);
    });
    S.conf.instanceMatrix.needsUpdate = true;
  };

  // ---------- TV + light modes ----------
  const TVC = { count: [0x6f8cff, 12], red: [0xff2a1a, 34], hny: [0xffc870, 14], static: [0xc8d0ff, 14], off: [0x000000, 0] };
  S.setTV = (kind, n = 0, k = 1) => {
    const t = tvTex(kind, n); if (S.tvMat.emissiveMap !== t) { S.tvMat.emissiveMap = t; S.tvMat.needsUpdate = true; }
    S.tvMat.emissiveIntensity = kind === 'off' ? 1 : 1.15 * k;
    S.tvL.color.set(TVC[kind][0]); S.tvL.intensity = TVC[kind][1] * k;
  };
  const setL = (o) => {
    S.hemi.color.set(o.sky); S.hemi.groundColor.set(o.gnd); S.hemi.intensity = o.hemi;
    S.key.intensity = o.key; S.sun.intensity = o.sun || 0;
    S.lampL.intensity = S.lampF.intensity = o.lamps; S.shadeMat.emissiveIntensity = o.lamps > 0 ? 1.6 : 0.05;
  };
  S.MODES = {
    party: { sky: 0xfff1dc, gnd: 0x6a4a3a, hemi: 1.0, key: 1.1, lamps: 34 },
    dark: { sky: 0x3a2a40, gnd: 0x100808, hemi: 0.22, key: 0, lamps: 0 },
    day: { sky: 0xf4f8ff, gnd: 0x8a7a64, hemi: 1.35, key: 0.6, lamps: 0, sun: 2.6 },
  };
  S.setMode = (m) => { setL(S.MODES[m]); S.mode = m; };
  // F: firework time for the window view
  S.windowAt = (F, day = false, flashK = 1) => {
    S.view.draw(F, day);
    S.viewMat.emissiveIntensity = day ? 1.0 : 0.95;
    if (day) { S.winL.intensity = 18; S.winL.color.set(0xfff4e0); return; }
    let flash = 0, col = 0xffffff;
    for (const b of S.B) { const d = F - b.t0; if (d >= 0 && d < 0.6) { const f = 1 - d / 0.6; if (f > flash) { flash = f; col = b.col; } } }
    S.winL.color.set(col); S.winL.intensity = (4 + 40 * flash) * flashK;
  };

  S.reset = (mode, T, { F = 20, day = false } = {}) => {
    for (const c of Object.values(S.chars)) { c.root.visible = false; c.root.rotation.set(0, 0, 0); c.setFace('neutral'); c.pose({}); if (c.hat) c.hat.visible = true; }
    S.setMode(mode); S.bob(T); S.fill.intensity = 0;
    S.setTV('off'); S.setClock(11, 58, 0);
    S.confAt(-1); S.setDust(false); S.webs.visible = false; S.duster.visible = false;
    S.hornHand.set(0); S.hornHand.visible = true; S.hornHand.rotation.set(0, 0, 0); S.hornMouth.set(0); S.hornMouth.visible = false;
    S.windowAt(F, day);
  };
  // poses
  S.sitCouch = (c, who, p = {}) => { const sc = c.o.scale || 1; c.root.visible = true; c.at(COUCH[0] + SEATS[who], SEAT_Y - 1.85 * sc, COUCH[1] + 0.5, 0); c.pose({ sit: true, armL: [-0.9, 0, 0.12], armR: [-0.9, 0, -0.12], ...p }); return c; };
  S.sitRug = (c, who, ry = 0, p = {}) => { const sc = c.o.scale || 1; const [x, z] = KIDS[who]; c.root.visible = true; c.at(x, 0.5 - 1.85 * sc, z, ry); c.pose({ sit: true, armL: [-0.6, 0, 0.2], armR: [-0.6, 0, -0.2], ...p }); return c; };
  // Max frozen beside the TV, horn held up at his chest
  S.maxFrozen = (p = {}) => { const m = S.max; m.root.visible = true; m.at(MAXP[0], 0, MAXP[2], MAX_RY); m.pose({ armL: [-0.15, 0, 0.12], armR: [-1.15, 0.0, -0.35], head: [0.05, 0, 0], ...p }); return m; };

  S.reset('party', 0);
  return S;
}

// The street outside Grandma's (the snowy house from "The Second Plate") with fireworks.
export function makeStreetNY() {
  const S = makeOutside();
  S.FW = makeFireworks(S.scene, burstList(), { size: 2.8 });
  S.fwL = new THREE.DirectionalLight(0xffffff, 0); S.fwL.position.set(0, 80, -60); S.fwL.target.position.set(0, 0, 0); S.scene.add(S.fwL); S.scene.add(S.fwL.target);
  S.resetNY = (T, F, { snowT = T, dim = 1, sizeK = 1 } = {}) => {
    S.reset(snowT);
    const r = S.FW.at(F, { dim, sizeK });
    S.fwL.color.set(r.col); S.fwL.intensity = 1.6 * r.flash * dim;
  };
  return S;
}
