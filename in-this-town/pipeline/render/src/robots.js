// Blocky cartoon robots in the same Roblox-ish look: Bolt (a toaster robot), a flying robot,
// a homework robot, a giant robot and a little walking microwave. All face +z; at(x, y, z, ry) like the characters.
import * as THREE from 'three';
import { box, mat, canvasTex } from './lib.js';

const texCache = new Map();
const T = (key, make) => { if (!texCache.has(key)) texCache.set(key, make()); return texCache.get(key); };
const shadowAll = (root) => root.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
const cyl = (parent, rt, rb, h, color, x, y, z, opts = {}, seg = 20) => {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), opts.material || mat(color, opts.matOpts || {}));
  m.position.set(x, y, z); parent.add(m); return m;
};
const sph = (parent, r, color, x, y, z, opts = {}) => {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 18), opts.material || mat(color, opts.matOpts || {}));
  m.position.set(x, y, z); parent.add(m); return m;
};

// ---------- LED screen faces (drawn on a dark screen) ----------
function ledMouth(expr, color = '#8ff7ff') {
  return T('mouth:' + expr + color, () => canvasTex(256, 128, (g, W, H) => {
    g.fillStyle = '#14202a'; g.fillRect(0, 0, W, H);
    g.strokeStyle = color; g.fillStyle = color; g.lineWidth = 14; g.lineCap = 'round'; g.lineJoin = 'round';
    g.shadowColor = color; g.shadowBlur = 14;
    const cx = W / 2, cy = H / 2;
    if (expr === 'happy' || expr === 'neutral') { g.beginPath(); g.arc(cx, cy - (expr === 'happy' ? 34 : 50), expr === 'happy' ? 62 : 70, 0.18 * Math.PI, 0.82 * Math.PI); g.stroke(); }
    else if (expr === 'grin') { g.beginPath(); g.moveTo(cx - 70, cy - 10); g.quadraticCurveTo(cx, cy + 70, cx + 70, cy - 10); g.closePath(); g.fill(); }
    else if (expr === 'sad') { g.beginPath(); g.arc(cx, cy + 62, 60, 1.2 * Math.PI, 1.8 * Math.PI); g.stroke(); }
    else if (expr === 'shock' || expr === 'talk') { g.beginPath(); g.ellipse(cx, cy, expr === 'shock' ? 30 : 46, expr === 'shock' ? 38 : 22, 0, 0, Math.PI * 2); g.stroke(); }
    else if (expr === 'determined' || expr === 'flat') { g.beginPath(); g.moveTo(cx - 60, cy + 4); g.lineTo(cx + 60, cy + 4); g.stroke(); }
    else if (expr === 'love') {
      g.beginPath(); const s = 2.2; g.moveTo(cx, cy + 22 * s / 1.6);
      g.bezierCurveTo(cx - 40 * s / 1.6, cy - 6, cx - 22, cy - 34, cx, cy - 14); g.bezierCurveTo(cx + 22, cy - 34, cx + 40 * s / 1.6, cy - 6, cx, cy + 22 * s / 1.6); g.fill();
    } else if (expr === 'sleep') { g.beginPath(); g.moveTo(cx - 40, cy); g.lineTo(cx + 40, cy); g.stroke(); }
    else if (expr === 'wave') { g.beginPath(); for (let i = 0; i <= 8; i++) { const x = cx - 72 + i * 18; const y = cy + (i % 2 ? -14 : 14); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); }
  }));
}
function tennisTex() {
  return T('tennis', () => canvasTex(256, 128, (g, W, H) => {
    g.fillStyle = '#d6ef3a'; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 1600; i++) { g.fillStyle = `rgba(${Math.random() < 0.5 ? '255,255,200' : '120,140,20'},0.25)`; g.fillRect(Math.random() * W, Math.random() * H, 2, 2); }
    g.strokeStyle = '#fbfff0'; g.lineWidth = 7;
    g.beginPath(); for (let x = 0; x <= W; x += 4) { const y = H / 2 + Math.sin((x / W) * Math.PI * 4) * 26; x ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
  }));
}
function dialTex() {
  return T('dial', () => canvasTex(256, 256, (g, W) => {
    g.fillStyle = '#f4f1e8'; g.beginPath(); g.arc(128, 128, 124, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#c0303a'; g.font = '900 38px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    for (let i = 1; i <= 10; i++) { const a = -Math.PI * 0.75 + (i - 1) / 9 * Math.PI * 1.5; g.fillStyle = i >= 8 ? '#d9303d' : '#2a2a2a'; g.fillText(String(i), 128 + Math.sin(a) * 92, 128 - Math.cos(a) * 92); }
  }));
}
function labelTex(text, { bg = 'rgba(0,0,0,0)', fg = '#1d1d1d', font = 900, w = 512, h = 256, size = 150, rot = 0, stroke = null } = {}) {
  return T('lab:' + text + bg + fg + size + rot + w + h, () => canvasTex(w, h, (g) => {
    g.fillStyle = bg; g.fillRect(0, 0, w, h);
    g.save(); g.translate(w / 2, h / 2); g.rotate(rot);
    g.font = `${font} ${size}px sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
    if (stroke) { g.strokeStyle = stroke; g.lineWidth = size * 0.12; g.lineJoin = 'round'; g.strokeText(text, 0, 0); }
    g.fillStyle = fg; g.fillText(text, 0, 0); g.restore();
  }));
}
const decal = (parent, tex, w, h, x, y, z, ry = 0, opts = {}) => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex, transparent: true, alphaTest: 0.05, roughness: 0.6, ...opts }));
  m.position.set(x, y, z); m.rotation.y = ry; parent.add(m); return m;
};
export function toastTex(words = null) {
  return T('toast:' + words, () => canvasTex(256, 256, (g, W) => {
    g.fillStyle = '#8a4b1c'; g.beginPath(); g.roundRect(4, 4, W - 8, W - 8, [70, 70, 18, 18]); g.fill();
    g.fillStyle = '#d99a4e'; g.beginPath(); g.roundRect(26, 26, W - 52, W - 52, [58, 58, 12, 12]); g.fill();
    for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(150,80,30,${Math.random() * 0.25})`; g.fillRect(30 + Math.random() * 196, 30 + Math.random() * 196, 3, 3); }
    if (words) {
      g.fillStyle = '#4a2208'; g.font = '900 54px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
      const L = words.split('\n'); L.forEach((s, i) => g.fillText(s, 128, 128 + (i - (L.length - 1) / 2) * 62));
    }
  }));
}
export function toastSlice(words = null, s = 1) {
  const g = new THREE.Group();
  const crust = mat(0x9a5a24, { roughness: 0.9 });
  const b = new THREE.Mesh(new THREE.BoxGeometry(1.5 * s, 1.5 * s, 0.22 * s), [crust, crust, crust, crust,
    new THREE.MeshStandardMaterial({ map: toastTex(words), roughness: 0.85 }), new THREE.MeshStandardMaterial({ map: toastTex(null), roughness: 0.85 })]);
  b.castShadow = true; g.add(b);
  return g;
}

// ---------- Bolt: a mint toaster on roller-skate wheels, mop arms, tennis-ball eyes ----------
export class Bolt {
  constructor(o = {}) {
    this.o = Object.assign({ body: 0x86d8cc, trim: 0xd9dee4, scale: 1 }, o);
    const O = this.o;
    const root = (this.root = new THREE.Group()); root.scale.setScalar(O.scale);
    const chrome = { metalness: 0.55, roughness: 0.28 };
    // base with four wheels
    const base = (this.base = new THREE.Group()); root.add(base);
    box(base, 2.3, 0.3, 1.5, 0x3a3f4a, 0, 0.62, 0, { r: 0.08 });
    this.wheels = [];
    for (const [x, z] of [[-0.95, 0.55], [0.95, 0.55], [-0.95, -0.55], [0.95, -0.55]]) {
      const w = new THREE.Group(); w.position.set(x, 0.34, z); base.add(w);
      const t = cyl(w, 0.34, 0.34, 0.28, 0xff5c8a, 0, 0, 0, {}, 18); t.rotation.z = Math.PI / 2;
      const hub = cyl(w, 0.14, 0.14, 0.3, 0xf2f2f2, 0, 0, 0, {}, 12); hub.rotation.z = Math.PI / 2;
      box(w, 0.3, 0.12, 0.5, 0xd8d8d8, 0, 0, 0, { r: 0.03 });
      this.wheels.push(w);
    }
    // springy neck between base and body
    const body = (this.body = new THREE.Group()); body.position.y = 0.78; root.add(body);
    for (let i = 0; i < 3; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.07, 8, 20), mat(O.trim, chrome)); r.rotation.x = Math.PI / 2; r.position.y = 0.08 + i * 0.14; body.add(r); }
    const shell = (this.shell = new THREE.Group()); shell.position.y = 0.42; body.add(shell);
    box(shell, 2.7, 2.1, 1.75, O.body, 0, 1.05, 0, { r: 0.42 });
    box(shell, 2.76, 0.2, 1.81, O.trim, 0, 0.18, 0, { r: 0.08, matOpts: chrome });
    box(shell, 2.5, 0.12, 1.55, O.trim, 0, 2.12, 0, { r: 0.05, matOpts: chrome });
    // bread slots + two slices of toast that pop
    this.toast = new THREE.Group(); shell.add(this.toast);
    for (const z of [-0.33, 0.33]) {
      box(shell, 1.9, 0.08, 0.36, 0x1a1a1a, 0, 2.17, z, { r: 0.02 });
      const t = toastSlice(null, 1.0); t.position.set(0, 1.6, z); this.toast.add(t);
    }
    // a little lever on the right side, the dial on the front
    this.lever = box(shell, 0.2, 0.32, 0.42, 0x1d1d1d, 1.42, 1.5, 0.35, { r: 0.06 });
    const dial = (this.dial = new THREE.Group()); dial.position.set(0.92, 0.72, 0.88); shell.add(dial);
    cyl(dial, 0.36, 0.38, 0.1, 0x2a2a2a, 0, 0, 0, {}, 28).rotation.x = Math.PI / 2;
    decal(dial, dialTex(), 0.62, 0.62, 0, 0, 0.056);
    this.knob = new THREE.Group(); this.knob.position.z = 0.1; dial.add(this.knob);
    box(this.knob, 0.1, 0.46, 0.1, 0xd9303d, 0, 0.1, 0, { r: 0.04 });
    // LED mouth screen
    this.mouthMat = new THREE.MeshStandardMaterial({ map: ledMouth('happy'), emissive: 0xffffff, emissiveMap: ledMouth('happy'), emissiveIntensity: 0.9, roughness: 0.3 });
    box(shell, 1.36, 0.66, 0.1, 0x2a2f36, -0.28, 0.78, 0.86, { r: 0.08 });
    const mouth = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.54), this.mouthMat); mouth.position.set(-0.28, 0.78, 0.915); shell.add(mouth);
    // "BOLT" in marker on both sides
    decal(shell, labelTex('BOLT', { fg: '#1d3a8a', size: 170, rot: -0.08 }), 1.6, 0.8, 1.36, 1.15, 0, Math.PI / 2);
    decal(shell, labelTex('BOLT', { fg: '#1d3a8a', size: 170, rot: 0.08 }), 1.6, 0.8, -1.36, 1.15, 0, -Math.PI / 2);
    // tennis-ball eyes on springs, with pupils and brows
    this.eyes = [];
    const ballMat = new THREE.MeshStandardMaterial({ map: tennisTex(), roughness: 0.95 });
    for (const s of [-1, 1]) {
      const stalk = new THREE.Group(); stalk.position.set(s * 0.62, 2.15, 0.48); shell.add(stalk);
      for (let i = 0; i < 3; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.04, 6, 14), mat(O.trim, chrome)); r.rotation.x = Math.PI / 2; r.position.y = 0.05 + i * 0.1; stalk.add(r); }
      const eye = new THREE.Group(); eye.position.y = 0.62; stalk.add(eye);
      const ball = sph(eye, 0.46, 0, 0, 0, 0, { material: ballMat }); ball.rotation.z = s * 0.4;
      const look = new THREE.Group(); eye.add(look);
      const pupil = sph(look, 0.17, 0x111111, 0, 0.02, 0.37, { matOpts: { roughness: 0.2 } }); pupil.scale.set(1, 1.15, 0.5);
      sph(look, 0.05, 0xffffff, -0.05, 0.08, 0.45, { matOpts: { emissive: 0xffffff, emissiveIntensity: 0.4 } });
      const lid = new THREE.Mesh(new THREE.SphereGeometry(0.48, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), mat(O.body, { roughness: 0.5 }));
      const lidG = new THREE.Group(); eye.add(lidG); lidG.add(lid); lid.rotation.x = -0.2;
      const brow = box(eye, 0.62, 0.12, 0.12, 0x2a2a2a, 0, 0.62, 0.22, { r: 0.04 });
      this.eyes.push({ stalk, eye, look, lidG, brow, s });
    }
    // mop arms (pivot at the shoulder), mop heads as hands
    this.arms = [];
    for (const s of [-1, 1]) {
      const sh = new THREE.Group(); sh.position.set(s * 1.42, 1.25, 0); shell.add(sh);
      sph(sh, 0.2, O.trim, 0, 0, 0, { matOpts: chrome });
      const stick = cyl(sh, 0.085, 0.085, 2.2, 0xc8935a, 0, -1.1, 0, { matOpts: { roughness: 0.7 } }, 10);
      const head = new THREE.Group(); head.position.y = -2.2; sh.add(head);
      box(head, 0.5, 0.18, 0.36, 0x4a7bd0, 0, 0, 0, { r: 0.06 });
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * Math.PI * 2;
        const st = box(head, 0.09, 0.72, 0.09, 0xf1ede2, Math.cos(a) * 0.16, -0.38, Math.sin(a) * 0.12, { r: 0.03 });
        st.rotation.set(Math.sin(a) * 0.25, 0, -Math.cos(a) * 0.25);
      }
      this.arms.push({ sh, head, s });
    }
    // a held item goes here (attached to the right mop)
    this.hand = new THREE.Group(); this.hand.position.set(0, -0.5, 0.3); this.arms[1].head.add(this.hand);
    // junkyard upgrades: a fan on top, an umbrella and a car horn (hidden unless extras)
    this.extras = new THREE.Group(); shell.add(this.extras); this.extras.visible = false;
    const fan = (this.fan = new THREE.Group()); fan.position.set(0.7, 2.9, -0.2); this.extras.add(fan);
    cyl(fan, 0.08, 0.08, 0.9, 0x888888, 0, -0.45, 0, {}, 8);
    box(fan, 0.5, 0.4, 0.4, 0x3a6fb0, 0, 0, 0, { r: 0.1 });
    this.blades = new THREE.Group(); this.blades.position.z = 0.28; fan.add(this.blades);
    for (let i = 0; i < 3; i++) { const b = box(this.blades, 0.24, 0.62, 0.04, 0xf2f2f2, 0, 0.3, 0, { r: 0.05 }); const p = new THREE.Group(); p.rotation.z = i * Math.PI * 2 / 3; p.add(b); this.blades.add(p); }
    const umb = (this.umbrella = new THREE.Group()); umb.position.set(-0.3, 0.2, 0); this.arms[0].head.add(umb);
    cyl(umb, 0.04, 0.04, 2.6, 0x333333, 0, 1.2, 0, {}, 6);
    const canopy = new THREE.Mesh(new THREE.ConeGeometry(1.5, 0.7, 8, 1, true), mat(0xd9303d, { side: THREE.DoubleSide, roughness: 0.7 }));
    canopy.position.y = 2.5; umb.add(canopy);
    const horn = (this.horn = new THREE.Group()); horn.position.set(-1.45, 1.75, 0.2); this.extras.add(horn);
    const bell = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.8, 16, 1, true), mat(0xf2c14e, { metalness: 0.6, roughness: 0.3, side: THREE.DoubleSide }));
    bell.rotation.z = Math.PI / 2; bell.position.x = -0.3; horn.add(bell);
    sph(horn, 0.26, 0x1d1d1d, 0.18, 0, 0);
    for (const y of [0.6, 1.5]) box(shell, 2.82, 0.14, 1.86, 0xc9b98a, 0, y, 0, { r: 0.02 }).userData.tape = true;
    this.tapes = shell.children.filter((m) => m.userData.tape);
    shadowAll(root);
    this.setFace('happy'); this.pose({});
  }
  setFace(expr) {
    if (this._f === expr) return this;
    this._f = expr;
    const m = ledMouth(expr === 'determined' ? 'flat' : expr);
    this.mouthMat.map = m; this.mouthMat.emissiveMap = m; this.mouthMat.needsUpdate = true;
    // brows + lids per expression
    for (const e of this.eyes) {
      const inner = -e.s;
      let lid = -1.6, by = 0.62, bz = 0;
      if (expr === 'sad') { lid = -0.9; bz = inner * -0.45; by = 0.58; }
      else if (expr === 'determined') { lid = -0.55; bz = inner * 0.5; by = 0.5; }
      else if (expr === 'sleep') { lid = 0.4; }
      else if (expr === 'shock') { lid = -2.2; by = 0.74; }
      else if (expr === 'happy' || expr === 'love' || expr === 'grin') { lid = -1.5; by = 0.66; }
      e.lidG.rotation.x = lid; e.brow.position.y = by; e.brow.rotation.z = bz;
    }
    return this;
  }
  // p: { roll (wheel angle), pop (0..1 toast height), lean, tilt, look: [x, y] pupils, armL/armR: [x, y, z],
  //      dial (0..1 -> 1..10), squash (0..1), jump (height), extras (bool), fan (angle), lever (0..1), toastVisible }
  pose(p = {}) {
    for (const w of this.wheels) w.rotation.x = p.roll || 0;
    const sq = p.squash || 0;
    this.body.scale.set(1 + sq * 0.12, 1 - sq * 0.28, 1 + sq * 0.12);
    this.body.position.y = 0.78 + (p.jump || 0);
    this.body.rotation.set(p.lean || 0, 0, p.tilt || 0);
    this.base.position.y = (p.baseJump ?? p.jump ?? 0) * (p.withBase ? 1 : 0);
    const pop = p.pop || 0;
    this.toast.visible = p.toastVisible ?? true;
    this.toast.children.forEach((t, i) => { t.position.y = 1.55 + pop * (1.5 + i * 0.25); t.rotation.z = pop * (i ? 0.12 : -0.08); });
    const lk = p.look || [0, 0];
    for (const e of this.eyes) { e.look.rotation.set(-lk[1] * 0.5, lk[0] * 0.6, 0); e.stalk.rotation.z = -e.s * (p.eyeSpread || 0.08) + Math.sin(p.wobble || 0) * 0.08 * e.s; }
    const aL = p.armL || [0.1, 0, -0.18], aR = p.armR || [0.1, 0, 0.18];
    this.arms[0].sh.rotation.set(aL[0], aL[1], aL[2]);
    this.arms[1].sh.rotation.set(aR[0], aR[1], aR[2]);
    this.knob.rotation.z = Math.PI * 0.75 - (p.dial ?? 0.3) * Math.PI * 1.5;
    this.lever.position.y = 1.5 - (p.lever || 0) * 0.8;
    this.extras.visible = !!p.extras; this.umbrella.visible = !!p.extras;
    this.umbrella.rotation.order = 'ZYX'; this.umbrella.rotation.set(-aL[0], 0, -aL[2]);   // keep the umbrella upright
    this.tapes.forEach((m) => { m.visible = !!p.extras; });
    this.blades.rotation.z = p.fan || 0;
    return this;
  }
  at(x, y, z, ry = 0) { this.root.position.set(x, y, z); this.root.rotation.set(0, ry, 0); return this; }
}

// ---------- Sky: Jake's sleek flying robot with jet boots ----------
function visorTex(expr) {
  return T('visor:' + expr, () => canvasTex(256, 128, (g, W, H) => {
    g.fillStyle = '#0d1420'; g.beginPath(); g.roundRect(0, 0, W, H, 50); g.fill();
    g.fillStyle = '#5ff2ff'; g.shadowColor = '#5ff2ff'; g.shadowBlur = 18;
    if (expr === 'happy') { g.lineWidth = 14; g.strokeStyle = '#5ff2ff'; for (const x of [80, 176]) { g.beginPath(); g.arc(x, 74, 22, 1.1 * Math.PI, 1.9 * Math.PI); g.stroke(); } }
    else if (expr === 'dizzy') { g.lineWidth = 10; g.strokeStyle = '#5ff2ff'; for (const x of [80, 176]) { g.beginPath(); g.moveTo(x - 18, 46); g.lineTo(x + 18, 82); g.moveTo(x + 18, 46); g.lineTo(x - 18, 82); g.stroke(); } }
    else if (expr === 'red') { g.fillStyle = '#ff3030'; g.shadowColor = '#ff3030'; g.fillRect(28, 50, 200, 26); }
    else if (expr === 'calm') { g.fillRect(50, 56, 50, 14); g.fillRect(156, 56, 50, 14); }
    else { for (const x of [80, 176]) { g.beginPath(); g.ellipse(x, 64, 18, 24, 0, 0, Math.PI * 2); g.fill(); } }
  }));
}
export class SkyBot {
  constructor(o = {}) {
    this.o = Object.assign({ shell: 0xf6f8fb, accent: 0x2f8fd6, scale: 1 }, o);
    const O = this.o;
    const root = (this.root = new THREE.Group()); root.scale.setScalar(O.scale);
    const body = (this.body = new THREE.Group()); body.position.y = 2.2; root.add(body);
    const gloss = { roughness: 0.2, metalness: 0.1 };
    box(body, 1.9, 1.9, 1.2, O.shell, 0, 0.95, 0, { r: 0.5, matOpts: gloss });
    box(body, 1.0, 0.9, 0.1, O.accent, 0, 1.05, 0.6, { r: 0.12 });
    const core = sph(body, 0.22, 0x5ff2ff, 0, 1.05, 0.68, { matOpts: { emissive: 0x5ff2ff, emissiveIntensity: 1.2 } });
    // back fins
    for (const s of [-1, 1]) { const f = box(body, 0.12, 1.2, 1.0, O.accent, s * 0.6, 1.2, -0.75, { r: 0.05 }); f.rotation.set(0.3, 0, s * 0.5); }
    // head
    const head = (this.head = new THREE.Group()); head.position.y = 2.0; body.add(head);
    box(head, 1.5, 1.2, 1.3, O.shell, 0, 0.6, 0, { r: 0.55, matOpts: gloss });
    this.visorMat = new THREE.MeshStandardMaterial({ map: visorTex('neutral'), emissive: 0xffffff, emissiveMap: visorTex('neutral'), emissiveIntensity: 0.8, roughness: 0.15 });
    const v = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.6), this.visorMat); v.position.set(0, 0.62, 0.66); head.add(v);
    cyl(head, 0.04, 0.04, 0.5, 0xcccccc, 0.45, 1.4, 0, {}, 6); sph(head, 0.1, 0xff5c5c, 0.45, 1.66, 0, { matOpts: { emissive: 0xff3030, emissiveIntensity: 0.8 } });
    // arms
    this.arms = [];
    for (const s of [-1, 1]) {
      const sh = new THREE.Group(); sh.position.set(s * 1.15, 1.6, 0); body.add(sh);
      sph(sh, 0.3, O.accent, 0, 0, 0);
      box(sh, 0.5, 1.5, 0.5, O.shell, 0, -0.8, 0, { r: 0.22, matOpts: gloss });
      box(sh, 0.6, 0.45, 0.6, O.accent, 0, -1.65, 0, { r: 0.2 });
      this.arms.push(sh);
    }
    // legs with jet boots + flames
    this.legs = []; this.flames = [];
    for (const s of [-1, 1]) {
      const hip = new THREE.Group(); hip.position.set(s * 0.5, 0.05, 0); body.add(hip);
      box(hip, 0.6, 1.3, 0.6, O.shell, 0, -0.6, 0, { r: 0.25, matOpts: gloss });
      box(hip, 0.78, 0.6, 0.85, O.accent, 0, -1.45, 0.05, { r: 0.2 });
      const fl = new THREE.Group(); fl.position.y = -1.8; hip.add(fl);
      const outer = new THREE.Mesh(new THREE.ConeGeometry(0.32, 1.4, 14), new THREE.MeshBasicMaterial({ color: 0xff8a1e, transparent: true, opacity: 0.85 }));
      outer.rotation.x = Math.PI; outer.position.y = -0.7; fl.add(outer);
      const inner = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.9, 12), new THREE.MeshBasicMaterial({ color: 0xfff3a0 }));
      inner.rotation.x = Math.PI; inner.position.y = -0.45; fl.add(inner);
      this.legs.push(hip); this.flames.push(fl);
    }
    shadowAll(root);
    this.flames.forEach((f) => f.traverse((m) => { m.castShadow = false; }));
    this.setFace('neutral');
  }
  setFace(expr) { if (this._f === expr) return this; this._f = expr; const t = visorTex(expr); this.visorMat.map = t; this.visorMat.emissiveMap = t; this.visorMat.needsUpdate = true; return this; }
  // p: { fly (0..1 lean forward), flame (0..1), walk, armL/armR, spin (z roll), t (time, flicker), tumble }
  pose(p = {}) {
    const fl = p.flame ?? 0, t = p.t || 0;
    this.flames.forEach((f, i) => { f.visible = fl > 0.02; const k = fl * (0.85 + 0.15 * Math.sin(t * 40 + i * 2)); f.scale.set(0.8 + 0.2 * k, k, 0.8 + 0.2 * k); });
    this.body.rotation.set(p.fly ? p.fly * 0.9 : 0, 0, p.spin || 0);
    if (p.tumble) this.body.rotation.x += p.tumble;
    const w = p.walk;
    this.legs.forEach((l, i) => { l.rotation.x = w != null ? Math.sin(w + i * Math.PI) * 0.5 : (p.fly ? -0.2 : 0); });
    const aL = p.armL || [p.fly ? -2.6 : 0, 0, 0.2], aR = p.armR || [p.fly ? -2.6 : 0, 0, -0.2];
    this.arms[0].rotation.set(aL[0], aL[1], aL[2]); this.arms[1].rotation.set(aR[0], aR[1], aR[2]);
    return this;
  }
  at(x, y, z, ry = 0) { this.root.position.set(x, y, z); this.root.rotation.set(0, ry, 0); return this; }
}

// ---------- Desk: Emma's homework robot, a screen face and four pencil arms on one wheel ----------
function screenFace(expr) {
  return T('screen:' + expr, () => canvasTex(256, 192, (g, W, H) => {
    g.fillStyle = '#1b1530'; g.fillRect(0, 0, W, H);
    g.strokeStyle = '#ffd2f2'; g.fillStyle = '#ffd2f2'; g.lineWidth = 12; g.lineCap = 'round'; g.shadowColor = '#ff8ad8'; g.shadowBlur = 16;
    const eyes = (y = 74) => { for (const x of [86, 170]) { g.beginPath(); g.ellipse(x, y, 16, 20, 0, 0, Math.PI * 2); g.fill(); } };
    if (expr === 'happy') { for (const x of [86, 170]) { g.beginPath(); g.arc(x, 84, 20, 1.1 * Math.PI, 1.9 * Math.PI); g.stroke(); } g.beginPath(); g.arc(128, 110, 34, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke(); }
    else if (expr === 'talk') { eyes(); g.beginPath(); g.ellipse(128, 140, 30, 16, 0, 0, Math.PI * 2); g.stroke(); }
    else if (expr === 'error') { g.font = '900 44px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('ERROR', 128, 70); g.fillText(':(', 128, 136); }
    else if (expr === 'shock') { eyes(70); g.beginPath(); g.arc(128, 140, 18, 0, Math.PI * 2); g.stroke(); }
    else { eyes(); g.beginPath(); g.moveTo(98, 140); g.lineTo(158, 140); g.stroke(); }
  }));
}
export class DeskBot {
  constructor(o = {}) {
    this.o = Object.assign({ shell: 0xb68cf0, accent: 0xff8fb0, scale: 1 }, o);
    const O = this.o;
    const root = (this.root = new THREE.Group()); root.scale.setScalar(O.scale);
    const wheel = (this.wheel = cyl(root, 0.55, 0.55, 0.5, 0x2a2a35, 0, 0.55, 0, {}, 24)); wheel.rotation.z = Math.PI / 2;
    const body = (this.body = new THREE.Group()); body.position.y = 1.0; root.add(body);
    box(body, 1.1, 0.3, 0.8, 0x6a6a78, 0, 0.1, 0, { r: 0.08 });
    box(body, 2.0, 1.7, 1.3, O.shell, 0, 1.15, 0, { r: 0.35 });
    box(body, 2.06, 0.18, 1.36, O.accent, 0, 0.45, 0, { r: 0.06 });
    // a little book on its chest
    box(body, 0.8, 0.6, 0.12, 0x2f8fd6, 0.45, 1.25, 0.68, { r: 0.03 });
    box(body, 0.7, 0.5, 0.13, 0xffffff, 0.45, 1.25, 0.68, { r: 0.02 });
    const head = (this.head = new THREE.Group()); head.position.y = 2.05; body.add(head);
    box(head, 1.8, 1.3, 1.0, O.accent, 0, 0.65, 0, { r: 0.3 });
    this.faceMat = new THREE.MeshStandardMaterial({ map: screenFace('neutral'), emissive: 0xffffff, emissiveMap: screenFace('neutral'), emissiveIntensity: 0.8, roughness: 0.2 });
    const sc = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.05), this.faceMat); sc.position.set(0, 0.65, 0.51); head.add(sc);
    for (const s of [-1, 1]) { box(head, 0.12, 0.4, 0.12, 0x6a6a78, s * 0.6, 1.45, 0, { r: 0.04 }); sph(head, 0.14, 0xffd34d, s * 0.6, 1.7, 0, { matOpts: { emissive: 0xffd34d, emissiveIntensity: 0.4 } }); }
    // four arms, each holding a pencil
    this.arms = [];
    for (const [s, y] of [[-1, 1.65], [1, 1.65], [-1, 0.95], [1, 0.95]]) {
      const sh = new THREE.Group(); sh.position.set(s * 1.05, y, 0.1); body.add(sh);
      sph(sh, 0.18, 0x6a6a78, 0, 0, 0);
      box(sh, 0.24, 1.0, 0.24, O.shell, 0, -0.5, 0, { r: 0.1 });
      const hand = new THREE.Group(); hand.position.y = -1.05; sh.add(hand);
      box(hand, 0.34, 0.24, 0.34, O.accent, 0, 0, 0, { r: 0.1 });
      const pen = cyl(hand, 0.06, 0.06, 0.9, 0xffd34d, 0, -0.1, 0.25, {}, 6); pen.rotation.x = Math.PI / 2;
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.18, 6), mat(0x333333)); tip.rotation.x = Math.PI / 2; tip.position.set(0, -0.1, 0.78); hand.add(tip);
      this.arms.push({ sh, s });
    }
    shadowAll(root);
  }
  setFace(expr) { if (this._f === expr) return this; this._f = expr; const t = screenFace(expr); this.faceMat.map = t; this.faceMat.emissiveMap = t; this.faceMat.needsUpdate = true; return this; }
  // p: { write (phase), roll, lean, frozen }
  pose(p = {}) {
    this.wheel.rotation.x = p.roll || 0;
    this.body.rotation.set(p.lean || 0, 0, p.tilt || 0);
    const w = p.write;
    this.arms.forEach(({ sh, s }, i) => {
      if (w != null) sh.rotation.set(-1.25 + Math.sin(w * 3 + i * 1.7) * 0.25, 0, s * (0.15 + Math.cos(w * 3 + i) * 0.1));
      else if (p.wave) sh.rotation.set(-2.6 + Math.sin(p.wave + i) * 0.3, 0, s * 0.3);
      else sh.rotation.set(0.1, 0, s * 0.25);
    });
    return this;
  }
  at(x, y, z, ry = 0) { this.root.position.set(x, y, z); this.root.rotation.set(0, ry, 0); return this; }
}

// ---------- Titan: Brad's giant robot (about 30 units tall), with a big red OFF switch on its head ----------
export class Titan {
  constructor(o = {}) {
    this.o = Object.assign({ armor: 0xf2b632, trim: 0xd9303d, joint: 0x3a3f4a, scale: 1 }, o);
    const O = this.o;
    const root = (this.root = new THREE.Group()); root.scale.setScalar(O.scale);
    const metal = { metalness: 0.35, roughness: 0.35 };
    const body = (this.body = new THREE.Group()); body.position.y = 12; root.add(body);
    // pelvis + legs
    box(body, 7.5, 2.4, 4.4, O.joint, 0, 0, 0, { r: 0.4 });
    this.legs = [];
    for (const s of [-1, 1]) {
      const hip = new THREE.Group(); hip.position.set(s * 2.4, -0.6, 0); body.add(hip);
      box(hip, 3.0, 5.6, 3.2, O.armor, 0, -3.2, 0, { r: 0.5, matOpts: metal });
      box(hip, 2.4, 1.2, 2.6, O.joint, 0, -6.5, 0, { r: 0.3 });
      box(hip, 3.2, 4.0, 3.4, O.trim, 0, -8.8, 0.1, { r: 0.5, matOpts: metal });
      box(hip, 3.6, 1.2, 5.0, O.joint, 0, -11.0, 0.6, { r: 0.4 });
      this.legs.push(hip);
    }
    // torso
    const torso = (this.torso = new THREE.Group()); torso.position.y = 1.0; body.add(torso);
    box(torso, 9.5, 7.6, 5.6, O.armor, 0, 4.2, 0, { r: 0.8, matOpts: metal });
    box(torso, 6.2, 4.6, 0.4, O.trim, 0, 4.6, 2.85, { r: 0.4, matOpts: metal });
    decal(torso, labelTex('B', { fg: '#ffd34d', size: 220, stroke: '#7a1010' }), 3.6, 1.8, 0, 4.6, 3.07);
    for (const s of [-1, 1]) { const v = box(torso, 1.6, 0.4, 0.3, O.joint, s * 3.6, 6.8, 2.85, { r: 0.1 }); v.rotation.z = s * 0.3; }
    // shoulders + arms
    this.arms = [];
    for (const s of [-1, 1]) {
      const sh = new THREE.Group(); sh.position.set(s * 6.2, 6.8, 0); torso.add(sh);
      box(sh, 3.6, 2.8, 4.0, O.trim, 0, 0.4, 0, { r: 0.7, matOpts: metal });
      box(sh, 2.4, 5.0, 2.6, O.armor, 0, -3.0, 0, { r: 0.5, matOpts: metal });
      box(sh, 2.0, 1.0, 2.2, O.joint, 0, -5.8, 0, { r: 0.3 });
      const fist = box(sh, 3.2, 3.0, 3.2, O.armor, 0, -7.8, 0.2, { r: 0.6, matOpts: metal });
      box(sh, 3.3, 0.5, 3.3, O.trim, 0, -6.6, 0.2, { r: 0.2 });
      this.arms.push({ sh, s, fist });
    }
    // head with visor eyes and the OFF switch on top
    const head = (this.head = new THREE.Group()); head.position.y = 8.2; torso.add(head);
    box(head, 5.0, 4.0, 4.4, O.armor, 0, 2.0, 0, { r: 0.7, matOpts: metal });
    box(head, 4.4, 1.3, 0.3, 0x15181e, 0, 2.3, 2.2, { r: 0.2 });
    this.eyeMat = new THREE.MeshStandardMaterial({ color: 0x9ff3ff, emissive: 0x5ff2ff, emissiveIntensity: 1.6, roughness: 0.2 });
    this.eyeMeshes = [];
    for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.6, 0.2), this.eyeMat); e.position.set(s * 1.2, 2.3, 2.38); head.add(e); this.eyeMeshes.push(e); }
    box(head, 1.4, 0.3, 0.2, 0x15181e, 0, 0.9, 2.25, { r: 0.05 });
    for (const s of [-1, 1]) box(head, 0.6, 1.8, 1.8, O.trim, s * 2.75, 2.0, 0, { r: 0.25, matOpts: metal });
    const sw = (this.switchG = new THREE.Group()); sw.position.y = 4.0; head.add(sw);
    cyl(sw, 1.5, 1.7, 0.6, 0x2a2a2a, 0, 0.3, 0, {}, 28);
    this.button = cyl(sw, 1.15, 1.2, 0.7, 0xe0202a, 0, 0.9, 0, { matOpts: { roughness: 0.25, emissive: 0x500000, emissiveIntensity: 0.4 } }, 28);
    const offT = decal(sw, labelTex('OFF', { fg: '#ffffff', size: 190, w: 512, h: 512 }), 1.8, 1.8, 0, 1.26, 0); offT.rotation.x = -Math.PI / 2;
    this.offLabel = offT;
    shadowAll(root);
    this.setEyes(0);
  }
  // k: 0 = calm blue, 1 = angry red, -1 = off (dark)
  setEyes(k) {
    if (k < 0) { this.eyeMat.color.setHex(0x222222); this.eyeMat.emissive.setHex(0x000000); return this; }
    const a = new THREE.Color(0x5ff2ff), b = new THREE.Color(0xff2020);
    this.eyeMat.emissive.copy(a.lerp(b, k)); this.eyeMat.color.copy(new THREE.Color(0x9ff3ff).lerp(new THREE.Color(0xff8080), k));
    this.eyeMat.emissiveIntensity = 1.6 + k * 0.8;
    return this;
  }
  // p: { walk (phase), smashL/smashR (0..1 raised -> down), swat (0..1), slump (0..1 shut down), press (0..1 button), lean, head: [x, y] }
  pose(p = {}) {
    const w = p.walk;
    this.legs.forEach((l, i) => { l.rotation.x = w != null ? Math.sin(w + i * Math.PI) * 0.32 : 0; });
    this.body.position.y = 12 + (w != null ? Math.abs(Math.cos(w)) * 0.5 : 0) - (p.slump || 0) * 1.2;
    this.body.rotation.set((p.lean || 0) + (p.slump || 0) * 0.15, p.twist || 0, 0);
    const sl = p.slump || 0;
    this.arms.forEach(({ sh, s }, i) => {
      let x = w != null ? -Math.sin(w + i * Math.PI) * 0.35 : 0.05, z = s * 0.12;
      const sm = i ? p.smashR : p.smashL;
      if (sm != null) x = -2.7 * (1 - sm) + 0.1 * sm;
      if (p.swat != null && i === 1) { x = -1.4; z = -s * (-0.8 + p.swat * 2.2); }
      x = x * (1 - sl) + 0.25 * sl; z = z * (1 - sl) + s * 0.05 * sl;
      sh.rotation.set(x, 0, z);
    });
    const hd = p.head || [0, 0];
    this.head.rotation.set(hd[0] + sl * 0.5, hd[1], 0);
    this.button.position.y = 0.9 - (p.press || 0) * 0.45;
    return this;
  }
  at(x, y, z, ry = 0) { this.root.position.set(x, y, z); this.root.rotation.set(0, ry, 0); return this; }
}

// ---------- a little microwave that has learned to walk ----------
export class Microwave {
  constructor(o = {}) {
    this.o = Object.assign({ shell: 0xf2f2f2, scale: 1 }, o);
    const O = this.o;
    const root = (this.root = new THREE.Group()); root.scale.setScalar(O.scale);
    const body = (this.body = new THREE.Group()); body.position.y = 1.5; root.add(body);
    box(body, 2.8, 1.7, 1.8, O.shell, 0, 0.85, 0, { r: 0.18 });
    box(body, 1.8, 1.3, 0.1, 0x20262e, -0.35, 0.85, 0.9, { r: 0.08 });
    box(body, 1.6, 1.1, 0.06, 0x5a4a2a, -0.35, 0.85, 0.93, { r: 0.05, matOpts: { emissive: 0xffb84a, emissiveIntensity: 0.35 } });
    this.faceMat = new THREE.MeshStandardMaterial({ map: ledMouth('happy', '#7dff8a'), emissive: 0xffffff, emissiveMap: ledMouth('happy', '#7dff8a'), emissiveIntensity: 0.9 });
    const f = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.32), this.faceMat); f.position.set(0.95, 1.3, 0.91); body.add(f);
    for (let i = 0; i < 6; i++) box(body, 0.16, 0.12, 0.06, 0xbfc4cc, 0.82 + (i % 3) * 0.22, 0.85 - Math.floor(i / 3) * 0.2, 0.92, { r: 0.02 });
    this.legs = [];
    for (const s of [-1, 1]) {
      const hip = new THREE.Group(); hip.position.set(s * 0.8, 0.05, 0); body.add(hip);
      cyl(hip, 0.08, 0.08, 1.3, 0x555b66, 0, -0.65, 0, {}, 8);
      box(hip, 0.5, 0.18, 0.7, 0x333333, 0, -1.35, 0.12, { r: 0.06 });
      this.legs.push(hip);
    }
    this.arms = [];
    for (const s of [-1, 1]) { const sh = new THREE.Group(); sh.position.set(s * 1.45, 1.0, 0); body.add(sh); cyl(sh, 0.07, 0.07, 1.0, 0x555b66, 0, -0.5, 0, {}, 8); sph(sh, 0.16, 0x333333, 0, -1.02, 0); this.arms.push({ sh, s }); }
    shadowAll(root);
  }
  setFace(expr) { if (this._f === expr) return this; this._f = expr; const t = ledMouth(expr, '#7dff8a'); this.faceMat.map = t; this.faceMat.emissiveMap = t; this.faceMat.needsUpdate = true; return this; }
  pose(p = {}) {
    const w = p.walk;
    this.legs.forEach((l, i) => { l.rotation.x = w != null ? Math.sin(w + i * Math.PI) * 0.5 : 0; });
    this.body.position.y = 1.5 + (w != null ? Math.abs(Math.cos(w)) * 0.12 : 0) - (p.wobble ? 0 : 0);
    this.body.rotation.set(0, 0, w != null ? Math.sin(w) * 0.08 : (p.tilt || 0));
    this.arms.forEach(({ sh, s }, i) => sh.rotation.set(w != null ? -Math.sin(w + i * Math.PI) * 0.4 : 0, 0, s * 0.4));
    return this;
  }
  at(x, y, z, ry = 0) { this.root.position.set(x, y, z); this.root.rotation.set(0, ry, 0); return this; }
}
