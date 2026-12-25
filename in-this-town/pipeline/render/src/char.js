// Blocky cartoon character: rounded-box limbs, canvas-drawn faces, simple pose API.
import * as THREE from 'three';
import { box, mat, rbox, canvasTex } from './lib.js';

const faceCache = new Map();

function shade(hex, f) {
  const c = new THREE.Color(hex);
  c.multiplyScalar(f);
  return c.getHex();
}

function drawFace(g, W, expr, glowLayer) {
  // glowLayer: draw only the glowing eyes (for the emissive map), black elsewhere.
  // 'name@px,py' shifts the pupils of 'wide' eyes by (px, py) canvas pixels.
  let px = 0, py = 0;
  // '+choco' adds chocolate smears round the mouth; '+dirt' smudges
  const extras = expr.split('+'); expr = extras.shift();
  if (expr.includes('@')) { const [b, a] = expr.split('@'); [px, py] = a.split(',').map(Number); expr = b; }
  const E0 = {
    neutral: { eyes: 'normal', brows: 'level', mouth: 'smallSmile', blush: true },
    happy: { eyes: 'normal', brows: 'up', mouth: 'open', blush: true },
    smile: { eyes: 'normal', brows: 'level', mouth: 'smile', blush: true },
    shock: { eyes: 'wide', brows: 'high', mouth: 'o', blush: false },
    omg: { eyes: 'wide', brows: 'high', mouth: 'mega', blush: false },          // thumbnails: the huge open mouth
    omgSweat: { eyes: 'wide', brows: 'worried', mouth: 'mega', blush: false, sweat: true },
    scared: { eyes: 'wide', brows: 'worried', mouth: 'wavy', blush: false, sweat: true },
    serious: { eyes: 'normal', brows: 'angry', mouth: 'flat', blush: false },
    sleep: { eyes: 'closed', brows: 'relaxed', mouth: 'tinyO', blush: true },
    sweet: { eyes: 'happyClosed', brows: 'up', mouth: 'smile', blush: true },
    worried: { eyes: 'normal', brows: 'worried', mouth: 'flatSmall', blush: false },
    evil: { eyes: 'glow', brows: 'angry', mouth: 'grin', blush: false },
    evilCalm: { eyes: 'glow', brows: 'level', mouth: 'smallSmile', blush: false },
    sweetGlow: { eyes: 'glow', brows: 'up', mouth: 'smile', blush: true },
    copyNeutral: { eyes: 'normal', brows: 'level', mouth: 'flat', blush: false },
    smirk: { eyes: 'narrow', brows: 'angry', mouth: 'smirk', blush: false },
    dare: { eyes: 'normal', brows: 'up', mouth: 'smirk', blush: true },
    grin: { eyes: 'dots', brows: 'up', mouth: 'bigGrin', blush: false },
    hugeGrin: { eyes: 'dots', brows: 'high', mouth: 'hugeGrin', blush: false },
    laugh: { eyes: 'happyClosed', brows: 'up', mouth: 'hugeGrin', blush: false },
    lick: { eyes: 'happyClosed', brows: 'up', mouth: 'tongue', blush: true },
    melt: { eyes: 'droop', brows: 'worried', mouth: 'wavy', blush: false, sweat: true },
    scream: { eyes: 'wide', brows: 'worried', mouth: 'scream', blush: false, sweat: true },
    shut: { eyes: 'closed', brows: 'worried', mouth: 'wavy', blush: false, sweat: true },
    yell: { eyes: 'narrow', brows: 'angry', mouth: 'scream', blush: false },
    stare: { eyes: 'wide', brows: 'level', mouth: 'flatSmall', blush: false },
    stareYell: { eyes: 'wide', brows: 'high', mouth: 'scream', blush: false },
    hush: { eyes: 'wide', brows: 'worried', mouth: 'tinyO', blush: false, sweat: true },
    cry: { eyes: 'closed', brows: 'worried', mouth: 'scream', blush: true, tears: true },
    sob: { eyes: 'normal', brows: 'worried', mouth: 'wavy', blush: true, tears: true },
    teary: { eyes: 'normal', brows: 'worried', mouth: 'smallSmile', blush: true, tears: true },
    gladCry: { eyes: 'closed', brows: 'worried', mouth: 'bigGrin', blush: true, tears: true },
    sadTalk: { eyes: 'normal', brows: 'worried', mouth: 'o', blush: false },
    softTalk: { eyes: 'normal', brows: 'up', mouth: 'open', blush: true },
    grumpTalk: { eyes: 'halfLid', brows: 'angry', mouth: 'open', blush: false },
    tearyTalk: { eyes: 'normal', brows: 'worried', mouth: 'open', blush: true, tears: true },
    determined: { eyes: 'narrow', brows: 'angry', mouth: 'flat', blush: false },
    shy: { eyes: 'normal', brows: 'up', mouth: 'smallSmile', blush: true, blushBig: true, px: 10 },
    starry: { eyes: 'star', brows: 'high', mouth: 'open', blush: true },
    dizzy: { eyes: 'spiral', brows: 'worried', mouth: 'wavy', blush: false },
    smug: { eyes: 'halfLid', brows: 'level', mouth: 'smirk', blush: false },
    panic: { eyes: 'wide', brows: 'worried', mouth: 'scream', blush: false, sweat: true },
    proud: { eyes: 'happyClosed', brows: 'up', mouth: 'smile', blush: true },
    annoyed: { eyes: 'halfLid', brows: 'angry', mouth: 'flatSmall', blush: false },
    gasp: { eyes: 'wide', brows: 'high', mouth: 'open', blush: false },
    kiss: { eyes: 'happyClosed', brows: 'up', mouth: 'tinyO', blush: true, blushBig: true },
    wink: { eyes: 'wink', brows: 'up', mouth: 'smile', blush: true },
    winkGrin: { eyes: 'wink', brows: 'up', mouth: 'bigGrin', blush: true },
    yawn: { eyes: 'closed', brows: 'relaxed', mouth: 'scream', blush: false },
    nervous: { eyes: 'normal', brows: 'worried', mouth: 'wavy', blush: false, sweat: true },
    nervousGrin: { eyes: 'wide', brows: 'worried', mouth: 'bigGrin', blush: false, sweat: true },
    angry: { eyes: 'narrow', brows: 'angry', mouth: 'o', blush: false },
    furious: { eyes: 'narrow', brows: 'angry', mouth: 'scream', blush: false },
    chew: { eyes: 'happyClosed', brows: 'up', mouth: 'chew', blush: true },
    tired: { eyes: 'droop', brows: 'worried', mouth: 'flatSmall', blush: false, bags: true },
    tiredSmile: { eyes: 'droop', brows: 'up', mouth: 'smallSmile', blush: true, bags: true },
    tiredCry: { eyes: 'closed', brows: 'worried', mouth: 'wavy', blush: true, tears: true, bags: true },
    sleepy: { eyes: 'halfLid', brows: 'relaxed', mouth: 'smallSmile', blush: true },
    sleepyYawn: { eyes: 'halfLid', brows: 'relaxed', mouth: 'o', blush: true },
    tiredTalk: { eyes: 'droop', brows: 'worried', mouth: 'open', blush: false, bags: true },
    tiredShh: { eyes: 'droop', brows: 'worried', mouth: 'tinyO', blush: false, bags: true },
    sleepSmile: { eyes: 'closed', brows: 'relaxed', mouth: 'smallSmile', blush: true },
    sleepBags: { eyes: 'closed', brows: 'relaxed', mouth: 'tinyO', blush: false, bags: true },
    holdIn: { eyes: 'wide', brows: 'worried', mouth: 'flatSmall', blush: true, blushBig: true, sweat: true },
  }[expr];
  const E = { ...E0, px: px || E0.px || 0, py };
  const ink = '#1c1a24';
  const lx = 180, rx = 332, ey = 262;
  if (glowLayer) {
    g.fillStyle = '#000'; g.fillRect(0, 0, W, W);
    if (E.eyes === 'glow') {
      g.fillStyle = '#ffffff';
      for (const x of [lx, rx]) { g.beginPath(); g.ellipse(x, ey, 36, 46, 0, 0, Math.PI * 2); g.fill(); }
    }
    return;
  }
  g.clearRect(0, 0, W, W);
  g.lineCap = 'round'; g.lineJoin = 'round';
  if (E.blush) {
    g.fillStyle = 'rgba(255,110,130,0.33)';
    if (E.blushBig) g.fillStyle = 'rgba(255,90,120,0.5)';
    for (const x of [128, 384]) { g.beginPath(); g.ellipse(x, 348, E.blushBig ? 52 : 40, E.blushBig ? 32 : 26, 0, 0, Math.PI * 2); g.fill(); }
  }
  // eyes
  const hl = (x, y, s = 1) => {
    g.fillStyle = '#ffffff';
    g.beginPath(); g.arc(x - 10 * s, y - 16 * s, 12 * s, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.arc(x + 11 * s, y + 13 * s, 5.5 * s, 0, Math.PI * 2); g.fill();
  };
  for (const x of [lx, rx]) {
    g.fillStyle = ink; g.strokeStyle = ink;
    if (E.eyes === 'normal') {
      g.beginPath(); g.ellipse(x + E.px * 0.6, ey + E.py * 0.6, 31, 44, 0, 0, Math.PI * 2); g.fill(); hl(x + E.px * 0.6, ey + E.py * 0.6);
    } else if (E.eyes === 'narrow') {
      g.beginPath(); g.ellipse(x, ey + 6, 31, 30, 0, 0, Math.PI * 2); g.fill(); hl(x, ey + 6, 0.8);
    } else if (E.eyes === 'wide') {
      g.fillStyle = '#ffffff'; g.lineWidth = 9;
      g.beginPath(); g.ellipse(x, ey, 46, 54, 0, 0, Math.PI * 2); g.fill(); g.stroke();
      g.fillStyle = ink; g.beginPath(); g.arc(x + E.px, ey + 4 + E.py, 19, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#fff'; g.beginPath(); g.arc(x - 6 + E.px, ey - 3 + E.py, 6, 0, Math.PI * 2); g.fill();
    } else if (E.eyes === 'wink') {
      if (x === lx) { g.beginPath(); g.ellipse(x, ey, 31, 44, 0, 0, Math.PI * 2); g.fill(); hl(x, ey); }
      else { g.lineWidth = 12; g.beginPath(); g.arc(x, ey + 18, 30, 1.15 * Math.PI, 1.85 * Math.PI); g.stroke(); }
    } else if (E.eyes === 'closed') {
      g.lineWidth = 12; g.beginPath(); g.arc(x, ey - 8, 30, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke();
    } else if (E.eyes === 'happyClosed') {
      g.lineWidth = 12; g.beginPath(); g.arc(x, ey + 18, 30, 1.15 * Math.PI, 1.85 * Math.PI); g.stroke();
    } else if (E.eyes === 'dots') {
      g.beginPath(); g.arc(x, ey + 4, 15, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#fff'; g.beginPath(); g.arc(x - 5, ey - 1, 4.5, 0, Math.PI * 2); g.fill();
    } else if (E.eyes === 'droop') {
      g.beginPath(); g.ellipse(x, ey + 10, 31, 34, 0, 0, Math.PI); g.closePath(); g.fill();
      g.lineWidth = 9; g.beginPath(); g.moveTo(x - 36, ey + 8); g.lineTo(x + 36, ey + 12); g.stroke();
    } else if (E.eyes === 'star') {
      g.fillStyle = '#ffc928'; g.strokeStyle = ink; g.lineWidth = 7;
      g.beginPath();
      for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? 20 : 46; g.lineTo(x + Math.cos(a) * rr, ey + 4 + Math.sin(a) * rr); }
      g.closePath(); g.fill(); g.stroke();
    } else if (E.eyes === 'spiral') {
      g.lineWidth = 8; g.beginPath();
      for (let k = 0; k < 60; k++) { const a = k * 0.32, rr = 3 + k * 0.7; g.lineTo(x + Math.cos(a) * rr, ey + Math.sin(a) * rr); }
      g.stroke();
    } else if (E.eyes === 'halfLid') {
      g.beginPath(); g.ellipse(x + E.px, ey + 10, 31, 30, 0, 0, Math.PI); g.closePath(); g.fill();
      g.lineWidth = 10; g.beginPath(); g.moveTo(x - 36, ey + 8); g.lineTo(x + 36, ey + 8); g.stroke();
    } else if (E.eyes === 'glow') {
      g.fillStyle = '#d9fbff';
      g.beginPath(); g.ellipse(x, ey, 36, 46, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#7fe9ff';
      g.beginPath(); g.ellipse(x, ey, 22, 32, 0, 0, Math.PI * 2); g.fill();
    }
  }
  // brows
  g.strokeStyle = '#3b2416'; g.lineWidth = 15;
  const brow = (x, dir) => {
    const b = { level: [0, 0, 186], up: [-6, -6, 172], high: [-10, -10, 150], relaxed: [4, 4, 196],
      angry: [-14, 16, 192], worried: [16, -14, 178] }[E.brows];
    const [outer, inner, y] = b;
    g.beginPath();
    g.moveTo(x - 30 * dir, y + outer);
    g.lineTo(x + 26 * dir, y + inner);
    g.stroke();
  };
  brow(lx, 1); brow(rx, -1);
  // mouth
  g.strokeStyle = ink; g.fillStyle = ink; g.lineWidth = 12;
  const my = 376;
  switch (E.mouth) {
    case 'smallSmile': g.beginPath(); g.arc(256, my - 34, 34, 0.2 * Math.PI, 0.8 * Math.PI); g.stroke(); break;
    case 'smile': g.beginPath(); g.arc(256, my - 48, 54, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke(); break;
    case 'flat': g.beginPath(); g.moveTo(222, my); g.lineTo(290, my); g.stroke(); break;
    case 'flatSmall': g.beginPath(); g.moveTo(234, my + 2); g.lineTo(278, my - 2); g.stroke(); break;
    case 'o': g.beginPath(); g.ellipse(256, my + 4, 20, 28, 0, 0, Math.PI * 2); g.fill(); break;
    case 'tinyO': g.beginPath(); g.ellipse(256, my, 9, 11, 0, 0, Math.PI * 2); g.fill(); break;
    case 'wavy':
      g.beginPath(); g.moveTo(214, my + 4);
      for (let i = 0; i <= 4; i++) g.quadraticCurveTo(224 + i * 20, my + (i % 2 ? 14 : -14), 234 + i * 20, my + 4);
      g.stroke(); break;
    case 'open':
      g.fillStyle = '#4a1414';
      g.beginPath(); g.moveTo(206, my - 16); g.quadraticCurveTo(256, my - 6, 306, my - 16);
      g.quadraticCurveTo(300, my + 52, 256, my + 52); g.quadraticCurveTo(212, my + 52, 206, my - 16); g.fill();
      g.fillStyle = '#ff7a8a'; g.beginPath(); g.ellipse(256, my + 36, 26, 13, 0, 0, Math.PI * 2); g.fill();
      break;
    case 'grin':
      g.fillStyle = '#16121c';
      g.beginPath(); g.moveTo(180, my - 26); g.quadraticCurveTo(256, my + 64, 332, my - 26);
      g.quadraticCurveTo(256, my + 18, 180, my - 26); g.fill();
      g.fillStyle = '#f4f4f4';
      for (let i = 0; i < 6; i++) {
        const x = 200 + i * 22;
        g.beginPath(); g.moveTo(x, my - 8 + Math.abs(i - 2.5) * -5); g.lineTo(x + 18, my - 8 + Math.abs(i - 2.5) * -5);
        g.lineTo(x + 9, my + 14 - Math.abs(i - 2.5) * 4); g.fill();
      }
      break;
    case 'smirk': g.beginPath(); g.moveTo(222, my + 4); g.quadraticCurveTo(270, my + 10, 300, my - 18); g.stroke(); break;
    case 'bigGrin': case 'hugeGrin': {
      const half = E.mouth === 'hugeGrin' ? 238 : 110, drop = E.mouth === 'hugeGrin' ? 92 : 58, lift = E.mouth === 'hugeGrin' ? 70 : 26;
      g.fillStyle = '#1a1018';
      g.beginPath(); g.moveTo(256 - half, my - lift); g.quadraticCurveTo(256, my + drop * 1.9, 256 + half, my - lift);
      g.quadraticCurveTo(256, my + drop * 0.35, 256 - half, my - lift); g.fill();
      g.save(); g.clip();
      g.fillStyle = '#fbfbf4';
      const n = E.mouth === 'hugeGrin' ? 14 : 7, tw = (half * 2) / n;
      for (let i = 0; i < n; i++) { const x = 256 - half + i * tw; g.fillRect(x + 2, my - lift - 20, tw - 4, drop * 0.75 + 20); }
      g.restore();
      g.lineWidth = 8; g.strokeStyle = ink;
      g.beginPath(); g.moveTo(256 - half, my - lift); g.quadraticCurveTo(256, my + drop * 1.9, 256 + half, my - lift);
      g.quadraticCurveTo(256, my + drop * 0.35, 256 - half, my - lift); g.stroke();
      break;
    }
    case 'tongue':
      g.beginPath(); g.arc(256, my - 48, 54, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke();
      g.fillStyle = '#ff7a95'; g.beginPath(); g.ellipse(262, my + 22, 22, 30, 0.1, 0, Math.PI * 2); g.fill();
      g.strokeStyle = '#c94a66'; g.lineWidth = 5; g.beginPath(); g.moveTo(262, my + 2); g.lineTo(262, my + 34); g.stroke();
      break;
    case 'chew':
      g.fillStyle = '#4a1414'; g.beginPath(); g.ellipse(256, my + 6, 30, 16, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = 'rgba(255,140,150,0.0)'; break;
    case 'mega': {   // a huge open "OMG" mouth (thumbnails): top teeth and a tongue
      g.save(); g.beginPath(); g.ellipse(256, my + 18, 74, 88, 0, 0, Math.PI * 2); g.fillStyle = '#2a0f14'; g.fill(); g.clip();
      g.fillStyle = '#ffffff'; g.fillRect(170, my - 72, 172, 28);
      g.fillStyle = '#ff6f86'; g.beginPath(); g.ellipse(256, my + 86, 56, 34, 0, 0, Math.PI * 2); g.fill();
      g.restore(); break;
    }
    case 'scream':
      g.fillStyle = '#2a0f14'; g.beginPath(); g.ellipse(256, my + 18, 34, 54, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#ff7a8a'; g.beginPath(); g.ellipse(256, my + 52, 22, 14, 0, 0, Math.PI * 2); g.fill();
      break;
  }
  if (extras.includes('choco')) {
    let sd = 5; const r = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
    g.fillStyle = 'rgba(92,52,24,0.92)';
    for (let i = 0; i < 9; i++) { const a = r() * Math.PI * 2, d = 60 + r() * 40; g.beginPath(); g.ellipse(256 + Math.cos(a) * d * 1.3, 405 + Math.sin(a) * d * 0.55, 16 + r() * 18, 10 + r() * 12, r(), 0, Math.PI * 2); g.fill(); }
    g.beginPath(); g.ellipse(120, 360, 28, 16, 0.4, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.ellipse(395, 440, 20, 12, -0.3, 0, Math.PI * 2); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.25)'; g.beginPath(); g.ellipse(170, 410, 8, 4, 0.3, 0, Math.PI * 2); g.fill();
  }
  if (E.bags) {
    g.strokeStyle = 'rgba(120,80,160,0.75)'; g.lineWidth = 9;
    for (const x of [lx, rx]) { g.beginPath(); g.arc(x, ey + 26, 34, 0.2 * Math.PI, 0.8 * Math.PI); g.stroke(); g.beginPath(); g.arc(x, ey + 42, 28, 0.25 * Math.PI, 0.75 * Math.PI); g.stroke(); }
  }
  if (E.tears) {
    g.fillStyle = 'rgba(90,180,255,0.9)';
    for (const x of [lx, rx]) {
      g.beginPath(); g.moveTo(x - 14, ey + 30); g.lineTo(x + 14, ey + 30); g.lineTo(x + 18, 500); g.lineTo(x - 18, 500); g.closePath(); g.fill();
    }
  }
  if (E.sweat) {
    g.fillStyle = '#8fd6ff';
    g.beginPath(); g.moveTo(420, 150); g.quadraticCurveTo(446, 196, 420, 206); g.quadraticCurveTo(394, 196, 420, 150); g.fill();
  }
}

function faceTextures(expr) {
  if (!faceCache.has(expr)) {
    const map = canvasTex(512, 512, (g, w) => drawFace(g, w, expr, false));
    const glow = canvasTex(512, 512, (g, w) => drawFace(g, w, expr, true));
    faceCache.set(expr, { map, glow });
  }
  return faceCache.get(expr);
}

export function faceTexture(expr) { return faceTextures(expr).map; }

const denimCache = new Map();
function denimMat(color) {
  if (denimCache.has(color)) return denimCache.get(color);
  const c = new THREE.Color(color);
  const t = canvasTex(128, 256, (g, w, h) => {
    g.fillStyle = '#' + c.getHexString(); g.fillRect(0, 0, w, h);
    let s = 11; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
    for (let i = 0; i < 2200; i++) { g.fillStyle = r() < 0.5 ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,30,0.12)'; g.fillRect(r() * w, r() * h, 1, 3); }
    g.strokeStyle = 'rgba(240,190,90,0.75)'; g.setLineDash([5, 4]); g.lineWidth = 2;
    g.beginPath(); g.moveTo(10, 0); g.lineTo(10, h); g.moveTo(w - 10, 0); g.lineTo(w - 10, h); g.stroke();       // side seams
    g.beginPath(); g.moveTo(20, 22); g.quadraticCurveTo(w / 2, 60, w - 20, 22); g.stroke();                         // pocket
    g.fillStyle = 'rgba(255,255,255,0.12)'; g.fillRect(0, h * 0.42, w, 24);                                         // knee fade
  });
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, map: t, roughness: 0.85 });
  denimCache.set(color, m);
  return m;
}

let _star = null;
export function starGeo() {
  if (_star) return _star;
  const sh = new THREE.Shape();
  for (let k = 0; k < 10; k++) { const a = Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? 0.42 : 1; const x = Math.cos(a) * rr, y = Math.sin(a) * rr; if (k) sh.lineTo(x, y); else sh.moveTo(x, y); }
  _star = new THREE.ExtrudeGeometry(sh, { depth: 0.3, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.08, bevelSegments: 2 });
  return _star;
}

const printCache = new Map();
function printTexture(P, shirt) {
  const key = JSON.stringify(P) + shirt;
  if (printCache.has(key)) return printCache.get(key);
  const t = canvasTex(512, 512, (g, W) => {
    g.clearRect(0, 0, W, W);
    if (P.stars) {
      let s = 7;
      const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
      for (let k = 0; k < P.stars; k++) {
        const x = r() * W, y = r() * W, rr = 4 + r() * 7;
        g.fillStyle = ['#ffd84a', '#ffffff', '#ff9ad5'][k % 3];
        g.beginPath(); for (let q = 0; q < 10; q++) { const a = -Math.PI / 2 + q * Math.PI / 5, d = q % 2 ? rr * 0.45 : rr; g.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d); } g.fill();
      }
    }
    if (P.text) {
      g.textAlign = 'center'; g.textBaseline = 'middle';
      let size = P.size || 92;
      g.font = `${P.weight || 900} ${size}px Montserrat`;
      const tw = g.measureText(P.text).width; if (tw > 440) { size = size * 440 / tw; g.font = `${P.weight || 900} ${size}px Montserrat`; }
      g.lineJoin = 'round';
      if (P.outline) { g.lineWidth = size * 0.16; g.strokeStyle = P.outline; g.strokeText(P.text, W / 2, P.y ?? 250); }
      g.fillStyle = P.color || '#ffd84a'; g.fillText(P.text, W / 2, P.y ?? 250);
      if (P.sub) { g.font = `700 ${Math.round(size * 0.32)}px Montserrat`; g.fillStyle = P.subColor || P.color || '#ffd84a'; g.fillText(P.sub, W / 2, (P.y ?? 250) + size * 0.72); }
    }
    if (P.emblem) { // simple round badge emblem
      g.fillStyle = P.emblem; g.beginPath(); g.arc(W / 2, P.ey ?? 230, P.er ?? 90, 0, Math.PI * 2); g.fill();
      if (P.emblemText) { g.fillStyle = P.emblemTextColor || '#fff'; g.font = `900 ${P.etSize || 110}px Montserrat`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(P.emblemText, W / 2, (P.ey ?? 230) + 6); }
    }
  });
  printCache.set(key, t);
  return t;
}

export class Character {
  constructor(o) {
    if (STYLE.roblox && o && !o.roblox) o = robloxLook(o);
    this.o = Object.assign({ skin: 0xf0c49a, hair: 0x4a2c1d, hairStyle: 'short', shirt: 0x3b82c4, pants: 0x34405e,
      shoes: 0xf4f4f4, sole: 0xd94a3d, hoodie: false, glasses: false, scale: 1, sleeve: null }, o);
    const O = this.o;
    // Roblox look: crisp corners instead of the soft toy bevels; 'tee' gives bare arms with short sleeves
    this.bx = O.roblox
      ? (p, w, h, d, c, x, y, z, o = {}) => box(p, w, h, d, c, x, y, z, { ...o, r: Math.min(o.r ?? 0.1, o.keepR ? 9 : 0.045) })
      : box;
    const root = (this.root = new THREE.Group());
    const body = (this.body = new THREE.Group());
    root.add(body);
    root.scale.setScalar(O.scale);
    // legs
    this.hipL = new THREE.Group(); this.hipL.position.set(-0.5, 2, 0);
    this.hipR = new THREE.Group(); this.hipR.position.set(0.5, 2, 0);
    const legMat = O.jeans ? denimMat(O.pants) : null;
    for (const hip of [this.hipL, this.hipR]) {
      this.bx(hip, 0.98, 1.75, 0.98, O.pants, 0, -0.88, 0, { r: 0.1, material: legMat });
      if (O.sneakers) {
        this.bx(hip, 1.04, 0.44, 1.18, O.sneakers, 0, -1.76, 0.07, { r: 0.12 });
        this.bx(hip, 1.06, 0.16, 1.22, O.sole ?? 0xffffff, 0, -1.93, 0.08, { r: 0.05 });
        this.bx(hip, 0.5, 0.08, 0.06, 0xffffff, 0, -1.7, 0.68, { r: 0.02 });
      } else if (O.slippers) {
        const m = new THREE.Mesh(new THREE.SphereGeometry(0.62, 14, 10), mat(O.slippers, { roughness: 1 }));
        m.position.set(0, -1.72, 0.12); m.scale.set(0.95, 0.5, 1.15); m.castShadow = true; hip.add(m);
        this.slipperMeshes = (this.slipperMeshes || []).concat(m);
      } else {
        this.bx(hip, 1.02, 0.42, 1.12, O.shoes, 0, -1.79, 0.05, { r: 0.12 });
        this.bx(hip, 1.04, 0.1, 1.14, O.sole, 0, -1.96, 0.05, { r: 0.04 });
      }
      hip.children.slice(1).forEach((m) => { m.userData.keep = true; m.userData.shoe = true; }); // shoes stay when you turn invisible
      body.add(hip);
    }
    // torso (pivot at hips)
    const torso = (this.torso = new THREE.Group());
    torso.position.set(0, 2, 0);
    body.add(torso);
    this.bx(torso, 2, 2, 1, O.shirt, 0, 1, 0, { r: 0.14 });
    if (O.belly) {
      const b = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), mat(O.jacket ?? O.shirt));
      b.position.set(0, 0.75, 0.42); b.scale.set(1.05, 0.9, 0.55); b.castShadow = true; torso.add(b);
    }
    if (O.jacket) {
      // open jacket over the shirt: back + sides + two front panels, a zip edge, cuffs with stripes on the sleeves
      const J = O.jacket, Jd = shade(J, 0.85);
      this.bx(torso, 2.08, 2.04, 0.5, J, 0, 1.0, -0.28, { r: 0.06 });
      for (const sx of [-1, 1]) {
        this.bx(torso, 0.66, 2.04, 1.08, J, sx * 0.72, 1.0, 0, { r: 0.06 });
        this.bx(torso, 0.07, 2.0, 0.04, Jd, sx * 0.37, 1.0, 0.545, { r: 0.01 });
        if (O.jacketStripe) this.bx(torso, 0.12, 2.02, 0.04, O.jacketStripe, sx * 0.62, 1.0, 0.548, { r: 0.01 });
      }
      this.bx(torso, 2.1, 0.22, 1.1, Jd, 0, 0.1, 0, { r: 0.05 });
      if (O.buttons) for (let k = 0; k < 3; k++) this.bx(torso, 0.13, 0.13, 0.06, O.buttons, -0.47, 1.5 - k * 0.5, 0.56, { r: 0.05 });
      if (O.hood) { this.bx(torso, 1.8, 0.6, 0.62, Jd, 0, 2.0, -0.5, { r: 0.22 }); }
    }
    if (O.sash) { const sh = this.bx(torso, 0.42, 2.8, 0.06, O.sash, 0, 1.0, 0.56, { r: 0.02 }); sh.rotation.z = 0.78; }
    if (O.hoodie) {
      const dark = shade(O.shirt, 0.82);
      this.bx(torso, 1.75, 0.62, 0.6, dark, 0, 1.98, -0.52, { r: 0.22 });
      this.bx(torso, 1.05, 0.22, 0.95, dark, 0, 2.02, 0.04, { r: 0.08 });
      this.bx(torso, 1.35, 0.6, 0.08, dark, 0, 0.5, 0.5, { r: 0.04 });
      this.bx(torso, 0.09, 0.62, 0.09, 0xf5f5f5, -0.26, 1.55, 0.54, { r: 0.03 });
      this.bx(torso, 0.09, 0.62, 0.09, 0xf5f5f5, 0.26, 1.55, 0.54, { r: 0.03 });
    }
    if (O.collar) this.bx(torso, 0.9, 0.16, 0.06, O.collar, 0, 1.86, 0.52, { r: 0.03 });
    if (O.bowtie) { this.bx(torso, 0.34, 0.3, 0.12, O.bowtie, -0.2, 1.78, 0.54, { r: 0.05 }); this.bx(torso, 0.34, 0.3, 0.12, O.bowtie, 0.2, 1.78, 0.54, { r: 0.05 }); this.bx(torso, 0.16, 0.18, 0.14, O.bowtie, 0, 1.78, 0.56, { r: 0.04 }); }
    if (O.apron) { this.bx(torso, 1.7, 1.5, 0.06, O.apron, 0, 0.78, 0.53, { r: 0.04 }); this.bx(torso, 1.0, 0.5, 0.06, O.apron, 0, 1.68, 0.53, { r: 0.04 }); }
    if (O.star) this.bx(torso, 0.6, 0.6, 0.05, O.star, 0, 1.15, 0.52, { r: 0.08 });
    // a printed design on the shirt front: { text, sub, color, font, stars } (canvas texture)
    if (O.print) {
      const pm = new THREE.MeshStandardMaterial({ map: printTexture(O.print, O.shirt), transparent: true, roughness: 0.7, alphaTest: 0.05 });
      const pl = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.9), pm);
      pl.position.set(0, 1.0, 0.515); torso.add(pl);
      if (O.print.back) { const pb = pl.clone(); pb.position.z = -0.515; pb.rotation.y = Math.PI; torso.add(pb); }
    }
    if (O.belt) this.bx(torso, 2.04, 0.22, 1.04, O.belt, 0, 0.12, 0, { r: 0.04 });
    if (O.tie) { this.bx(torso, 0.22, 1.1, 0.06, O.tie, 0, 1.3, 0.53, { r: 0.03 }); this.bx(torso, 0.3, 0.2, 0.07, O.tie, 0, 1.88, 0.53, { r: 0.03 }); }
    // arms (pivot at shoulders)
    const sleeve = O.jacket ?? O.sleeve ?? O.shirt;
    this.shL = new THREE.Group(); this.shL.position.set(-1.5, 1.9, 0);
    this.shR = new THREE.Group(); this.shR.position.set(1.5, 1.9, 0);
    for (const sh of [this.shL, this.shR]) {
      if (O.jacket) {
        this.bx(sh, 1.0, 1.62, 1.0, sleeve, 0, -0.74, 0, { r: 0.06 });
        this.bx(sh, 1.04, 0.24, 1.04, shade(sleeve, 0.82), 0, -1.5, 0, { r: 0.04 });
        if (O.jacketStripe) { this.bx(sh, 1.03, 0.1, 1.03, O.jacketStripe, 0, -1.2, 0, { r: 0.02 }); this.bx(sh, 1.03, 0.1, 1.03, O.jacketStripe, 0, -1.02, 0, { r: 0.02 }); }
        this.bx(sh, 0.92, 0.42, 0.92, O.skin, 0, -1.8, 0, { r: 0.08 });
      } else if (O.tee) {
        this.bx(sh, 1.0, 0.62, 1.0, sleeve, 0, -0.27, 0, { r: 0.12 });
        this.bx(sh, 0.94, 1.98, 0.94, O.skin, 0, -0.98, 0, { r: 0.12 });
      } else {
        this.bx(sh, 0.96, 1.5, 0.96, sleeve, 0, -0.72, 0, { r: 0.12 });
        this.bx(sh, 0.9, 0.55, 0.9, O.skin, 0, -1.68, 0, { r: 0.14 });
      }
      torso.add(sh);
    }
    // head
    const head = (this.head = new THREE.Group());
    head.position.set(0, 2.0, 0);
    torso.add(head);
    this.bx(head, 1.28, 1.22, 1.22, O.skin, 0, 0.64, 0, { r: O.roblox ? 0.3 : 0.2, keepR: true, seg: 3 });
    this.faceMat = new THREE.MeshStandardMaterial({ transparent: false, alphaTest: 0.35, roughness: 0.55,
      emissive: new THREE.Color(0x9ff3ff), emissiveIntensity: 0 });
    const face = new THREE.Mesh(new THREE.PlaneGeometry(1.16, 1.12), this.faceMat);
    face.position.set(0, 0.62, 0.612);
    head.add(face);
    this.setFace('neutral');
    if (O.mustache) {
      for (const sx of [-1, 1]) { const m = this.bx(head, 0.36, 0.13, 0.08, O.mustache, sx * 0.17, 0.4, 0.63, { r: 0.04 }); m.rotation.z = sx * 0.18; }
    }
    if (O.beard) this.bx(head, 1.2, 0.5, 0.3, O.beard, 0, 0.22, 0.5, { r: 0.12 });
    this.buildHair(O.hairStyle, O.hair);
    const nHat = head.children.length;
    if (O.hat === 'paper') {
      this.bx(head, 1.5, 0.55, 1.1, 0xffffff, 0, 1.6, 0, { r: 0.08 });
      this.bx(head, 1.52, 0.14, 1.12, O.hatColor ?? 0xd94a3d, 0, 1.47, 0, { r: 0.04 });
    } else if (O.hat === 'cap') {
      this.bx(head, 1.46, 0.42, 1.42, O.hatColor ?? 0xd94a3d, 0, 1.48, -0.02, { r: 0.16 });
      this.bx(head, 1.2, 0.1, 0.7, O.hatColor ?? 0xd94a3d, 0, 1.3, 0.92, { r: 0.04 });
      this.bx(head, 0.3, 0.16, 0.3, 0xffffff, 0, 1.72, 0, { r: 0.06 });
    }
    else if (O.hat === 'beanie') {
      const hc = O.hatColor ?? 0x2f4fc4;
      this.bx(head, 1.56, 0.8, 1.54, hc, 0, 1.44, -0.01, { r: 0.36, keepR: true, seg: 3 });
      this.bx(head, 1.6, 0.38, 1.58, shade(hc, 0.86), 0, 1.08, -0.01, { r: 0.12, keepR: true });
      if (O.hatStar) {
        const st = new THREE.Mesh(starGeo(), mat(O.hatStar, { roughness: 0.4, metalness: 0.2 }));
        st.position.set(-0.36, 1.1, 0.8); st.scale.setScalar(0.16); head.add(st);
      }
    } else if (O.hat === 'crown') {
      const gold = mat(0xf5c542, { metalness: 0.75, roughness: 0.25 });
      const band = new THREE.Mesh(new THREE.CylinderGeometry(0.74, 0.74, 0.3, 24, 1, true), gold); band.position.y = 1.42; band.material.side = THREE.DoubleSide; head.add(band);
      for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; const sp = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.3, 4), gold); sp.position.set(Math.sin(a) * 0.7, 1.7, Math.cos(a) * 0.7); head.add(sp); }
      const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.13), mat(0xe0304a, { roughness: 0.2 })); gem.position.set(0, 1.42, 0.76); head.add(gem);
    } else if (O.hat === 'chef') {
      this.bx(head, 1.44, 0.34, 1.42, 0xffffff, 0, 1.42, 0, { r: 0.1 });
      const puff = new THREE.Mesh(new THREE.SphereGeometry(0.85, 20, 14), mat(0xffffff)); puff.position.set(0, 2.05, 0); puff.scale.set(1, 0.75, 1); head.add(puff);
    } else if (O.hat === 'helmet') {
      const hm = new THREE.Mesh(new THREE.SphereGeometry(0.86, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2), mat(O.hatColor ?? 0xf2c230, { roughness: 0.35 }));
      hm.position.y = 1.22; hm.scale.set(1, 0.8, 1); head.add(hm);
      this.bx(head, 1.9, 0.08, 1.9, O.hatColor ?? 0xf2c230, 0, 1.24, 0.1, { r: 0.04 });
    } else if (O.hat === 'tophat') {
      this.bx(head, 1.9, 0.1, 1.9, O.hatColor ?? 0x1b1b22, 0, 1.36, 0, { r: 0.05 });
      this.bx(head, 1.2, 1.2, 1.2, O.hatColor ?? 0x1b1b22, 0, 1.98, 0, { r: 0.06 });
      this.bx(head, 1.22, 0.2, 1.22, 0xc0303a, 0, 1.5, 0, { r: 0.04 });
    } else if (O.hat === 'headband') {
      this.bx(head, 1.36, 0.18, 1.36, O.hatColor ?? 0xe0453a, 0, 1.12, 0, { r: 0.06 });
    } else if (O.hat === 'bow') {
      const bc = O.hatColor ?? 0xff5c8a;
      this.bx(head, 0.42, 0.34, 0.16, bc, -0.42, 1.48, 0.2, { r: 0.08 }); this.bx(head, 0.42, 0.34, 0.16, bc, -0.02, 1.48, 0.2, { r: 0.08 });
      this.bx(head, 0.16, 0.18, 0.2, shade(bc, 0.8), -0.22, 1.48, 0.21, { r: 0.05 });
    }
    if (O.glasses) {
      const gm = { r: 0.02 };
      for (const x of [-0.3, 0.3]) {
        this.bx(head, 0.46, 0.06, 0.05, 0x151515, x, 0.84, 0.64, gm);
        this.bx(head, 0.46, 0.06, 0.05, 0x151515, x, 0.42, 0.64, gm);
        this.bx(head, 0.06, 0.46, 0.05, 0x151515, x - 0.2, 0.63, 0.64, gm);
        this.bx(head, 0.06, 0.46, 0.05, 0x151515, x + 0.2, 0.63, 0.64, gm);
      }
      this.bx(head, 0.16, 0.05, 0.05, 0x151515, 0, 0.72, 0.64, gm);
    }
    head.children.slice(nHat).forEach((m) => m.traverse((q) => (q.userData.keep = true))); // hats and glasses stay too
    root.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
  }

  buildHair(style, c) {
    const h = this.head;
    const top = () => this.bx(h, 1.4, 0.34, 1.38, c, 0, 1.3, -0.02, { r: 0.14 });
    if (style === 'bob') {
      top();
      this.bx(h, 1.4, 1.1, 0.32, c, 0, 0.78, -0.62, { r: 0.12 });
      this.bx(h, 0.26, 1.0, 1.3, c, -0.7, 0.8, -0.02, { r: 0.1 });
      this.bx(h, 0.26, 1.0, 1.3, c, 0.7, 0.8, -0.02, { r: 0.1 });
      this.bx(h, 1.36, 0.3, 0.24, c, 0, 1.1, 0.56, { r: 0.1 });
      this.bx(h, 0.5, 0.22, 0.24, c, -0.38, 0.95, 0.57, { r: 0.08 });
    } else if (style === 'long') {
      top();
      this.bx(h, 1.42, 2.3, 0.34, c, 0, 0.25, -0.64, { r: 0.14 });
      this.bx(h, 0.26, 1.55, 1.1, c, -0.71, 0.5, -0.1, { r: 0.1 });
      this.bx(h, 0.26, 1.55, 1.1, c, 0.71, 0.5, -0.1, { r: 0.1 });
      this.bx(h, 0.9, 0.32, 0.24, c, 0.22, 1.1, 0.56, { r: 0.1 });
      this.bx(h, 0.5, 0.22, 0.22, c, -0.4, 1.16, 0.56, { r: 0.08 });
    } else if (style === 'short') {
      this.bx(h, 1.36, 0.3, 1.34, c, 0, 1.28, 0, { r: 0.12 });
      this.bx(h, 1.36, 0.62, 0.26, c, 0, 1.0, -0.6, { r: 0.1 });
      this.bx(h, 1.3, 0.2, 0.2, c, 0, 1.17, 0.57, { r: 0.07 });
      this.bx(h, 0.14, 0.4, 0.5, c, -0.66, 0.95, 0.2, { r: 0.05 });
      this.bx(h, 0.14, 0.4, 0.5, c, 0.66, 0.95, 0.2, { r: 0.05 });
    } else if (style === 'spiky') {
      this.bx(h, 1.36, 0.26, 1.34, c, 0, 1.26, 0, { r: 0.1 });
      this.bx(h, 1.36, 0.55, 0.26, c, 0, 1.0, -0.6, { r: 0.1 });
      const cone = new THREE.ConeGeometry(0.28, 0.55, 4);
      const spikes = [[-0.45, 0.35], [0, 0.4], [0.45, 0.35], [-0.25, -0.15], [0.25, -0.15], [0, -0.45]];
      for (const [x, z] of spikes) {
        const m = new THREE.Mesh(cone, mat(c)); m.position.set(x, 1.6, z); m.rotation.y = Math.PI / 4;
        m.castShadow = true; h.add(m);
      }
    } else if (style === 'curly') {
      this.bx(h, 1.36, 0.3, 1.34, c, 0, 1.26, 0, { r: 0.12 });
      const s = new THREE.SphereGeometry(0.33, 14, 10);
      const pts = [[-0.45, 1.45, 0.3], [0, 1.52, 0.35], [0.45, 1.45, 0.3], [-0.5, 1.5, -0.2], [0, 1.6, -0.1],
        [0.5, 1.5, -0.2], [-0.3, 1.4, -0.55], [0.3, 1.4, -0.55], [-0.62, 1.15, -0.45], [0.62, 1.15, -0.45]];
      for (const p of pts) { const m = new THREE.Mesh(s, mat(c)); m.position.set(...p); m.castShadow = true; h.add(m); }
    } else if (style === 'ponytail') {
      top();
      this.bx(h, 1.4, 0.85, 0.3, c, 0, 0.98, -0.62, { r: 0.12 });
      this.bx(h, 1.34, 0.3, 0.24, c, 0, 1.12, 0.56, { r: 0.1 });
      const tail = new THREE.Group(); tail.position.set(0, 1.25, -0.75); tail.rotation.x = -0.35; h.add(tail);
      this.bx(tail, 0.46, 0.3, 0.3, shade(c, 0.85), 0, 0, 0, { r: 0.1 });
      this.bx(tail, 0.52, 1.5, 0.48, c, 0, -0.8, -0.12, { r: 0.22, keepR: true });
      this.hairTail = tail;
    } else if (style === 'pigtails') {
      top();
      this.bx(h, 1.4, 0.8, 0.3, c, 0, 0.98, -0.62, { r: 0.12 });
      this.bx(h, 1.32, 0.28, 0.22, c, 0, 1.12, 0.56, { r: 0.1 });
      for (const sx of [-1, 1]) {
        const m = new THREE.Mesh(new THREE.SphereGeometry(0.36, 14, 10), mat(c)); m.position.set(sx * 0.86, 1.0, -0.2); m.scale.set(0.9, 1.3, 0.9); m.castShadow = true; h.add(m);
      }
    } else if (style === 'bangs') {
      // long straight hair with a full fringe
      top();
      this.bx(h, 1.46, 2.0, 0.4, c, 0, 0.42, -0.62, { r: 0.16 });
      this.bx(h, 0.3, 1.6, 1.2, c, -0.72, 0.5, -0.08, { r: 0.12 });
      this.bx(h, 0.3, 1.6, 1.2, c, 0.72, 0.5, -0.08, { r: 0.12 });
      for (let k = 0; k < 5; k++) this.bx(h, 0.3, 0.42 + (k % 2) * 0.1, 0.22, c, -0.56 + k * 0.28, 1.08 - (k % 2) * 0.05, 0.58, { r: 0.08 });
    } else if (style === 'messy') {
      this.bx(h, 1.38, 0.34, 1.36, c, 0, 1.3, 0, { r: 0.12 });
      this.bx(h, 1.38, 0.66, 0.26, c, 0, 1.0, -0.6, { r: 0.1 });
      const tufts = [[-0.45, 1.52, 0.35, 0.3], [0.05, 1.58, 0.42, -0.2], [0.48, 1.5, 0.3, 0.25], [-0.2, 1.55, -0.2, 0.1], [0.32, 1.56, -0.3, -0.3]];
      for (const [x, y, z, rz] of tufts) { const m = this.bx(h, 0.46, 0.3, 0.46, c, x, y, z, { r: 0.1 }); m.rotation.set(0.2, 0.3, rz); }
      for (let k = 0; k < 3; k++) this.bx(h, 0.38, 0.32, 0.2, c, -0.4 + k * 0.4, 1.12, 0.58, { r: 0.07 });
    } else if (style === 'afro') {
      const m = new THREE.Mesh(new THREE.SphereGeometry(1.0, 20, 14), mat(c, { roughness: 0.95 })); m.position.set(0, 1.35, -0.12); m.scale.set(1.05, 0.85, 1.0); m.castShadow = true; h.add(m);
    } else if (style === 'buzz') {
      this.bx(h, 1.33, 0.14, 1.3, c, 0, 1.27, 0, { r: 0.06 });
      this.bx(h, 1.33, 0.4, 0.14, c, 0, 1.08, -0.6, { r: 0.05 });
    } else if (style === 'bald') {
      // nothing
    } else if (style === 'bun') {
      top();
      this.bx(h, 1.4, 0.8, 0.3, c, 0, 0.95, -0.62, { r: 0.12 });
      this.bx(h, 1.32, 0.28, 0.22, c, 0, 1.12, 0.56, { r: 0.1 });
      const m = new THREE.Mesh(new THREE.SphereGeometry(0.42, 16, 12), mat(c)); m.position.set(0, 1.55, -0.45);
      m.castShadow = true; h.add(m);
    }
  }

  setFace(expr, glow = 0) {
    if (this._face !== expr) {
      const t = faceTextures(expr);
      this.faceMat.map = t.map;
      this.faceMat.emissiveMap = t.glow;
      this.faceMat.needsUpdate = true;
      this._face = expr;
    }
    this.faceMat.emissiveIntensity = glow;
  }

  // p: { walk, walkAmp, armL:[x,y,z], armR, legL, legR, head:[x,y,z], lean, bob, sit }
  pose(p = {}) {
    const z3 = [0, 0, 0];
    const set = (o, r) => o.rotation.set(r[0], r[1], r[2]);
    let aL = p.armL || [0, 0, 0.06], aR = p.armR || [0, 0, -0.06], lL = p.legL || z3, lR = p.legR || z3;
    let bob = p.bob || 0;
    if (p.walk !== undefined && p.walk !== null) {
      const a = p.walkAmp ?? 0.6;
      const s = Math.sin(p.walk);
      lL = [s * a, 0, 0]; lR = [-s * a, 0, 0];
      if (!p.armL) aL = [-s * a * 0.8, 0, 0.06];
      if (!p.armR) aR = [s * a * 0.8, 0, -0.06];
      bob += Math.abs(Math.cos(p.walk)) * 0.14 * (a / 0.6);
    }
    if (p.sit) { lL = [-Math.PI / 2, 0, 0]; lR = [-Math.PI / 2, 0, 0]; }
    set(this.shL, aL); set(this.shR, aR); set(this.hipL, lL); set(this.hipR, lR);
    set(this.head, p.head || z3);
    this.torso.rotation.set(p.lean || 0, p.twist || 0, p.tilt || 0);
    this.body.position.y = bob + (p.sit ? -0.15 : 0);
    return this;
  }

  at(x, y, z, ry = 0) { this.root.position.set(x, y, z); this.root.rotation.set(0, ry, 0); return this; }

  // Turning invisible (Part 28): k = 0 seen .. 1 gone. parts = {legs, arms, body, head, shoes} fades parts on their
  // own (any part left out uses k). Meshes marked userData.keep (shoes, hats, glasses, a backpack) stay, except
  // that the shoes go too when parts names them; floor is the faint shimmer left of a gone body.
  ghost(k = 1, parts = null, floor = 0.04) {
    this._ghosted = k > 0 || !!parts;
    const partOf = (o) => {
      for (let q = o; q && q !== this.root; q = q.parent) {
        if (q === this.hipL || q === this.hipR) return 'legs';
        if (q === this.shL || q === this.shR) return 'arms';
        if (q === this.head) return 'head';
      }
      return 'body';
    };
    this.root.traverse((o) => {
      if (!o.isMesh) return;
      const u = o.userData;
      if (u.keep && !(u.shoe && parts && parts.shoes !== undefined)) { if (u.m0 && o.material !== u.m0) { o.material = u.m0; o.castShadow = u.cs0; o.visible = true; } return; }
      if (!u.m0) { u.m0 = o.material; u.cs0 = o.castShadow; u.part = u.shoe ? 'shoes' : partOf(o); }
      const kk = Math.min(1, Math.max(0, parts ? (parts[u.part] ?? k) : k));
      if (kk <= 0.001) { o.material = u.m0; o.castShadow = u.cs0; o.visible = true; return; }
      if (!u.gm) { u.gm = u.m0.clone(); u.gm.transparent = true; u.gm.depthWrite = false; }
      const g = u.gm, m0 = u.m0;
      if (g.map !== m0.map || g.emissiveMap !== m0.emissiveMap) { g.map = m0.map; g.emissiveMap = m0.emissiveMap; g.needsUpdate = true; }
      g.emissiveIntensity = m0.emissiveIntensity;
      const op = 1 - (1 - floor) * kk;
      g.opacity = op;
      if (m0.alphaTest) g.alphaTest = m0.alphaTest * op;
      o.material = g;
      o.castShadow = u.cs0 && kk < 0.5;
      o.visible = op > 0.004;
    });
    return this;
  }
}

// Cast of the story.
// Series style switch (set by main.js from an episode's `style` export). With roblox on, every
// character is built in the Roblox R6 look, and the old girl narrator is swapped for STYLE.narrator.
export const STYLE = { roblox: false, tee: true, narrator: null };
const isOldNarrator = (o) => o.hairStyle === 'bob' && o.shirt === 0xf2a93b && o.skin === 0xf3c9a2;
const shadeC = (c, k) => (((c >> 16 & 255) * k) << 16) | (((c >> 8 & 255) * k) << 8) | ((c & 255) * k);
export function robloxLook(o) {
  if (STYLE.narrator && isOldNarrator(o)) o = { ...STYLE.narrator, scale: o.scale ?? 1 };
  if (o.roblox) return o;
  const pants = shadeC(o.pants ?? 0x34405e, 0.72);
  return { ...o, roblox: true, tee: STYLE.tee, hoodie: false, pants, shoes: pants, sole: pants };
}

export const LOOKS = {
  girl: { skin: 0xf3c9a2, hair: 0x5b3420, hairStyle: 'bob', shirt: 0xf2a93b, pants: 0x3e5f9e, hoodie: true,
    shoes: 0xf6f6f6, sole: 0xe0453a },
  mom: { skin: 0xf6d2b0, hair: 0xe9b949, hairStyle: 'long', shirt: 0xe8738f, pants: 0x3c3a5c, shoes: 0x2b2b33, sole: 0x2b2b33 },
  dad: { skin: 0xe3b48b, hair: 0x2d2119, hairStyle: 'short', shirt: 0x4f9a5a, pants: 0x6b5b44, glasses: true,
    collar: 0xf4f4f4, shoes: 0x3a2a20, sole: 0x2a1c14 },
  neighborA: { skin: 0x9c6a45, hair: 0x1f1a18, hairStyle: 'curly', shirt: 0xd8483f, pants: 0x2f3550, shoes: 0xf2f2f2, sole: 0x2b2b2b },
  leo: { skin: 0xe8b48a, hair: 0x2b1d14, hairStyle: 'short', shirt: 0x48b36a, pants: 0x34405e, hoodie: true, hat: 'cap', hatColor: 0xd94a3d,
    shoes: 0xf4f4f4, sole: 0x3b82c4 },
  vendor: { skin: 0xf3e7dc, hair: 0x26221f, hairStyle: 'short', shirt: 0xf8f8f6, pants: 0x2a2a35, hat: 'paper', hatColor: 0xff6f91,
    bowtie: 0xd94a3d, apron: 0xffc2d4, shoes: 0x1e1e1e, sole: 0x1e1e1e },
  // the narrator from Part 14 on
  boy: { skin: 0xf3c9a2, hair: 0x3a2416, hairStyle: 'short', shirt: 0x2f8fd6, pants: 0x2f3550, hoodie: true,
    shoes: 0xf6f6f6, sole: 0xe0453a },
  neighborB: { skin: 0xf0c8a0, hair: 0xd8692a, hairStyle: 'spiky', shirt: 0x6a4fc4, pants: 0x2a2f3a, shoes: 0x222222, sole: 0xf2f2f2 },
};
