// Sets for "The Second Plate": the living room on Christmas Eve (tree, fireplace with four stockings,
// a little table with the cookie plates, a gallery landing at the top of the stairs), the house
// outside under snow (roof, chimney, string lights, the moon), and the thing that follows Santa.
import * as THREE from 'three';
import { box, mat, rbox, geo, canvasTex, glowSprite, noise1, clamp, lerp, rng, skyDome, stars } from '/src/lib.js';
import { Character, LOOKS } from '/src/char.js';
import * as SETS from '/src/sets.js';

const FONT = 'Montserrat, Arial Black, sans-serif';
const SNOW = 0xf1f5fb;
export const DADX = { ...LOOKS.dad, shirt: 0xc8323c };          // Dad in his Christmas sweater
export const GIRLX = { ...LOOKS.girl };
export const MOMX = { ...LOOKS.mom, shirt: 0x2f7d4f };

function addChar(S, name, look) {
  const c = new Character(look); c.root.visible = false; S.scene.add(c.root); S.chars[name] = c; return c;
}

// ---------- the follower ----------
function followerFace(expr) {
  const draw = (g, W, H, glow) => {
    g.clearRect(0, 0, W, H);
    g.fillStyle = glow ? '#000' : '#0d0c11'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#fffbea';
    const eye = (x, y, rx, ry) => { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); };
    if (expr === 'closed') { g.fillRect(52, 98, 50, 8); g.fillRect(154, 98, 50, 8); }
    else { eye(78, 100, 24, expr === 'wide' ? 30 : 22); eye(178, 100, 24, expr === 'wide' ? 30 : 22); }
    if (expr === 'grin') {
      // a wide jagged grin, corner to corner
      g.beginPath(); g.moveTo(26, 158);
      g.quadraticCurveTo(128, 250, 230, 158); g.quadraticCurveTo(128, 205, 26, 158); g.fill();
      g.fillStyle = glow ? '#000' : '#0d0c11';
      for (let i = 0; i < 11; i++) { const x = 44 + i * 16.8, y = 172 + Math.sin(i / 10 * Math.PI) * 30;
        g.beginPath(); g.moveTo(x - 6, y - 8); g.lineTo(x + 6, y - 8); g.lineTo(x, y + 9); g.fill(); }
    } else if (expr === 'smile') {
      g.beginPath(); g.moveTo(50, 168); g.quadraticCurveTo(128, 214, 206, 168); g.quadraticCurveTo(128, 196, 50, 168); g.fill();
    }
  };
  return { map: canvasTex(256, 256, (g, W, H) => draw(g, W, H, false)), glow: canvasTex(256, 256, (g, W, H) => draw(g, W, H, true)) };
}
const faceCache = {};
const getFace = (e) => (faceCache[e] ??= followerFace(e));

export class Follower {
  constructor() {
    const D = 0x1b1921, D2 = 0x23202a;
    const m = mat(D, { roughness: 0.85 }), m2 = mat(D2, { roughness: 0.8 });
    const bx = (p, w, h, d, x, y, z, mm = m, r = 0.1) => box(p, w, h, d, 0, x, y, z, { r, material: mm });
    this.root = new THREE.Group();
    this.hips = new THREE.Group(); this.root.add(this.hips);
    this.L1 = 2.6; this.L2 = 2.6;
    this.legs = [-1, 1].map((s) => {
      const hip = new THREE.Group(); hip.position.set(s * 0.45, 0, 0); this.hips.add(hip);
      bx(hip, 0.62, 2.7, 0.62, 0, -1.3, 0);
      const knee = new THREE.Group(); knee.position.set(0, -2.6, 0); hip.add(knee);
      bx(knee, 0.52, 2.7, 0.52, 0, -1.3, 0);
      bx(knee, 0.62, 0.3, 1.5, 0, -2.62, 0.4);
      return { hip, knee };
    });
    this.torso = new THREE.Group(); this.hips.add(this.torso);
    bx(this.torso, 1.6, 3.2, 0.9, 0, 1.6, 0, m2, 0.16);
    bx(this.torso, 1.9, 0.6, 1.0, 0, 3.0, 0, m2, 0.2);                           // bony shoulders
    this.neck = new THREE.Group(); this.neck.position.set(0, 3.2, 0.05); this.torso.add(this.neck);
    bx(this.neck, 0.42, 0.7, 0.42, 0, 0.3, 0);
    this.head = new THREE.Group(); this.head.position.set(0, 0.55, 0); this.neck.add(this.head);
    bx(this.head, 1.45, 1.6, 1.35, 0, 0.8, 0, m, 0.22);
    this.faceMat = new THREE.MeshStandardMaterial({ map: getFace('blank').map, emissive: new THREE.Color(0xfff2d0),
      emissiveMap: getFace('blank').glow, emissiveIntensity: 1.6, roughness: 0.6 });
    const face = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.3), this.faceMat); face.position.set(0, 0.78, 0.68); this.head.add(face);
    // antlers: a crooked main beam with tines, each side
    const am = mat(0x1d1813, { roughness: 0.9 });
    const seg = (p, len, r0, r1, pos, rot) => {
      const c = new THREE.Mesh(geo(`ant:${len}:${r0}:${r1}`, () => { const g = new THREE.CylinderGeometry(r1, r0, len, 7); g.translate(0, len / 2, 0); return g; }), am);
      c.position.set(...pos); c.rotation.set(...rot); c.castShadow = true; p.add(c); return c;
    };
    for (const s of [-1, 1]) {
      const a = new THREE.Group(); a.position.set(s * 0.45, 1.5, -0.1); a.rotation.z = -s * 0.55; this.head.add(a);
      seg(a, 1.5, 0.13, 0.1, [0, 0, 0], [0, 0, 0]);
      const b = new THREE.Group(); b.position.set(0, 1.45, 0); b.rotation.z = s * 0.6; a.add(b);
      seg(b, 1.3, 0.1, 0.06, [0, 0, 0], [0, 0, 0]);
      seg(a, 0.9, 0.08, 0.04, [0, 0.7, 0], [0.3, 0, s * 0.9]);
      seg(b, 0.7, 0.06, 0.03, [0, 0.6, 0], [-0.2, 0, -s * 0.8]);
      seg(b, 0.6, 0.06, 0.03, [0, 1.2, 0], [0.2, 0, s * 0.7]);
    }
    // arms: shoulder -> elbow -> hand with long fingers
    this.A1 = 2.4; this.A2 = 2.5;
    this.arms = [-1, 1].map((s) => {
      const sh = new THREE.Group(); sh.position.set(s * 1.05, 2.85, 0); this.torso.add(sh);
      bx(sh, 0.48, 2.5, 0.48, 0, -1.15, 0);
      const el = new THREE.Group(); el.position.set(0, -this.A1, 0); sh.add(el);
      bx(el, 0.42, 2.55, 0.42, 0, -1.2, 0);
      const hand = new THREE.Group(); hand.position.set(0, -this.A2, 0); el.add(hand);
      bx(hand, 0.55, 0.6, 0.26, 0, -0.2, 0, m, 0.08);
      const fingers = [];
      for (const [fx, len] of [[-0.19, 0.85], [0, 1.15], [0.19, 0.85]]) {
        const f = new THREE.Group(); f.position.set(fx, -0.45, 0); hand.add(f);
        bx(f, 0.11, len, 0.11, 0, -len / 2, 0, m, 0.04); fingers.push(f);
      }
      return { sh, el, hand, fingers, s };
    });
    // a hand that rises in front of the mouth: one long finger to the lips
    this.shush = new THREE.Group(); this.shush.visible = false; this.head.add(this.shush);
    bx(this.shush, 0.62, 0.7, 0.3, 0, 0, 0, m, 0.1);
    bx(this.shush, 0.15, 1.35, 0.15, 0.05, 0.95, 0.02, m, 0.05);
    for (const fx of [-0.2, 0.22]) bx(this.shush, 0.14, 0.42, 0.3, fx, 0.42, 0.12, m, 0.05);
    bx(this.shush, 0.5, 0.9, 0.42, 0.1, -0.75, -0.1, m, 0.1);
    this.setFace('blank', 1.6);
    this.pose({});
  }

  setShush(k) {
    this.shush.visible = k > 0.001;
    this.shush.position.set(0.04, lerp(-2.2, -0.42, k), 0.98);
    this.shush.rotation.set(-0.12, 0, 0.06);
  }

  setFace(expr, glow = 1.6) {
    const f = getFace(expr);
    if (this.faceMat.map !== f.map) { this.faceMat.map = f.map; this.faceMat.emissiveMap = f.glow; this.faceMat.needsUpdate = true; }
    this.faceMat.emissiveIntensity = glow;
  }

  // 2-bone IK for an arm, target and pole in torso space
  reach(i, target, pole = [0, -1, -1], curl = 0) {
    const a = this.arms[i];
    const S = a.sh.position.clone(), P = new THREE.Vector3(...target);
    const L1 = this.A1, L2 = this.A2 + 0.45;
    let dv = P.clone().sub(S); let d = dv.length();
    d = clamp(d, Math.abs(L1 - L2) + 0.05, L1 + L2 - 0.02); dv.normalize();
    const ca = (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), an = Math.acos(clamp(ca, -1, 1));
    const pv = new THREE.Vector3(...pole); pv.sub(dv.clone().multiplyScalar(pv.dot(dv))).normalize();
    const E = S.clone().add(dv.clone().multiplyScalar(Math.cos(an) * L1)).add(pv.multiplyScalar(Math.sin(an) * L1));
    const down = new THREE.Vector3(0, -1, 0);
    a.sh.quaternion.setFromUnitVectors(down, E.clone().sub(S).normalize());
    const Pd = P.clone().sub(E).applyQuaternion(a.sh.quaternion.clone().invert()).normalize();
    a.el.quaternion.setFromUnitVectors(down, Pd);
    a.hand.rotation.set(0, 0, 0);
    a.fingers.forEach((f, j) => f.rotation.set(j === 1 ? 0 : curl, 0, 0));
  }

  // p: { crouch 0..1, lean, head:[x,y,z], armL/armR: {t:[x,y,z], pole, curl} | null, walk, ry }
  pose(p = {}) {
    const c = p.crouch ?? 0;
    const t1 = -1.25 * c, t2 = 2.3 * c;
    let wl = 0;
    if (p.walk !== undefined) wl = Math.sin(p.walk) * (p.walkAmp ?? 0.4);
    this.legs[0].hip.rotation.set(t1 + wl, 0, 0.04); this.legs[0].knee.rotation.set(t2 + Math.max(0, wl) * 0.6, 0, 0);
    this.legs[1].hip.rotation.set(t1 - wl, 0, -0.04); this.legs[1].knee.rotation.set(t2 + Math.max(0, -wl) * 0.6, 0, 0);
    this.hips.position.y = this.L1 * Math.cos(t1) + this.L2 * Math.cos(t1 + t2) + 0.3 + (p.bob ?? 0);
    this.hips.position.z = -(this.L1 * Math.sin(-t1) - this.L2 * Math.sin(t1 + t2)) * 0.5;
    this.torso.rotation.set(p.lean ?? 0.12, p.twist ?? 0, 0);
    this.neck.rotation.set(p.neck ?? 0.2, 0, 0);
    this.head.rotation.set(...(p.head || [0, 0, 0]));
    const hang = (s) => ({ t: [s * 1.35, -1.6 + c * 1.6, 0.5 + c * 1.6], pole: [s, 0, -1] });
    if (p.armLW || p.armRW) {
      this.root.updateMatrixWorld(true);
      const loc = (v) => { const q = this.torso.worldToLocal(new THREE.Vector3(...v)); return [q.x, q.y, q.z]; };
      if (p.armLW) p.armL = { t: loc(p.armLW), pole: p.poleL || [-1, -1, 0], curl: p.curlL ?? 0.3 };
      if (p.armRW) p.armR = { t: loc(p.armRW), pole: p.poleR || [1, -1, 0], curl: p.curlR ?? 0.3 };
    }
    this.reach(0, (p.armL || hang(-1)).t, (p.armL || hang(-1)).pole, (p.armL || {}).curl ?? 0.35);
    this.reach(1, (p.armR || hang(1)).t, (p.armR || hang(1)).pole, (p.armR || {}).curl ?? 0.35);
    if (p.handRDir) this.pointHand(1, p.handRDir);
    return this;
  }

  // turn a hand so its fingers point along a world direction
  pointHand(i, dir) {
    const a = this.arms[i];
    this.root.updateMatrixWorld(true);
    const q = new THREE.Quaternion(); a.el.getWorldQuaternion(q);
    const d = new THREE.Vector3(...dir).normalize().applyQuaternion(q.invert());
    a.hand.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), d);
  }

  at(x, y, z, ry = 0) { this.root.position.set(x, y, z); this.root.rotation.set(0, ry, 0); return this; }
}

// ---------- textures ----------
function textTex(lines, { w = 256, h = 128, bg = '#fbf6ea', fg = '#b3261e', size = 44, border = '#b3261e' } = {}) {
  return canvasTex(w, h, (g, W, H) => {
    g.fillStyle = bg; g.fillRect(0, 0, W, H);
    if (border) { g.strokeStyle = border; g.lineWidth = 6; g.strokeRect(6, 6, W - 12, H - 12); }
    g.fillStyle = fg; g.font = `900 ${size}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle';
    lines.forEach((l, i) => g.fillText(l, W / 2, H / 2 + (i - (lines.length - 1) / 2) * size * 1.1));
  });
}
function brickTex() {
  return canvasTex(256, 256, (g, W, H) => {
    g.fillStyle = '#d9cfc4'; g.fillRect(0, 0, W, H);
    const r = rng(5);
    for (let y = 0; y < 16; y++) for (let x = -1; x < 8; x++) {
      const c = 120 + r() * 40; g.fillStyle = `rgb(${c + 50},${c * 0.45},${c * 0.32})`;
      g.fillRect(x * 34 + (y % 2) * 17 + 2, y * 16 + 2, 30, 12);
    }
  }, { repeat: [2, 3] });
}
function wrapTex(a, b, stripes = true) {
  return canvasTex(128, 128, (g, W, H) => {
    g.fillStyle = a; g.fillRect(0, 0, W, H);
    g.fillStyle = b;
    if (stripes) for (let i = -4; i < 8; i++) { g.save(); g.translate(i * 24, 0); g.rotate(0.5); g.fillRect(0, -40, 8, 220); g.restore(); }
    else for (let i = 0; i < 18; i++) { g.beginPath(); g.arc((i * 47) % W, (i * 31) % H, 6, 0, 7); g.fill(); }
  });
}
function nightView(day) {
  return canvasTex(512, 420, (g, W, H) => {
    const gr = g.createLinearGradient(0, 0, 0, H);
    if (day) { gr.addColorStop(0, '#bcd6f2'); gr.addColorStop(1, '#eef4fb'); } else { gr.addColorStop(0, '#0d1430'); gr.addColorStop(1, '#2b3a6a'); }
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    // far roofs under snow
    g.fillStyle = day ? '#9aa9bd' : '#141b33';
    for (const [x, w, h] of [[20, 160, 120], [200, 140, 150], [360, 170, 110]]) { g.fillRect(x, H - h, w, h); g.beginPath(); g.moveTo(x - 10, H - h); g.lineTo(x + w / 2, H - h - 60); g.lineTo(x + w + 10, H - h); g.fill(); }
    g.fillStyle = day ? '#ffffff' : '#c9d4ee';
    for (const [x, w, h] of [[20, 160, 120], [200, 140, 150], [360, 170, 110]]) { g.beginPath(); g.moveTo(x - 10, H - h); g.lineTo(x + w / 2, H - h - 60); g.lineTo(x + w / 2, H - h - 48); g.lineTo(x, H - h + 6); g.fill(); }
    if (!day) { g.fillStyle = '#ffd98a'; for (const [x, y] of [[60, 340], [250, 320], [420, 350]]) g.fillRect(x, y, 30, 26); }
    g.fillStyle = day ? '#ffffff' : '#e8eeff'; g.fillRect(0, H - 40, W, 40);
    const r = rng(3); g.fillStyle = 'rgba(255,255,255,0.85)';
    for (let i = 0; i < 160; i++) { g.beginPath(); g.arc(r() * W, r() * H, 1 + r() * 2.5, 0, 7); g.fill(); }
  });
}

// ---------- props ----------
function cookiePlate(p, x, y, z, n = 5) {
  const g = new THREE.Group(); g.position.set(x, y, z); p.add(g);
  const plate = new THREE.Mesh(geo('plate', () => new THREE.CylinderGeometry(0.85, 0.7, 0.12, 32)), mat(0xffffff, { roughness: 0.35 }));
  plate.position.y = 0.06; plate.receiveShadow = true; g.add(plate);
  const rimM = new THREE.Mesh(geo('plateRim', () => new THREE.TorusGeometry(0.78, 0.04, 6, 32)), mat(0xc8323c));
  rimM.rotation.x = Math.PI / 2; rimM.position.y = 0.12; g.add(rimM);
  const cookies = [];
  const cm = mat(0xc98a4a, { roughness: 0.85 }), chip = mat(0x3b2416);
  for (let i = 0; i < n; i++) {
    const c = new THREE.Group();
    const a = (i / Math.max(1, n - 1)) * Math.PI * 1.6;
    c.position.set(i === n - 1 ? 0 : Math.cos(a) * 0.38, 0.17 + (i === n - 1 ? 0.12 : 0), i === n - 1 ? 0 : Math.sin(a) * 0.38);
    c.rotation.set(0.15 * Math.sin(i * 3), i, 0.1 * Math.cos(i * 2));
    const ck = new THREE.Mesh(geo('cookie', () => new THREE.CylinderGeometry(0.3, 0.3, 0.09, 18)), cm); ck.castShadow = true; c.add(ck);
    for (let j = 0; j < 4; j++) { const d = new THREE.Mesh(geo('chip', () => new THREE.SphereGeometry(0.045, 6, 4)), chip); d.position.set(Math.cos(j * 1.7) * 0.17, 0.05, Math.sin(j * 1.7) * 0.17); c.add(d); }
    g.add(c); cookies.push(c);
  }
  g.cookies = cookies;
  return g;
}
function milk(p, x, y, z) {
  const g = new THREE.Group(); g.position.set(x, y, z); p.add(g);
  const glass = new THREE.Mesh(geo('milkGlass', () => new THREE.CylinderGeometry(0.27, 0.24, 0.95, 20)), new THREE.MeshStandardMaterial({ color: 0xdfe8ef, transparent: true, opacity: 0.45, roughness: 0.1 }));
  glass.position.y = 0.48; g.add(glass);
  const mk = new THREE.Mesh(geo('milkIn', () => new THREE.CylinderGeometry(0.24, 0.22, 0.75, 20)), mat(0xfbfbf6, { roughness: 0.4 }));
  mk.position.y = 0.4; g.add(mk); g.milk = mk;
  return g;
}
function cardTent(p, text, x, y, z, ry = 0, fg = '#b3261e') {
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; p.add(g);
  const t = textTex(text, { w: 256, h: 128, fg, size: text.length > 1 ? 30 : 40, border: fg });
  const m = new THREE.MeshStandardMaterial({ map: t, roughness: 0.8 });
  const f = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.55), m); f.position.set(0, 0.26, 0.12); f.rotation.x = -0.4; g.add(f);
  const b = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.55), mat(0xfbf6ea)); b.position.set(0, 0.26, -0.12); b.rotation.x = 0.4; b.rotation.y = Math.PI; g.add(b);
  return g;
}
function present(p, w, h, d, a, b, ribbon, x, z, ry = 0, stripes = true) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; p.add(g);
  const bm = new THREE.MeshStandardMaterial({ map: wrapTex(a, b, stripes), roughness: 0.6 });
  const body = new THREE.Mesh(rbox(w, h, d, 0.06), bm); body.position.y = h / 2; body.castShadow = body.receiveShadow = true; g.add(body);
  box(g, w + 0.04, h + 0.04, 0.22, ribbon, 0, h / 2, 0, { r: 0.03 });
  box(g, 0.22, h + 0.04, d + 0.04, ribbon, 0, h / 2, 0, { r: 0.03 });
  for (const s of [-1, 1]) { const l = box(g, 0.5, 0.3, 0.16, ribbon, s * 0.28, h + 0.14, 0, { r: 0.08 }); l.rotation.z = s * 0.5; }
  g.body = body; g.h = h; g.w = w; g.d = d;
  return g;
}

function tree(p, x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z); p.add(g);
  const trunk = new THREE.Mesh(geo('xtrunk', () => new THREE.CylinderGeometry(0.45, 0.55, 2.8, 10)), mat(0x5a3a22)); trunk.position.y = 1.4; g.add(trunk);
  const skirt = new THREE.Mesh(new THREE.CircleGeometry(4.6, 32), mat(0xb3261e, { roughness: 1 })); skirt.rotation.x = -Math.PI / 2; skirt.position.y = 0.04; g.add(skirt);
  const tiers = [[4.4, 4.6, 4.3], [3.6, 4.0, 7.1], [2.7, 3.5, 9.6], [1.8, 3.0, 11.8]];
  const gm = mat(0x1f6b3a, { roughness: 0.85 });
  for (const [r, h, y] of tiers) { const c = new THREE.Mesh(geo(`xtier:${r}`, () => new THREE.ConeGeometry(r, h, 10)), gm); c.position.y = y; c.castShadow = c.receiveShadow = true; g.add(c); }
  // star
  const st = new THREE.Shape();
  for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2 + Math.PI / 2, rr = i % 2 ? 0.32 : 0.8; const px = Math.cos(a) * rr, py = Math.sin(a) * rr; i ? st.lineTo(px, py) : st.moveTo(px, py); }
  g.starMat = new THREE.MeshStandardMaterial({ color: 0xffd34d, emissive: new THREE.Color(0xffc23a), emissiveIntensity: 1.2, roughness: 0.3 });
  const star = new THREE.Mesh(new THREE.ExtrudeGeometry(st, { depth: 0.25, bevelEnabled: false }), g.starMat); star.position.set(0, 13.75, -0.12); g.add(star);
  // ornaments + light bulbs on the cone surfaces
  const r = rng(11);
  const cols = [0xd94a3d, 0xf2c94c, 0x3b6fd1, 0xe8e8f0];
  const pt = (k) => { const [R, H, Y] = tiers[Math.floor(r() * 4)]; const yy = r() * 0.75; const rad = R * (1 - yy) * (0.5 + 0.5 * (1 - 0)) ; const a = r() * Math.PI * 2;
    return [Math.cos(a) * rad * 0.98, Y - H / 2 + yy * H, Math.sin(a) * rad * 0.98]; };
  for (let i = 0; i < 34; i++) { const o = new THREE.Mesh(geo('orn', () => new THREE.SphereGeometry(0.26, 12, 8)), mat(cols[i % 4], { roughness: 0.25, metalness: 0.3 })); const q = pt(); o.position.set(...q); g.add(o); }
  g.bulbs = [];
  const bc = [0xff4d4d, 0xffd34d, 0x4dd2ff, 0x7dff7a, 0xff8cf0];
  for (let i = 0; i < 70; i++) {
    const m = new THREE.MeshStandardMaterial({ color: bc[i % 5], emissive: new THREE.Color(bc[i % 5]), emissiveIntensity: 2.0, roughness: 0.3 });
    const b = new THREE.Mesh(geo('tbulb', () => new THREE.SphereGeometry(0.13, 8, 6)), m); b.position.set(...pt()); g.add(b); g.bulbs.push(b);
  }
  g.glow = new THREE.PointLight(0xffb36a, 0, 18, 1.5); g.glow.position.set(0, 6, 3); g.add(g.glow);
  g.setLights = (k, T = 0) => {
    g.bulbs.forEach((b, i) => { b.material.emissiveIntensity = k * (1.4 + 0.9 * Math.sin(T * 2.2 + i * 1.7)); });
    g.starMat.emissiveIntensity = 0.3 + k * 1.1; g.glow.intensity = k * 14;
  };
  return g;
}

function stocking(p, x, y, z, col, cuff = 0xf6f3ec) {
  const g = new THREE.Group(); g.position.set(x, y, z); p.add(g);
  box(g, 0.95, 0.45, 0.5, cuff, 0, -0.2, 0, { r: 0.12 });
  box(g, 0.85, 1.7, 0.42, col, 0, -1.25, 0, { r: 0.12 });
  box(g, 1.35, 0.7, 0.42, col, 0.25, -2.05, 0, { r: 0.18 });
  return g;
}

// ---------- the living room ----------
export const TABLE = [-3.2, 2.3, 16];          // coffee table top centre
export const LAND_Y = 10;                      // gallery landing height
export const TREE = [-10.5, 0, 22.5];
export const GIFT = [-10.7, 18.6];
export const GIFT_RY = Math.PI - 0.35;

export function makeLiving() {
  const scene = new THREE.Scene();
  const S = { scene, chars: {} };
  scene.background = new THREE.Color(0x050507);
  SETS.room(scene, { w: 34, d: 30, h: 19, wall: 0xe6d3b0, wainscot: 0x7a2f2f });

  // fireplace on the back wall
  const brick = new THREE.MeshStandardMaterial({ map: brickTex(), roughness: 0.9 });
  const FX = -1.5;
  for (const [w, h, x, y] of [[2.4, 6.4, FX - 3.5, 3.2], [2.4, 6.4, FX + 3.5, 3.2], [9.4, 2.6, FX, 5.1 + 0.2]]) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 1.8), brick); m.position.set(x, y, 29.1); m.castShadow = m.receiveShadow = true; scene.add(m);
  }
  const breast = new THREE.Mesh(new THREE.BoxGeometry(7.2, 12.4, 1.4), brick); breast.position.set(FX, 12.8, 29.3); scene.add(breast);
  box(scene, 4.8, 3.9, 0.4, 0x0b0908, FX, 1.95, 29.85, { r: 0.02 });
  box(scene, 4.8, 0.2, 1.6, 0x0b0908, FX, 3.95, 29.1, { r: 0.02, cast: false });
  box(scene, 10.6, 0.45, 2.4, 0x5a3a22, FX, 6.75, 28.6, { r: 0.08 });             // mantel
  box(scene, 10.2, 0.35, 2.2, 0x8a8078, FX, 0.18, 27.3, { r: 0.06 });              // hearth
  // embers + fire
  S.emberMat = new THREE.MeshStandardMaterial({ color: 0x2a1408, emissive: new THREE.Color(0xff5a1a), emissiveIntensity: 1.2, roughness: 0.9 });
  for (let i = 0; i < 7; i++) { const e = new THREE.Mesh(rbox(0.9, 0.35, 0.5, 0.12), S.emberMat); e.position.set(FX - 1.5 + i * 0.5, 0.25 + (i % 2) * 0.2, 29.2 - (i % 3) * 0.2); e.rotation.y = i; scene.add(e); }
  S.flames = [];
  for (let i = 0; i < 5; i++) {
    const f = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowSprite(), color: 0xff8a2a, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, opacity: 0.8 }));
    f.position.set(FX - 1.2 + i * 0.6, 1.2, 29.0); f.scale.set(1.3, 2.2, 1); scene.add(f); S.flames.push(f);
  }
  S.fireL = new THREE.PointLight(0xff8a3a, 0, 26, 1.4); S.fireL.position.set(FX, 2.2, 27.2); scene.add(S.fireL);
  // garland + four stockings
  const gm = mat(0x1f6b3a, { roughness: 0.9 });
  for (let i = 0; i < 22; i++) { const b = new THREE.Mesh(geo('garl', () => new THREE.SphereGeometry(0.32, 8, 6)), gm); b.position.set(FX - 5 + i * 0.48, 7.0 + 0.1 * Math.sin(i * 1.3), 27.5); scene.add(b);
    if (i % 3 === 0) { const be = new THREE.Mesh(geo('berry', () => new THREE.SphereGeometry(0.12, 6, 4)), mat(0xd42a2a)); be.position.set(FX - 5 + i * 0.48, 6.85, 27.2); scene.add(be); } }
  S.stockings = [[-4.4, 0xc8323c], [-2.4, 0x2f7d4f], [-0.4, 0xc8323c], [1.6, 0x2f7d4f]].map(([x, c]) => stocking(scene, FX + x + 0.4, 6.55, 27.35, c));
  // tree + presents
  S.tree = tree(scene, ...[TREE[0], TREE[2]]);
  S.presents = [
    present(scene, 2.0, 1.4, 1.8, '#d94a3d', '#ffffff', 0x2f7d4f, -7.4, 20.6, 0.3),
    present(scene, 1.4, 1.0, 1.4, '#3b6fd1', '#ffd34d', 0xffd34d, -8.3, 18.0, -0.4, false),
    present(scene, 1.8, 1.9, 1.6, '#2f7d4f', '#f6f3ec', 0xd94a3d, -13.4, 20.9, 0.2),
    present(scene, 1.2, 0.9, 1.2, '#f2c94c', '#d94a3d', 0xd94a3d, -7.4, 23.6, 0.7, false),
  ];
  // the extra present (morning): black paper, dark red ribbon, a tag that says DAD
  S.gift = present(scene, 2.6, 2.2, 2.4, '#141218', '#2a2630', 0x6a1018, GIFT[0], GIFT[1], GIFT_RY);
  const tag = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 0.75), new THREE.MeshStandardMaterial({ map: textTex(['DAD'], { w: 256, h: 148, fg: '#1a1a1a', size: 74, border: '#6a1018' }), roughness: 0.8 }));
  tag.position.set(0.25, 1.35, 1.23); tag.rotation.set(0, 0, -0.12); S.gift.add(tag); S.giftTag = tag;
  S.scratches = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.1), new THREE.MeshBasicMaterial({ map: canvasTex(256, 176, (g, W, H) => {
    g.clearRect(0, 0, W, H); g.strokeStyle = '#d8d0c0'; g.lineCap = 'round';
    for (let i = 0; i < 4; i++) { g.lineWidth = 7 - i; g.beginPath(); g.moveTo(40 + i * 46, 20 + i * 6); g.quadraticCurveTo(60 + i * 46, 90, 50 + i * 44, 160 - i * 8); g.stroke(); }
  }), transparent: true, depthWrite: false }));
  S.scratches.position.set(-0.55, 0.95, 1.215); S.gift.add(S.scratches);
  // coffee table with the plates
  box(scene, 6.2, 0.35, 3.4, 0x6b4428, TABLE[0], TABLE[1] - 0.17, TABLE[2], { r: 0.08 });
  for (const [lx, lz] of [[-2.7, -1.3], [2.7, -1.3], [-2.7, 1.3], [2.7, 1.3]]) box(scene, 0.35, 2.0, 0.35, 0x5a3a22, TABLE[0] + lx, 1.0, TABLE[2] + lz, { r: 0.06 });
  S.plate1 = cookiePlate(scene, TABLE[0] - 1.05, TABLE[1], TABLE[2] - 0.2);
  S.milk1 = milk(scene, TABLE[0] - 2.35, TABLE[1], TABLE[2] + 0.7);
  S.card1 = cardTent(scene, ['SANTA'], TABLE[0] - 1.05, TABLE[1], TABLE[2] - 1.25, Math.PI);
  S.plate2 = cookiePlate(scene, TABLE[0] + 1.05, TABLE[1], TABLE[2] - 0.2, 5);
  S.card2 = cardTent(scene, ['FOR THE ONE', 'WHO FOLLOWS'], TABLE[0] + 1.05, TABLE[1], TABLE[2] - 1.25, Math.PI, '#1d1d1d');
  S.doily = new THREE.Mesh(new THREE.CircleGeometry(0.95, 40), new THREE.MeshStandardMaterial({ map: canvasTex(256, 256, (g, W) => {
    g.clearRect(0, 0, W, W); g.fillStyle = '#fbfbf6'; g.beginPath(); g.arc(128, 128, 126, 0, 7); g.fill();
    g.globalCompositeOperation = 'destination-out';
    for (let k = 0; k < 3; k++) for (let i = 0; i < 18 + k * 8; i++) { const a = i / (18 + k * 8) * Math.PI * 2, rr = 40 + k * 32; g.beginPath(); g.arc(128 + Math.cos(a) * rr, 128 + Math.sin(a) * rr, 5 + k * 2, 0, 7); g.fill(); }
  }), transparent: true, roughness: 0.9 }));
  S.doily.rotation.x = -Math.PI / 2; S.doily.position.set(TABLE[0] + 1.05, TABLE[1] + 0.01, TABLE[2] - 0.2); scene.add(S.doily);
  S.crumbs = [];
  for (let i = 0; i < 9; i++) { const c = box(scene, 0.09, 0.05, 0.09, 0xc98a4a, TABLE[0] - 1.05 + Math.cos(i * 2.1) * 0.4, TABLE[1] + 0.14, TABLE[2] - 0.2 + Math.sin(i * 2.1) * 0.4, { r: 0.01, cast: false }); c.visible = false; S.crumbs.push(c); }
  // rug, armchair, side lamp
  const rug = new THREE.Mesh(new THREE.CircleGeometry(6.5, 40), mat(0x8c2b2b, { roughness: 1 })); rug.rotation.x = -Math.PI / 2; rug.position.set(-3, 0.03, 17); scene.add(rug);
  const ch = new THREE.Group(); ch.position.set(4.6, 0, 11.0); ch.rotation.y = -2.4; scene.add(ch);
  box(ch, 3.6, 1.6, 3.2, 0x3f6a8a, 0, 1.6, 0, { r: 0.3 }); box(ch, 3.6, 3.2, 0.8, 0x3f6a8a, 0, 3.6, 1.3, { r: 0.3 });
  box(ch, 0.7, 1.4, 3.2, 0x3f6a8a, -1.8, 2.6, 0, { r: 0.25 }); box(ch, 0.7, 1.4, 3.2, 0x3f6a8a, 1.8, 2.6, 0, { r: 0.25 });
  box(scene, 0.3, 5.5, 0.3, 0x2a2a2a, 8.2, 2.75, 25.5, { r: 0.05 });
  S.shadeMat = new THREE.MeshStandardMaterial({ color: 0xf6e7c8, emissive: new THREE.Color(0xffd08a), emissiveIntensity: 1.0, roughness: 0.6 });
  const shade = new THREE.Mesh(geo('lshade', () => new THREE.CylinderGeometry(0.8, 1.2, 1.4, 16, 1, true)), S.shadeMat); shade.position.set(8.2, 6.0, 25.5); scene.add(shade);
  S.lampL = new THREE.PointLight(0xffc98a, 0, 30, 1.3); S.lampL.position.set(8.2, 6.4, 25.0); scene.add(S.lampL);

  // window (left wall)
  S.nightTex = nightView(false); S.dayTex = nightView(true);
  const win = SETS.windowWall(scene, -16.85, 8.4, 10, 7, 6.2, Math.PI / 2,
    { map: S.nightTex, emissiveMap: S.nightTex, emissive: new THREE.Color(0xffffff), emissiveIntensity: 0.85, roughness: 0.3 });
  S.winMat = win.children.find((m) => m.material && m.material.emissiveMap).material;
  for (const dz of [-4.8, 4.8]) box(scene, 0.4, 10.5, 1.8, 0x2f6b4a, -16.6, 8.0, 10 + dz, { r: 0.2 });
  // a wreath on the window
  const wr = new THREE.Mesh(geo('wreath', () => new THREE.TorusGeometry(1.1, 0.35, 8, 24)), mat(0x1f6b3a, { roughness: 0.9 })); wr.position.set(-16.3, 12.7, 10); wr.rotation.y = Math.PI / 2; scene.add(wr);
  box(scene, 0.2, 0.5, 0.9, 0xd42a2a, -16.15, 11.5, 10, { r: 0.08 });

  // gallery landing at the top of the stairs (right side) + banister
  const LX0 = 9.5;
  box(scene, 17 - LX0 + 0.5, 0.7, 14, 0x6b4428, (LX0 + 17) / 2, LAND_Y - 0.35, 23, { r: 0.05 });
  box(scene, 0.3, 0.3, 14.2, 0x5a3a22, LX0 + 0.2, LAND_Y + 3.0, 23, { r: 0.08 });                    // rail
  for (let z = 16.4; z <= 29.8; z += 0.85) box(scene, 0.22, 3.0, 0.22, 0xf6f3ec, LX0 + 0.2, LAND_Y + 1.5, z, { r: 0.04 });
  box(scene, 0.55, 3.8, 0.55, 0x5a3a22, LX0 + 0.2, LAND_Y + 1.9, 16.1, { r: 0.08 });                // newel post
  // stairs down toward the front of the room
  for (let i = 0; i < 14; i++) {
    const y = LAND_Y - (i + 1) * (LAND_Y / 14), zz = 16 - (i + 0.5) * 1.0;
    box(scene, 6.0, 0.35, 1.05, 0x6b4428, 14, y + 0.18, zz, { r: 0.04 });
    box(scene, 6.0, y, 0.2, 0xf6f3ec, 14, y / 2, zz - 0.45, { r: 0.02, cast: false });
  }
  box(scene, 0.3, 0.3, 15, 0x5a3a22, 11.0, LAND_Y / 2 + 3.2, 8.6, { r: 0.08 }).rotation.x = Math.atan2(LAND_Y, 14);
  // a door up on the landing (bedrooms)
  box(scene, 0.3, 7.2, 3.6, 0xf6f3ec, 16.8, LAND_Y + 3.6, 25.5, { r: 0.05 });
  box(scene, 0.2, 6.6, 3.0, 0x2a2420, 16.75, LAND_Y + 3.3, 25.5, { r: 0.02 });
  // underside of the landing
  box(scene, 7.4, LAND_Y - 0.7, 0.4, 0xd9c6a3, 13.25, (LAND_Y - 0.7) / 2, 29.6, { r: 0.02 });

  // lights
  S.hemi = new THREE.HemisphereLight(0xfff1dc, 0x6a4a3a, 1.0); scene.add(S.hemi);
  S.key = new THREE.DirectionalLight(0xfff0d8, 1.2); S.key.position.set(6, 26, 4); S.key.target.position.set(-2, 0, 18);
  S.key.castShadow = true; S.key.shadow.mapSize.set(1024, 1024); Object.assign(S.key.shadow.camera, { left: -22, right: 22, top: 22, bottom: -22 });
  S.key.shadow.bias = -0.0005; scene.add(S.key); scene.add(S.key.target);
  S.moon = new THREE.DirectionalLight(0x8aa4e6, 0); S.moon.position.set(-36, 16, 10); S.moon.target.position.set(0, 2, 18); S.moon.castShadow = true;
  S.moon.shadow.mapSize.set(1024, 1024); Object.assign(S.moon.shadow.camera, { left: -24, right: 24, top: 24, bottom: -24 }); scene.add(S.moon); scene.add(S.moon.target);
  S.fill = new THREE.PointLight(0xc8d4ff, 0, 18, 1.5); scene.add(S.fill);
  S.moonFill = new THREE.PointLight(0x8aa4e6, 0, 44, 1.1); S.moonFill.position.set(-13, 10, 11); scene.add(S.moonFill);

  S.girl = addChar(S, 'girl', GIRLX); S.dad = addChar(S, 'dad', DADX); S.mom = addChar(S, 'mom', MOMX);
  S.thing = new Follower(); S.thing.root.visible = false; scene.add(S.thing.root);
  S.thing.root.traverse((m) => { if (m.isMesh) m.castShadow = true; });

  const set = (o) => {
    S.hemi.color.set(o.sky); S.hemi.groundColor.set(o.gnd); S.hemi.intensity = o.hemi;
    S.key.intensity = o.key; S.moon.intensity = o.moon; S.lampL.intensity = o.lamp; S.shadeMat.emissiveIntensity = o.lamp ? 1.0 : 0.05;
    S.winMat.map = S.winMat.emissiveMap = o.day ? S.dayTex : S.nightTex; S.winMat.emissiveIntensity = o.win;
    S.fire = o.fire; S.moonFill.intensity = o.mfill ?? 0;
  };
  S.MODES = {
    eve: { sky: 0xfff1dc, gnd: 0x6a4a3a, hemi: 0.9, key: 0.9, moon: 0, lamp: 30, win: 0.8, fire: 1, tree: 1 },
    night: { sky: 0x3a4a80, gnd: 0x141018, hemi: 0.8, key: 0, moon: 1.1, lamp: 0, win: 0.8, fire: 0.25, tree: 0.8, mfill: 26 },
    morning: { sky: 0xf4f8ff, gnd: 0x8a7a64, hemi: 1.35, key: 1.8, moon: 0, lamp: 0, win: 1.0, fire: 0, tree: 0.6, day: true },
  };
  S.reset = (m, T) => {
    for (const c of Object.values(S.chars)) { c.root.visible = false; c.root.rotation.set(0, 0, 0); c.setFace('neutral'); }
    S.thing.root.visible = false; S.thing.setFace('blank', 1.6); S.thing.setShush(0);
    const o = S.MODES[m]; set(o); S.mode = m;
    S.tree.setLights(o.tree, T);
    const fk = o.fire * (0.85 + 0.15 * noise1(T * 6, 3));
    S.fireL.intensity = 26 * fk; S.emberMat.emissiveIntensity = 0.4 + 1.2 * o.fire;
    S.flames.forEach((f, i) => { f.material.opacity = o.fire >= 0.9 ? 0.55 + 0.25 * noise1(T * 5 + i, i) : 0; f.scale.set(1.2, 1.8 + 0.5 * noise1(T * 4 + i * 2, i + 7), 1); });
    S.fill.intensity = 0;
    S.plate1.visible = true; S.plate1.cookies.forEach((c) => { c.visible = true; }); S.milk1.milk.scale.y = 1; S.milk1.milk.position.y = 0.4;
    S.card1.visible = true; S.scene.add(S.plate2); S.plate2.visible = false; S.plate2.position.set(TABLE[0] + 1.05, TABLE[1], TABLE[2] - 0.2); S.plate2.rotation.set(0, 0, 0);
    S.card2.visible = false; S.doily.visible = true;
    S.crumbs.forEach((c) => { c.visible = false; });
    S.gift.visible = false; S.gift.rotation.set(0, GIFT_RY, 0); S.gift.position.y = 0; S.scratches.visible = false;
    S.stockings.forEach((s) => { s.visible = true; });
  };
  S.reset('eve', 0);
  return S;
}

// ---------- outside: the house under snow ----------
function snowfall(scene, n = 2600, size = [60, 40, 60], seed = 7) {
  let s = seed; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const base = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) { base[i * 4] = (r() - 0.5) * size[0]; base[i * 4 + 1] = r() * size[1]; base[i * 4 + 2] = (r() - 0.5) * size[2]; base[i * 4 + 3] = r() * 6.28; }
  const pos = new Float32Array(n * 3);
  const geom = new THREE.BufferGeometry(); geom.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const pts = new THREE.Points(geom, new THREE.PointsMaterial({ map: glowSprite(), size: 0.5, transparent: true, depthWrite: false, color: 0xffffff, opacity: 0.95 }));
  pts.frustumCulled = false; scene.add(pts);
  return {
    pts,
    at(T, c, speed = 1.8) {
      for (let i = 0; i < n; i++) {
        const y = ((base[i * 4 + 1] - T * speed) % size[1] + size[1]) % size[1];
        pos[i * 3] = c[0] + base[i * 4] + 0.6 * Math.sin(T * 0.8 + base[i * 4 + 3]);
        pos[i * 3 + 1] = c[1] - size[1] / 2 + y;
        pos[i * 3 + 2] = c[2] + base[i * 4 + 2] + 0.4 * Math.cos(T * 0.6 + base[i * 4 + 3]);
      }
      geom.attributes.position.needsUpdate = true;
    },
  };
}

export const ROOF = { apex: 22.6, slope: 7.2 / 13 };     // house roof (house at origin, front at z=0, ridge along z)
export const CHIM = [7.0, -9.0];                       // chimney (x, z)
export const roofY = (x) => ROOF.apex + 0.45 - ROOF.slope * Math.abs(x) + 0.35;   // top of the snow on the roof

export function makeOutside() {
  const scene = new THREE.Scene();
  const S = { scene, chars: {} };
  skyDome(scene, 0x060a1c, 0x223260);
  stars(scene, 700, 5);
  scene.fog = new THREE.Fog(0x141c38, 70, 260);
  S.hemi = new THREE.HemisphereLight(0x8098d8, 0x2a2a3a, 0.9); scene.add(S.hemi);
  S.moonL = new THREE.DirectionalLight(0xbfd0ff, 1.5); S.moonL.position.set(-40, 60, 50); S.moonL.target.position.set(0, 10, -9);
  S.moonL.castShadow = true; S.moonL.shadow.mapSize.set(2048, 2048); Object.assign(S.moonL.shadow.camera, { left: -40, right: 40, top: 40, bottom: -40, far: 200 });
  scene.add(S.moonL); scene.add(S.moonL.target);
  // the moon
  S.moonDisc = new THREE.Mesh(new THREE.CircleGeometry(14, 48), new THREE.MeshBasicMaterial({ color: 0xf6f2df, fog: false }));
  S.moonDisc.position.set(-60, 150, -260); S.moonDisc.lookAt(0, 20, 0); scene.add(S.moonDisc);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowSprite(), color: 0x9fb4ff, transparent: true, opacity: 0.5, depthWrite: false, fog: false }));
  halo.scale.set(80, 80, 1); halo.position.copy(S.moonDisc.position); scene.add(halo);
  // ground
  const gnd = new THREE.Mesh(new THREE.PlaneGeometry(800, 800), mat(SNOW, { roughness: 0.95 })); gnd.rotation.x = -Math.PI / 2; gnd.receiveShadow = true; scene.add(gnd);
  // the house
  const H = SETS.house(scene, { x: 0, z: 0, siding: 0xc9d3e6, roof: 0x5a4a5a, door: 0xc8323c, shutter: 0x2f4a6a, night: true, lit: ['gl', 'gr', 'um'], seed: 3 });
  S.house = H;
  if (H.grey.slab && H.normal.slab) H.grey.slab.material = H.normal.slab.material;
  const snowMat = mat(SNOW, { roughness: 0.95 });
  H.g.children.filter((m) => m.isMesh && Math.abs(m.rotation.z) > 0.3 && m.position.y > 14).forEach((m) => {
    const k = new THREE.Mesh(m.geometry, snowMat); k.position.copy(m.position); k.position.y += 0.35; k.rotation.copy(m.rotation); k.scale.set(0.98, 0.7, 0.99); k.receiveShadow = true; H.g.add(k);
  });
  box(H.g, 14.4, 0.35, 5.8, SNOW, 0, 9.35, 2.3, { r: 0.12 });
  H.g.traverse((m) => { if (m.isMesh && m.material && m.material.color && !m.material.map) { const hsl = {}; m.material.color.getHSL(hsl); if (hsl.h > 0.2 && hsl.h < 0.45 && hsl.s > 0.25) m.material = snowMat; } });
  // chimney
  const brick = new THREE.MeshStandardMaterial({ map: brickTex(), roughness: 0.9 });
  const cy = roofY(CHIM[0]);
  const chim = new THREE.Mesh(new THREE.BoxGeometry(2.6, 7, 2.6), brick); chim.position.set(CHIM[0], cy + 1.6, CHIM[1]); chim.castShadow = true; scene.add(chim);
  box(scene, 3.0, 0.4, 3.0, 0x8a7a70, CHIM[0], cy + 5.2, CHIM[1], { r: 0.06 });
  box(scene, 3.1, 0.3, 3.1, SNOW, CHIM[0], cy + 5.5, CHIM[1], { r: 0.12 });
  box(scene, 1.8, 0.1, 1.8, 0x050505, CHIM[0], cy + 5.66, CHIM[1], { r: 0.02, cast: false });
  S.chimTop = cy + 5.66;
  // string lights along the eaves and the porch roof
  S.bulbs = [];
  const bc = [0xff4d4d, 0xffd34d, 0x4dd2ff, 0x7dff7a];
  const addBulb = (x, y, z, i) => { const m = new THREE.MeshStandardMaterial({ color: bc[i % 4], emissive: new THREE.Color(bc[i % 4]), emissiveIntensity: 2.2 });
    const b = new THREE.Mesh(geo('ebulb', () => new THREE.SphereGeometry(0.2, 8, 6)), m); b.position.set(x, y, z); scene.add(b); S.bulbs.push(b); };
  for (let i = 0; i <= 30; i++) { const x = -14 + i * (28 / 30); addBulb(x, 15.0 + 0.25 * Math.sin(i * 0.9 + 1), 1.0, i); }
  for (let i = 0; i <= 16; i++) { const x = -7 + i * (14 / 16); addBulb(x, 8.4 + 0.2 * Math.sin(i * 1.1), 5.2, i + 1); }
  // eave edges on the gable front
  for (let i = 0; i <= 14; i++) { const k = i / 14; addBulb(-13.6 + 13.6 * k, 15.6 + 7.2 * k, 1.15, i + 2); addBulb(13.6 - 13.6 * k, 15.6 + 7.2 * k, 1.15, i + 3); }
  S.setBulbs = (T, k = 1) => S.bulbs.forEach((b, i) => { b.material.emissiveIntensity = k * (1.5 + 1.0 * Math.sin(T * 2.4 + i * 1.3)); });
  // neighbours + trees
  for (const [x, z, ry, sd, lit] of [[-42, -6, 0.2, 0xd8c3a5, ['gl']], [44, -10, -0.15, 0xb9c7a6, ['ur']], [-80, -30, 0.3, 0xc7a5a5, []], [84, -34, -0.3, 0xa5b4c7, ['gr']]]) {
    const h = SETS.house(scene, { x, z, ry, siding: sd, roof: 0x4a4e69, door: 0x3b6fd1, shutter: 0x2a2f3a, night: true, lit, seed: x });
    h.g.children.filter((m) => m.isMesh && Math.abs(m.rotation.z) > 0.3 && m.position.y > 14).forEach((m) => {
      const k = new THREE.Mesh(m.geometry, snowMat); k.position.copy(m.position); k.position.y += 0.35; k.rotation.copy(m.rotation); k.scale.set(0.98, 0.7, 0.99); h.g.add(k); });
    h.g.traverse((m) => { if (m.isMesh && m.material && m.material.color && !m.material.map) { const hsl = {}; m.material.color.getHSL(hsl); if (hsl.h > 0.2 && hsl.h < 0.45 && hsl.s > 0.25) m.material = snowMat; } });
  }
  for (const [x, z, s] of [[-24, 12, 1.2], [24, 14, 1.0], [-30, -24, 1.4], [30, -26, 1.3], [-18, -34, 1.1]]) {
    const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
    const t = new THREE.Mesh(geo('ptrunk', () => new THREE.CylinderGeometry(0.4, 0.5, 2.4, 8)), mat(0x4a3424)); t.position.y = 1.2; g.add(t);
    for (const [r, h, y] of [[3.6, 4.5, 4.2], [2.8, 4.0, 6.9], [1.9, 3.4, 9.4]]) {
      const c = new THREE.Mesh(geo(`pt:${r}`, () => new THREE.ConeGeometry(r, h, 9)), mat(0x1f4a35, { roughness: 0.9 })); c.position.y = y; c.castShadow = true; g.add(c);
      const sn = new THREE.Mesh(geo(`pts:${r}`, () => new THREE.ConeGeometry(r * 0.7, h * 0.5, 9)), snowMat); sn.position.y = y + h * 0.27; g.add(sn);
    }
    g.scale.setScalar(s);
  }
  // window glow out onto the snow
  for (const x of [-8.6, 8.6]) { const l = new THREE.PointLight(0xffc98a, 10, 16, 1.6); l.position.set(x, 5, 3); scene.add(l); }
  S.porch = new THREE.PointLight(0xffb85c, 8, 14, 1.6); S.porch.position.set(0, 6.5, 2.5); scene.add(S.porch);
  // the sleigh: a flat silhouette crossing the moon
  S.sleigh = new THREE.Group(); scene.add(S.sleigh);
  const sil = new THREE.MeshBasicMaterial({ color: 0x0a0d1a, fog: false });
  const sb = (w, h, x, y, r = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), sil); m.position.set(x, y, 0); m.rotation.z = r; S.sleigh.add(m); return m; };
  sb(5, 1.6, 0, 0); sb(1.2, 2.6, -2.2, 0.8); sb(6, 0.3, 0.2, -1.1); sb(0.4, 0.9, 2.9, -0.8, 0.6);
  sb(1.6, 1.4, 0.4, 1.3);                                                          // a sack
  for (let i = 0; i < 4; i++) { const x = 6 + i * 3.4;
    sb(2.4, 0.9, x, 1.0); sb(0.25, 1.2, x - 0.8, 0.2, 0.4); sb(0.25, 1.2, x + 0.8, 0.2, -0.4); sb(0.5, 0.9, x + 1.3, 1.6, -0.5);
    sb(0.12, 0.8, x + 1.4, 2.3, 0.4); sb(0.12, 0.8, x + 1.6, 2.3, -0.3); }
  sb(14, 0.08, 7, 0.9);
  S.sleigh.scale.setScalar(1.6);
  S.snow = snowfall(scene);
  // landing burst + footprints on the roof
  S.puff = [];
  for (let i = 0; i < 16; i++) { const p = new THREE.Mesh(geo('psph', () => new THREE.SphereGeometry(1, 12, 10)), mat(SNOW, { roughness: 1, transparent: true, opacity: 0.9 })); p.visible = false; scene.add(p); S.puff.push(p); }
  S.burst = (k, at) => S.puff.forEach((p, i) => {
    if (k <= 0 || k >= 1) { p.visible = false; return; }
    const a = (i / 16) * Math.PI * 2, r = 0.5 + k * (2.5 + (i % 3)); p.visible = true;
    p.position.set(at[0] + Math.cos(a) * r, at[1] + 0.4 + Math.sin(k * Math.PI) * (1.2 + (i % 4) * 0.4), at[2] + Math.sin(a) * r);
    p.scale.setScalar(0.35 + 0.5 * (1 - k)); p.material.opacity = 0.9 * (1 - k);
  });
  S.thing = new Follower(); S.thing.root.visible = false; scene.add(S.thing.root);
  S.thing.root.traverse((m) => { if (m.isMesh) m.castShadow = true; });
  S.reset = (T) => {
    S.thing.root.visible = false; S.thing.setFace('blank', 1.6); S.burst(0); S.sleigh.visible = false; S.setBulbs(T);
    S.snow.at(T, [0, 18, -4]);
  };
  return S;
}
