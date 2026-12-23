// Blocky cartoon animals in the same Roblox-ish look as the characters: a dog (and a cat built from it).
import * as THREE from 'three';
import { box, mat, canvasTex } from './lib.js';

const faceCache = new Map();
function petFace(kind, expr) {
  const key = kind + ':' + expr;
  if (faceCache.has(key)) return faceCache.get(key);
  const t = canvasTex(512, 512, (g, W) => {
    g.clearRect(0, 0, W, W);
    const ink = '#1a1418';
    const eye = (x, y, s = 1, look = 0) => {
      if ((expr === 'wink' && x > 256) || expr === 'happy' || expr === 'love' || expr === 'lick') {
        g.strokeStyle = ink; g.lineWidth = 16; g.lineCap = 'round';
        g.beginPath(); g.arc(x, y + 20, 40 * s, 1.12 * Math.PI, 1.88 * Math.PI); g.stroke(); return;
      }
      if (expr === 'sleep' || expr === 'yawn') { g.strokeStyle = ink; g.lineWidth = 14; g.lineCap = 'round'; g.beginPath(); g.arc(x, y - 6, 38 * s, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke(); return; }
      const big = expr === 'shock' ? 1.15 : expr === 'puppy' ? 1.2 : 1;
      g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(x, y, 60 * s * big, 64 * s * big, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#5a3418'; g.beginPath(); g.ellipse(x + look, y + 4, 46 * s, 50 * s, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = ink; g.beginPath(); g.ellipse(x + look, y + 6, 30 * s, 34 * s, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#fff'; g.beginPath(); g.arc(x + look - 16, y - 16, 15 * s, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.arc(x + look + 16, y + 22, 7 * s, 0, Math.PI * 2); g.fill();
      if (expr === 'determined') { // narrowed, brows angled in
        g.save(); g.globalCompositeOperation = 'destination-out'; g.fillRect(x - 70, y - 80, 140, 50); g.restore();
        g.strokeStyle = ink; g.lineWidth = 16; g.lineCap = 'round'; g.beginPath();
        const inner = x < 256 ? 1 : -1; g.moveTo(x - 50 * inner, y - 46); g.lineTo(x + 46 * inner, y - 22); g.stroke();
      }
      if (expr === 'smug' || expr === 'bored') { // heavy lids
        g.save(); g.globalCompositeOperation = 'destination-out'; g.fillRect(x - 70, y - 80, 140, expr === 'smug' ? 78 : 72); g.restore();
        g.strokeStyle = ink; g.lineWidth = 14; g.beginPath(); g.moveTo(x - 58, y - 4); g.lineTo(x + 58, y - 4); g.stroke();
      }
      if (expr === 'puppy') { g.fillStyle = '#fff'; g.beginPath(); g.arc(x + 20, y - 26, 10, 0, Math.PI * 2); g.fill(); g.beginPath(); g.arc(x - 24, y + 24, 6, 0, Math.PI * 2); g.fill(); }
      if (expr === 'sad' || expr === 'teary') { g.strokeStyle = ink; g.lineWidth = 12; g.beginPath(); g.moveTo(x - 50, y - 70 + (x < 256 ? 18 : -18) * -1); g.lineTo(x + 40, y - 76 + (x < 256 ? -18 : 18) * -1); g.stroke(); }
    };
    eye(170, 230, 1, expr === 'side' ? 18 : 0); eye(342, 230, 1, expr === 'side' ? 18 : 0);
    if (kind === 'cat') { // whiskers
      g.strokeStyle = 'rgba(30,20,20,0.7)'; g.lineWidth = 5;
      for (const s of [-1, 1]) for (const dy of [-10, 12]) { g.beginPath(); g.moveTo(256 + s * 70, 380 + dy); g.lineTo(256 + s * 200, 370 + dy * 2); g.stroke(); }
    }
    if (expr === 'teary') { // wet lower lids and two tears
      g.strokeStyle = 'rgba(120,190,255,0.95)'; g.lineWidth = 10; g.lineCap = 'round';
      for (const x of [170, 342]) { g.beginPath(); g.arc(x, 236, 56, 0.2 * Math.PI, 0.8 * Math.PI); g.stroke(); }
      g.fillStyle = 'rgba(130,200,255,0.95)';
      for (const [x, y] of [[132, 318], [380, 330]]) { g.beginPath(); g.moveTo(x, y - 26); g.quadraticCurveTo(x + 18, y, x, y + 16); g.quadraticCurveTo(x - 18, y, x, y - 26); g.fill(); }
    }
    if (expr === 'love') {
      g.fillStyle = 'rgba(255,90,120,0.55)'; for (const x of [110, 402]) { g.beginPath(); g.ellipse(x, 330, 46, 28, 0, 0, Math.PI * 2); g.fill(); }
    }
  });
  faceCache.set(key, t);
  return t;
}
function muzzleFace(kind, expr) {
  const key = 'm:' + kind + ':' + expr;
  if (faceCache.has(key)) return faceCache.get(key);
  const t = canvasTex(256, 256, (g, W) => {
    g.clearRect(0, 0, W, W);
    const ink = '#1a1418';
    // nose
    g.fillStyle = ink; g.beginPath(); g.ellipse(128, 70, kind === 'cat' ? 26 : 44, kind === 'cat' ? 18 : 30, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.45)'; g.beginPath(); g.ellipse(112, 60, 12, 7, -0.3, 0, Math.PI * 2); g.fill();
    g.strokeStyle = ink; g.lineWidth = 9; g.lineCap = 'round';
    g.beginPath(); g.moveTo(128, 96); g.lineTo(128, 132); g.stroke();
    const open = expr === 'happy' || expr === 'bark' || expr === 'shock' || expr === 'love' || expr === 'yawn' || expr === 'talk';
    if (open) {
      const depth = expr === 'yawn' ? 256 : expr === 'bark' || expr === 'shock' ? 250 : expr === 'talk' ? 200 : 225;
      g.fillStyle = '#7a1e2a'; g.beginPath(); g.moveTo(58, 128); g.quadraticCurveTo(128, 150, 198, 128); g.quadraticCurveTo(128, depth, 58, 128); g.fill();
      if (expr !== 'shock' && expr !== 'talk') { g.fillStyle = '#ff7f95'; g.beginPath(); g.ellipse(140, expr === 'yawn' ? 215 : 205, 34, 40, 0.1, 0, Math.PI * 2); g.fill(); }
    } else if (expr === 'smug' || expr === 'wink') {
      g.beginPath(); g.moveTo(80, 140); g.quadraticCurveTo(150, 160, 190, 118); g.stroke();
    } else if (expr === 'lick') {
      g.beginPath(); g.arc(98, 128, 30, 0.05 * Math.PI, 0.9 * Math.PI); g.stroke();
      g.beginPath(); g.arc(158, 128, 30, 0.1 * Math.PI, 0.95 * Math.PI); g.stroke();
      g.fillStyle = '#ff7f95'; g.beginPath(); g.ellipse(176, 172, 24, 34, -0.5, 0, Math.PI * 2); g.fill();
      g.strokeStyle = '#c94a66'; g.lineWidth = 5; g.beginPath(); g.moveTo(170, 150); g.lineTo(180, 186); g.stroke();
    } else {
      g.beginPath(); g.arc(98, 128, 30, 0.05 * Math.PI, 0.9 * Math.PI); g.stroke();
      g.beginPath(); g.arc(158, 128, 30, 0.1 * Math.PI, 0.95 * Math.PI); g.stroke();
      if (expr === 'sad') { g.clearRect(0, 120, W, 140); g.beginPath(); g.arc(128, 170, 40, 1.15 * Math.PI, 1.85 * Math.PI); g.stroke(); }
    }
  });
  faceCache.set(key, t);
  return t;
}

// opts: { kind: 'dog'|'cat', fur, belly, ear, collar, tag, scale }
export class Pet {
  constructor(o = {}) {
    this.o = Object.assign({ kind: 'dog', fur: 0xe9b04a, belly: 0xfff6e6, ear: 0xc98a2e, collar: 0xd9303d, tag: 0xf5c542, scale: 1 }, o);
    const O = this.o, cat = O.kind === 'cat';
    const root = (this.root = new THREE.Group());
    const body = (this.body = new THREE.Group()); root.add(body);
    root.scale.setScalar(O.scale);
    const L = cat ? 1.05 : 1;
    // torso (pivot near the middle of the back)
    body.position.y = 1.55;
    box(body, 1.7, 1.5, 2.6 * L, O.fur, 0, 0, 0, { r: 0.45 });
    box(body, 1.5, 0.7, 2.2 * L, O.belly, 0, -0.5, 0.05, { r: 0.3 });
    box(body, 1.3, 1.1, 0.4, O.belly, 0, 0.0, 1.22 * L, { r: 0.3 });
    // legs
    this.legs = [];
    for (const [x, z] of [[-0.5, 0.9], [0.5, 0.9], [-0.5, -0.9], [0.5, -0.9]]) {
      const hip = new THREE.Group(); hip.position.set(x, -0.45, z * L); body.add(hip);
      box(hip, 0.58, 1.25, 0.6, O.fur, 0, -0.55, 0, { r: 0.24 });
      box(hip, 0.64, 0.32, 0.72, O.belly, 0, -1.08, 0.06, { r: 0.15 });
      this.legs.push(hip);
    }
    // tail
    this.tail = new THREE.Group(); this.tail.position.set(0, 0.45, -1.25 * L); body.add(this.tail);
    if (cat) {
      box(this.tail, 0.3, 0.3, 1.6, O.fur, 0, 0.5, -0.5, { r: 0.14 }).rotation.x = -0.9;
    } else {
      box(this.tail, 0.34, 0.34, 1.1, O.fur, 0, 0.3, -0.35, { r: 0.16 }).rotation.x = -0.7;
      box(this.tail, 0.36, 0.36, 0.4, O.belly, 0, 0.72, -0.62, { r: 0.17 });
    }
    // head
    const neck = (this.neck = new THREE.Group()); neck.position.set(0, 0.7, 1.15 * L); body.add(neck);
    const head = (this.head = new THREE.Group()); head.position.set(0, 0.85, 0.35); neck.add(head);
    const hw = cat ? 1.75 : 2.0;
    box(head, hw, 1.75, 1.6, O.fur, 0, 0, 0, { r: 0.55 });
    // white blaze + cheeks
    box(head, 0.5, 0.9, 0.3, O.belly, 0, 0.42, 0.72, { r: 0.2 });
    this.faceMat = new THREE.MeshStandardMaterial({ transparent: true, alphaTest: 0.3, roughness: 0.5 });
    const face = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.9), this.faceMat); face.position.set(0, 0.12, 0.81); head.add(face);
    // muzzle
    const mz = (this.muzzle = new THREE.Group()); mz.position.set(0, -0.38, 0.85); head.add(mz);
    box(mz, cat ? 0.9 : 1.15, cat ? 0.55 : 0.72, cat ? 0.45 : 0.7, O.belly, 0, 0, 0, { r: 0.26 });
    this.muzzleMat = new THREE.MeshStandardMaterial({ transparent: true, alphaTest: 0.3, roughness: 0.45 });
    const mf = new THREE.Mesh(new THREE.PlaneGeometry(cat ? 0.8 : 1.0, cat ? 0.8 : 1.0), this.muzzleMat); mf.position.set(0, -0.02, cat ? 0.235 : 0.36); mz.add(mf);
    // ears
    this.ears = [];
    for (const s of [-1, 1]) {
      const e = new THREE.Group(); e.position.set(s * (cat ? 0.6 : 0.85), cat ? 0.85 : 0.6, -0.05); head.add(e);
      if (cat) {
        const c = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.8, 4), mat(O.fur)); c.position.y = 0.3; c.rotation.y = Math.PI / 4; c.castShadow = true; e.add(c);
      } else {
        box(e, 0.5, 1.15, 0.36, O.ear, s * 0.12, -0.45, 0, { r: 0.18 }).rotation.z = s * 0.25;
      }
      this.ears.push({ g: e, s });
    }
    // collar + tag
    if (O.collar) {
      box(neck, 1.5, 0.3, 1.3, O.collar, 0, 0.25, 0.2, { r: 0.12 }).userData.keep = true;   // the collar and tag stay when a pet turns invisible
      if (O.tag) { const tg = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.06, 16), mat(O.tag, { metalness: 0.7, roughness: 0.25 })); tg.rotation.x = Math.PI / 2; tg.position.set(0, -0.05, 0.88); tg.userData.keep = true; neck.add(tg); }
    }
    // a held item goes here (ball, paper...)
    this.mouth = new THREE.Group(); this.mouth.position.set(0, -0.55, 1.35); head.add(this.mouth);
    root.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
    this.setFace('neutral');
  }
  // eyes from one expression, the muzzle (mouth) from another: a talking dog is setFace2(eyes, open ? 'talk' : 'neutral')
  setFace2(eyes, mouth) {
    const k = eyes + '|' + mouth;
    if (this._f === k) return this;
    this._f = k;
    this.faceMat.map = petFace(this.o.kind, eyes); this.faceMat.needsUpdate = true;
    this.muzzleMat.map = muzzleFace(this.o.kind, mouth); this.muzzleMat.needsUpdate = true;
    return this;
  }
  setFace(expr) {
    if (this._f === expr) return this;
    this._f = expr;
    this.faceMat.map = petFace(this.o.kind, expr); this.faceMat.needsUpdate = true;
    this.muzzleMat.map = muzzleFace(this.o.kind, expr); this.muzzleMat.needsUpdate = true;
    return this;
  }
  // p: { walk (phase), run (bool, gallop), wag (phase), sit, lie, jump (height), head: [x,y,z], ears (0..1 perk), tilt }
  pose(p = {}) {
    const B = this.body;
    B.rotation.set(0, 0, 0); B.position.y = 1.55;
    for (const l of this.legs) l.rotation.set(0, 0, 0);
    if (p.walk !== undefined && p.walk !== null) {
      const a = p.run ? 0.9 : 0.55, s = Math.sin(p.walk);
      if (p.run) { this.legs[0].rotation.x = s * a; this.legs[1].rotation.x = s * a; this.legs[2].rotation.x = -s * a; this.legs[3].rotation.x = -s * a; B.rotation.x = Math.cos(p.walk) * 0.12; B.position.y += Math.abs(Math.cos(p.walk)) * 0.35; }
      else { this.legs[0].rotation.x = s * a; this.legs[3].rotation.x = s * a; this.legs[1].rotation.x = -s * a; this.legs[2].rotation.x = -s * a; B.position.y += Math.abs(Math.cos(p.walk)) * 0.1; }
    }
    if (p.sit) {
      B.rotation.x = -0.5; B.position.y = 1.35;
      this.legs[2].rotation.x = -1.1; this.legs[3].rotation.x = -1.1;
      this.legs[0].rotation.x = 0.5; this.legs[1].rotation.x = 0.5;
    }
    if (p.lie) { B.position.y = 0.75; for (const l of this.legs.slice(0, 2)) l.rotation.x = -1.4; for (const l of this.legs.slice(2)) l.rotation.x = 1.4; }
    if (p.jump) B.position.y += p.jump;
    if (p.beg) { B.rotation.x = -1.0; B.position.y = 1.9; this.legs[0].rotation.x = 1.2; this.legs[1].rotation.x = 1.2; this.legs[2].rotation.x = -0.6; this.legs[3].rotation.x = -0.6; }
    const w = p.wag ?? 0;
    this.tail.rotation.set(0, Math.sin(w) * 0.6, 0);
    const hd = p.head || [0, 0, 0];
    this.neck.rotation.set(hd[0] - (p.sit ? -0.45 : 0) * 1 - (p.beg ? -0.9 : 0), hd[1], (hd[2] || 0) + (p.tilt || 0));
    const perk = p.ears ?? 0.5;
    const eb = p.earsBack ?? 0;   // 0 .. 1: ears pressed flat back (sad, guilty)
    for (const { g, s } of this.ears) g.rotation.set(eb * 1.0, 0, this.o.kind === 'cat' ? 0 : s * (0.35 - perk * 0.7) * (1 - eb * 0.6));
    return this;
  }
  at(x, y, z, ry = 0) { this.root.position.set(x, y, z); this.root.rotation.set(0, ry, 0); return this; }
  // turning invisible (Part 28): k = 0 seen .. 1 gone; the collar and tag stay
  ghost(k = 1, floor = 0.04) {
    this._ghosted = k > 0;
    this.root.traverse((o) => {
      if (!o.isMesh || o.userData.keep) return;
      const u = o.userData;
      if (!u.m0) { u.m0 = o.material; u.cs0 = o.castShadow; }
      if (k <= 0.001) { o.material = u.m0; o.castShadow = u.cs0; o.visible = true; return; }
      if (!u.gm) { u.gm = u.m0.clone(); u.gm.transparent = true; u.gm.depthWrite = false; }
      const g = u.gm;
      if (g.map !== u.m0.map) { g.map = u.m0.map; g.needsUpdate = true; }
      const op = 1 - (1 - floor) * Math.min(1, k);
      g.opacity = op; if (u.m0.alphaTest) g.alphaTest = u.m0.alphaTest * op;
      o.material = g; o.castShadow = u.cs0 && k < 0.5; o.visible = op > 0.004;
    });
    return this;
  }
}

// a round little hamster (about 1.2 units long before scaling); faces +z
export class Hamster {
  constructor({ fur = 0xe8a95a, belly = 0xfff3e0, scale = 1 } = {}) {
    this.o = { scale, kind: 'hamster' };
    const root = (this.root = new THREE.Group()); root.scale.setScalar(scale);
    const body = (this.body = new THREE.Group()); root.add(body);
    const b = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), mat(fur, { roughness: 0.9 })); b.scale.set(0.95, 0.8, 1.15); b.position.y = 0.85; body.add(b);
    const bl = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), mat(belly, { roughness: 0.9 })); bl.scale.set(0.75, 0.6, 0.9); bl.position.set(0, 0.62, 0.2); body.add(bl);
    const head = (this.head = new THREE.Group()); head.position.set(0, 1.15, 0.75); body.add(head);
    const h = new THREE.Mesh(new THREE.SphereGeometry(0.72, 18, 12), mat(fur, { roughness: 0.9 })); h.scale.set(1.05, 0.95, 0.95); head.add(h);
    const ck = new THREE.Mesh(new THREE.SphereGeometry(0.5, 14, 10), mat(belly, { roughness: 0.9 })); ck.position.set(0, -0.22, 0.32); ck.scale.set(1.1, 0.7, 0.7); head.add(ck);
    this.faceMat = new THREE.MeshStandardMaterial({ transparent: true, alphaTest: 0.3, roughness: 0.5 });
    const f = new THREE.Mesh(new THREE.PlaneGeometry(1.25, 1.25), this.faceMat); f.position.set(0, 0.02, 0.7); head.add(f);
    this.muzzleMat = new THREE.MeshStandardMaterial({ transparent: true, alphaTest: 0.3, roughness: 0.45 });
    const mf = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.6), this.muzzleMat); mf.position.set(0, -0.28, 0.66); head.add(mf);
    for (const sx of [-1, 1]) {
      const e = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.1, 14), mat(0xf5b5a0)); e.rotation.x = Math.PI / 2; e.position.set(sx * 0.45, 0.58, -0.05); head.add(e);
      const er = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.08, 14), mat(fur)); er.rotation.x = Math.PI / 2; er.position.set(sx * 0.45, 0.58, -0.1); head.add(er);
    }
    this.paws = [];
    for (const [x, z] of [[-0.45, 0.6], [0.45, 0.6], [-0.5, -0.55], [0.5, -0.55]]) {
      const pw = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 6), mat(0xf5b5a0)); pw.position.set(x, 0.15, z); body.add(pw); this.paws.push(pw);
    }
    root.traverse((m) => { if (m.isMesh) { m.castShadow = true; } });
    this.setFace('neutral');
  }
  setFace(expr) {
    if (this._f === expr) return this; this._f = expr;
    this.faceMat.map = petFace('cat', expr === 'happy' ? 'happy' : expr); this.faceMat.needsUpdate = true;
    this.muzzleMat.map = muzzleFace('cat', expr === 'happy' || expr === 'talk' ? 'happy' : expr); this.muzzleMat.needsUpdate = true;
    return this;
  }
  pose({ run = null, head = [0, 0, 0] } = {}) {
    this.body.position.y = run !== null ? Math.abs(Math.sin(run)) * 0.18 : 0;
    this.paws.forEach((p, i) => { p.position.y = 0.15 + (run !== null ? Math.max(0, Math.sin(run + i * 1.6)) * 0.25 : 0); });
    this.head.rotation.set(head[0], head[1], head[2] || 0);
    return this;
  }
  at(x, y, z, ry = 0) { this.root.position.set(x, y, z); this.root.rotation.set(0, ry, 0); return this; }
}

// a cartoon goldfish (body along +z), big eyes on both sides
export class Goldfish {
  constructor({ color = 0xff8a1f, scale = 1 } = {}) {
    this.o = { scale, kind: 'fish' };
    const root = (this.root = new THREE.Group()); root.scale.setScalar(scale);
    const m = mat(color, { roughness: 0.3 });
    const b = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), m); b.scale.set(0.6, 0.8, 1.05); root.add(b);
    const tail = (this.tail = new THREE.Group()); tail.position.z = -0.95; root.add(tail);
    const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(0.9, -0.85); sh.quadraticCurveTo(1.05, 0, 0.9, 0.85); sh.lineTo(0, 0);
    const fin = new THREE.Mesh(new THREE.ShapeGeometry(sh), mat(0xffb05a, { side: THREE.DoubleSide, roughness: 0.4 })); fin.rotation.y = Math.PI / 2; tail.add(fin);
    const top = new THREE.Mesh(new THREE.ShapeGeometry(sh), fin.material); top.rotation.set(0, Math.PI / 2, -Math.PI / 2); top.position.set(0, 0.62, 0.15); top.scale.setScalar(0.55); root.add(top);
    this.eyeMat = new THREE.MeshStandardMaterial({ transparent: true, alphaTest: 0.3, roughness: 0.3 });
    for (const sx of [-1, 1]) { const e = new THREE.Mesh(new THREE.PlaneGeometry(0.75, 0.75), this.eyeMat); e.position.set(sx * 0.5, 0.18, 0.5); e.rotation.y = sx * 1.15; root.add(e); }
    this.mouthMat = new THREE.MeshStandardMaterial({ transparent: true, alphaTest: 0.3 });
    const mo = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.5), this.mouthMat); mo.position.set(0, -0.12, 1.04); root.add(mo);
    this.setFace('neutral');
  }
  setFace(expr) {
    if (this._f === expr) return this; this._f = expr;
    this.eyeMat.map = fishEye(expr); this.eyeMat.needsUpdate = true;
    this.mouthMat.map = fishMouth(expr === 'talk' || expr === 'shock'); this.mouthMat.needsUpdate = true;
    return this;
  }
  pose({ swim = 0 } = {}) { this.tail.rotation.y = Math.sin(swim) * 0.5; return this; }
  at(x, y, z, ry = 0) { this.root.position.set(x, y, z); this.root.rotation.set(0, ry, 0); return this; }
}
function fishEye(expr) {
  const key = 'fe:' + expr; if (faceCache.has(key)) return faceCache.get(key);
  const t = canvasTex(128, 128, (g) => {
    g.clearRect(0, 0, 128, 128);
    g.fillStyle = '#fff'; g.beginPath(); g.arc(64, 64, 52, 0, 6.3); g.fill(); g.strokeStyle = '#1a1418'; g.lineWidth = 6; g.stroke();
    g.fillStyle = '#1a1418'; g.beginPath(); g.arc(70, 66, expr === 'shock' ? 16 : 26, 0, 6.3); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(60, 54, 9, 0, 6.3); g.fill();
  });
  faceCache.set(key, t); return t;
}
function fishMouth(open) {
  const key = 'fm:' + open; if (faceCache.has(key)) return faceCache.get(key);
  const t = canvasTex(64, 64, (g) => { g.clearRect(0, 0, 64, 64); g.fillStyle = '#7a1e2a'; g.beginPath(); g.ellipse(32, 32, open ? 16 : 12, open ? 20 : 5, 0, 0, 6.3); g.fill(); });
  faceCache.set(key, t); return t;
}
