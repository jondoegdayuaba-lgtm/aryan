// Sets for "You Pick What Happens #2: A bee lands on Kai's arm" (the cartoon version; our own bright blocky style).
// A sunny summer picnic in the park: green grass, a red gingham blanket, a picnic basket, flowers, a big tree with a
// beehive hanging from a branch. Kai (our own explorer kid, the face of the series): messy brown hair, freckles, an open
// olive short-sleeved shirt over a mustard tee, khaki cargo shorts, grey socks, brown hiking boots, a red backpack.
// The honeybee: cute but clear (striped, little wings, big eyes, a tiny stinger), with her own face system.
// The cutaway lab (far east of the park): a giant stinger with its barbs, and a slice of skin for the diagram.
import * as THREE from 'three';
import { box, mat, geo, canvasTex, rng, clamp, lerp, glowSprite } from '/src/lib.js';
import { Character } from '/src/char.js';
import * as K from '/src/kit.js';

// ---------- layout ----------
export const KAI = [0, 0];            // Kai sits on the blanket here, facing +z
export const SIT_Y = -1.34;           // root height that seats a character on the ground
export const TREE = [-11, -12];       // the big tree; the hive hangs from its branch
export const HIVE = [-6.2, 6.4, -11]; // the hive's centre
export const FLOW = [6.5, 3.5];       // the flower patch the bee visits
export const LY = -300;               // the cutaway lab sits under the park, inside its own backdrop
export const LAB = [0, 0];            // the giant stinger (x, z; at height LY)
export const SKIN = [40, 0];          // the skin diagram

// ---------- looks ----------
const SKIN_C = 0xf3c9a2;
export const KAI_LOOK = { roblox: true, tee: true, skin: SKIN_C, hair: 0x6b3f22, hairStyle: 'messy', shirt: 0xe8b23a, sleeve: 0x6f7d3c,
  pants: 0xc9b27c, shoes: 0x7a4a26, sole: 0x3a2414 };

// ---------- textures ----------
const gingham = () => canvasTex(256, 256, (g) => {
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, 256, 256);
  g.fillStyle = 'rgba(226,58,58,0.55)'; for (let k = 0; k < 8; k += 2) { g.fillRect(k * 32, 0, 32, 256); g.fillRect(0, k * 32, 256, 32); }
  g.fillStyle = 'rgba(200,30,40,0.5)'; for (let a = 0; a < 8; a += 2) for (let b = 0; b < 8; b += 2) g.fillRect(a * 32, b * 32, 32, 32);
}, { repeat: [3, 3] });
const decalTex = (jam) => canvasTex(512, 512, (g) => {
  g.clearRect(0, 0, 512, 512);
  // freckles across the cheeks and the nose
  g.fillStyle = 'rgba(176,104,60,0.75)';
  for (const [x, y, r] of [[110, 318, 7], [134, 304, 6], [148, 330, 6], [122, 340, 5], [96, 334, 5], [402, 318, 7], [378, 304, 6], [364, 330, 6], [390, 340, 5], [416, 334, 5], [238, 300, 4], [256, 292, 4], [274, 300, 4]]) {
    g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
  }
  if (jam) {   // a blob of strawberry jam on his cheek, by the mouth
    g.fillStyle = '#c8203f';
    g.beginPath(); g.ellipse(352, 404, 34, 22, -0.4, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.ellipse(380, 388, 16, 12, 0.3, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.ellipse(340, 428, 10, 14, 0.2, 0, Math.PI * 2); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.55)'; g.beginPath(); g.ellipse(344, 396, 10, 5, -0.4, 0, Math.PI * 2); g.fill();
  }
});
const wingTex = () => canvasTex(128, 256, (g) => {
  g.clearRect(0, 0, 128, 256);
  g.fillStyle = 'rgba(225,245,255,0.78)'; g.beginPath(); g.ellipse(64, 128, 58, 124, 0, 0, Math.PI * 2); g.fill();
  g.strokeStyle = 'rgba(90,130,170,0.85)'; g.lineWidth = 6; g.stroke();
  g.strokeStyle = 'rgba(120,160,200,0.6)'; g.lineWidth = 3;
  g.beginPath(); g.moveTo(64, 250); g.lineTo(64, 40); g.moveTo(64, 160); g.lineTo(26, 80); g.moveTo(64, 140); g.lineTo(100, 70); g.stroke();
  g.fillStyle = 'rgba(255,255,255,0.9)'; g.beginPath(); g.ellipse(44, 70, 10, 26, -0.3, 0, Math.PI * 2); g.fill();
});
const backdropTex = (top, bot) => canvasTex(64, 512, (g) => {
  const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, top); gr.addColorStop(1, bot); g.fillStyle = gr; g.fillRect(0, 0, 64, 512);
});
const dotsTex = () => canvasTex(256, 256, (g) => {
  g.clearRect(0, 0, 256, 256); g.fillStyle = 'rgba(255,255,255,0.22)';
  for (let y = 0; y < 256; y += 32) for (let x = (y / 32) % 2 ? 16 : 0; x < 256; x += 32) { g.beginPath(); g.arc(x + 8, y + 8, 5, 0, Math.PI * 2); g.fill(); }
}, { repeat: [10, 5] });
const heartTex = () => canvasTex(128, 128, (g) => {
  g.fillStyle = '#ff4f8b'; g.strokeStyle = '#1c1a24'; g.lineWidth = 8;
  g.beginPath(); g.moveTo(64, 110); g.bezierCurveTo(8, 70, 10, 18, 40, 18); g.bezierCurveTo(56, 18, 64, 32, 64, 40); g.bezierCurveTo(64, 32, 72, 18, 88, 18);
  g.bezierCurveTo(118, 18, 120, 70, 64, 110); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = 'rgba(255,255,255,0.8)'; g.beginPath(); g.ellipse(40, 42, 9, 13, -0.5, 0, Math.PI * 2); g.fill();
});
const bangTex = () => canvasTex(128, 128, (g) => {
  g.fillStyle = '#ffd23f'; g.strokeStyle = '#1c1a24'; g.lineWidth = 10; g.lineJoin = 'round';
  g.beginPath(); g.moveTo(48, 12); g.lineTo(80, 12); g.lineTo(72, 84); g.lineTo(56, 84); g.closePath(); g.fill(); g.stroke();
  g.beginPath(); g.arc(64, 106, 12, 0, Math.PI * 2); g.fill(); g.stroke();
});

// ---------- the bee's face ----------
const beeFaceCache = new Map();
function beeFace(expr) {
  if (beeFaceCache.has(expr)) return beeFaceCache.get(expr);
  let px = 0, py = 0;
  if (expr.includes('@')) { const [b, a] = expr.split('@'); [px, py] = a.split(',').map(Number); expr = b; }
  const t = canvasTex(256, 256, (g) => {
    g.clearRect(0, 0, 256, 256); g.lineCap = 'round'; g.lineJoin = 'round';
    const ink = '#1c1a24', L = 80, R = 176, Y = 112;
    const blush = () => { g.fillStyle = 'rgba(255,110,130,0.55)'; for (const x of [44, 212]) { g.beginPath(); g.ellipse(x, 168, 22, 14, 0, 0, Math.PI * 2); g.fill(); } };
    const shiny = (x, y, s = 1, ex = 0, ey = 0) => {   // big glossy black eyes, with highlights
      g.fillStyle = ink; g.beginPath(); g.ellipse(x, y, 38 * s, 46 * s, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#ffffff'; g.beginPath(); g.arc(x - 12 * s + ex, y - 16 * s + ey, 13 * s, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.arc(x + 12 * s + ex * 0.6, y + 14 * s + ey * 0.6, 6 * s, 0, Math.PI * 2); g.fill();
    };
    const brows = (kind) => {
      g.strokeStyle = '#3b2416'; g.lineWidth = 10;
      const b = { angry: [[-28, 48, 22, 64]], worried: [[-26, 66, 22, 50]], up: [[-26, 50, 22, 46]] }[kind];
      if (!b) return;
      for (const [x, s] of [[L, 1], [R, -1]]) { const [a0, y0, a1, y1] = b[0]; g.beginPath(); g.moveTo(x + a0 * s, y0); g.lineTo(x + a1 * s, y1); g.stroke(); }
    };
    const mouth = (kind) => {
      g.strokeStyle = ink; g.fillStyle = ink; g.lineWidth = 9; const my = 186;
      if (kind === 'smile') { g.beginPath(); g.arc(128, my - 26, 28, 0.2 * Math.PI, 0.8 * Math.PI); g.stroke(); }
      if (kind === 'grin') { g.fillStyle = '#5a1420'; g.beginPath(); g.moveTo(96, my - 12); g.quadraticCurveTo(128, my - 4, 160, my - 12); g.quadraticCurveTo(156, my + 26, 128, my + 26); g.quadraticCurveTo(100, my + 26, 96, my - 12); g.fill();
        g.fillStyle = '#ff7a8a'; g.beginPath(); g.ellipse(128, my + 16, 14, 7, 0, 0, Math.PI * 2); g.fill(); }
      if (kind === 'o') { g.beginPath(); g.ellipse(128, my, 12, 16, 0, 0, Math.PI * 2); g.fill(); }
      if (kind === 'tiny') { g.beginPath(); g.ellipse(128, my - 4, 7, 8, 0, 0, Math.PI * 2); g.fill(); }
      if (kind === 'frown') { g.beginPath(); g.arc(128, my + 18, 22, 1.2 * Math.PI, 1.8 * Math.PI); g.stroke(); }
      if (kind === 'wavy') { g.beginPath(); g.moveTo(104, my); for (let i = 0; i < 4; i++) g.quadraticCurveTo(110 + i * 12, my + (i % 2 ? 8 : -8), 116 + i * 12, my); g.stroke(); }
      if (kind === 'yell') { g.fillStyle = '#4a0f18'; g.beginPath(); g.ellipse(128, my + 4, 20, 24, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = '#ff7a8a'; g.beginPath(); g.ellipse(128, my + 18, 12, 7, 0, 0, Math.PI * 2); g.fill(); }
    };
    switch (expr) {
      case 'happy': blush(); shiny(L, Y, 1, px, py); shiny(R, Y, 1, px, py); mouth('smile'); break;
      case 'grin': blush(); shiny(L, Y); shiny(R, Y); brows('up'); mouth('grin'); break;
      case 'look': blush(); shiny(L, Y - 4, 1.12, 0, -8); shiny(R, Y - 4, 1.12, 0, -8); brows('worried'); mouth('tiny'); break;
      case 'shock':
        for (const x of [L, R]) { g.fillStyle = '#ffffff'; g.strokeStyle = ink; g.lineWidth = 8; g.beginPath(); g.ellipse(x, Y, 40, 48, 0, 0, Math.PI * 2); g.fill(); g.stroke();
          g.fillStyle = ink; g.beginPath(); g.arc(x, Y + 4, 13, 0, Math.PI * 2); g.fill(); }
        brows('up'); mouth('o'); break;
      case 'sad': shiny(L, Y + 6, 0.92); shiny(R, Y + 6, 0.92); brows('worried'); mouth('frown');
        g.fillStyle = 'rgba(90,180,255,0.95)'; g.beginPath(); g.moveTo(R + 22, Y + 40); g.quadraticCurveTo(R + 34, Y + 66, R + 22, Y + 74); g.quadraticCurveTo(R + 10, Y + 66, R + 22, Y + 40); g.fill(); break;
      case 'xx': g.strokeStyle = ink; g.lineWidth = 12;
        for (const x of [L, R]) { g.beginPath(); g.moveTo(x - 24, Y - 24); g.lineTo(x + 24, Y + 24); g.moveTo(x + 24, Y - 24); g.lineTo(x - 24, Y + 24); g.stroke(); }
        blush(); mouth('wavy'); break;
      case 'hearts': blush();
        for (const x of [L, R]) { g.save(); g.translate(x, Y); g.scale(1.25, 1.25); g.fillStyle = '#ff3d7f'; g.strokeStyle = ink; g.lineWidth = 6;
          g.beginPath(); g.moveTo(0, 34); g.bezierCurveTo(-40, 6, -36, -30, -16, -30); g.bezierCurveTo(-6, -30, 0, -22, 0, -14); g.bezierCurveTo(0, -22, 6, -30, 16, -30); g.bezierCurveTo(36, -30, 40, 6, 0, 34); g.closePath(); g.fill(); g.stroke();
          g.fillStyle = 'rgba(255,255,255,0.85)'; g.beginPath(); g.ellipse(-14, -14, 6, 9, -0.5, 0, Math.PI * 2); g.fill(); g.restore(); }
        mouth('grin'); break;
      case 'angry': shiny(L, Y + 8, 0.9); shiny(R, Y + 8, 0.9);
        g.fillStyle = '#ffd447'; for (const [x, s] of [[L, 1], [R, -1]]) { g.beginPath(); g.moveTo(x - 50 * s, Y - 60); g.lineTo(x + 46 * s, Y - 60); g.lineTo(x + 46 * s, Y - 4); g.lineTo(x - 50 * s, Y - 40); g.closePath(); g.fill(); }
        brows('angry'); mouth('frown'); break;
      case 'alert': shiny(L, Y + 6, 0.95); shiny(R, Y + 6, 0.95);
        g.fillStyle = '#ffd447'; for (const [x, s] of [[L, 1], [R, -1]]) { g.beginPath(); g.moveTo(x - 50 * s, Y - 60); g.lineTo(x + 46 * s, Y - 60); g.lineTo(x + 46 * s, Y - 14); g.lineTo(x - 50 * s, Y - 44); g.closePath(); g.fill(); }
        brows('angry'); mouth('yell'); break;
      case 'sniff': blush(); g.strokeStyle = ink; g.lineWidth = 10;
        for (const x of [L, R]) { g.beginPath(); g.arc(x, Y + 14, 26, 1.15 * Math.PI, 1.85 * Math.PI); g.stroke(); }
        mouth('o'); break;
      case 'calm': blush(); g.strokeStyle = ink; g.lineWidth = 10;
        for (const x of [L, R]) { g.beginPath(); g.arc(x, Y + 14, 26, 1.15 * Math.PI, 1.85 * Math.PI); g.stroke(); }
        mouth('smile'); break;
      case 'worried': shiny(L, Y, 0.95, px, py); shiny(R, Y, 0.95, px, py); brows('worried'); mouth('wavy'); break;
      default: shiny(L, Y); shiny(R, Y); mouth('smile');
    }
  });
  beeFaceCache.set(expr, t);
  return t;
}

// ---------- the honeybee ----------
// root: placed in the world; body: bob; head: turns; wings flap; legs walk. Faces +z, up +y. About 0.62 long at s = 1.
export class Bee {
  constructor(parent, s = 1) {
    this.root = new THREE.Group(); parent.add(this.root);
    this.s = s; this.root.scale.setScalar(0.38 * s);
    const b = (this.body = new THREE.Group()); this.root.add(b);
    const Y = 0xffc21a, Yl = 0xffd447, BK = 0x2a2226;
    box(b, 0.62, 0.56, 0.74, Y, 0, 0, -0.42, { r: 0.24 });                       // abdomen
    for (const z of [-0.3, -0.56]) box(b, 0.65, 0.59, 0.13, BK, 0, 0, z, { r: 0.08 });   // stripes
    box(b, 0.36, 0.32, 0.12, BK, 0, 0, -0.8, { r: 0.1 });                          // the dark tail end
    this.sting = new THREE.Mesh(geo('stingC', () => new THREE.ConeGeometry(0.06, 0.24, 8)), mat(0x4a4048, { roughness: 0.5 }));
    this.sting.rotation.x = -Math.PI / 2; this.sting.position.set(0, -0.02, -0.96); b.add(this.sting);
    box(b, 0.5, 0.48, 0.38, 0xffb01a, 0, 0.02, 0.06, { r: 0.18 });               // fuzzy thorax
    for (const [x, y, z] of [[0.18, 0.2, 0.12], [-0.16, 0.22, 0.02], [0.02, 0.25, -0.06], [0.22, 0.05, 0.22], [-0.24, 0.06, 0.18]]) {
      const f = new THREE.Mesh(geo('fuzz', () => new THREE.SphereGeometry(0.1, 10, 8)), mat(0xffd76a, { roughness: 1 })); f.position.set(x, y, z); b.add(f);
    }
    // head (pivot at the neck)
    const h = (this.head = new THREE.Group()); h.position.set(0, 0.06, 0.24); b.add(h);
    box(h, 0.56, 0.52, 0.44, Yl, 0, 0.04, 0.2, { r: 0.18 });
    this.faceMat = new THREE.MeshStandardMaterial({ map: beeFace('happy'), transparent: true, alphaTest: 0.3, roughness: 0.45 });
    const face = new THREE.Mesh(new THREE.PlaneGeometry(0.54, 0.5), this.faceMat); face.position.set(0, 0.04, 0.425); h.add(face);
    this._face = 'happy';
    for (const sx of [-1, 1]) {
      const a = new THREE.Group(); a.position.set(sx * 0.13, 0.28, 0.3); a.rotation.set(-0.5, 0, -sx * 0.45); h.add(a);
      const st = new THREE.Mesh(geo('ant', () => new THREE.CylinderGeometry(0.022, 0.022, 0.34, 5)), mat(BK)); st.position.y = 0.17; a.add(st);
      const tip = new THREE.Mesh(geo('antTip', () => new THREE.SphereGeometry(0.06, 8, 6)), mat(BK)); tip.position.y = 0.36; a.add(tip);
    }
    // wings (pivot on the thorax top)
    const wm = new THREE.MeshStandardMaterial({ map: wingTex(), transparent: true, side: THREE.DoubleSide, depthWrite: false, roughness: 0.2, emissive: 0x9fd8ff, emissiveIntensity: 0.25 });
    this.wings = [-1, 1].map((sx) => {
      const p = new THREE.Group(); p.position.set(sx * 0.1, 0.26, 0.02); b.add(p);
      const w = new THREE.Mesh(geo('wingP', () => new THREE.PlaneGeometry(0.34, 0.68)), wm);
      w.rotation.x = -Math.PI / 2; w.position.set(sx * 0.2, 0.02, -0.26); w.rotation.z = sx * 0.5; p.add(w);
      w.renderOrder = 5; return p;
    });
    this.wingMat = wm;
    // six little legs
    this.legs = [];
    for (const z of [0.16, 0.0, -0.18]) for (const sx of [-1, 1]) {
      const p = new THREE.Group(); p.position.set(sx * 0.16, -0.22, z); b.add(p);
      const l = box(p, 0.06, 0.24, 0.06, BK, sx * 0.04, -0.1, 0, { r: 0.02 }); l.rotation.z = sx * 0.35;
      this.legs.push(p);
    }
    this.halo = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.045, 8, 24), new THREE.MeshStandardMaterial({ color: 0xffe066, emissive: 0xffd23f, emissiveIntensity: 1.4, roughness: 0.3 }));
    this.halo.rotation.x = Math.PI / 2; this.halo.position.set(0, 0.62, 0.22); h.add(this.halo); this.halo.visible = false;
    this.root.traverse((m) => { if (m.isMesh && m.material !== wm) { m.castShadow = true; m.receiveShadow = false; } });
    this.root.visible = false;
  }
  setFace(e) { if (this._face !== e) { this.faceMat.map = beeFace(e); this.faceMat.needsUpdate = true; this._face = e; } }
  // flap: 0 still (folded back), 1 flying; walk: a phase (null = standing); head: [x, y]
  pose(T, { flap = 0, walk = null, head = [0, 0], bob = 0, roll = 0, folded = 0.35 } = {}) {
    this.root.visible = true;
    const fl = flap > 0 ? (0.55 + 0.5 * Math.sin(T * 2 * Math.PI * 13.3)) * flap : 0;
    this.wings.forEach((p, i) => { const sx = i ? 1 : -1; p.rotation.set(0, -sx * folded * (1 - flap), sx * (0.15 + fl * 1.1)); });
    this.wingMat.opacity = flap > 0 ? 0.75 : 1;
    this.legs.forEach((p, i) => { const ph = walk === null ? 0 : Math.sin(walk + (i % 2) * Math.PI + Math.floor(i / 2) * 2.1); p.rotation.set(ph * 0.5, 0, 0); });
    this.head.rotation.set(head[0], head[1], 0);
    this.body.position.y = bob; this.body.rotation.z = roll;
    return this;
  }
  at(p, ry = 0, rx = 0) { this.root.position.set(p[0], p[1], p[2]); this.root.rotation.set(rx, ry, 0, 'YXZ'); return this; }
}

// ---------- props ----------
function sandwich() {
  // a triangle jam sandwich with one bite out of it
  const g = new THREE.Group();
  const sh = new THREE.Shape();
  sh.moveTo(-0.6, -0.5); sh.lineTo(0.6, -0.5); sh.lineTo(0.0, 0.62); sh.lineTo(-0.15, 0.33);
  sh.absarc(-0.3, 0.06, 0.2, Math.PI * 0.4, Math.PI * 1.45, true);
  sh.closePath();
  const ex = (d) => new THREE.ExtrudeGeometry(sh, { depth: d, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2 });
  const bread = [mat(0xf6dfa8, { roughness: 0.9 }), mat(0xc98d45, { roughness: 0.9 })], jam = mat(0xd0213f, { roughness: 0.3 });
  const b1 = new THREE.Mesh(ex(0.12), bread); b1.position.z = -0.2; g.add(b1);
  const j = new THREE.Mesh(ex(0.07), jam); j.position.z = -0.06; j.scale.set(1.03, 1.03, 1); g.add(j);
  const b2 = new THREE.Mesh(ex(0.12), bread); b2.position.z = 0.05; g.add(b2);
  // a jam drip
  const dr = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), jam); dr.position.set(0.25, -0.53, 0.0); dr.scale.set(1, 1.5, 1); g.add(dr);
  g.traverse((m) => { if (m.isMesh) m.castShadow = true; });
  return g;
}
function basket(p, x, z, ry = 0) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; p.add(g);
  const wick = mat(0xc98d45, { roughness: 0.95 }), dark = mat(0x9a6430, { roughness: 0.95 });
  box(g, 3.0, 1.8, 2.0, 0, 0, 0.9, 0, { r: 0.12, material: wick });
  for (let k = 0; k < 4; k++) box(g, 3.04, 0.1, 2.04, 0, 0, 0.35 + k * 0.42, 0, { r: 0.04, material: dark });
  box(g, 3.1, 0.25, 2.1, 0, 0, 1.82, 0, { r: 0.08, material: dark });
  const hd = new THREE.Mesh(new THREE.TorusGeometry(1.1, 0.1, 6, 20, Math.PI), dark); hd.position.y = 1.9; g.add(hd);
  box(g, 2.6, 0.06, 1.0, 0xe23a3a, 0, 1.95, 0.55, { r: 0.02 });   // a red napkin peeking out
  g.traverse((m) => { if (m.isMesh) m.castShadow = true; });
  return g;
}
export function bigFlower(p, x, z, h = 2.6, color = 0xff6fa8, s = 1, tilt = 0.35) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); p.add(g);
  const stem = new THREE.Mesh(geo('stem', () => new THREE.CylinderGeometry(0.07, 0.09, 1, 6)), mat(0x3f9b3c)); stem.scale.y = h; stem.position.y = h / 2; g.add(stem);
  for (const sx of [-1, 1]) { const l = new THREE.Mesh(geo('leafF', () => new THREE.SphereGeometry(0.4, 8, 6)), mat(0x4fae45, { flatShading: true })); l.scale.set(1, 0.18, 0.45); l.position.set(sx * 0.35, h * (sx > 0 ? 0.35 : 0.5), 0); l.rotation.z = sx * 0.5; g.add(l); }
  const head = new THREE.Group(); head.position.y = h; head.rotation.x = tilt; g.add(head);
  for (let k = 0; k < 7; k++) {
    const a = k / 7 * Math.PI * 2;
    const pt = new THREE.Mesh(geo('petal', () => new THREE.SphereGeometry(0.42, 10, 8)), mat(color, { roughness: 0.5 }));
    pt.scale.set(0.62, 0.16, 1); pt.position.set(Math.sin(a) * 0.46, 0, Math.cos(a) * 0.46); pt.rotation.y = a; head.add(pt);
  }
  const c = new THREE.Mesh(geo('fcen', () => new THREE.CylinderGeometry(0.3, 0.3, 0.16, 14)), mat(0xffc21a, { roughness: 0.8 })); c.position.y = 0.06; head.add(c);
  g.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
  g.userData.top = () => { g.updateMatrixWorld(true); return head.localToWorld(new THREE.Vector3(0, 0.16, 0)); };
  return g;
}
function hive(p) {
  const g = new THREE.Group(); g.position.set(...HIVE); p.add(g);
  const hon = mat(0xe8a238, { roughness: 0.75 }), dark = mat(0xb87422, { roughness: 0.8 });
  const rings = [[0.7, 1.4], [1.25, 0.95], [1.55, 0.45], [1.6, -0.1], [1.45, -0.65], [1.05, -1.15], [0.55, -1.55]];
  for (const [r, y] of rings) {
    const t = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 10), hon); t.scale.set(1, 0.42, 1); t.position.y = y; g.add(t);
    const gr = new THREE.Mesh(new THREE.TorusGeometry(r * 0.97, 0.07, 6, 24), dark); gr.rotation.x = Math.PI / 2; gr.position.y = y - 0.24; g.add(gr);
  }
  const hole = new THREE.Mesh(new THREE.CircleGeometry(0.42, 20), mat(0x3a2410, { roughness: 1 })); hole.position.set(0, -0.35, 1.58); g.add(hole);
  box(g, 0.3, 1.4, 0.3, 0x7a5236, 0, 2.2, 0, { r: 0.06 });
  g.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
  return g;
}

// ---------- the park ----------
export function makePark() {
  const scene = new THREE.Scene();
  const S = { scene, chars: {} };
  Object.assign(S, K.daylight(scene, { top: 0x3c8ee6, bottom: 0xd6f0ff, fog: 0xd2ecfb, shadow: 30, sun: 3.1, hemi: 1.3 }));
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000), new THREE.MeshStandardMaterial({ map: K.grassTex(), color: 0xc8f0a0, roughness: 0.95 }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  K.mountains(scene, { r0: 900, r1: 1150, n: 26 });
  // background trees in a ring, and a few close ones
  const fr = rng(17), spots = [];
  for (let k = 0; k < 160; k++) { const a = fr() * Math.PI * 2, d = 45 + fr() * 260; spots.push([Math.cos(a) * d, Math.sin(a) * d, 0.9 + fr() * 0.7]); }
  K.forest(scene, spots, { seed: 5 });
  // the big tree with the hive
  S.tree = K.leafyTree(scene, TREE[0], TREE[1], 1.25, 4);
  box(scene, 7.5, 0.8, 0.8, 0x7a5236, (TREE[0] + HIVE[0]) / 2 + 1.0, 9.0, HIVE[2], { r: 0.2 });   // the branch the hive hangs from
  S.hive = hive(scene);
  K.leafyTree(scene, 16, -16, 1.1, 7);
  K.leafyTree(scene, -26, 6, 1.0, 2, 'blossom');
  K.leafyTree(scene, 22, 8, 0.95, 9);
  for (const [x, z, s, c] of [[-8, -4, 1.0, 0xff5c8a], [10, -7, 1.2, 0xffffff], [-14, 3, 0.9, 0xffd34d], [14, 2, 1.0, 0xb68cf0], [-4, -9, 0.8, null], [5, -11, 1.1, 0xff5c8a]])
    K.bush(scene, x, z, s, 0x4fae45, c);
  K.flowerBed(scene, -6.5, 5.5, 3.2, 1.6); K.flowerBed(scene, 11, -3.5, 3.6, 1.8, [0xffd34d, 0xff8a3d, 0xffffff]);
  // little grass tufts and daisies over the lawn
  const tr = rng(9);
  for (let k = 0; k < 140; k++) {
    const x = (tr() - 0.5) * 60, z = (tr() - 0.5) * 50 + 2; if (Math.abs(x) < 5.5 && Math.abs(z) < 4.5) continue;
    const m = new THREE.Mesh(geo('daisy', () => new THREE.SphereGeometry(0.13, 6, 4)), mat(k % 3 ? 0xffffff : 0xffd34d, { roughness: 0.6 }));
    m.position.set(x, 0.12, z); m.scale.set(1, 0.5, 1); scene.add(m);
  }
  // the picnic: blanket, basket, a plate, a juice box, an apple
  const bl = new THREE.Mesh(new THREE.PlaneGeometry(10, 8), new THREE.MeshStandardMaterial({ map: gingham(), roughness: 0.9 }));
  bl.rotation.x = -Math.PI / 2; bl.position.set(KAI[0], 0.04, KAI[1] + 1.2); bl.receiveShadow = true; scene.add(bl);
  basket(scene, KAI[0] - 3.6, KAI[1] - 1.2, 0.3);
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.8, 0.1, 24), mat(0xffffff, { roughness: 0.4 })); plate.position.set(KAI[0] + 2.6, 0.1, KAI[1] + 2.6); plate.receiveShadow = true; scene.add(plate);
  S.plateTop = [KAI[0] + 2.6, 0.16, KAI[1] + 2.6];
  { const jb = new THREE.Group(); jb.position.set(KAI[0] + 3.8, 0, KAI[1] + 0.6); scene.add(jb); box(jb, 0.6, 1.0, 0.4, 0x3ecf8e, 0, 0.5, 0, { r: 0.05 }); box(jb, 0.06, 0.5, 0.06, 0xffffff, 0.15, 1.2, 0, { r: 0.02 }); }
  { const ap = new THREE.Mesh(new THREE.SphereGeometry(0.35, 12, 10), mat(0xd9303d, { roughness: 0.35 })); ap.position.set(KAI[0] + 2.0, 0.38, KAI[1] + 3.9); ap.castShadow = true; scene.add(ap); }
  // the flower patch the bee visits (big cartoon flowers)
  S.flowers = [[0, 0, 2.6, 0xff6fa8], [1.6, -0.9, 3.1, 0xb68cf0], [-1.4, -0.7, 2.2, 0xffffff], [2.9, 0.6, 2.4, 0xff8a3d], [-2.6, 0.5, 2.9, 0xff6fa8], [0.6, 1.4, 1.8, 0xffd34d]]
    .map(([dx, dz, h, c], i) => bigFlower(scene, FLOW[0] + dx, FLOW[1] + dz, h, c, 1, 0.3 + (i % 3) * 0.12));

  // ---------- Kai ----------
  const mk = (k, look) => { const c = new Character(look); c.root.visible = false; scene.add(c.root); S.chars[k] = c; return c; };
  const dressKai = (c, jam = true) => {
    const O = 0x6f7d3c, Od = 0x5a6630, T = c.torso;
    // the open short-sleeved shirt: back, two front panels with a placket edge, a collar, a chest pocket
    box(T, 2.08, 2.04, 0.5, O, 0, 1.0, -0.28, { r: 0.05 });
    for (const sx of [-1, 1]) {
      box(T, 0.62, 2.04, 1.08, O, sx * 0.73, 1.0, 0, { r: 0.05 });
      box(T, 0.08, 2.0, 0.04, Od, sx * 0.43, 1.0, 0.545, { r: 0.01 });
      const col = box(T, 0.5, 0.18, 0.5, Od, sx * 0.42, 1.96, 0.36, { r: 0.04 }); col.rotation.set(0.3, 0, sx * 0.5);
    }
    box(T, 0.42, 0.42, 0.06, Od, -0.72, 1.38, 0.56, { r: 0.03 });
    box(T, 0.44, 0.1, 0.07, O, -0.72, 1.6, 0.57, { r: 0.02 });
    box(T, 2.06, 0.26, 1.06, 0xc9b27c, 0, 0.12, 0, { r: 0.04 });     // the shorts' waistband
    box(T, 2.08, 0.08, 1.08, 0x6b4a2a, 0, 0.2, 0, { r: 0.02 });      // a belt
    // the red backpack and its straps
    box(T, 1.6, 1.7, 0.7, 0xd9303d, 0, 1.05, -0.88, { r: 0.18 });
    box(T, 1.3, 0.7, 0.3, 0xb8252f, 0, 0.62, -1.3, { r: 0.12 });
    box(T, 1.64, 0.35, 0.74, 0xb8252f, 0, 1.78, -0.88, { r: 0.12 });
    for (const sx of [-1, 1]) { box(T, 0.22, 2.0, 0.07, 0xd9303d, sx * 0.62, 1.0, 0.59, { r: 0.03 }); box(T, 0.22, 0.4, 1.3, 0xd9303d, sx * 0.62, 1.98, -0.1, { r: 0.05 }); }
    // the olive sleeve hems
    for (const sh of [c.shL, c.shR]) box(sh, 1.04, 0.12, 1.04, Od, 0, -0.56, 0, { r: 0.03 });
    // khaki cargo shorts, bare knees, grey socks, brown hiking boots
    for (const [hip, sx] of [[c.hipL, -1], [c.hipR, 1]]) {
      hip.children[0].visible = false;
      box(hip, 1.0, 0.95, 1.0, 0xc9b27c, 0, -0.45, 0, { r: 0.08 });
      box(hip, 0.12, 0.42, 0.5, 0xb39a62, sx * 0.52, -0.55, 0.05, { r: 0.03 });
      box(hip, 0.92, 0.5, 0.92, SKIN_C, 0, -1.15, 0, { r: 0.08 });
      box(hip, 0.96, 0.26, 0.96, 0xa8adb6, 0, -1.43, 0, { r: 0.05 });
      box(hip, 1.0, 0.3, 1.04, 0x7a4a26, 0, -1.58, 0.02, { r: 0.08 });
      box(hip, 0.5, 0.06, 0.06, 0xe8d2a0, 0, -1.55, 0.55, { r: 0.02 });
    }
    // two extra tufts sticking up (tousled)
    const hc = c.o.hair;
    for (const [x, z, rz, rx] of [[0.25, 0.25, -0.5, 0.3], [-0.12, -0.32, 0.35, -0.3]]) { const m = box(c.head, 0.32, 0.42, 0.3, hc, x, 1.68, z, { r: 0.08 }); m.rotation.set(rx, 0.2, rz); }
    // freckles and the jam (a decal in front of the face)
    const dm = new THREE.MeshStandardMaterial({ map: decalTex(jam), transparent: true, alphaTest: 0.2, roughness: 0.5, polygonOffset: true, polygonOffsetFactor: -2 });
    const d = new THREE.Mesh(new THREE.PlaneGeometry(1.16, 1.12), dm); d.position.set(0, 0.62, 0.616); c.head.add(d);
    c.root.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
    // the sandwich in his right hand
    c.sandwich = sandwich(); c.sandwich.position.set(0, -2.2, 0.2); c.sandwich.scale.setScalar(0.62); c.shR.add(c.sandwich); c.sandwich.visible = false;
    return c;
  };
  S.kai = dressKai(mk('kai', KAI_LOOK));
  S.kaiB = dressKai(mk('kaiB', KAI_LOOK));   // the second Kai for the A/B split
  S.looseSandwich = sandwich(); scene.add(S.looseSandwich); S.looseSandwich.visible = false;

  // ---------- bees ----------
  S.bee = new Bee(scene, 1);
  S.beeB = new Bee(scene, 1);
  S.swarm = [];
  const sr = rng(41);
  const PROF = [[1.4, 0.7], [0.95, 1.25], [0.45, 1.55], [-0.1, 1.6], [-0.65, 1.45], [-1.15, 1.05], [-1.55, 0.55]];
  const profR = (y) => { for (let i = 0; i + 1 < PROF.length; i++) { const [y0, r0] = PROF[i], [y1, r1] = PROF[i + 1]; if (y <= y0 && y >= y1) return lerp(r0, r1, (y0 - y) / (y0 - y1)); } return 0.6; };
  for (let k = 0; k < 16; k++) {
    const b = new Bee(scene, 0.85 + sr() * 0.3);
    // spots on the front of the hive, facing out
    const a = -1.5 + (k % 6) * 0.6 + sr() * 0.2 + (Math.floor(k / 6) % 2) * 0.3, dy = 1.0 - Math.floor(k / 6) * 0.95 - (k % 2) * 0.3 + sr() * 0.1, r = profR(dy) + 0.12;
    b.home = [HIVE[0] + Math.sin(a) * r, HIVE[1] + dy, HIVE[2] + Math.cos(a) * r]; b.ry0 = a + (sr() - 0.5) * 0.6; b.ph = sr() * 6;
    S.swarm.push(b);
  }
  S.flyers = Array.from({ length: 6 }, () => new Bee(scene, 0.9));

  // ---------- effects ----------
  // the banana smell: puffs and a banana in the cloud
  const pm = new THREE.MeshStandardMaterial({ color: 0xffe866, roughness: 1, transparent: true, opacity: 0.75, flatShading: true, emissive: 0xffd23f, emissiveIntensity: 0.25, depthWrite: false });
  S.puffs = Array.from({ length: 16 }, () => { const m = new THREE.Mesh(geo('puffI', () => new THREE.IcosahedronGeometry(1, 1)), pm.clone()); m.visible = false; m.renderOrder = 4; scene.add(m); return m; });
  const pr = rng(66), pbase = S.puffs.map(() => [pr(), pr(), pr(), pr()]);
  // p: where it comes from; dir: drift direction; k: 0..1 how far it has spread; size
  S.smell = (p, dir, k, T, size = 1) => {
    S.puffs.forEach((m, i) => {
      const [a, b, c, d] = pbase[i]; const kk = clamp(k * 1.25 - a * 0.25);
      m.visible = kk > 0.01; if (!m.visible) return;
      const sp = (0.4 + kk * 2.2) * size;
      m.position.set(p[0] + dir[0] * kk * 2.2 * size + (b - 0.5) * sp * 1.4, p[1] + dir[1] * kk * 2.2 * size + (c - 0.5) * sp * 0.9 + Math.sin(T * 1.5 + i) * 0.05 * size,
        p[2] + dir[2] * kk * 2.2 * size + (d - 0.5) * sp * 1.2);
      m.scale.setScalar((0.18 + 0.4 * kk + 0.12 * a) * size * (1 + 0.05 * Math.sin(T * 3 + i)));
      m.rotation.set(T * 0.3 + i, T * 0.2 + i * 2, 0);
      m.material.opacity = 0.78 * Math.min(1, kk * 4);
    });
  };
  // a cartoon banana
  {
    const g = new THREE.Group();
    const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(-0.9, 0.35, 0), new THREE.Vector3(0, -0.55, 0), new THREE.Vector3(0.9, 0.35, 0));
    const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 20, 0.26, 10, false), mat(0xffd93a, { roughness: 0.5 })); g.add(tube);
    for (const [x, y] of [[-0.9, 0.35], [0.9, 0.35]]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 6), mat(0x6b4a2a)); e.position.set(x * 1.03, y + 0.04, 0); g.add(e); }
    const st = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.1, 0.35, 6), mat(0x8a6a2a)); st.position.set(-1.0, 0.55, 0); st.rotation.z = 0.6; g.add(st);
    g.visible = false; scene.add(g); S.banana = g;
  }
  // the giant hand (a dark silhouette) that swats in from the side
  {
    const g = new THREE.Group(); const hm = new THREE.MeshBasicMaterial({ color: 0x1c2140, transparent: true, opacity: 0.94 });
    box(g, 3.2, 3.4, 0.7, 0, 0, 0, 0, { r: 0.4, material: hm, cast: false });
    for (let k = 0; k < 4; k++) box(g, 0.68, 2.6 - Math.abs(k - 1.5) * 0.35, 0.62, 0, -1.08 + k * 0.72, 2.7 - Math.abs(k - 1.5) * 0.18, 0, { r: 0.3, material: hm, cast: false });
    const th = box(g, 0.75, 2.0, 0.62, 0, 1.95, 0.6, 0.1, { r: 0.3, material: hm, cast: false }); th.rotation.z = -0.9;
    g.visible = false; scene.add(g); S.hand = g;
  }
  // hearts that float up (the jam sandwich), and "!" marks over the alarmed bees
  const hmat = new THREE.SpriteMaterial({ map: heartTex(), transparent: true, depthWrite: false });
  S.hearts = Array.from({ length: 6 }, () => { const s = new THREE.Sprite(hmat.clone()); s.visible = false; s.renderOrder = 6; scene.add(s); return s; });
  S.heartsAt = (p, T, k, size = 0.35) => S.hearts.forEach((s, i) => {
    const f = (T * 0.55 + i / 6) % 1; s.visible = k > 0.01;
    if (!s.visible) return;
    s.position.set(p[0] + Math.sin(i * 2.3 + T * 2) * 0.35 * size / 0.35, p[1] + f * 1.4 * size / 0.35, p[2] + Math.cos(i * 1.7) * 0.2);
    s.scale.setScalar(size * (0.6 + 0.6 * Math.sin(Math.PI * f))); s.material.opacity = k * Math.sin(Math.PI * f);
  });
  const bmat = new THREE.SpriteMaterial({ map: bangTex(), transparent: true, depthWrite: false });
  S.bangs = S.swarm.map(() => { const s = new THREE.Sprite(bmat); s.visible = false; s.renderOrder = 6; scene.add(s); return s; });
  // a soft glow behind calm Kai, and a sparkle
  S.calmGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowSprite(), color: 0x9fe0ff, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
  S.calmGlow.visible = false; scene.add(S.calmGlow);
  S.burst = K.sparkle(scene, 0xfff1b0);

  // ---------- the cutaway lab: a giant stinger, and a slice of skin ----------
  {
    const [lx, lz] = LAB;
    const bd = new THREE.Mesh(new THREE.SphereGeometry(70, 32, 16), new THREE.MeshBasicMaterial({ map: backdropTex('#7fd0ff', '#d8f4ff'), side: THREE.BackSide, fog: false }));
    bd.position.set(lx + 20, LY + 10, lz); scene.add(bd);
    const dots = new THREE.Mesh(new THREE.SphereGeometry(69, 32, 16), new THREE.MeshBasicMaterial({ map: dotsTex(), side: THREE.BackSide, transparent: true, fog: false, depthWrite: false }));
    dots.position.copy(bd.position); scene.add(dots);
    const floor = new THREE.Mesh(new THREE.CircleGeometry(60, 40), new THREE.MeshStandardMaterial({ color: 0xbfe6ff, roughness: 0.9 }));
    floor.rotation.x = -Math.PI / 2; floor.position.set(lx + 20, LY + 0.05, lz); floor.receiveShadow = true; scene.add(floor);
    // the giant stinger: the bee's striped back end and a long spike with barbs along both edges
    const st = new THREE.Group(); st.position.set(lx, LY + 6, lz); scene.add(st); S.stinger = st;
    const end = new THREE.Group(); st.add(end);
    box(end, 4.2, 3.8, 3.0, 0xffc21a, -2.6, 0, 0, { r: 1.2 });
    box(end, 0.7, 3.95, 3.1, 0x2a2226, -3.2, 0, 0, { r: 0.4 });
    box(end, 0.9, 2.4, 2.0, 0x2a2226, -0.6, 0, 0, { r: 0.6 });
    const spikeM = mat(0x4a4250, { roughness: 0.4, metalness: 0.1 });
    const spike = new THREE.Mesh(new THREE.ConeGeometry(0.55, 7.5, 12), spikeM); spike.rotation.z = -Math.PI / 2; spike.position.set(3.6, 0, 0); st.add(spike);
    S.barbM = new THREE.MeshStandardMaterial({ color: 0x5a5262, roughness: 0.4, emissive: 0xff6a3a, emissiveIntensity: 0 });
    S.barbs = [];
    for (let k = 0; k < 6; k++) for (const sy of [-1, 1]) {
      const x = 1.2 + k * 0.95, r = 0.55 * (1 - (x - (-0.15)) / 7.5);
      const b = new THREE.Mesh(geo('barb', () => { const g2 = new THREE.ConeGeometry(0.16, 0.7, 4); g2.translate(0, 0.35, 0); return g2; }), S.barbM);
      b.position.set(x, sy * (r + 0.02), 0); b.rotation.z = sy > 0 ? 1.05 : 2.09; st.add(b); S.barbs.push(b);
    }
    st.traverse((m) => { if (m.isMesh) m.castShadow = true; });
    // the skin slice: three soft layers, the stinger stuck in it
    const [sx, sz] = SKIN;
    const sk = new THREE.Group(); sk.position.set(sx, LY, sz); scene.add(sk); S.skin = sk;
    box(sk, 16, 2.0, 7, 0xffd2b4, 0, 5.0, 0, { r: 0.5 });
    box(sk, 16, 2.4, 7, 0xffb7a4, 0, 2.9, 0, { r: 0.3 });
    box(sk, 16, 1.8, 7, 0xf59fa0, 0, 0.9, 0, { r: 0.3 });
    for (let k = 0; k < 7; k++) { const c = new THREE.Mesh(geo('cell', () => new THREE.SphereGeometry(0.35, 10, 8)), mat(0xffe4d2, { roughness: 0.8 })); c.position.set(-6.5 + k * 2.1, 5.0 + (k % 2) * 0.3, 3.55); c.scale.set(1.4, 0.8, 0.2); sk.add(c); }
    const st2 = new THREE.Group(); sk.add(st2); S.stuck = st2;
    const sp2 = new THREE.Mesh(new THREE.ConeGeometry(0.42, 6.4, 12), spikeM); sp2.position.set(0, 0, 0); st2.add(sp2);
    for (let k = 0; k < 5; k++) for (const s2 of [-1, 1]) {
      const y = -1.6 + k * 0.85, r = 0.42 * (0.5 - y / 6.4);
      const b = new THREE.Mesh(geo('barb'), S.barbM); b.scale.setScalar(0.85); b.position.set(s2 * (r + 0.02), y, 0); b.rotation.z = s2 > 0 ? -2.62 : 2.62; st2.add(b);
    }
    st2.rotation.z = Math.PI + 0.32; st2.position.set(0, 5.9, 3.6);
    // the bee's back end above the skin (she's still attached, looking sad)
    S.stuckEnd = new THREE.Group(); sk.add(S.stuckEnd);
    box(S.stuckEnd, 3.4, 3.0, 2.6, 0xffc21a, 0, 0, 0, { r: 1.0 }); box(S.stuckEnd, 0.6, 3.1, 2.7, 0x2a2226, -0.5, 0, 0, { r: 0.3 });
    S.stuckEnd.position.set(-1.6, 10.6, 3.2); S.stuckEnd.rotation.z = 0.32 + Math.PI / 2;
    sk.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
  }

  // ---------- the A/B split: each Kai (and his bee) is cut at the middle of the frame ----------
  scene.onBeforeRender = (r) => { r.localClippingEnabled = true; };
  S.clipA = new THREE.Plane(new THREE.Vector3(-1, 0, 0), 1e6); S.clipB = new THREE.Plane(new THREE.Vector3(1, 0, 0), 1e6);
  const clipOwn = (obj, plane, owner) => {
    const map = new Map();
    const one = (mm) => { if (!map.has(mm)) { const c = mm.clone(); c.clippingPlanes = [plane]; c.clipShadows = true; map.set(mm, c); } return map.get(mm); };
    obj.traverse((m) => { if (!m.isMesh) return; m.material = Array.isArray(m.material) ? m.material.map(one) : one(m.material); });
    if (owner.faceMat) owner.faceMat = map.get(owner.faceMat) || owner.faceMat;
    if (owner.wingMat) owner.wingMat = map.get(owner.wingMat) || owner.wingMat;
  };
  clipOwn(S.kai.root, S.clipA, S.kai); clipOwn(S.bee.root, S.clipA, S.bee);
  clipOwn(S.kaiB.root, S.clipB, S.kaiB); clipOwn(S.beeB.root, S.clipB, S.beeB);
  S.split = (x) => { if (x === null) { S.clipA.constant = 1e6; S.clipB.constant = 1e6; } else { S.clipA.constant = x; S.clipB.constant = -x; } };

  // ---------- helpers ----------
  const V0 = new THREE.Vector3(), Q0 = new THREE.Quaternion(), Q1 = new THREE.Quaternion(), M0 = new THREE.Matrix4();
  S.put = (c, x, z, ry, pose = {}, face = 'neutral', y = 0) => { c.root.visible = true; c.at(x, y, z, ry); c.pose(pose); if (face) c.setFace(face); return c; };
  S.headPos = (c, up = 0.62) => { c.root.updateMatrixWorld(true); return c.head.localToWorld(V0.set(0, up, 0.3)).clone(); };
  S.handPos = (c, side = 'R', off = 2.1) => { c.root.updateMatrixWorld(true); return (side === 'R' ? c.shR : c.shL).localToWorld(V0.set(0, -off, 0.3)).clone(); };
  // a spot on top of a forearm (along: 0 at the wrist .. 1 near the elbow) and the bee's pose there (walking toward the shoulder)
  const BASIS = new THREE.Matrix4().makeBasis(new THREE.Vector3(-1, 0, 0), new THREE.Vector3(0, 0, 1), new THREE.Vector3(0, 1, 0));
  S.armSpot = (c, side = 'L', along = 0.3, lift = 0) => { c.root.updateMatrixWorld(true); const sh = side === 'R' ? c.shR : c.shL; return sh.localToWorld(V0.set(0, lerp(-1.85, -0.95, along), 0.47 + 0.11 + lift)).clone(); };
  S.beeOnArm = (b, c, side = 'L', along = 0.3, yaw = 0, lift = 0) => {
    const p = S.armSpot(c, side, along, lift);
    const sh = side === 'R' ? c.shR : c.shL; sh.getWorldQuaternion(Q0);
    Q1.setFromRotationMatrix(BASIS); Q0.multiply(Q1); Q1.setFromAxisAngle(V0.set(0, 1, 0), yaw); Q0.multiply(Q1);
    b.root.visible = true; b.root.position.copy(p); b.root.quaternion.copy(Q0); return p;
  };
  // hold the sandwich upright in the world (rx, ry, rz on top of the character's own turn), whatever the arm does
  const E0 = new THREE.Euler();
  S.holdSandwich = (c, rx = 0, ry = 0, rz = 0) => {
    c.sandwich.visible = true; c.root.updateMatrixWorld(true); c.shR.getWorldQuaternion(Q0); Q0.invert();
    Q1.setFromEuler(E0.set(rx, c.root.rotation.y + ry, rz, 'YXZ')); c.sandwich.quaternion.copy(Q0.multiply(Q1));
  };
  // turn a bee's head toward a world point (limited)
  S.beeLook = (b, target, k = 1) => {
    b.root.updateMatrixWorld(true); M0.copy(b.root.matrixWorld).invert();
    const v = V0.set(target[0], target[1], target[2]).applyMatrix4(M0);
    const yaw = Math.atan2(v.x, v.z), pitch = -Math.atan2(v.y - 0.1, Math.hypot(v.x, v.z));
    return [clamp(pitch, -0.9, 0.7) * k, clamp(yaw, -1.3, 1.3) * k];
  };
  S.hideAll = () => {
    for (const b of [S.bee, S.beeB, ...S.swarm, ...S.flyers]) { b.root.visible = false; b.halo.visible = false; }
    S.puffs.forEach((m) => { m.visible = false; }); S.banana.visible = false; S.hand.visible = false;
    S.hearts.forEach((s) => { s.visible = false; }); S.bangs.forEach((s) => { s.visible = false; });
    S.calmGlow.visible = false; S.looseSandwich.visible = false; S.burst([0, 0, 0], 1, 0);
    for (const c of [S.kai, S.kaiB]) c.sandwich.visible = false;
    S.barbM.emissiveIntensity = 0;
  };
  S.reset = (x = KAI[0], z = KAI[1], k = 1) => { S.hideAll(); S.split(null); S.sunAt(x, z, k); };
  S.labLight = (x, z) => { S.sunAt(x, z, 0.5); S.sun.position.y += LY; S.sun.target.position.y = LY; };
  S.reset();
  return S;
}
