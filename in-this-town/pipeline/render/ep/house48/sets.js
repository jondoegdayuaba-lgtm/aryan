// Sets for "In This Town - The House That Wouldn't Let Go" (Part 48). Mystery / heartfelt.
// Our street: two houses side by side with a low picket fence between the yards. Finn's house (right, x > 0) is 112
// years old: tall, painted teal wood with cream trim, a big red front door up porch steps, shutters that can slam, sash
// windows that can drop, a round attic window. Mine (left) is a cream-yellow two-storey with blue shutters. Our two
// upstairs bedroom windows face each other across the gap (open rooms behind them), each with a tin can lying on its
// outer sill. THE LOOP CLUE: the red string between the cans. S.phone(mode): 'cut' (each half hangs limp from its can,
// a frayed end), 'taut' (whole), 'knot' (whole, with a knot near my end), 'float' (l24: Finn's end drifts over to my
// hand), 'long' (after Finn moves: from my can off over the hills into the distance).
// Also: the moving truck and boxes, the fire truck and its ladder, the mayor's ring of keys, scissors, half a cookie,
// golden memory marbles, ring lines for a ringing can, slam puffs, a crowd. Second set: 'marble' (a giant glass memory
// marble, a little diorama inside: Ortiz the tree, the mayor in the bathtub, puppy Sniffles and his first bone, young
// Grandma and Grandpa, Finn's moving-in day). Third: 'kitchen' (Grandma's kitchen windowsill and her marble).
import * as THREE from 'three';
import { box, mat, geo, canvasTex, rng, clamp, lerp, glowSprite, stars, particles, skyDome } from '/src/lib.js';
import { Character } from '/src/char.js';
import { Pet } from '/src/animals.js';
import { Crowd } from '/src/crowd.js';
import * as K from '/src/kit.js';
import { ME as ME44, GRANDMA as GMA44, GRANDPA as GPA44 } from '../shelly44/sets.js';

// ---------- looks ----------
export const ME = { ...ME44 };                                     // the narrator, the smallest kid (no beanie)
export const FINN = { roblox: true, skin: 0xf6d2b0, hair: 0xd8692a, hairStyle: 'curly', glasses: true, shirt: 0x2e9e5b, hoodie: true,
  pants: 0x3a3f4a, jeans: true, sneakers: 0xe0453a, sole: 0xffffff, scale: 0.88 };
const GRANDMA = { ...GMA44 };
const MAYOR = { roblox: true, skin: 0xf0c8a0, hair: 0x9a9a9a, hairStyle: 'short', mustache: 0x8a8a8a, shirt: 0xffffff, jacket: 0x2b3a67, tie: 0xd9303d,
  sash: 0xe0b030, pants: 0x2b3a67, shoes: 0x1a1a1e, sole: 0x1a1a1e, belly: true, hat: 'tophat', scale: 1.1 };
const ORTIZ = { roblox: true, skin: 0xc8946a, hair: 0x2a1d14, hairStyle: 'short', mustache: 0x2a1d14, shirt: 0x7a5236, pants: 0x6b4630,
  shoes: 0x4a3020, sole: 0x2a1a10 };
const FIRE = { roblox: true, skin: 0xe3b48b, hair: 0x2b1d14, hairStyle: 'short', shirt: 0x2a2a2e, jacket: 0xc89a3a, jacketStripe: 0xf2f2a0, pants: 0xc89a3a,
  shoes: 0x1a1a1e, sole: 0x1a1a1e, hat: 'helmet', hatColor: 0xd9303d };
const FIRE2 = { ...FIRE, skin: 0x8a5a3a, hair: 0x15110e, mustache: 0x15110e };
const MUM = { roblox: true, skin: 0xf6d2b0, hair: 0xc85a20, hairStyle: 'long', shirt: 0xffffff, jacket: 0x58a6c8, pants: 0x34405e, jeans: true,
  sneakers: 0xffffff, sole: 0x58a6c8, scale: 1.0 };
const DAD = { roblox: true, skin: 0xf0c8a0, hair: 0xb8501c, hairStyle: 'short', beard: 0xb8501c, shirt: 0x7a5ab8, collar: 0xffffff, pants: 0x4a3a2a,
  shoes: 0x3a2a20, sole: 0x2a1c14, scale: 1.05 };

// ---------- layout ----------
export const WALK = 0.5;              // sidewalk top
export const MYH = [-14, -20];        // my house: front-centre (front wall at z -20), x -22..-6, depth to z -34
export const FH = [14, -20];          // Finn's house: front-centre, x 6..22
export const SIDE_Z = -24;            // the two facing bedroom windows (centre z)
export const MYWIN = { x: -6, y: 12.2, sill: 10.5, floor: 8.5 };    // my bedroom window in the wall at x -6
export const FWIN = { x: 6, y: 13.0, sill: 11.3, floor: 9.5 };      // Finn's, in the wall at x 6
export const DECK = 2.4;              // Finn's porch deck top
export const PORCH_Z = -15;           // the front edge of his porch
export const STEP_Z = -12.6;          // the bottom of his steps
export const FENCE_X = 0;             // the low fence between the yards (runs along z)
export const MYCAN = [-5.45, MYWIN.sill + 0.42, SIDE_Z];
export const FCAN = [5.45, FWIN.sill + 0.42, SIDE_Z];
export const CAN_R = 0.42, CAN_L = 1.1;
export const NEIGH = [48, -20];       // a neighbour's cottage (the marble floating out of a door)
export const ORTIZ_H = [-48, -20];    // Mr. Ortiz's cottage
export const KNOT_X = -2.4;           // where the knot sits once I tie it

// ---------- textures ----------
const TXC = new Map();
const TX = (k, f) => { if (!TXC.has(k)) TXC.set(k, f()); return TXC.get(k); };
const lapTex = () => TX('lap', () => canvasTex(128, 128, (g, w, h) => {
  g.fillStyle = '#f6f6f6'; g.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y += 32) {
    const gr = g.createLinearGradient(0, y, 0, y + 32); gr.addColorStop(0, 'rgba(255,255,255,0.4)'); gr.addColorStop(0.8, 'rgba(0,0,0,0.03)'); gr.addColorStop(1, 'rgba(0,0,0,0.24)');
    g.fillStyle = gr; g.fillRect(0, y, w, 32); g.fillStyle = 'rgba(0,0,0,0.3)'; g.fillRect(0, y + 30, w, 2);
  }
  K.grain(g, w, h, 4, 14);
}));
function sidingMat(color, w, h) {
  const t = lapTex().clone(); t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(Math.max(1, w / 6), h / 3.6);
  return new THREE.MeshStandardMaterial({ color, map: t, roughness: 0.78 });
}
const wallpaper = (a, b) => TX('wp' + a + b, () => canvasTex(128, 128, (g, w, h) => {
  g.fillStyle = a; g.fillRect(0, 0, w, h); g.fillStyle = b;
  for (let y = 0; y < h; y += 32) for (let x = (y / 32 % 2) * 16; x < w; x += 32) { g.beginPath(); g.arc(x + 8, y + 16, 5, 0, 6.3); g.fill(); }
}, { repeat: [3, 2] }));
const labelTex = (bg, fg, txt) => TX('lbl' + bg + txt, () => canvasTex(256, 128, (g, w, h) => {
  g.fillStyle = bg; g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(255,255,255,0.25)'; g.fillRect(0, 10, w, 8); g.fillRect(0, h - 18, w, 8);
  g.fillStyle = fg; g.font = '900 52px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, w / 2, h / 2 + 2);
}));
const ringTex = () => TX('ring', () => canvasTex(256, 256, (g, w, h) => {
  g.clearRect(0, 0, w, h); g.lineCap = 'round';
  for (let k = 0; k < 3; k++) {
    g.lineWidth = 16; g.strokeStyle = '#1c1a24'; g.beginPath(); g.arc(40, h / 2, 60 + k * 46, -0.62, 0.62); g.stroke();
    g.lineWidth = 9; g.strokeStyle = '#ffe14a'; g.beginPath(); g.arc(40, h / 2, 60 + k * 46, -0.62, 0.62); g.stroke();
  }
}));
const clockTex = (hh = 8, mm = 0) => TX('clock' + hh + ':' + mm, () => canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#fffdf6'; g.beginPath(); g.arc(128, 128, 120, 0, 6.3); g.fill();
  g.lineWidth = 14; g.strokeStyle = '#e0453a'; g.stroke();
  g.fillStyle = '#1c1a24'; g.font = '800 34px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'middle';
  for (let k = 1; k <= 12; k++) { const a = k / 12 * 6.283; g.fillText(String(k), 128 + Math.sin(a) * 88, 128 - Math.cos(a) * 88); }
  g.lineCap = 'round';
  const ha = ((hh % 12) + mm / 60) / 12 * 6.283, ma = mm / 60 * 6.283;
  g.lineWidth = 12; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.sin(ha) * 52, 128 - Math.cos(ha) * 52); g.stroke();
  g.lineWidth = 8; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.sin(ma) * 80, 128 - Math.cos(ma) * 80); g.stroke();
  g.fillStyle = '#e0453a'; g.beginPath(); g.arc(128, 128, 10, 0, 6.3); g.fill();
}));
const boxTex = (txt) => TX('box' + txt, () => canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#c99a5c'; g.fillRect(0, 0, w, h); K.grain(g, w, h, 7, 18);
  g.fillStyle = '#e6d3a6'; g.fillRect(w / 2 - 22, 0, 44, h);
  if (txt) { g.save(); g.translate(w / 2, h * 0.62); g.rotate(-0.08); g.fillStyle = '#2a2a35'; g.font = '700 36px "DejaVu Sans", sans-serif'; g.textAlign = 'center'; g.fillText(txt, 0, 0); g.restore(); }
}));
const truckTex = () => TX('truckside', () => canvasTex(1024, 384, (g, w, h) => {
  g.fillStyle = '#fbfbf8'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#f28c28'; g.fillRect(0, h - 90, w, 44); g.fillStyle = '#ffd34d'; g.fillRect(0, h - 46, w, 14);
  g.fillStyle = '#f28c28'; g.font = '900 130px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('MOVING', w / 2, h * 0.38);
  g.fillStyle = '#2f5d8a'; g.font = '800 44px Montserrat'; g.fillText('SMALL TOWN, BIG HEARTS', w / 2, h * 0.62);
}));
const plaqueTex = () => TX('plaque112', () => canvasTex(256, 128, (g, w, h) => {
  g.fillStyle = '#f2d27a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#8a5a1a'; g.lineWidth = 8; g.strokeRect(6, 6, w - 12, h - 12);
  g.fillStyle = '#5a3410'; g.font = '900 46px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('EST. 1914', w / 2, h / 2 + 2);
}));
const posterTex = (a, b, txt) => TX('poster' + txt, () => canvasTex(128, 192, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, a); gr.addColorStop(1, b); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = '#ffffff'; g.font = '900 26px Montserrat'; g.textAlign = 'center'; g.fillText(txt, w / 2, h - 22);
  g.fillStyle = 'rgba(255,255,255,0.85)'; g.beginPath(); g.arc(w / 2, 70, 34, 0, 6.3); g.fill();
}));
const viewTex = () => TX('kview', () => canvasTex(256, 256, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#5aa8ec'); gr.addColorStop(1, '#d8eeff'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = '#ffffff'; for (const [x, y, r] of [[60, 60, 24], [86, 52, 28], [112, 62, 22], [196, 90, 16], [214, 84, 20]]) { g.beginPath(); g.arc(x, y, r, 0, 6.3); g.fill(); }
  g.fillStyle = '#6cc45a'; g.beginPath(); g.moveTo(0, h); g.lineTo(0, 180); g.quadraticCurveTo(90, 140, 150, 190); g.quadraticCurveTo(210, 160, 256, 182); g.lineTo(256, h); g.fill();
  g.fillStyle = '#3f9b3c'; for (const x of [34, 120, 220]) { g.beginPath(); g.arc(x, 176, 30, 0, 6.3); g.fill(); }
  g.fillStyle = '#ff8fb8'; for (let k = 0; k < 14; k++) { g.beginPath(); g.arc(20 + k * 17, 222 + (k % 3) * 8, 5, 0, 6.3); g.fill(); }
}));

// ---------- small helpers ----------
const shadowAll = (g) => g.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
// an axis-aligned box from its min/max corners (material or BoxGeometry face array [+x,-x,+y,-y,+z,-z])
function slab(p, x0, x1, y0, y1, z0, z1, material) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), material);
  m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); m.castShadow = true; m.receiveShadow = true; p.add(m); return m;
}
// the rim-lit glass shell of a marble (additive fresnel), gold by default
function rimMat(color = 0xffd36a, power = 2.2, strength = 1.4) {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false,
    uniforms: { col: { value: new THREE.Color(color) }, pw: { value: power }, k: { value: strength } },
    vertexShader: 'varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.0); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }',
    fragmentShader: 'uniform vec3 col; uniform float pw; uniform float k; varying vec3 vN; varying vec3 vV; void main(){ float f = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), pw); gl_FragColor = vec4(col * (f * k + 0.05), 1.0); }',
  });
}
// a small golden memory marble: { g, core, shell, glow, light, set(p, s, glow) }
function marble(p) {
  const g = new THREE.Group(); p.add(g);
  const core = new THREE.Mesh(geo('mcore', () => new THREE.SphereGeometry(0.42, 20, 14)), new THREE.MeshStandardMaterial({ color: 0xffe9a8, emissive: new THREE.Color(0xffb52e), emissiveIntensity: 1.6, roughness: 0.3, transparent: true, opacity: 0.85 }));
  g.add(core);
  const swirl = new THREE.Mesh(geo('mswirl', () => new THREE.TorusGeometry(0.3, 0.05, 6, 24)), new THREE.MeshBasicMaterial({ color: 0xfff6d8, toneMapped: false }));
  g.add(swirl);
  const shell = new THREE.Mesh(geo('mshell', () => new THREE.SphereGeometry(0.62, 28, 18)), rimMat(0xffd36a, 1.8, 1.6)); g.add(shell);
  const hi = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowSprite(), color: 0xffffff, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.9 }));
  hi.position.set(-0.22, 0.26, 0.45); hi.scale.set(0.28, 0.28, 1); g.add(hi);
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowSprite(), color: 0xffc848, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.8 }));
  glow.scale.set(2.3, 2.3, 1); g.add(glow);
  const light = new THREE.PointLight(0xffc060, 0, 9, 1.6); g.add(light);
  g.visible = false;
  const o = { g, core, shell, glow, light, swirl };
  o.set = (pos, s = 1, k = 1, T = 0) => {
    g.visible = s > 0.001; g.position.set(pos[0], pos[1], pos[2]); g.scale.setScalar(s);
    glow.material.opacity = 0.42 * k; light.intensity = 4.5 * k * s; core.material.emissiveIntensity = 0.9 + 0.5 * k;
    swirl.rotation.set(T * 1.3, T * 0.9, T * 0.4); g.rotation.y = T * 0.6;
  };
  return o;
}
// a tin can lying on its side, its open end at local -x, its bottom (with the string hole) at local +x
function tinCan(label, fg, txt) {
  const g = new THREE.Group();
  const steel = mat(0xd8dde6, { metalness: 0.75, roughness: 0.28 });
  const body = new THREE.Mesh(new THREE.CylinderGeometry(CAN_R, CAN_R, CAN_L, 24, 1, true), new THREE.MeshStandardMaterial({ map: labelTex(label, fg, txt), roughness: 0.45, side: THREE.DoubleSide }));
  body.rotation.z = Math.PI / 2; g.add(body);
  for (const s of [-1, 1]) { const r = new THREE.Mesh(geo('canrim', () => new THREE.TorusGeometry(CAN_R, 0.045, 6, 24)), steel); r.rotation.y = Math.PI / 2; r.position.x = s * CAN_L / 2; g.add(r); }
  const bottom = new THREE.Mesh(geo('canbot', () => new THREE.CircleGeometry(CAN_R, 24)), steel); bottom.rotation.y = Math.PI / 2; bottom.position.x = CAN_L / 2 - 0.02; g.add(bottom);
  const inner = new THREE.Mesh(geo('caninner', () => new THREE.CircleGeometry(CAN_R * 0.96, 24)), mat(0x8a909a, { metalness: 0.6, roughness: 0.4, side: THREE.DoubleSide })); inner.rotation.y = -Math.PI / 2; inner.position.x = CAN_L / 2 - 0.06; g.add(inner);
  const knot = new THREE.Mesh(geo('canknot', () => new THREE.SphereGeometry(0.07, 8, 6)), mat(0xe0303a)); knot.position.x = CAN_L / 2 + 0.03; g.add(knot);
  shadowAll(g);
  return g;
}
// a red string as a tube through points (rebuilt when its points change)
function stringTube(p, color = 0xe0303a, radius = 0.065) {
  const m = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshStandardMaterial({ color, roughness: 0.6, emissive: new THREE.Color(color), emissiveIntensity: 0.12 }));
  m.castShadow = true; m.frustumCulled = false; p.add(m);
  let key = '';
  m.userData.set = (pts, seg = 48, r = radius) => {
    const k = pts.map((q) => q.map((v) => v.toFixed(3)).join(',')).join(';') + r;
    m.visible = true;
    if (k === key) return; key = k;
    const curve = new THREE.CatmullRomCurve3(pts.map((q) => new THREE.Vector3(q[0], q[1], q[2])));
    m.geometry.dispose(); m.geometry = new THREE.TubeGeometry(curve, seg, r, 6, false);
  };
  return m;
}
// a hinged panel: the group pivots at the hinge; the panel hangs off it along +x (side=1) or -x (side=-1)
function hinged(p, x, y, z, w, h, d, material, side = 1) {
  const g = new THREE.Group(); g.position.set(x, y, z); p.add(g);
  const pm = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material); pm.position.x = side * w / 2; pm.castShadow = true; pm.receiveShadow = true; g.add(pm);
  g.userData.panel = pm;
  return g;
}
function cardboard(w, h, d, txt = '') {
  const g = new THREE.Group();
  const m = new THREE.MeshStandardMaterial({ map: boxTex(txt), roughness: 0.9 });
  const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.y = h / 2; b.castShadow = b.receiveShadow = true; g.add(b);
  return g;
}

// ---------- the two houses ----------
// a decal window on a wall facing +z at z = zf: frame, glass, mullions, a sill; shutters (hinged) and a lower sash optional
function frontWindow(p, x, y, zf, w, h, { trim = 0xfff6e0, shutter = null, sash = false, glass = null } = {}) {
  const o = {};
  box(p, w + 0.7, h + 0.7, 0.3, trim, x, y, zf + 0.12, { r: 0.04 });
  box(p, w, h, 0.2, 0, x, y, zf + 0.2, { r: 0.02, material: glass, cast: false });
  box(p, w + 1.0, 0.32, 0.8, trim, x, y - h / 2 - 0.42, zf + 0.4, { r: 0.04 });
  if (sash) {   // the lower sash: a frame with its own glass, raised when open
    const s = new THREE.Group(); s.position.set(x, y - h / 4, zf + 0.42); p.add(s);
    box(s, w, h / 2, 0.14, 0, 0, 0, 0, { r: 0.02, material: glass, cast: false });
    box(s, w + 0.1, 0.22, 0.22, trim, 0, h / 4 - 0.1, 0.02, { r: 0.03 }); box(s, w + 0.1, 0.22, 0.22, trim, 0, -h / 4 + 0.1, 0.02, { r: 0.03 });
    for (const sx of [-1, 1]) box(s, 0.2, h / 2, 0.22, trim, sx * (w / 2 - 0.05), 0, 0.02, { r: 0.03 });
    box(p, w, 0.18, 0.12, trim, x, y + h / 4, zf + 0.34, { r: 0.02, cast: false });
    box(p, 0.16, h / 2, 0.12, trim, x, y + h / 4, zf + 0.34, { r: 0.02, cast: false });
    o.sash = s; o.sashY = y - h / 4; o.sashH = h / 2;
  } else {
    box(p, 0.16, h, 0.12, trim, x, y, zf + 0.34, { r: 0.02, cast: false });
    box(p, w, 0.16, 0.12, trim, x, y, zf + 0.34, { r: 0.02, cast: false });
  }
  if (shutter !== null) {
    const sm = new THREE.MeshStandardMaterial({ color: shutter, roughness: 0.6, map: TX('slats', () => canvasTex(64, 128, (g, W, H) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, W, H); g.fillStyle = 'rgba(0,0,0,0.22)'; for (let yy = 6; yy < H; yy += 12) g.fillRect(4, yy, W - 8, 4); g.strokeStyle = 'rgba(0,0,0,0.3)'; g.lineWidth = 4; g.strokeRect(2, 2, W - 4, H - 4); })) });
    o.shL = hinged(p, x - w / 2 - 0.3, y, zf + 0.7, w / 2 + 0.3, h + 0.5, 0.2, sm, 1);
    o.shR = hinged(p, x + w / 2 + 0.3, y, zf + 0.7, w / 2 + 0.3, h + 0.5, 0.2, sm, -1);
    o.shut = (k) => { o.shL.rotation.y = -Math.PI * (1 - k); o.shR.rotation.y = Math.PI * (1 - k); };   // k: 0 open (flat on the wall) .. 1 shut
    o.shut(0);
  }
  return o;
}

function finnHouse(p, S) {
  const g = new THREE.Group(); g.position.set(FH[0], 0, 0); p.add(g);   // local x = world x - 14; z is world z
  const H = { g };
  const x0 = -8, x1 = 8, zF = -20, zB = -34, yF = 1.2, yU = FWIN.floor, yT = 18, T = 0.5;
  const TEAL = 0x6cc3c7, TRIM = 0xfff6e0;
  const glass = new THREE.MeshStandardMaterial({ color: 0x9fd3f2, roughness: 0.08, metalness: 0.2, emissive: new THREE.Color(0xffd27a), emissiveIntensity: 0 });
  H.winMat = glass;
  const inner = new THREE.MeshStandardMaterial({ map: wallpaper('#e8f6d8', '#a8d890'), roughness: 0.9 });
  const wF = sidingMat(TEAL, 16, 17), wS = sidingMat(TEAL, 14, 17);
  // foundation
  slab(g, x0 - 0.3, x1 + 0.3, 0, yF, zB - 0.3, zF + 0.3, mat(0x9b9189, { roughness: 0.9 }));
  // front wall with the door opening (x -1.7 .. 1.7, y DECK .. 8.8)
  const dX0 = -1.7, dX1 = 1.7, dY1 = 8.8;
  const fm = [wF, wF, wF, wF, wF, inner];
  slab(g, x0, dX0, yF, yT, zF - T, zF, fm); slab(g, dX1, x1, yF, yT, zF - T, zF, fm); slab(g, dX0, dX1, dY1, yT, zF - T, zF, fm);
  slab(g, dX0, dX1, yF, DECK, zF - T, zF, fm);
  // back and right walls (solid)
  slab(g, x0, x1, yF, yT, zB, zB + T, [wF, wF, wF, wF, inner, wF]);
  slab(g, x1 - T, x1, yF, yT, zB, zF, [wS, inner, wS, wS, wS, wS]);
  // left wall (faces my house) with Finn's bedroom window hole: z -25.5 .. -22.5, y 11.3 .. 14.7
  const wz0 = SIDE_Z - 1.5, wz1 = SIDE_Z + 1.5, wy0 = FWIN.sill, wy1 = FWIN.sill + 3.4;
  const lm = [inner, wS, wS, wS, wS, wS];
  slab(g, x0, x0 + T, yF, wy0, zB, zF, lm); slab(g, x0, x0 + T, wy1, yT, zB, zF, lm);
  slab(g, x0, x0 + T, wy0, wy1, wz1, zF, lm); slab(g, x0, x0 + T, wy0, wy1, zB, wz0, lm);
  // floors and ceiling; the bedroom (x -7.5 .. -1) behind the side window, a divider wall
  const wood = new THREE.MeshStandardMaterial({ map: K.woodTex(), color: 0xe8c9a0, roughness: 0.7 });
  slab(g, x0 + T, x1 - T, yU - 0.4, yU, zB + T, zF - T, wood);
  slab(g, x0 + T, x1 - T, yT - 0.4, yT, zB + T, zF - T, mat(0xfbfbf8));
  slab(g, -1.2, -0.8, yU, yT - 0.4, zB + T, zF - T, inner);
  // the bedroom: a bed, a poster, a lamp (lit at night), a shelf of boxes (he's packing)
  box(g, 3.4, 1.4, 5.0, 0x3e7fc8, -2.9, yU + 0.7, -30.6, { r: 0.12 }); box(g, 3.4, 0.6, 5.0, 0xffffff, -2.9, yU + 1.5, -30.6, { r: 0.2 });
  box(g, 3.4, 2.6, 0.4, 0x8a5a3a, -2.9, yU + 1.3, -33.2, { r: 0.08 });
  const poster = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 3.2), new THREE.MeshStandardMaterial({ map: posterTex('#2e9e5b', '#1c5a3a', 'ROCKET'), roughness: 0.8 }));
  poster.position.set(-1.25, yU + 4.6, -27.2); poster.rotation.y = -Math.PI / 2; g.add(poster);
  for (let k = 0; k < 3; k++) { const b = cardboard(1.8, 1.4, 1.6, k === 0 ? "FINN'S" : ''); b.position.set(-3.2 + (k % 2) * 0.3, yU + k * 1.4, -21.6 - (k === 2 ? 0.2 : 0)); b.rotation.y = k * 0.2; g.add(b); }
  H.roomLight = new THREE.PointLight(0xffe2b0, 30, 22, 1.4); H.roomLight.position.set(-4, yU + 6, -25); g.add(H.roomLight);
  // the side window (Finn's): frame, sill ledge outside, glass (a lower sash that can lift)
  const TR = mat(TRIM, { roughness: 0.6 });
  slab(g, x0 - 0.35, x0 + 0.1, wy0 - 0.3, wy0, wz0 - 0.5, wz1 + 0.5, TR);
  slab(g, x0 - 1.05, x0, wy0 - 0.25, wy0, wz0 - 0.4, wz1 + 0.4, TR);   // the outer sill ledge (the can sits on it)
  slab(g, x0 - 0.3, x0 + 0.1, wy1, wy1 + 0.35, wz0 - 0.5, wz1 + 0.5, TR);
  slab(g, x0 - 0.3, x0 + 0.1, wy0, wy1, wz0 - 0.4, wz0, TR); slab(g, x0 - 0.3, x0 + 0.1, wy0, wy1, wz1, wz1 + 0.4, TR);
  const gl = new THREE.MeshStandardMaterial({ color: 0xe8f6ff, roughness: 0.4, metalness: 0, transparent: true, opacity: 0.06, depthWrite: false, envMapIntensity: 0.2 }); gl.visible = false;
  const upper = slab(g, x0 + 0.1, x0 + 0.16, wy0 + 1.7, wy1, wz0, wz1, gl); void upper;
  slab(g, x0 + 0.02, x0 + 0.18, wy0 + 1.62, wy0 + 1.78, wz0, wz1, TR);
  H.sideSash = new THREE.Group(); H.sideSash.position.set(x0 - 0.05, wy0 + 0.85, SIDE_Z); g.add(H.sideSash);
  slab(H.sideSash, -0.03, 0.03, -0.85, 0.85, -1.5, 1.5, gl);
  slab(H.sideSash, -0.1, 0.1, 0.72, 0.85, -1.5, 1.5, TR); slab(H.sideSash, -0.1, 0.1, -0.85, -0.72, -1.5, 1.5, TR);
  // a soft streak of reflection on the glass
  const streak = new THREE.Mesh(new THREE.PlaneGeometry(3, 3.4), new THREE.MeshBasicMaterial({ map: TX('streak', () => canvasTex(128, 128, (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = 'rgba(255,255,255,0.06)'; c.beginPath(); c.moveTo(20, h); c.lineTo(52, h); c.lineTo(112, 0); c.lineTo(80, 0); c.fill(); c.fillStyle = 'rgba(255,255,255,0.07)'; c.beginPath(); c.moveTo(64, h); c.lineTo(74, h); c.lineTo(126, 20); c.lineTo(116, 20); c.fill(); })), transparent: true, depthWrite: false }));
  streak.position.set(x0 - 0.12, (wy0 + wy1) / 2, SIDE_Z); streak.rotation.y = -Math.PI / 2; g.add(streak); H.streak = streak;
  // front: windows (ground floor with shutters; upstairs with lower sashes and shutters), the round attic window
  H.wins = [];
  for (const wx of [-5.4, 5.4]) H.wins.push(frontWindow(g, wx, 5.6, zF, 2.4, 3.6, { trim: TRIM, shutter: 0x2f5d8a, glass }));
  for (const wx of [-4.8, 0, 4.8]) H.wins.push(frontWindow(g, wx, 13.4, zF, 2.4, 3.4, { trim: TRIM, shutter: 0x2f5d8a, sash: true, glass }));
  // trim: corner boards, a band between floors, the gable
  for (const sx of [x0 + 0.2, x1 - 0.2]) box(g, 0.6, yT - yF, 0.7, TRIM, sx, (yF + yT) / 2, zF + 0.1, { r: 0.04 });
  box(g, 16.4, 0.5, 0.6, TRIM, 0, yU, zF + 0.15, { r: 0.04 });
  // the steep front gable and roof (ridge along z)
  const gh = 9.5;
  const tri = new THREE.Shape(); tri.moveTo(-8, 0); tri.lineTo(8, 0); tri.lineTo(0, gh); tri.lineTo(-8, 0);
  const gable = new THREE.Mesh(new THREE.ExtrudeGeometry(tri, { depth: 14, bevelEnabled: false }), sidingMat(TEAL, 16, gh)); gable.position.set(0, yT, zB); shadowAll(gable); g.add(gable);
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x7a3f5a, map: K.shingleTex(), roughness: 0.85 });
  const ang = Math.atan2(gh, 8), len = Math.hypot(8, gh) + 1.4;
  for (const s of [-1, 1]) { const r = new THREE.Mesh(new THREE.BoxGeometry(len, 0.6, 16), roofMat); r.position.set(s * 4.05, yT + gh / 2 + 0.45, -27); r.rotation.z = -s * ang; shadowAll(r); g.add(r); }
  // gingerbread trim along the gable edge, a finial
  for (let k = 0; k < 9; k++) { const t = k / 8; for (const s of [-1, 1]) { const b = box(g, 0.5, 0.5, 0.3, TRIM, s * 8 * (1 - t), yT + gh * t - 0.3, zF + 0.6, { r: 0.08 }); b.rotation.z = 0.785; } }
  box(g, 0.35, 2.4, 0.35, TRIM, 0, yT + gh + 1.2, zF + 0.2, { r: 0.08 });
  const fin = new THREE.Mesh(new THREE.SphereGeometry(0.4, 12, 8), mat(0xf2c14e, { metalness: 0.6, roughness: 0.3 })); fin.position.set(0, yT + gh + 2.5, zF + 0.2); g.add(fin);
  // the round attic window
  const aw = new THREE.Group(); aw.position.set(0, yT + 3.4, zF + 0.4); g.add(aw);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.5, 0.28, 10, 32), TR); aw.add(ring);
  const disc = new THREE.Mesh(new THREE.CircleGeometry(1.45, 32), glass); disc.position.z = -0.05; aw.add(disc);
  box(aw, 2.9, 0.16, 0.12, TRIM, 0, 0, 0.05, { r: 0.02 }); box(aw, 0.16, 2.9, 0.12, TRIM, 0, 0, 0.05, { r: 0.02 });
  // the porch: deck, steps, columns, rail, roof; the big red door and the warm hall behind it
  const deckMat = new THREE.MeshStandardMaterial({ map: K.woodTex(), color: 0xd8b088, roughness: 0.8 });
  slab(g, -3.9, 3.9, 0, DECK, zF, PORCH_Z, deckMat);
  for (let k = 0; k < 4; k++) slab(g, -2.4, 2.4, 0, DECK - k * 0.6, PORCH_Z, PORCH_Z + 0.6 * (k + 1), deckMat);
  for (const sx of [-3.55, 3.55]) box(g, 0.55, 7.0, 0.55, TRIM, sx, DECK + 3.5, PORCH_Z + 0.4, { r: 0.06 });
  slab(g, -4.1, 4.1, DECK + 7.0, DECK + 7.5, zF, PORCH_Z - 0.2, TR);
  box(g, 9.0, 0.4, 5.8, 0x7a3f5a, 0, DECK + 7.8, (zF + PORCH_Z) / 2 + 0.1, { r: 0.06 });
  for (const s of [-1, 1]) { box(g, 1.0, 0.25, 0.25, TRIM, s * 2.95, DECK + 2.4, PORCH_Z + 0.4, { r: 0.04 }); for (let k = 0; k < 2; k++) box(g, 0.16, 2.3, 0.16, TRIM, s * (2.7 + k * 0.5), DECK + 1.2, PORCH_Z + 0.4, { r: 0.03 }); }
  H.hallMat = new THREE.MeshStandardMaterial({ color: 0x3a2a24, emissive: new THREE.Color(0xffb84a), emissiveIntensity: 0, roughness: 0.9 });
  slab(g, dX0, dX1, DECK, dY1, zF - 2.2, zF - 1.9, H.hallMat);
  slab(g, dX0 - 0.2, dX0, DECK, dY1, zF - 2.2, zF - T, H.hallMat); slab(g, dX1, dX1 + 0.2, DECK, dY1, zF - 2.2, zF - T, H.hallMat);
  slab(g, dX0, dX1, dY1, dY1 + 0.2, zF - 2.2, zF - T, H.hallMat);
  for (const sx of [-1, 1]) box(g, 0.55, dY1 - DECK + 0.5, 0.3, TRIM, sx * 1.97, (DECK + dY1 + 0.5) / 2, zF + 0.05, { r: 0.04 });   // the door surround: jambs and a head
  box(g, 4.5, 0.55, 0.3, TRIM, 0, dY1 + 0.25, zF + 0.05, { r: 0.04 });
  H.door = new THREE.Group(); H.door.position.set(dX0, 0, zF - 0.1); g.add(H.door);
  const RED = mat(0xc8323a, { roughness: 0.45 });
  box(H.door, 3.4, dY1 - DECK, 0.3, 0, 1.7, (DECK + dY1) / 2, 0, { r: 0.04, material: RED });
  for (const [py, ph] of [[DECK + 1.6, 2.0], [DECK + 4.4, 2.4]]) for (const px of [0.9, 2.5]) box(H.door, 1.1, ph, 0.12, 0xa82a32, px, py, 0.18, { r: 0.03 });
  box(H.door, 0.35, 0.35, 0.35, 0xf2c14e, 3.0, DECK + 3.0, 0.25, { r: 0.12, matOpts: { metalness: 0.7, roughness: 0.25 } });
  box(H.door, 1.0, 0.25, 0.12, 0xf2c14e, 1.7, DECK + 5.2, 0.2, { r: 0.03, matOpts: { metalness: 0.7, roughness: 0.25 } });   // a mail slot
  // the plaque: EST. 1914
  const pl = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 0.9), new THREE.MeshStandardMaterial({ map: plaqueTex(), roughness: 0.4, metalness: 0.3 })); pl.position.set(3.3, DECK + 4.6, zF + 0.32); g.add(pl);
  // a porch lamp
  H.lampMat = new THREE.MeshStandardMaterial({ color: 0xfff1c2, emissive: new THREE.Color(0xffb85c), emissiveIntensity: 0, roughness: 0.3 });
  box(g, 0.6, 0.9, 0.4, 0, -3.0, DECK + 4.8, zF + 0.4, { r: 0.06, material: H.lampMat });
  // flower boxes and bushes
  K.bush(g, -7.2, -13.6, 1.1, 0x5dbb4f, 0xff5c8a); K.bush(g, 7.0, -13.4, 1.0, 0x5dbb4f, 0xffd34d);
  // squash and stretch on each slam (the whole house)
  H.squash = (k) => { g.scale.set(1 + 0.025 * k, 1 - 0.045 * k, 1 + 0.025 * k); };
  H.reset = () => {
    H.squash(0); H.door.rotation.set(0, 0, 0); H.hallMat.emissiveIntensity = 0; H.sideSash.position.y = wy0 + 0.85;
    for (const w of H.wins) { if (w.shut) w.shut(0); if (w.sash) w.sash.position.y = w.sashY; }
    H.roomLight.intensity = 30; glass.emissiveIntensity = 0; H.lampMat.emissiveIntensity = 0;
  };
  // lift the lower sashes (open) k: 0 down .. 1 up
  H.sashes = (k, which = [2, 3, 4]) => { for (const i of which) { const w = H.wins[i]; w.sash.position.y = w.sashY + k * w.sashH * 0.85; } };
  H.sideOpen = (k) => { H.sideSash.position.y = wy0 + 0.85 + k * 1.5; };
  return H;
}

function myHouse(p, S) {
  const g = new THREE.Group(); g.position.set(MYH[0], 0, 0); p.add(g);   // local x = world x + 14
  const H = { g };
  const x0 = -8, x1 = 8, zF = -20, zB = -34, yF = 1.0, yU = MYWIN.floor, yT = 16, T = 0.5;
  const CREAM = 0xf5d98b, TRIM = 0xffffff;
  const glass = new THREE.MeshStandardMaterial({ color: 0x9fd3f2, roughness: 0.08, metalness: 0.2, emissive: new THREE.Color(0xffd27a), emissiveIntensity: 0 });
  H.winMat = glass;
  const inner = new THREE.MeshStandardMaterial({ map: wallpaper('#dbe8ff', '#a8c0f0'), roughness: 0.9 });
  const wF = sidingMat(CREAM, 16, 15), wS = sidingMat(CREAM, 14, 15);
  slab(g, x0 - 0.3, x1 + 0.3, 0, yF, zB - 0.3, zF + 0.3, mat(0x9b9189, { roughness: 0.9 }));
  const fm = [wF, wF, wF, wF, wF, inner];
  slab(g, x0, x1, yF, yT, zF - T, zF, fm);
  slab(g, x0, x1, yF, yT, zB, zB + T, [wF, wF, wF, wF, inner, wF]);
  slab(g, x0, x0 + T, yF, yT, zB, zF, [inner, wS, wS, wS, wS, wS]);
  // the right wall (faces Finn's house) with my bedroom window hole
  const wz0 = SIDE_Z - 1.6, wz1 = SIDE_Z + 1.6, wy0 = MYWIN.sill, wy1 = MYWIN.sill + 3.4;
  const rm = [wS, inner, wS, wS, wS, wS];
  slab(g, x1 - T, x1, yF, wy0, zB, zF, rm); slab(g, x1 - T, x1, wy1, yT, zB, zF, rm);
  slab(g, x1 - T, x1, wy0, wy1, wz1, zF, rm); slab(g, x1 - T, x1, wy0, wy1, zB, wz0, rm);
  const wood = new THREE.MeshStandardMaterial({ map: K.woodTex(), color: 0xe8c9a0, roughness: 0.7 });
  slab(g, x0 + T, x1 - T, yU - 0.4, yU, zB + T, zF - T, wood);
  slab(g, x0 + T, x1 - T, yT - 0.4, yT, zB + T, zF - T, mat(0xfbfbf8));
  slab(g, 0.8, 1.2, yU, yT - 0.4, zB + T, zF - T, inner);   // divider: my room is x 1.2 .. 7.5 (world -12.8 .. -6.5)
  // my room: a bed (blue), a desk, a rug, a poster, the wall clock (8:00), a lamp
  box(g, 3.4, 1.4, 5.0, 0xe0453a, 3.4, yU + 0.7, -30.8, { r: 0.12 }); box(g, 3.4, 0.6, 5.0, 0xffffff, 3.4, yU + 1.5, -30.8, { r: 0.2 });
  box(g, 3.4, 2.6, 0.4, 0x8a5a3a, 3.4, yU + 1.3, -33.3, { r: 0.08 });
  box(g, 3.0, 0.25, 1.8, 0x9a6a43, 2.4, yU + 2.6, -21.6, { r: 0.05 }); for (const [sx, sz] of [[1.1, -20.9], [3.7, -20.9], [1.1, -22.3], [3.7, -22.3]]) box(g, 0.2, 2.6, 0.2, 0x7a4a2a, sx, yU + 1.3, sz, { r: 0.03 });
  const rug = new THREE.Mesh(new THREE.CircleGeometry(2.2, 24), mat(0xffd34d, { roughness: 1 })); rug.rotation.x = -Math.PI / 2; rug.position.set(4.4, yU + 0.02, -26); g.add(rug);
  const poster = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 3.2), new THREE.MeshStandardMaterial({ map: posterTex('#2f8fd6', '#1c3f8a', 'SPACE'), roughness: 0.8 }));
  poster.position.set(1.25, yU + 4.4, -28.6); poster.rotation.y = Math.PI / 2; g.add(poster);
  H.clock = new THREE.Mesh(new THREE.CircleGeometry(1.0, 32), new THREE.MeshStandardMaterial({ map: clockTex(8, 0), roughness: 0.5 }));
  H.clock.position.set(1.25, yU + 4.9, -23.4); H.clock.rotation.y = Math.PI / 2; g.add(H.clock);
  const cr = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.1, 8, 32), mat(0xe0453a)); cr.position.copy(H.clock.position); cr.rotation.y = Math.PI / 2; g.add(cr);
  H.roomLight = new THREE.PointLight(0xffe2b0, 30, 22, 1.4); H.roomLight.position.set(4, yU + 6, -25); g.add(H.roomLight);
  // the window: frame, the outer sill ledge, the upper glass, a lower sash that lifts
  const TR = mat(TRIM, { roughness: 0.6 });
  slab(g, x1 - 0.1, x1 + 0.35, wy0 - 0.3, wy0, wz0 - 0.5, wz1 + 0.5, TR);
  slab(g, x1, x1 + 1.05, wy0 - 0.25, wy0, wz0 - 0.4, wz1 + 0.4, TR);
  slab(g, x1 - 0.1, x1 + 0.3, wy1, wy1 + 0.35, wz0 - 0.5, wz1 + 0.5, TR);
  slab(g, x1 - 0.1, x1 + 0.3, wy0, wy1, wz0 - 0.4, wz0, TR); slab(g, x1 - 0.1, x1 + 0.3, wy0, wy1, wz1, wz1 + 0.4, TR);
  const gl = new THREE.MeshStandardMaterial({ color: 0xe8f6ff, roughness: 0.4, metalness: 0, transparent: true, opacity: 0.06, depthWrite: false, envMapIntensity: 0.2 }); gl.visible = false;
  slab(g, x1 - 0.16, x1 - 0.1, wy0 + 1.7, wy1, wz0, wz1, gl);
  slab(g, x1 - 0.18, x1 - 0.02, wy0 + 1.62, wy0 + 1.78, wz0, wz1, TR);
  H.sash = new THREE.Group(); H.sash.position.set(x1 + 0.05, wy0 + 0.85, SIDE_Z); g.add(H.sash);
  slab(H.sash, -0.03, 0.03, -0.85, 0.85, -1.6, 1.6, gl);
  slab(H.sash, -0.1, 0.1, 0.72, 0.85, -1.6, 1.6, TR); slab(H.sash, -0.1, 0.1, -0.85, -0.72, -1.6, 1.6, TR);
  const streak = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 3.4), new THREE.MeshBasicMaterial({ map: TXC.get('streak'), transparent: true, depthWrite: false }));
  streak.position.set(x1 + 0.12, (wy0 + wy1) / 2, SIDE_Z); streak.rotation.y = Math.PI / 2; g.add(streak); H.streak = streak;
  H.open = (k) => { H.sash.position.y = wy0 + 0.85 + k * 1.55; };
  // front: windows with blue shutters, a blue door, a small porch
  H.wins = [];
  for (const wx of [-4.6, 4.6]) H.wins.push(frontWindow(g, wx, 5.2, zF, 2.6, 3.4, { trim: TRIM, shutter: 0x2f8fd6, glass }));
  for (const wx of [-4.6, 0, 4.6]) H.wins.push(frontWindow(g, wx, 12.0, zF, 2.4, 3.0, { trim: TRIM, shutter: 0x2f8fd6, glass }));
  for (const sx of [x0 + 0.2, x1 - 0.2]) box(g, 0.6, yT - yF, 0.7, TRIM, sx, (yF + yT) / 2, zF + 0.1, { r: 0.04 });
  box(g, 3.6, 6.6, 0.4, TRIM, 0, 4.3, zF + 0.1, { r: 0.04 });
  box(g, 3.0, 6.1, 0.3, 0x2f6fd6, 0, 4.1, zF + 0.3, { r: 0.04 });
  box(g, 0.3, 0.3, 0.3, 0xf2c14e, 1.0, 4.0, zF + 0.5, { r: 0.1, matOpts: { metalness: 0.6, roughness: 0.3 } });
  box(g, 5.4, 0.5, 2.2, 0xb9b2a8, 0, 0.75, zF + 1.1, { r: 0.05 }); box(g, 5.4, 0.5, 1.4, 0xb9b2a8, 0, 0.25, zF + 2.6, { r: 0.05 });
  slab(g, -2.0, 2.0, 0.02, 0.1, zF + 3.2, -12, mat(0xd8d2c6));   // the path
  // a side-gable roof (ridge along x): the gables face the sides
  const gh = 6.4;
  const tri = new THREE.Shape(); tri.moveTo(-7, 0); tri.lineTo(7, 0); tri.lineTo(0, gh); tri.lineTo(-7, 0);
  for (const sx of [x0, x1 - 0.4]) { const ga = new THREE.Mesh(new THREE.ExtrudeGeometry(tri, { depth: 0.4, bevelEnabled: false }), sidingMat(CREAM, 14, gh)); ga.rotation.y = Math.PI / 2; ga.position.set(sx, yT, -27); shadowAll(ga); g.add(ga); }
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x3e6fb0, map: K.shingleTex(), roughness: 0.85 });
  const ang = Math.atan2(gh, 7), len = Math.hypot(7, gh) + 1.2;
  for (const s of [-1, 1]) { const r = new THREE.Mesh(new THREE.BoxGeometry(17.6, 0.6, len), roofMat); r.position.set(0, yT + gh / 2 + 0.4, -27 + s * 3.55); r.rotation.x = s * ang; shadowAll(r); g.add(r); }
  box(g, 2.0, 5, 2.0, 0xa0523d, -4, yT + 5, -29, { r: 0.05 });
  K.bush(g, -6.6, -18.6, 1.0, 0x5dbb4f, 0xff5c8a); K.bush(g, 6.2, -18.4, 0.9, 0x5dbb4f, 0xffffff);
  H.lampMat = new THREE.MeshStandardMaterial({ color: 0xfff1c2, emissive: new THREE.Color(0xffb85c), emissiveIntensity: 0, roughness: 0.3 });
  box(g, 0.6, 0.9, 0.4, 0, 2.6, 6.6, zF + 0.4, { r: 0.06, material: H.lampMat });
  H.reset = () => { H.open(0); H.roomLight.intensity = 30; glass.emissiveIntensity = 0; H.lampMat.emissiveIntensity = 0; };
  return H;
}

// ---------- vehicles ----------
// the moving truck (drives along +x; the cab at +x; the passenger window on the +z side is open)
function movingTruck(p) {
  const g = new THREE.Group(); p.add(g);
  const white = mat(0xfbfbf8, { roughness: 0.5 }), orange = mat(0xf28c28, { roughness: 0.4 });
  const side = new THREE.MeshStandardMaterial({ map: truckTex(), roughness: 0.5 });
  const cargo = new THREE.Mesh(new THREE.BoxGeometry(14, 7, 5.4), [white, white, white, white, side, side]); cargo.position.set(-2, 5.2, 0); g.add(cargo);
  box(g, 15, 0.8, 5.6, 0x3a3d45, -1.5, 1.4, 0, { r: 0.05 });
  // the cab: floor, back, roof, front with a windshield, the +z door with an open window, the -z door
  box(g, 4.6, 2.6, 5.2, 0, 7.6, 2.4, 0, { r: 0.2, material: orange });
  box(g, 0.5, 2.6, 5.2, 0, 9.65, 4.9, 0, { r: 0.1, material: orange });   // the front under the windshield... and above:
  box(g, 0.3, 2.4, 4.6, 0, 9.85, 5.0, 0, { r: 0.05, material: mat(0x23344d, { roughness: 0.1, metalness: 0.3 }) });
  box(g, 4.8, 0.5, 5.3, 0, 7.6, 6.45, 0, { r: 0.15, material: orange });
  box(g, 0.5, 2.6, 5.2, 0, 5.55, 4.9, 0, { r: 0.05, material: orange });
  box(g, 4.4, 2.6, 0.3, 0, 7.6, 4.9, -2.45, { r: 0.05, material: orange });
  box(g, 0.4, 2.6, 0.3, 0, 9.6, 4.9, 2.45, { r: 0.05, material: orange }); box(g, 0.4, 2.6, 0.3, 0, 5.6, 4.9, 2.45, { r: 0.05, material: orange });
  box(g, 0.5, 0.8, 1.2, 0xfff3c4, 9.95, 2.6, 1.7, { r: 0.1 }); box(g, 0.5, 0.8, 1.2, 0xfff3c4, 9.95, 2.6, -1.7, { r: 0.1 });
  box(g, 2.2, 1.0, 4.4, 0x6b4a3a, 6.6, 3.8, 0.4, { r: 0.1 });   // the seat
  for (const sx of [-6.5, -3.2, 7.6]) for (const sz of [-2.6, 2.6]) { const w = new THREE.Mesh(geo('ftwheel', () => new THREE.CylinderGeometry(1.3, 1.3, 0.9, 18)), mat(0x1a1a1e, { roughness: 0.8 })); w.rotation.x = Math.PI / 2; w.position.set(sx, 1.3, sz); g.add(w); }
  // the open back: a dark inside, a ramp, boxes inside
  box(g, 0.2, 6.4, 4.8, 0x2a2420, -9.05, 5.2, 0, { r: 0.02 });
  const ramp = box(g, 4.4, 0.25, 3.4, 0x9aa0aa, -11.0, 1.0, 0, { r: 0.04, matOpts: { metalness: 0.6, roughness: 0.4 } }); ramp.rotation.z = 0.42;
  g.userData.ramp = ramp;
  shadowAll(g);
  return g;
}
function fireTruck(p) {
  const g = new THREE.Group(); p.add(g);
  const red = mat(0xd9303d, { roughness: 0.35, metalness: 0.15 });
  box(g, 5.6, 4.2, 15, 0, 0, 3.4, -1.5, { r: 0.25, material: red });
  box(g, 5.4, 4.4, 4.6, 0, 0, 3.6, 8.4, { r: 0.4, material: red });
  box(g, 5.0, 1.8, 0.2, 0, 0, 4.6, 10.72, { r: 0.05, material: mat(0x23344d, { roughness: 0.1 }) });
  box(g, 5.8, 0.6, 20, 0xdfe3ea, 0, 1.5, 0.6, { r: 0.1, matOpts: { metalness: 0.5, roughness: 0.3 } });
  for (const s of [-1, 1]) box(g, 0.2, 0.5, 14, 0xffffff, s * 2.85, 3.4, -1.5, { r: 0.05 });
  box(g, 1.6, 0.5, 0.7, 0xff3030, 0, 6.05, 8.0, { r: 0.15, matOpts: { emissive: new THREE.Color(0xff2020), emissiveIntensity: 0.6 } });
  box(g, 2.4, 1.0, 2.4, 0xdfe3ea, 0, 6.0, -3, { r: 0.1 });   // the turntable
  for (const s of [-1, 1]) for (const sz of [-6.5, 7.6]) { const w = new THREE.Mesh(geo('ftwheel', () => new THREE.CylinderGeometry(1.3, 1.3, 0.9, 18)), mat(0x1a1a1e, { roughness: 0.8 })); w.rotation.z = Math.PI / 2; w.position.set(s * 2.75, 1.3, sz); g.add(w); }
  shadowAll(g);
  return g;
}
// a long silver ladder along its local +z (length L), rungs every 1.05
function ladder(p, L = 22) {
  const g = new THREE.Group(); p.add(g);
  for (const s of [-1, 1]) box(g, 0.28, 0.28, L, 0xdfe3ea, s * 1.1, 0, L / 2, { r: 0.05, matOpts: { metalness: 0.55, roughness: 0.3 } });
  for (let k = 0; k * 1.05 < L - 0.4; k++) box(g, 2.2, 0.16, 0.16, 0xdfe3ea, 0, 0, 0.5 + k * 1.05, { r: 0.03, matOpts: { metalness: 0.55, roughness: 0.3 } });
  shadowAll(g);
  return g;
}

// ---------- hand props ----------
function holdIn(c, obj, side = 'R', off = [0, -2.1, 0.25], rot = [0, 0, 0]) {
  const sh = side === 'R' ? c.shR : c.shL; sh.add(obj); obj.position.set(...off); obj.rotation.set(...rot); obj.traverse((q) => { q.userData.keep = true; }); return obj;
}
function keyRing() {
  const g = new THREE.Group();
  const brass = mat(0xe2b33c, { metalness: 0.8, roughness: 0.25 }), steel = mat(0xc8ced8, { metalness: 0.8, roughness: 0.25 });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.09, 8, 36), steel); g.add(ring);
  const r = rng(200);
  const kg = geo('keyblade', () => new THREE.BoxGeometry(0.12, 0.9, 0.05)), hg = geo('keyhead', () => new THREE.CylinderGeometry(0.2, 0.2, 0.06, 10));
  for (let k = 0; k < 44; k++) {
    const a = k / 44 * Math.PI * 2, kk = new THREE.Group(); kk.position.set(Math.cos(a) * 1.0, Math.sin(a) * 1.0, (r() - 0.5) * 0.2); kk.rotation.z = a - Math.PI / 2 + (r() - 0.5) * 0.5; g.add(kk);
    const m = r() < 0.5 ? brass : steel;
    const h = new THREE.Mesh(hg, m); h.rotation.x = Math.PI / 2; h.position.y = -0.2; kk.add(h);
    const b = new THREE.Mesh(kg, m); b.position.y = -0.75; kk.add(b);
    for (let t = 0; t < 2; t++) { const tooth = new THREE.Mesh(geo('keytooth', () => new THREE.BoxGeometry(0.1, 0.1, 0.05)), m); tooth.position.set(0.09, -0.85 - t * 0.22, 0); kk.add(tooth); }
  }
  shadowAll(g);
  return g;
}
function scissors() {
  const g = new THREE.Group();
  const steel = mat(0xd8dde6, { metalness: 0.8, roughness: 0.25 }), red = mat(0xe0453a, { roughness: 0.4 });
  g.userData.blades = [-1, 1].map((s) => {
    const b = new THREE.Group(); g.add(b);
    const bl = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.03, 1.3), steel); bl.position.z = 0.6; b.add(bl);
    const h = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.07, 8, 16), red); h.position.set(s * 0.18, 0, -0.45); h.rotation.x = Math.PI / 2; b.add(h);
    return b;
  });
  g.userData.snip = (k) => { g.userData.blades[0].rotation.y = 0.35 * (1 - k); g.userData.blades[1].rotation.y = -0.35 * (1 - k); };
  return g;
}
function halfCookie() {
  const g = new THREE.Group();
  const c = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.14, 20, 1, false, 0, Math.PI), mat(0xd9a05a, { roughness: 0.8 })); c.rotation.x = Math.PI / 2; g.add(c);
  for (const [x, y] of [[0.2, 0.15], [-0.15, 0.25], [0.05, 0.35]]) { const ch = new THREE.Mesh(geo('chip', () => new THREE.SphereGeometry(0.06, 6, 4)), mat(0x4a2a14)); ch.position.set(x, y, 0.07); g.add(ch); }
  return g;
}
function policeCap() {
  const g = new THREE.Group();
  const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.78, 0.7, 0.5, 20), mat(0x1f3166, { roughness: 0.6 })); crown.position.y = 0.25; g.add(crown);
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.72, 0.18, 20), mat(0x0f1a3a)); band.position.y = 0.06; g.add(band);
  box(g, 1.1, 0.08, 0.55, 0x0f1a3a, 0, -0.02, 0.75, { r: 0.04 });
  const badge = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.05, 6), mat(0xf2c14e, { metalness: 0.7, roughness: 0.25 })); badge.rotation.x = Math.PI / 2; badge.position.set(0, 0.25, 0.75); g.add(badge);
  return g;
}
function bone(s = 1) {
  const g = new THREE.Group(); g.scale.setScalar(s); const m = mat(0xfaf4e4, { roughness: 0.6 });
  box(g, 0.22, 0.22, 1.3, 0, 0, 0, 0, { r: 0.1, material: m });
  for (const z of [-0.65, 0.65]) for (const x of [-0.15, 0.15]) { const b = new THREE.Mesh(geo('bonek', () => new THREE.SphereGeometry(0.2, 10, 8)), m); b.position.set(x, 0, z); g.add(b); }
  return g;
}
// Mr. Ortiz's tree costume (a leafy crown, branch arms, bark stripes)
function treeCostume(c) {
  const parts = [];
  const lm = (col) => mat(col, { roughness: 0.88, flatShading: true });
  const greens = [0x4fae45, 0x5dbb4f, 0x68c457, 0x3f9b3c];
  const cr = rng(4), crown = new THREE.Group(); crown.position.y = 1.2; c.head.add(crown); parts.push(crown);
  for (let k = 0; k < 10; k++) { const a = k / 9 * 6.283 + cr() * 0.5, d = k ? 0.9 + cr() * 0.6 : 0; const m = new THREE.Mesh(geo('leafIco', () => new THREE.IcosahedronGeometry(1, 1)), lm(greens[k % 4])); m.position.set(Math.cos(a) * d, 0.6 + cr() * 0.9, Math.sin(a) * d * 0.7); m.scale.setScalar(0.8 + cr() * 0.4); crown.add(m); }
  for (const sh of [c.shL, c.shR]) {
    parts.push(box(sh, 0.3, 2.6, 0.3, 0x7a5236, 0, -2.4, 0, { r: 0.06 }));
    for (let k = 0; k < 3; k++) { const m = new THREE.Mesh(geo('leafIco', () => new THREE.IcosahedronGeometry(1, 1)), lm(greens[(k + 1) % 4])); m.position.set((k - 1) * 0.5, -3.5 - k * 0.2, 0); m.scale.setScalar(0.55); sh.add(m); parts.push(m); }
  }
  for (let k = 0; k < 6; k++) parts.push(box(c.torso, 0.14, 2.1, 0.06, 0x5a3a24, -0.8 + k * 0.32, 1.0, 0.53, { r: 0.02, cast: false }));
  parts.forEach((q) => q.traverse((m) => { m.userData.keep = true; }));
  return parts;
}

// ---------- light moods: 0 day, 1 golden/sunset, 2 night ----------
const PAL = [
  { sun: 0xfff0d6, si: 3.0, hemi: 0xdcefff, hi: 1.25, top: 0x2f86e0, bot: 0xcfe8ff, fog: 0xcfe6fb },
  { sun: 0xffa868, si: 2.6, hemi: 0xffd0b0, hi: 1.0, top: 0x5a6ad8, bot: 0xffb07a, fog: 0xf6c09a },
  { sun: 0x8fa8ff, si: 0.6, hemi: 0x7a8ad8, hi: 0.55, top: 0x0b1440, bot: 0x2a3a7a, fog: 0x1c2858 },
];
const cA = new THREE.Color(), cB = new THREE.Color();
const mixC = (a, b, k) => cA.setHex(a).lerp(cB.setHex(b), k).getHex();

// ======================= the street =======================
export function makeStreet48() {
  const scene = new THREE.Scene();
  const S = { scene, chars: {} };
  Object.assign(S, K.daylight(scene, { shadow: 50 }));
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000), new THREE.MeshStandardMaterial({ map: K.grassTex(), roughness: 0.95 }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  K.mountains(scene, { r0: 900, r1: 1150, n: 30 });
  // rolling green hills behind the houses (the string runs off over them at the end)
  const hillM = new THREE.MeshStandardMaterial({ color: 0x6fb85a, roughness: 1, flatShading: true });
  for (const [x, z, sx, sy] of [[-60, -260, 140, 46], [90, -320, 160, 60], [-10, -480, 220, 90], [200, -520, 200, 80], [-220, -420, 180, 70]]) {
    const h = new THREE.Mesh(geo('hill', () => new THREE.SphereGeometry(1, 18, 10, 0, 6.283, 0, Math.PI / 2)), hillM); h.position.set(x, -2, z); h.scale.set(sx, sy, sx * 0.7); h.receiveShadow = true; scene.add(h);
  }
  K.roadX(scene, -400, 400, 0);
  const fr = rng(48), spots = [];
  while (spots.length < 260) {
    const x = (fr() - 0.5) * 700, z = (fr() - 0.5) * 700;
    if (Math.abs(z) < 36 && Math.abs(x) < 300) continue;
    if (z < -36 && z > -70 && Math.abs(x) < 40) continue;
    spots.push([x, z, 0.9 + fr() * 0.7]);
  }
  K.forest(scene, spots, { seed: 12 });
  S.stars = stars(scene, 700, 5); S.stars.material.opacity = 0;
  // the moon
  S.moon = new THREE.Sprite(new THREE.SpriteMaterial({ map: canvasTex(128, 128, (g, w) => { const gr = g.createRadialGradient(64, 64, 20, 64, 64, 64); gr.addColorStop(0, 'rgba(255,250,225,1)'); gr.addColorStop(0.5, 'rgba(255,245,210,1)'); gr.addColorStop(0.55, 'rgba(255,240,200,0.35)'); gr.addColorStop(1, 'rgba(255,240,200,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, w); }), transparent: true, depthWrite: false, fog: false }));
  S.moon.position.set(-120, 260, -600); S.moon.scale.set(90, 90, 1); scene.add(S.moon); S.moon.visible = false;

  // the two houses, the fence, other houses on the street
  S.fh = finnHouse(scene, S);
  S.mh = myHouse(scene, S);
  { const f = new THREE.Group(); scene.add(f);
    for (let z = -12.6; z > -42; z -= 1.05) box(f, 0.22, 2.5, 0.42, 0xfbfbf8, FENCE_X, 1.25, z, { r: 0.04 });
    for (const y of [0.7, 1.8]) box(f, 0.16, 0.22, 29.4, 0xfbfbf8, FENCE_X - 0.18, y, -27.3, { r: 0.03 });
    for (let z = -12.6; z > -42; z -= 5.25) box(f, 0.42, 2.9, 0.42, 0xfbfbf8, FENCE_X, 1.45, z, { r: 0.05 });
    // back fences
    for (let x = -24; x < 24; x += 1.05) box(f, 0.42, 2.5, 0.22, 0xfbfbf8, x, 1.25, -42, { r: 0.04 }); }
  K.flowerBed(scene, -18.5, -16.6, 4, 1.4); K.flowerBed(scene, 21, -16.4, 2.6, 1.4, [0xffd34d, 0xffffff, 0xff8fb8]);
  K.leafyTree(scene, -27, -14, 1.05, 3); K.leafyTree(scene, 27, -36, 1.2, 5); K.leafyTree(scene, -28, -38, 1.1, 8);
  S.lamps = [K.lampPost(scene, -2, -9, 0), K.lampPost(scene, 34, -9, 0), K.lampPost(scene, -36, 9, Math.PI), K.lampPost(scene, 20, 9, Math.PI)];
  K.mailbox(scene, -10.5, -11.2, 0, 0x2f8fd6); K.mailbox(scene, 9.6, -11.2, 0, 0x2e9e5b);
  K.hydrant(scene, 28, -10);
  S.cottages = [];
  S.cottages.push(K.cottage(scene, { x: NEIGH[0], z: NEIGH[1], siding: 0xffc2d4, roof: 0x8a3a5a, door: 0x2f8fd6, shutter: 0xffffff, seed: 2 }));
  S.cottages.push(K.cottage(scene, { x: ORTIZ_H[0], z: ORTIZ_H[1], siding: 0xc8e6a0, roof: 0x5a7a3a, door: 0xe0453a, shutter: 0x7a5236, seed: 3 }));
  S.cottages.push(K.cottage(scene, { x: -22, z: 22, ry: Math.PI, siding: 0xd8c8f0, roof: 0x5a4a8a, door: 0xffd34d, shutter: 0x5a4a8a, seed: 4 }));
  S.cottages.push(K.cottage(scene, { x: 24, z: 22, ry: Math.PI, siding: 0xffe0b0, roof: 0xb5473a, door: 0x2e9e5b, shutter: 0x2e9e5b, seed: 5 }));
  S.cottages.push(K.cottage(scene, { x: 82, z: -20, siding: 0xbfe0ff, roof: 0x2f5d8a, door: 0xff6f91, shutter: 0xffffff, seed: 6 }));
  S.cottages.push(K.cottage(scene, { x: -82, z: -20, siding: 0xfff0c0, roof: 0xb5473a, door: 0x2f5d8a, shutter: 0x2f5d8a, seed: 7 }));
  S.cottages.push(K.cottage(scene, { x: 68, z: 22, ry: Math.PI, siding: 0xffd0c0, roof: 0x7a3a2a, door: 0x2f8fd6, shutter: 0xffffff, seed: 8 }));
  S.cottages.push(K.cottage(scene, { x: -66, z: 22, ry: Math.PI, siding: 0xc8f0e0, roof: 0x2a7a6a, door: 0xe0453a, shutter: 0xffffff, seed: 9 }));
  S.winMats = [S.fh.winMat, S.mh.winMat, ...S.cottages.map((c) => c.winMat)];
  S.lampMats = [...S.lamps, S.fh.lampMat, S.mh.lampMat, ...S.cottages.map((c) => c.lampMat)];

  // ---------- the tin-can phone ----------
  S.myCan = tinCan('#2f8fd6', '#ffffff', 'ME'); scene.add(S.myCan);
  S.fCan = tinCan('#2e9e5b', '#ffffff', 'FINN'); scene.add(S.fCan);
  S.strA = stringTube(scene); S.strB = stringTube(scene); S.strW = stringTube(scene); S.strL = stringTube(scene);
  S.knot = new THREE.Group(); scene.add(S.knot);
  { const km = mat(0xc8202a, { roughness: 0.6 });
    const k1 = new THREE.Mesh(new THREE.TorusKnotGeometry(0.16, 0.07, 32, 6, 2, 3), km); S.knot.add(k1);
    for (const s of [-1, 1]) { const t = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.04, 0.5, 6), km); t.position.set(s * 0.08, -0.28, 0.05 * s); t.rotation.z = s * 0.5; S.knot.add(t); }
    shadowAll(S.knot); }
  const frayM = mat(0xe86a70, { roughness: 0.9 });
  S.frays = [0, 1].map(() => { const f = new THREE.Group(); scene.add(f); for (let k = 0; k < 4; k++) { const b = new THREE.Mesh(geo('fray', () => new THREE.CylinderGeometry(0.018, 0.01, 0.34, 4)), frayM); b.position.y = -0.14; b.rotation.z = (k - 1.5) * 0.35; b.rotation.x = (k % 2 ? 0.3 : -0.3); f.add(b); } return f; });
  const canBottom = (can) => { can.updateMatrixWorld(true); return new THREE.Vector3(CAN_L / 2 + 0.05, 0, 0).applyMatrix4(can.matrixWorld); };
  const placeCans = () => { S.myCan.position.set(...MYCAN); S.myCan.rotation.set(0, 0, 0); S.fCan.position.set(...FCAN); S.fCan.rotation.set(0, Math.PI, 0); };
  // hang a cut half from point a: down the side of the gap, a little swing; returns the end point
  const hang = (a, dir, T, len = 5.2, ph = 0) => {
    const sw = Math.sin(T * 1.3 + ph) * 0.12, sw2 = Math.sin(T * 0.9 + ph) * 0.15;
    return [[a.x, a.y, a.z], [a.x + dir * 0.32, a.y - 0.25, a.z], [a.x + dir * 0.5 + sw * 0.3, a.y - 1.4, a.z + sw2 * 0.4], [a.x + dir * 0.55 + sw, a.y - len * 0.6, a.z + sw2], [a.x + dir * 0.5 + sw * 1.6, a.y - len, a.z + sw2 * 1.4]];
  };
  const setFray = (f, p, up = [0, 1, 0]) => { f.visible = true; f.position.set(p[0], p[1], p[2]); f.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...up).normalize()); };
  const sag = (a, b, s = 0.3, n = 9) => Array.from({ length: n }, (_, i) => { const t = i / (n - 1); return [lerp(a.x, b.x, t), lerp(a.y, b.y, t) - Math.sin(t * Math.PI) * s, lerp(a.z, b.z, t)]; });
  // the string's state. o: { place: false to keep can positions set by the caller, my: [x,y,z] end held in my hand, ... }
  S.phone = (mode, T = 0, o = {}) => {
    if (!o.myHeld) { S.myCan.position.set(...MYCAN); S.myCan.rotation.set(0, 0, 0); }
    if (!o.fHeld) { S.fCan.position.set(...FCAN); S.fCan.rotation.set(0, Math.PI, 0); }
    S.myCan.visible = S.fCan.visible = true;
    for (const m of [S.strA, S.strB, S.strW, S.strL, S.knot, ...S.frays]) m.visible = false;
    const a = canBottom(S.myCan), b = canBottom(S.fCan);
    if (mode === 'cut') {
      const pa = hang(a, 1, T, o.lenA ?? 5.2, 0), pb = hang(b, -1, T, o.lenB ?? 5.2, 1.7);
      S.strA.userData.set(pa); S.strB.userData.set(pb);
      setFray(S.frays[0], pa[4]); setFray(S.frays[1], pb[4]);
    } else if (mode === 'taut' || mode === 'knot') {
      S.strW.userData.set(sag(a, b, o.sag ?? 0.28), 40);
      if (mode === 'knot') { const t = (KNOT_X - a.x) / (b.x - a.x); S.knot.visible = true; S.knot.position.set(KNOT_X, lerp(a.y, b.y, t) - Math.sin(t * Math.PI) * (o.sag ?? 0.28), lerp(a.z, b.z, t)); S.knot.rotation.set(0, 0, T * 0); }
    } else if (mode === 'snip') {   // the night I cut it: the string whole up to the cut at o.cutX, then the halves fall (o.fall 0..1)
      const f = o.fall ?? 0, cx = o.cutX ?? -3.6;
      if (f <= 0) S.strW.userData.set(sag(a, b, 0.28), 40);
      else {
        const pa = hang(a, 1, T, 5.2, 0), pb = hang(b, -1, T, 5.2, 1.7);
        const t = (cx - a.x) / (b.x - a.x);
        const sA = sag(a, new THREE.Vector3(cx, lerp(a.y, b.y, t) - Math.sin(t * Math.PI) * 0.28, a.z), 0.05, 5), sB = sag(new THREE.Vector3(cx, lerp(a.y, b.y, t) - Math.sin(t * Math.PI) * 0.28, a.z), b, 0.25, 5);
        const k = clamp(f);
        S.strA.userData.set(sA.map((q, i) => { const r = pa[i]; return [lerp(q[0], r[0], k), lerp(q[1], r[1], k), lerp(q[2], r[2], k)]; }));
        S.strB.userData.set(sB.reverse().map((q, i) => { const r = pb[i]; return [lerp(q[0], r[0], k), lerp(q[1], r[1], k), lerp(q[2], r[2], k)]; }));
      }
    } else if (mode === 'float') {   // l24: my end in my hand (o.my), Finn's end drifting over (o.k 0 hanging .. 1 in my hand)
      const k = clamp(o.k ?? 0), my = o.my;
      const pa = [[a.x, a.y, a.z], [lerp(a.x, my[0], 0.5), Math.min(a.y, my[1]) - 0.2, lerp(a.z, my[2], 0.5)], my];
      S.strA.userData.set(pa, 16);
      const pb0 = hang(b, -1, T, 5.2, 1.7), end = pb0[4];
      const e = [lerp(end[0], my[0] + 0.15, k), lerp(end[1], my[1], k) + Math.sin(k * Math.PI) * 2.5, lerp(end[2], my[2], k)];
      const mid = [lerp(b.x, e[0], 0.5), lerp(b.y, e[1], 0.5) - 0.8 * (1 - k) - 0.3, lerp(b.z, e[2], 0.5)];
      S.strB.userData.set([[b.x, b.y, b.z], [b.x - 0.3, b.y - 0.2, b.z], mid, e], 24);
      if (o.tied) { S.knot.visible = true; S.knot.position.set(my[0] + 0.08, my[1], my[2]); }
      return e;
    } else if (mode === 'long') {   // from my can off over the hills
      const pts = [[a.x, a.y, a.z], [a.x + 1.6, a.y + 0.2, a.z - 1], [a.x + 4, a.y + 2.5, a.z - 12], [a.x + 10, a.y + 9, a.z - 60], [a.x + 30, 50, -240], [a.x + 70, 100, -470], [a.x + 120, 160, -800]];
      S.strL.userData.set(pts, 160, 0.09);
      S.knot.visible = true; S.knot.position.set(a.x + 0.9, a.y + 0.08, a.z - 0.35);
    }
  };
  // a can in a hand (c: the character, which: S.myCan / S.fCan; to the ear or mouth: the open end toward the face)
  S.canInHand = (can, c, side = 'R') => {
    c.root.updateMatrixWorld(true);
    const sh = side === 'R' ? c.shR : c.shL; const v = new THREE.Vector3(0, -2.05, 0.35); sh.localToWorld(v);
    can.position.copy(v); can.rotation.set(0, c.root.rotation.y - Math.PI / 2, 0);   // the bottom (+x) points the way the character faces
    return v;
  };
  // a can held up at the face: in front of the head (fwd), a little down (dy), to the side (sd); tilt for an ear
  S.canAtFace = (can, c, fwd = 0.95, dy = -0.3, sd = 0, yaw = 0) => {
    c.root.updateMatrixWorld(true); const v = new THREE.Vector3(); c.head.getWorldPosition(v);
    const k = c.root.scale.x, ry = c.root.rotation.y;
    v.x += Math.sin(ry) * fwd * k + Math.cos(ry) * sd * k; v.z += Math.cos(ry) * fwd * k - Math.sin(ry) * sd * k; v.y += (0.62 + dy) * k;
    can.position.copy(v); can.rotation.set(0, ry - Math.PI / 2 + yaw, 0); return v;
  };
  S.rings = [0, 1].map(() => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: ringTex(), transparent: true, depthWrite: false })); s.visible = false; scene.add(s); return s; });
  S.ring = (i, p, size, T, on = true) => { const s = S.rings[i]; s.visible = on; if (!on) return; s.position.set(p[0], p[1], p[2]); const k = 1 + 0.15 * Math.sin(T * 30); s.scale.set(size * k, size * k, 1); s.material.rotation = (i ? Math.PI : 0); };

  // ---------- characters ----------
  const mk = (k, look) => { const c = new Character(look); c.root.visible = false; scene.add(c.root); S.chars[k] = c; return c; };
  S.me = mk('me', ME); S.finn = mk('finn', FINN); S.gma = mk('gma', GRANDMA); S.mayor = mk('mayor', MAYOR); S.ortiz = mk('ortiz', ORTIZ);
  S.fire1 = mk('fire1', FIRE); S.fire2 = mk('fire2', FIRE2); S.mum = mk('mum', MUM); S.dad = mk('dad', DAD);
  S.lilMe = mk('lilMe', { ...ME, scale: 0.5 }); S.lilFinn = mk('lilFinn', { ...FINN, scale: 0.5 });
  for (const c of [S.lilMe, S.lilFinn]) c.head.scale.setScalar(1.32);
  S.lilMum = mk('lilMum', MUM); S.lilDad = mk('lilDad', { ...DAD, beard: 0 });
  S.keys = holdIn(S.mayor, keyRing(), 'R', [0, -2.4, 0.9], [0, 0, 0]); S.keys.scale.setScalar(1.05);
  S.scis = holdIn(S.me, scissors(), 'R', [0, -2.2, 0.4], [Math.PI / 2, 0, 0]); S.scis.scale.setScalar(1.2);
  S.cookie = holdIn(S.lilMe, halfCookie(), 'R', [0, -2.25, 0.5], [0, 0, 0]); S.cookie.scale.setScalar(1.3);
  S.letter = holdIn(S.dad, (() => { const g = new THREE.Group(); box(g, 1.2, 1.6, 0.05, 0xffffff, 0, 0, 0, { r: 0.02 }); for (let k = 0; k < 4; k++) box(g, 0.8, 0.07, 0.06, 0x9aa0aa, 0, 0.4 - k * 0.25, 0.01, { r: 0.01 }); return g; })(), 'R', [0, -2.2, 0.4], [-0.3, 0, 0]);
  S.heldBox = holdIn(S.mum, cardboard(2.2, 1.6, 1.8, 'KITCHEN'), 'R', [-1.5, -2.3, 0.9], [0, 0, 0]);
  S.heldBox2 = holdIn(S.dad, cardboard(2.4, 1.8, 1.8, 'BOOKS'), 'R', [-1.5, -2.4, 0.9], [0, 0, 0]);
  // Sergeant Sniffles
  S.sniff = new Pet({ kind: 'dog', fur: 0xa8683a, belly: 0xe8c49a, ear: 0x6a3a1e, collar: 0x1f3166, tag: 0xf2c14e, scale: 1.15 }); S.sniff.root.visible = false; scene.add(S.sniff.root);
  S.cap = policeCap(); S.sniff.head.add(S.cap); S.cap.position.set(0, 0.86, -0.05);
  S.pets = [S.sniff];
  S.putDog = (d, x, z, ry, pose = {}, y = 0) => { d.root.visible = true; d.at(x, y, z, ry); d.pose(pose); return d; };
  S.put = (c, x, z, ry, pose = {}, face = 'neutral', y = 0) => { c.root.visible = true; c.at(x, y, z, ry); c.pose(pose); if (face) c.setFace(face); return c; };
  // dirt: a hole mound and flying clods
  S.mound = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 8, 0, 6.283, 0, Math.PI / 2), mat(0x7a5236, { roughness: 1, flatShading: true })); S.mound.scale.set(1.3, 0.5, 1.1); scene.add(S.mound);
  S.clods = Array.from({ length: 8 }, () => { const m = new THREE.Mesh(geo('clod', () => new THREE.DodecahedronGeometry(0.22)), mat(0x6a4426, { flatShading: true })); scene.add(m); return m; });
  S.dig = (x, z, T, on = true, k = 1) => {
    S.mound.visible = on; S.mound.position.set(x, 0, z); S.mound.scale.set(1.3 * k, 0.5 * k, 1.1 * k);
    S.clods.forEach((c, i) => { c.visible = on; if (!on) return; const ph = ((T * 2.2 + i / 8) % 1); c.position.set(x + Math.sin(i * 2.3) * 0.6, 0.3 + ph * 2.6 - ph * ph * 2.6, z - 0.5 - ph * 2.2); c.rotation.set(T * 5 + i, T * 3, 0); });
  };
  // boxes: on the lawn, the porch and by the truck
  S.boxes = []; { const r = rng(9); const lbl = ['', "FINN'S ROOM", 'TOYS', '', 'FRAGILE', '', 'BOOKS', '', 'KITCHEN', ''];
    for (let k = 0; k < 10; k++) { const b = cardboard(2.0 + r() * 0.6, 1.4 + r() * 0.6, 1.8 + r() * 0.4, lbl[k]); scene.add(b); S.boxes.push(b); } }
  S.boxesAt = (spots) => S.boxes.forEach((b, i) => { const s = spots[i]; b.visible = !!s; if (s) { b.position.set(s[0], s[1] ?? 0, s[2]); b.rotation.set(0, s[3] ?? 0, 0); } });
  // vehicles
  S.truck = movingTruck(scene); S.truck.visible = false;
  S.ftruck = fireTruck(scene); S.ftruck.visible = false;
  S.ladder = ladder(scene, 22); S.ladder.visible = false;
  // marbles, sparkles, puffs
  S.marbles = [marble(scene), marble(scene), marble(scene)];
  S.burst = K.sparkle(scene, 0xffe39a); S.burst2 = K.sparkle(scene, 0xffffff);
  S.puffs = Array.from({ length: 6 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: K.puffTex(), transparent: true, depthWrite: false, opacity: 0 })); s.visible = false; scene.add(s); return s; });
  S.puff = (i, p, age, size = 2) => { const s = S.puffs[i]; if (age < 0 || age > 0.6) { s.visible = false; return; } s.visible = true; s.position.set(p[0], p[1] + age * 1.5, p[2]); const k = size * (0.6 + age * 2.0); s.scale.set(k, k, 1); s.material.opacity = 0.9 * (1 - age / 0.6); };
  // the crowd in front of Finn's house
  const cs = [];
  { const r = rng(21); for (let k = 0; k < 34; k++) { const row = Math.floor(k / 9); cs.push({ x: 4 + (k % 9) * 3.1 + (r() - 0.5) * 1.2 + (row % 2) * 1.4, z: -6.5 + row * 3.4 + (r() - 0.5) * 0.8, y: 0 }); } }
  S.crowd = new Crowd(scene, cs, { seed: 48, faces: ['gasp', 'shock', 'worried', 'stare', 'smile', 'happy', 'annoyed', 'nervous', 'sweet', 'laugh'], look: [FH[0], FH[1]] });
  S.crowd.visible = false;
  // night glow: window pools
  S.glowMat = new THREE.SpriteMaterial({ map: glowSprite(), color: 0xffc070, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 });
  for (const p of [[-5.6, MYWIN.y, SIDE_Z], [5.6, FWIN.y, SIDE_Z]]) { const s = new THREE.Sprite(S.glowMat); s.position.set(...p); s.scale.set(4.5, 4.5, 1); scene.add(s); }

  // ---------- moods ----------
  S.mood = 0;
  S.setMood = (k) => {
    k = clamp(k, 0, 2); S.mood = k;
    const i = Math.min(1, Math.floor(k)), f = k - i, A = PAL[i], B = PAL[i + 1];
    S.sun.color.setHex(mixC(A.sun, B.sun, f)); S.sun.intensity = lerp(A.si, B.si, f);
    S.hemi.color.setHex(mixC(A.hemi, B.hemi, f)); S.hemi.intensity = lerp(A.hi, B.hi, f);
    S.sky.material.uniforms.top.value.setHex(mixC(A.top, B.top, f));
    S.sky.material.uniforms.bottom.value.setHex(mixC(A.bot, B.bot, f));
    scene.fog.color.setHex(mixC(A.fog, B.fog, f));
    const night = clamp(k - 1);
    S.stars.material.opacity = night * 0.9; S.moon.visible = night > 0.3;
    for (const m of S.lampMats) m.emissiveIntensity = night * 2.2;
    for (const m of S.winMats) m.emissiveIntensity = night * 0.9;
    S.glowMat.opacity = night * 0.28;
    S.fh.roomLight.intensity = 12 + night * 40; S.mh.roomLight.intensity = 12 + night * 40;
  };
  S.light = (x, z, k = 1) => { S.sunAt(x, z, k); if (S.mood > 0.5 && S.mood < 1.5) S.sun.position.set(x + 90 * k, 40 * k, z + 60 * k); };
  S.reset = () => {
    S.setMood(0); S.light(0, -20, 1);
    S.fh.reset(); S.mh.reset(); S.fh.g.visible = true;
    for (const d of S.pets) d.root.visible = false;
    for (const m of S.marbles) m.g.visible = false;
    S.burst([0, 0, 0], 1, 0); S.burst2([0, 0, 0], 1, 0);
    for (const s of S.puffs) s.visible = false;
    for (const s of S.rings) s.visible = false;
    S.crowd.visible = false; S.truck.visible = false; S.ftruck.visible = false; S.ladder.visible = false;
    S.boxesAt([]); S.dig(0, 0, 0, false);
    S.keys.visible = true; S.scis.visible = false; S.cookie.visible = true; S.letter.visible = false; S.heldBox.visible = false; S.heldBox2.visible = false;
    S.cap.visible = true;
    for (const c of S.cottages) c.door.rotation.y = 0;
    S.phone('cut', 0);
  };
  S.reset();
  return S;
}

// ======================= the giant memory marble =======================
export function makeMarble() {
  const scene = new THREE.Scene();
  const S = { scene, chars: {} };
  const sky = skyDome(scene, 0x3a1c0a, 0x9a5a1a, 400);
  scene.fog = null;
  S.hemi = new THREE.HemisphereLight(0xfff0d0, 0x8a5a2a, 1.05); scene.add(S.hemi);
  S.sun = new THREE.DirectionalLight(0xfff0d6, 1.8); S.sun.position.set(10, 30, 20); S.sun.castShadow = true; S.sun.shadow.mapSize.set(1024, 1024);
  Object.assign(S.sun.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12, near: 1, far: 80 }); scene.add(S.sun);
  S.warm = new THREE.PointLight(0xffc070, 26, 40, 1.4); S.warm.position.set(0, 9, 6); scene.add(S.warm);
  // bokeh specks all round
  particles(scene, { count: 260, box: [90, 60, 60], center: [0, 8, -25], color: 0xffd27a, size: 1.4, seed: 4, opacity: 0.7 });
  particles(scene, { count: 120, box: [30, 20, 20], center: [0, 7, 0], color: 0xfff0c0, size: 0.35, seed: 9, opacity: 0.8 });
  // the glass: a rim shell, a faint tint, a highlight
  const R = 8.2, C = [0, 7, 0];
  S.R = R; S.C = C;
  const shell = new THREE.Mesh(new THREE.SphereGeometry(R, 64, 40), rimMat(0xffcf6a, 2.6, 1.5)); shell.position.set(...C); scene.add(shell);
  const tint = new THREE.Mesh(new THREE.SphereGeometry(R * 0.995, 48, 32), new THREE.MeshBasicMaterial({ color: 0xffb040, transparent: true, opacity: 0.06, depthWrite: false, side: THREE.BackSide, blending: THREE.AdditiveBlending })); tint.position.set(...C); scene.add(tint);
  const hi = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowSprite(), color: 0xffffff, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending }));
  hi.position.set(C[0] - R * 0.45, C[1] + R * 0.55, C[2] + R * 0.6); hi.scale.set(3.2, 2.2, 1); scene.add(hi);
  const swirl = new THREE.Mesh(new THREE.TorusGeometry(R * 0.98, 0.08, 6, 96), new THREE.MeshBasicMaterial({ color: 0xffe9b0, transparent: true, opacity: 0.14, depthWrite: false, blending: THREE.AdditiveBlending })); swirl.position.set(...C); scene.add(swirl); S.swirl = swirl;
  // the floor disc inside
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(6.6, 6.2, 0.6, 48), mat(0x6fb85a, { roughness: 0.95 })); disc.position.set(0, 1.4, 0); disc.receiveShadow = true; scene.add(disc); S.disc = disc;
  const mk = (k, look) => { const c = new Character(look); c.root.visible = false; scene.add(c.root); S.chars[k] = c; return c; };
  const D = {};
  // 1. Ortiz the tree in the school play: a stage, red curtains, a painted sun
  { const g = new THREE.Group(); scene.add(g); D.ortiz = g;
    box(g, 12, 0.5, 8, 0, 0, 1.9, 0, { r: 0.05, material: new THREE.MeshStandardMaterial({ map: K.woodTex(), color: 0xd8a070, roughness: 0.7 }) });
    for (const s of [-1, 1]) for (let k = 0; k < 4; k++) box(g, 1.0, 10, 0.6, 0xc8202a, s * (4.2 + k * 0.7), 6.6, -3.2 + k * 0.15, { r: 0.3 });
    box(g, 11, 1.4, 0.6, 0xc8202a, 0, 11.2, -3.2, { r: 0.3 });
    const bd = new THREE.Mesh(new THREE.PlaneGeometry(8.4, 8), new THREE.MeshStandardMaterial({ map: canvasTex(256, 256, (q, w, h) => { const gr = q.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#7fc6f0'); gr.addColorStop(1, '#d8f0ff'); q.fillStyle = gr; q.fillRect(0, 0, w, h); q.fillStyle = '#ffd34d'; q.beginPath(); q.arc(196, 60, 34, 0, 6.3); q.fill(); q.fillStyle = '#7fcf6a'; q.beginPath(); q.moveTo(0, h); q.lineTo(0, 170); q.quadraticCurveTo(128, 120, 256, 175); q.lineTo(256, h); q.fill(); }), roughness: 0.9 }));
    bd.position.set(0, 6.2, -3.4); g.add(bd);
    S.yOrtiz = mk('yOrtiz', { ...ORTIZ, mustache: 0, scale: 0.62 }); S.ortizTree = treeCostume(S.yOrtiz);
    S.flower1 = mk('flower1', { roblox: true, tee: true, skin: 0xf6d2b0, hair: 0xf2c75c, hairStyle: 'pigtails', shirt: 0xffd34d, pants: 0xffd34d, sneakers: 0xffffff, sole: 0xffd34d, scale: 0.55 });
  }
  // 2. the mayor in the bathtub
  { const g = new THREE.Group(); scene.add(g); D.mayor = g;
    box(g, 12, 0.3, 8, 0x9fd8e8, 0, 1.8, 0, { r: 0.05, matOpts: { roughness: 0.4 } });
    const tub = new THREE.Group(); g.add(tub); tub.position.set(0, 2, 0);
    const wm = mat(0xffffff, { roughness: 0.25 });
    box(tub, 7.4, 0.4, 3.6, 0, 0, 0.9, 0, { r: 0.2, material: wm });
    for (const s of [-1, 1]) { box(tub, 7.6, 2.4, 0.4, 0, 0, 2.0, s * 1.8, { r: 0.2, material: wm }); box(tub, 0.4, 2.6, 3.9, 0, s * 3.7, 2.0, 0, { r: 0.2, material: wm }); }
    for (const [sx, sz] of [[-3.2, -1.5], [3.2, -1.5], [-3.2, 1.5], [3.2, 1.5]]) { const f = new THREE.Mesh(geo('claw', () => new THREE.SphereGeometry(0.4, 10, 8)), mat(0xf2c14e, { metalness: 0.7, roughness: 0.3 })); f.position.set(sx, 0.35, sz); tub.add(f); }
    const water = new THREE.Mesh(new THREE.BoxGeometry(7.0, 0.1, 3.2), mat(0x8fd6ff, { roughness: 0.1, transparent: true, opacity: 0.8 })); water.position.set(0, 2.7, 0); tub.add(water);
    const r = rng(5); for (let k = 0; k < 30; k++) { const b = new THREE.Mesh(geo('bub', () => new THREE.SphereGeometry(1, 12, 8)), mat(0xffffff, { roughness: 0.2, transparent: true, opacity: 0.9 })); b.position.set((r() - 0.5) * 6.8, 2.8 + r() * 0.5, (r() - 0.5) * 3); b.scale.setScalar(0.3 + r() * 0.4); tub.add(b); }
    S.duckToy = new THREE.Group(); g.add(S.duckToy); { const y = mat(0xffd21f, { roughness: 0.35 }); const b = new THREE.Mesh(new THREE.SphereGeometry(0.5, 14, 10), y); b.scale.set(1.15, 0.75, 0.9); S.duckToy.add(b); const h = new THREE.Mesh(new THREE.SphereGeometry(0.32, 14, 10), y); h.position.set(0.35, 0.45, 0); S.duckToy.add(h); const bk = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.3, 8), mat(0xff7a1f)); bk.rotation.z = -Math.PI / 2; bk.position.set(0.7, 0.42, 0); S.duckToy.add(bk); }
    S.mBath = mk('mBath', { ...MAYOR, hat: 'beanie', hatColor: 0xff8fb8, jacket: 0, sash: 0, tie: 0, shirt: 0xf0c8a0, pants: 0xf0c8a0, scale: 0.85 });
  }
  // 3. puppy Sniffles and his very first bone, on a lawn with a little dog house
  { const g = new THREE.Group(); scene.add(g); D.sniff = g;
    const dh = new THREE.Group(); dh.position.set(-3, 1.7, -2.6); g.add(dh);
    box(dh, 3.2, 2.6, 2.8, 0xe0453a, 0, 1.3, 0, { r: 0.1 }); const rf = box(dh, 3.8, 0.3, 2.0, 0x5a3a24, -0.9, 3.1, 0, { r: 0.05 }); rf.rotation.z = 0.6; const rf2 = box(dh, 3.8, 0.3, 2.0, 0x5a3a24, 0.9, 3.1, 0, { r: 0.05 }); rf2.rotation.z = -0.6; rf.rotation.y = rf2.rotation.y = 0; rf.position.z = rf2.position.z = 0;
    box(dh, 1.4, 1.6, 0.1, 0x2a1a10, 0, 0.9, 1.42, { r: 0.05 });
    for (let k = 0; k < 6; k++) K.bush(g, Math.cos(k) * 5.2, Math.sin(k) * 4.0 - 1, 0.5);
    S.puppy = new Pet({ kind: 'dog', fur: 0xa8683a, belly: 0xe8c49a, ear: 0x6a3a1e, collar: 0xe0453a, tag: 0xf2c14e, scale: 0.85 }); scene.add(S.puppy.root); S.puppy.root.visible = false;
    S.puppy.head.scale.setScalar(1.25);
    S.pBone = bone(1.1); S.puppy.head.add(S.pBone); S.pBone.position.set(0, -0.6, 1.22); S.pBone.rotation.y = Math.PI / 2;
    S.pMound = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 8, 0, 6.283, 0, Math.PI / 2), mat(0x7a5236, { roughness: 1, flatShading: true })); S.pMound.scale.set(1.0, 0.45, 0.9); g.add(S.pMound); S.pMound.position.set(1.6, 1.7, 1.2);
  }
  // 4. young Grandma and young Grandpa: a blossom tree, a bench, a flower
  { const g = new THREE.Group(); scene.add(g); D.gma = g;
    const t = K.leafyTree(g, -2.5, -3.2, 0.62, 7, 'blossom'); t.position.y = 1.7;
    const b = K.bench(g, 1.5, -1.8, 0, 0x9a6a43); b.position.y = 1.7; b.scale.setScalar(0.8);
    S.gmY = mk('gmY', { ...GRANDMA, hair: 0x6a3a1e, glasses: false, scale: 0.8 });
    S.gpY = mk('gpY', { ...GPA44, hair: 0x4a2e1a, mustache: 0x4a2e1a, glasses: false, hatColor: 0x5a6a8a, scale: 0.84 });
    S.flower = new THREE.Group(); { box(S.flower, 0.08, 1.2, 0.08, 0x3f9b3c, 0, 0, 0, { r: 0.02 }); for (let k = 0; k < 5; k++) { const p = new THREE.Mesh(geo('petal', () => new THREE.SphereGeometry(0.2, 8, 6)), mat(0xff6f91)); p.position.set(Math.cos(k * 1.256) * 0.22, 0.65, Math.sin(k * 1.256) * 0.22); S.flower.add(p); } const c = new THREE.Mesh(geo('petalc', () => new THREE.SphereGeometry(0.14, 8, 6)), mat(0xffd34d)); c.position.y = 0.65; S.flower.add(c); }
    S.gpY.shR.add(S.flower); S.flower.position.set(0, -2.2, 0.4); S.flower.rotation.x = Math.PI / 2 - 0.4; S.flower.traverse((q) => { q.userData.keep = true; });
    S.hearts = K.sparkle(scene, 0xff7aa8);
  }
  // 5. Finn's moving-in day: the front steps, boxes, little Finn crying; little me with half a cookie
  { const g = new THREE.Group(); scene.add(g); D.finn = g;
    const deckMat = new THREE.MeshStandardMaterial({ map: K.woodTex(), color: 0xd8b088, roughness: 0.8 });
    for (let k = 0; k < 3; k++) box(g, 6, 0.6, 1.2, 0, 0, 2.0 + k * 0.6, -1.5 - k * 1.2, { r: 0.04, material: deckMat });
    box(g, 12, 9, 0.6, 0x6cc3c7, 0, 6.2, -5.2, { r: 0.04 }); box(g, 3.4, 6.2, 0.3, 0xc8323a, 0, 5.8, -4.8, { r: 0.04 });
    for (const [x, z, s] of [[-3.6, 0.5, 1], [-4.2, -1.6, 0.9], [3.8, 0.2, 1.1], [4.4, -2.0, 0.8]]) { const bb = cardboard(1.6 * s, 1.3 * s, 1.4 * s, ''); bb.position.set(x, 1.7, z); bb.rotation.y = x * 0.1; g.add(bb); }
    S.lFinn = mk('lFinn', { ...FINN, scale: 0.5 }); S.lMe = mk('lMe', { ...ME, scale: 0.5 });
    for (const c of [S.lFinn, S.lMe]) c.head.scale.setScalar(1.32);
    S.lCookie = holdIn(S.lMe, halfCookie(), 'R', [0, -2.25, 0.5], [0, 0, 0]); S.lCookie.scale.setScalar(1.3);
  }
  S.dios = D;
  S.put = (c, x, z, ry, pose = {}, face = 'neutral', y = 0) => { c.root.visible = true; c.at(x, y, z, ry); c.pose(pose); if (face) c.setFace(face); return c; };
  S.burst = K.sparkle(scene, 0xffe39a);
  S.dio = (name) => { for (const [k, g] of Object.entries(D)) g.visible = k === name; S.puppy.root.visible = false; S.hearts([0, 0, 0], 1, 0); S.burst([0, 0, 0], 1, 0); disc.material.color.setHex(name === 'mayor' ? 0x9fd8e8 : name === 'ortiz' ? 0x8a5a3a : 0x6fb85a); };
  S.reset = () => { S.dio(null); };
  return S;
}

// ======================= Grandma's kitchen =======================
export function makeKitchen48() {
  const scene = new THREE.Scene();
  const S = { scene, chars: {} };
  scene.background = new THREE.Color(0xf6e7c8);
  S.hemi = new THREE.HemisphereLight(0xfff4e0, 0xb08a60, 1.3); scene.add(S.hemi);
  S.sun = new THREE.DirectionalLight(0xfff0d6, 2.2); S.sun.position.set(6, 18, 14); S.sun.castShadow = true; S.sun.shadow.mapSize.set(1024, 1024);
  Object.assign(S.sun.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 1, far: 80 }); scene.add(S.sun);
  const fill = new THREE.PointLight(0xffe0b0, 40, 40, 1.3); fill.position.set(0, 10, 8); scene.add(fill);
  // floor, back wall with the window, side walls
  const tile = K.tileTex(6).clone(); tile.needsUpdate = true; tile.wrapS = tile.wrapT = THREE.RepeatWrapping; tile.repeat.set(4, 4);
  slab(scene, -16, 16, -0.4, 0, -8, 14, new THREE.MeshStandardMaterial({ map: tile, color: 0xffffff, roughness: 0.6 }));
  const wm = new THREE.MeshStandardMaterial({ map: wallpaper('#fff3dc', '#ffc8a0'), roughness: 0.9 });
  slab(scene, -16, -3, 0, 16, -8.6, -8, wm); slab(scene, 3, 16, 0, 16, -8.6, -8, wm); slab(scene, -3, 3, 0, 4.4, -8.6, -8, wm); slab(scene, -3, 3, 10.6, 16, -8.6, -8, wm);
  slab(scene, -16.6, -16, 0, 16, -8.6, 14, wm); slab(scene, 16, 16.6, 0, 16, -8.6, 14, wm);
  const view = new THREE.Mesh(new THREE.PlaneGeometry(9, 9), new THREE.MeshBasicMaterial({ map: viewTex(), toneMapped: false })); view.position.set(0, 7.5, -10); scene.add(view);
  const TR = mat(0xffffff, { roughness: 0.6 });
  slab(scene, -3.4, 3.4, 10.6, 11.0, -8.7, -7.8, TR); slab(scene, -3.4, -3.0, 4.4, 10.6, -8.7, -7.8, TR); slab(scene, 3.0, 3.4, 4.4, 10.6, -8.7, -7.8, TR);
  slab(scene, -0.1, 0.1, 4.4, 10.6, -8.5, -8.3, TR); slab(scene, -3, 3, 7.4, 7.6, -8.5, -8.3, TR);
  // the sill (wide, white) and the counter with a sink below it
  slab(scene, -3.8, 3.8, 4.2, 4.5, -8.6, -6.8, TR);
  slab(scene, -14, 14, 0, 3.6, -8, -4.4, mat(0x9fd0c0, { roughness: 0.6 }));
  slab(scene, -14.2, 14.2, 3.6, 4.0, -8.2, -4.2, mat(0xf4efe6, { roughness: 0.35 }));
  slab(scene, -2.4, 2.4, 3.65, 4.02, -7.6, -5.0, mat(0xc8ced8, { metalness: 0.6, roughness: 0.3 }));
  for (let k = 0; k < 6; k++) box(scene, 4.2, 3.0, 0.15, 0x8fc4b2, -11.6 + k * 4.6 + (k > 2 ? 0.2 : 0), 1.8, -4.35, { r: 0.04 });
  // upper cupboards, a kettle, a flower pot, a plate
  for (const x of [-10, -6, 6, 10]) box(scene, 3.6, 4.2, 2.4, 0x9fd0c0, x, 11.4, -6.9, { r: 0.08 });
  const kettle = new THREE.Mesh(new THREE.SphereGeometry(0.9, 16, 12), mat(0xe0453a, { roughness: 0.3 })); kettle.scale.set(1, 0.85, 1); kettle.position.set(-7.5, 4.75, -6.2); scene.add(kettle);
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.38, 0.8, 12), mat(0xd9744a)); pot.position.set(2.5, 4.9, -7.7); scene.add(pot);
  K.bush(scene, 2.5, -7.7, 0.35, 0x5dbb4f, 0xff5c8a).position.y = 4.9;
  // the marble on the sill, with young Grandma and Grandpa inside (tiny)
  S.marble = marble(scene);
  S.tinyG = new Character({ ...GRANDMA, hair: 0x6a3a1e, glasses: false, scale: 0.075 }); scene.add(S.tinyG.root);
  S.tinyP = new Character({ ...GPA44, hair: 0x4a2e1a, mustache: 0x4a2e1a, glasses: false, hatColor: 0x5a6a8a, scale: 0.08 }); scene.add(S.tinyP.root);
  S.chars.tinyG = S.tinyG; S.chars.tinyP = S.tinyP;
  S.MP = [-0.9, 5.4, -7.6];
  S.gma = new Character(GRANDMA); scene.add(S.gma.root); S.chars.gma = S.gma;
  S.put = (c, x, z, ry, pose = {}, face = 'neutral', y = 0) => { c.root.visible = true; c.at(x, y, z, ry); c.pose(pose); if (face) c.setFace(face); return c; };
  S.burst = K.sparkle(scene, 0xffe39a);
  S.reset = () => { S.marble.g.visible = false; S.burst([0, 0, 0], 1, 0); };
  return S;
}
