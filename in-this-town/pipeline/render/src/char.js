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
  if (expr.includes('@')) { const [b, a] = expr.split('@'); [px, py] = a.split(',').map(Number); expr = b; }
  const E0 = {
    neutral: { eyes: 'normal', brows: 'level', mouth: 'smallSmile', blush: true },
    happy: { eyes: 'normal', brows: 'up', mouth: 'open', blush: true },
    smile: { eyes: 'normal', brows: 'level', mouth: 'smile', blush: true },
    shock: { eyes: 'wide', brows: 'high', mouth: 'o', blush: false },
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
  }[expr];
  const E = { ...E0, px, py };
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
    for (const x of [128, 384]) { g.beginPath(); g.ellipse(x, 348, 40, 26, 0, 0, Math.PI * 2); g.fill(); }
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
      g.beginPath(); g.ellipse(x, ey, 31, 44, 0, 0, Math.PI * 2); g.fill(); hl(x, ey);
    } else if (E.eyes === 'narrow') {
      g.beginPath(); g.ellipse(x, ey + 6, 31, 30, 0, 0, Math.PI * 2); g.fill(); hl(x, ey + 6, 0.8);
    } else if (E.eyes === 'wide') {
      g.fillStyle = '#ffffff'; g.lineWidth = 9;
      g.beginPath(); g.ellipse(x, ey, 46, 54, 0, 0, Math.PI * 2); g.fill(); g.stroke();
      g.fillStyle = ink; g.beginPath(); g.arc(x + E.px, ey + 4 + E.py, 19, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#fff'; g.beginPath(); g.arc(x - 6 + E.px, ey - 3 + E.py, 6, 0, Math.PI * 2); g.fill();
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
    case 'scream':
      g.fillStyle = '#2a0f14'; g.beginPath(); g.ellipse(256, my + 18, 34, 54, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#ff7a8a'; g.beginPath(); g.ellipse(256, my + 52, 22, 14, 0, 0, Math.PI * 2); g.fill();
      break;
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
    for (const hip of [this.hipL, this.hipR]) {
      this.bx(hip, 0.98, 1.75, 0.98, O.pants, 0, -0.88, 0, { r: 0.1 });
      this.bx(hip, 1.02, 0.42, 1.12, O.shoes, 0, -1.79, 0.05, { r: 0.12 });
      this.bx(hip, 1.04, 0.1, 1.14, O.sole, 0, -1.96, 0.05, { r: 0.04 });
      body.add(hip);
    }
    // torso (pivot at hips)
    const torso = (this.torso = new THREE.Group());
    torso.position.set(0, 2, 0);
    body.add(torso);
    this.bx(torso, 2, 2, 1, O.shirt, 0, 1, 0, { r: 0.14 });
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
    // arms (pivot at shoulders)
    const sleeve = O.sleeve ?? O.shirt;
    this.shL = new THREE.Group(); this.shL.position.set(-1.5, 1.9, 0);
    this.shR = new THREE.Group(); this.shR.position.set(1.5, 1.9, 0);
    for (const sh of [this.shL, this.shR]) {
      if (O.tee) {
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
    this.buildHair(O.hairStyle, O.hair);
    if (O.hat === 'paper') {
      this.bx(head, 1.5, 0.55, 1.1, 0xffffff, 0, 1.6, 0, { r: 0.08 });
      this.bx(head, 1.52, 0.14, 1.12, O.hatColor ?? 0xd94a3d, 0, 1.47, 0, { r: 0.04 });
    } else if (O.hat === 'cap') {
      this.bx(head, 1.46, 0.42, 1.42, O.hatColor ?? 0xd94a3d, 0, 1.48, -0.02, { r: 0.16 });
      this.bx(head, 1.2, 0.1, 0.7, O.hatColor ?? 0xd94a3d, 0, 1.3, 0.92, { r: 0.04 });
      this.bx(head, 0.3, 0.16, 0.3, 0xffffff, 0, 1.72, 0, { r: 0.06 });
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
