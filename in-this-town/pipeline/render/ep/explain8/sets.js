// Sets for "Explained #8: Why you should never hold in a sneeze".
// One scene: the cosy living room from #6 and #7 (a TV on the left wall, the orange couch, a rug, a wall clock, a
// window, a doorway to the warm kitchen), now with a second window on the right wall whose sunbeam full of dust falls
// right behind the couch, where Max hides from Lily; and far away the "zoom in" dioramas: a see-through x-ray Max on a
// glowing grid (the nose and its passage, the brain, the nerve between them, the windpipe, the lungs, the diaphragm, a
// little heart, the tubes up to the ears and the two eardrums; an arm that can pinch the nose; a pressure gauge; a
// heart monitor), a tunnel inside the nose (hairs, a pollen grain, the tickle and its nerve, the blast of wind), and the
// brain's big red SNEEZE button with a cartoon glove; plus a hospital room (a man in bed, a doctor, a neck x-ray).
import * as THREE from 'three';
import { box, mat, canvasTex, rng, clamp, lerp, glowSprite } from '/src/lib.js';
import { Character } from '/src/char.js';
import * as K from '/src/kit.js';

export const COUCH = [5.5, -2.4];    // the couch, facing the TV (-x); its back is at x 6.6..7.8
export const HIDE = [8.75, -2.4];    // Max on the floor behind the couch, his back to it (facing +x)
export const DOOR = [8.5, -10.6];    // the kitchen doorway in the back wall
export const SEAT = 2.75;            // the couch cushions' top
export const XR = [0, -2600];        // the x-ray diorama (the body at its centre, facing +z)
export const NZ = 90;                // the nose tunnel, at XR + (NZ, 0, 0)
export const BTN = -90;              // the sneeze button, at XR + (BTN, 0, 0)
export const HOSP = [0, 420];        // the hospital room
export const NOSE = [0, 42.3, 6.6];  // the x-ray body's nose
export const MOUTH = [0, 40.4, 5.8]; // the x-ray body's mouth
export const THROAT = [0, 40.4, 0.9];// the back of the throat
export const DIA_Y = 24.0;
export const GAUGE = [13.6, 44.6, 4];   // the pressure gauge, beside the x-ray head (x-ray coordinates)
export const ECG = [-15.5, 31.5, 11];  // the heart monitor (x-ray coordinates)

const LOOK = {
  dad: { roblox: true, skin: 0xe8b894, hair: 0x5a3a24, hairStyle: 'short', beard: 0x5a3a24, shirt: 0x3a7ad9, tee: true,
    pants: 0x34405e, jeans: true, sneakers: 0x2a2a2a, sole: 0xffffff, scale: 1.0 },
  lily: { roblox: true, skin: 0xf3c9a6, hair: 0xd9572b, hairStyle: 'pigtails', shirt: 0x58c8f0, tee: true, pants: 0x6a4ad9,
    sneakers: 0xffffff, sole: 0xff5a8a, scale: 0.74 },
  max: { roblox: true, skin: 0xf3c9a6, hair: 0xd9572b, hairStyle: 'messy', shirt: 0xffd34d, tee: true, pants: 0x3a7a4a,
    sneakers: 0xf4f4f4, sole: 0xdadada, scale: 0.62 },
  doc: { roblox: true, skin: 0x8a5a3a, hair: 0x1f1a18, hairStyle: 'short', shirt: 0x6ac8ff, jacket: 0xffffff, pants: 0x3a3a48,
    sneakers: 0x2a2a2a, sole: 0x1a1a1a, glasses: true, scale: 0.98 },
  man: { roblox: true, skin: 0xe0b08a, hair: 0x6a4a2a, hairStyle: 'short', beard: 0x6a4a2a, shirt: 0x9ad0f0, tee: true,
    pants: 0x9ad0f0, sneakers: 0xffffff, sole: 0xdadada, scale: 0.98 },
};
const SKIN = 0xf3c9a6;
const gradTex = (top, bottom) => canvasTex(16, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, top); gr.addColorStop(1, bottom); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
const backdrop = (g, r, top, bottom) => {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 48, 24), new THREE.MeshBasicMaterial({ map: gradTex(top, bottom), side: THREE.BackSide, fog: false }));
  g.add(m); return m;
};
const GLOW = glowSprite();
const sprite = (parent, map, color = 0xffffff, additive = false, opacity = 0) => {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, color, transparent: true, opacity, depthWrite: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending }));
  parent.add(s); return s;
};
const curvePts = (pts, closed = false) => new THREE.CatmullRomCurve3(pts.map((q) => new THREE.Vector3(...q)), closed, 'catmullrom', 0.2);
// a speech bubble with a word in it
const bubbleTex = (text, bg = '#ffffff', fg = '#1a1a2a', px = 92, W = 320) => { const t = canvasTex(W, 220, (g, w, h) => {
  g.clearRect(0, 0, w, h);
  g.fillStyle = bg; g.strokeStyle = '#1a1a2a'; g.lineWidth = 10;
  g.beginPath(); g.roundRect(14, 14, w - 28, h - 70, 46); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(w * 0.42, h - 60); g.lineTo(w * 0.36, h - 14); g.lineTo(w * 0.56, h - 60); g.closePath(); g.fill();
  g.beginPath(); g.moveTo(w * 0.42, h - 58); g.lineTo(w * 0.36, h - 14); g.lineTo(w * 0.56, h - 58); g.stroke();
  g.fillStyle = bg; g.fillRect(w * 0.4, h - 66, w * 0.18, 12);
  g.fillStyle = fg; g.font = `900 ${px}px Montserrat`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, w / 2, (h - 56) / 2 + 10);
}); t.userData = { aspect: 220 / W, wide: W / 320 }; return t; };
const gridTex = () => canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#0d1d3a'; g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(90,200,255,0.35)'; g.lineWidth = 2;
  for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * 32, 0); g.lineTo(i * 32, h); g.stroke(); g.beginPath(); g.moveTo(0, i * 32); g.lineTo(w, i * 32); g.stroke(); }
}, { repeat: [14, 14] });
const clockTex = () => canvasTex(256, 256, (g) => {
  g.fillStyle = '#ffffff'; g.beginPath(); g.arc(128, 128, 120, 0, 6.3); g.fill(); g.lineWidth = 12; g.strokeStyle = '#e0453a'; g.stroke();
  g.fillStyle = '#2a2a3a'; for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; g.beginPath(); g.arc(128 + Math.sin(a) * 94, 128 - Math.cos(a) * 94, k % 3 ? 5 : 9, 0, 6.3); g.fill(); }
});
const viewTex = (top, bottom, sun) => canvasTex(256, 220, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, top); gr.addColorStop(1, bottom); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = sun; g.beginPath(); g.arc(180, 120, 22, 0, 6.3); g.fill();
  g.fillStyle = '#5dbb4f'; g.beginPath(); g.moveTo(0, h); g.lineTo(0, 160); g.quadraticCurveTo(80, 120, 140, 170); g.quadraticCurveTo(200, 140, 256, 165); g.lineTo(256, h); g.fill();
  g.fillStyle = '#3f9b3c'; for (const x of [30, 210]) { g.beginPath(); g.arc(x, 150, 26, 0, 6.3); g.fill(); }
});
const signTex = (text, bg, fg, w = 512, h = 128, px = 84) => canvasTex(w, h, (g) => {
  g.fillStyle = bg; g.beginPath(); g.roundRect(4, 4, w - 8, h - 8, h * 0.2); g.fill();
  g.lineWidth = 8; g.strokeStyle = 'rgba(0,0,0,0.25)'; g.stroke();
  g.fillStyle = fg; g.font = `900 ${px}px Montserrat`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, w / 2, h / 2 + 4);
});
// a soft white puff (sneeze clouds, the wind in the nose)
const puffTex = () => canvasTex(128, 128, (g, w, h) => {
  g.clearRect(0, 0, w, h);
  for (const [x, y, r] of [[64, 70, 40], [40, 76, 28], [88, 76, 30], [56, 50, 30], [78, 52, 26]]) {
    const gr = g.createRadialGradient(x - r * 0.3, y - r * 0.4, r * 0.1, x, y, r);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.75, 'rgba(235,238,242,0.95)'); gr.addColorStop(1, 'rgba(220,224,230,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
  }
});
// a fluffy grey dust bunny
const dustTex = () => canvasTex(64, 64, (g, w, h) => {
  g.clearRect(0, 0, w, h); const r = rng(5); g.strokeStyle = 'rgba(200,190,175,0.9)'; g.lineWidth = 1.5;
  for (let k = 0; k < 40; k++) { const a = r() * 6.3, l = 8 + r() * 18; g.beginPath(); g.moveTo(32, 32); g.lineTo(32 + Math.cos(a) * l, 32 + Math.sin(a) * l); g.stroke(); }
  const gr = g.createRadialGradient(32, 32, 2, 32, 32, 14); gr.addColorStop(0, 'rgba(235,228,215,1)'); gr.addColorStop(1, 'rgba(235,228,215,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
});
const PUFF = puffTex(), DUST = dustTex();
// a pool of puffs: f(p, T, t0, opts) adds one burst of cnt puffs; f.clear() before each frame's bursts
function puffs(parent, cap = 48) {
  const pool = [];
  for (let i = 0; i < cap; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: PUFF, transparent: true, depthWrite: false, opacity: 0 })); s.visible = false; parent.add(s); pool.push(s); }
  let n = 0;
  const f = (p, T, t0, { cnt = 9, dur = 0.7, rise = 0.6, size = 1.4, spread = 1.4, color = 0xf2f4f8, op = 0.95, seed = 1, dir = [0, 0, 0], push = 0 } = {}) => {
    const a = T - t0; if (a < 0 || a > dur) return;
    const r = rng(seed);
    for (let k = 0; k < cnt && n < cap; k++) {
      const ang = (k / cnt) * Math.PI * 2 + r() * 0.6, sp = spread * (0.7 + r() * 0.6), u = a / dur;
      const s = pool[n++]; s.visible = true; s.material.color.setHex(color);
      const out = 1 - Math.pow(1 - u, 2.4), fw = push * out * (0.6 + r() * 0.8);
      s.position.set(p[0] + Math.cos(ang) * sp * out + dir[0] * fw, p[1] + (r() - 0.4) * spread * out + rise * u + dir[1] * fw, p[2] + Math.sin(ang) * sp * out + dir[2] * fw);
      const sz = size * (0.55 + 0.6 * out) * (0.8 + r() * 0.4); s.scale.set(sz, sz, 1);
      s.material.opacity = op * (1 - u) ** 1.3;
    }
  };
  f.clear = () => { n = 0; for (const s of pool) s.visible = false; };
  return f;
}
// a spray of tiny droplets: f(origin, dir, T, t0, opts) flies a cone of droplets out along dir (slow motion via speed)
function spray(parent, N = 260, seed = 9) {
  const m = new THREE.MeshStandardMaterial({ color: 0xe8f6ff, transparent: true, opacity: 0.85, roughness: 0.05, emissive: new THREE.Color(0x8fd8ff), emissiveIntensity: 0.55, depthWrite: false });
  const im = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6), m, N); im.frustumCulled = false; im.visible = false; parent.add(im);
  const r = rng(seed); const d = Array.from({ length: N }, () => [r() * 2 - 1, r() * 2 - 1, r() * 2 - 1, 0.45 + r() * 0.75, r(), 0.4 + r() * 0.9]);
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), P3 = new THREE.Vector3(), SC = new THREE.Vector3();
  const D = new THREE.Vector3(), U = new THREE.Vector3(), V = new THREE.Vector3();
  const f = (o, dir, T, t0, { speed = 8, spread = 0.35, size = 0.06, grav = 0.6, n = N, op = 0.85, range = 1e9 } = {}) => {
    const a = T - t0; im.visible = a > 0; if (!im.visible) return;
    D.set(...dir).normalize(); U.set(0, 1, 0); if (Math.abs(D.y) > 0.9) U.set(1, 0, 0); V.crossVectors(D, U).normalize(); U.crossVectors(V, D).normalize();
    m.opacity = op;
    d.forEach(([x, y, z, sp, ph, sz], i) => {
      const t = a - ph * 0.12; let s = 0;
      if (i < n && t > 0) {
        const dist = Math.min(range, speed * sp * t * (1 - 0.08 * t));
        P3.copy(D).multiplyScalar(dist).addScaledVector(V, x * spread * dist).addScaledVector(U, y * spread * dist * 0.8);
        P3.y -= grav * t * t; P3.x += o[0]; P3.y += o[1]; P3.z += o[2];
        s = size * sz;
      }
      SC.set(s, s, s); M.compose(P3, Q, SC); im.setMatrixAt(i, M);
    });
    im.instanceMatrix.needsUpdate = true;
  };
  f.hide = () => { im.visible = false; };
  return f;
}

export function makeHome() {
  const scene = new THREE.Scene();
  const S = { scene, chars: {} };
  Object.assign(S, K.daylight(scene, { top: 0x3f8fe0, bottom: 0xcfe8ff, fog: 0xd6ebfb, near: 300, far: 1600, sun: 1.4, hemi: 1.15, shadow: 30 }));
  S.sun.color.setHex(0xfff0dc);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(1400, 1400), mat(0x6cc04a, { roughness: 0.95 })); ground.rotation.x = -Math.PI / 2; ground.position.y = -0.45; scene.add(ground);
  livingRoom(scene, S);
  hospital(scene, S);

  const mk = (k, look) => { const c = new Character(look); c.root.visible = false; scene.add(c.root); S.chars[k] = c; return c; };
  S.dad = mk('dad', LOOK.dad); S.lily = mk('lily', LOOK.lily); S.max = mk('max', LOOK.max); S.doc = mk('doc', LOOK.doc); S.man = mk('man', LOOK.man);
  // Dad's mug
  S.mug = new THREE.Group(); { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.3, 0.7, 20), mat(0xe0453a, { roughness: 0.4 })); S.mug.add(b);
    const hd = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.06, 8, 16), mat(0xe0453a)); hd.position.x = 0.36; S.mug.add(hd); } S.dad.shR.add(S.mug);
  S.grip = (c, obj) => { obj.visible = true; obj.position.set(0, -1.78, 0.36); obj.rotation.set(-c.shR.rotation.x, 0, -c.shR.rotation.z); };
  // the doctor's clipboard
  S.clip = new THREE.Group(); box(S.clip, 1.2, 1.6, 0.08, 0x9a6a43, 0, 0, 0, { r: 0.05 }); box(S.clip, 1.0, 1.3, 0.04, 0xffffff, 0, -0.05, 0.06, { r: 0.02 }); S.doc.shL.add(S.clip); S.clip.position.set(0, -1.8, 0.45);
  // the patient's bandage round his neck
  S.wrap = new THREE.Group(); box(S.wrap, 1.25, 0.5, 1.25, 0xffffff, 0, 0, 0, { r: 0.08 }); S.man.head.add(S.wrap); S.wrap.position.set(0, 0.12, 0);
  // speech bubbles
  const BT = { 'SHH!': bubbleTex('SHH!', '#ffffff', '#3a5aff', 104), '?': bubbleTex('?', '#ffffff', '#3a5aff', 130), '!': bubbleTex('!', '#ffe11f', '#e0453a', 130),
    'ACHOO!': bubbleTex('ACHOO!', '#ffffff', '#e0453a', 78), 'FOUND YOU!': bubbleTex('FOUND YOU!', '#ffe11f', '#1a1a2a', 62, 480), 'BLESS YOU!': bubbleTex('BLESS YOU!', '#ffffff', '#3a7ad9', 62, 480),
    '1, 2, 3...': bubbleTex('1, 2, 3...', '#ffffff', '#1a1a2a', 58), 'ahh...': bubbleTex('ahh...', '#ffffff', '#7a7a8a', 76), 'AHH...': bubbleTex('AHH...', '#ffffff', '#e0453a', 76) };
  const bubs = Array.from({ length: 3 }, () => { const s = sprite(scene, BT['?'], 0xd8d8d8, false, 0); s.renderOrder = 6; s.material.depthTest = false; return s; });
  S.say = (i, text, pos, k, size = 1.6, op = 1) => {
    const s = bubs[i]; s.visible = k > 0.01 && op > 0.01; if (!s.visible) return;
    if (s.material.map !== BT[text]) { s.material.map = BT[text]; s.material.needsUpdate = true; }
    const pop = k < 1 ? easeBack(k) : 1, ud = BT[text].userData; s.scale.set(size * pop * ud.wide, size * pop * ud.wide * ud.aspect, 1); s.position.copy(pos); s.material.opacity = clamp(k * 3) * op;
  };
  S.headPos = (c, up = 0) => { c.root.updateMatrixWorld(true); const v = new THREE.Vector3(); c.head.getWorldPosition(v); v.y += up * c.root.scale.y; return v; };
  S.hand = (c, right = true, along = 1.85) => { c.root.updateMatrixWorld(true); const v = new THREE.Vector3(0, -along, 0.12); (right ? c.shR : c.shL).localToWorld(v); return v; };
  S.puff = puffs(scene); S.spray = spray(scene, 320, 9);
  S.glint = K.sparkle(scene);
  // the one dust bunny that floats into Max's nose
  S.bunny = sprite(scene, DUST, 0xffffff, false, 0); S.bunny.renderOrder = 5;
  S.dust = (p, k, size = 0.32, rot = 0) => { S.bunny.visible = k > 0.01; if (!S.bunny.visible) return; S.bunny.position.copy(p); S.bunny.scale.set(size, size, 1); S.bunny.material.opacity = k; S.bunny.material.rotation = rot; };

  makeXray(scene, S);

  const SUN0 = S.sun.intensity, HEMI0 = S.hemi.intensity;
  S.inside = (on) => { S.sun.intensity = on ? 0.1 : SUN0; S.hemi.intensity = on ? 0.4 : HEMI0; };
  S.put = (c, x, z, ry, pose = {}, face = 'neutral', y = 0) => { c.root.visible = true; c.at(x, y, z, ry); c.pose(pose); if (face) c.setFace(face); return c; };
  S.reset = () => {
    for (const c of Object.values(S.chars)) { c.root.visible = false; c.root.rotation.set(0, 0, 0); }
    S.mug.visible = false; S.clip.visible = true; S.wrap.visible = false;
    for (let i = 0; i < bubs.length; i++) S.say(i, '?', new THREE.Vector3(), 0);
    S.puff.clear(); S.spray.hide(); S.glint([0, 0, 0], 1, 0); S.dust(new THREE.Vector3(), 0);
    S.xr.reset(); S.motes(0, 0); S.cushion(0); S.lightbox(0); S.monitor(0);
    S.setClock(3, 15); S.inside(false);
  };
  S.reset();
  return S;
}

// ---------- the living room ----------
function livingRoom(scene, S) {
  const W = 32, D = 22, H = 14;
  const g = new THREE.Group(); scene.add(g);
  const fm = new THREE.MeshStandardMaterial({ map: K.woodTex(), color: 0xffffff, roughness: 0.6 });
  const fl = new THREE.Mesh(new THREE.BoxGeometry(W, 0.4, D + 8), fm); fl.position.set(0, -0.2, 4); fl.receiveShadow = true; g.add(fl);
  const wallM = new THREE.MeshStandardMaterial({ color: 0xd8efe2, roughness: 0.9 });
  const wb = (w, h, d, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wallM); m.position.set(x, y, z); m.receiveShadow = true; g.add(m); return m; };
  const BZ = -D / 2;
  // the back wall with a doorway (x 6.5..10.5, 9 tall) to the kitchen
  wb(W / 2 + 6.5, H, 0.6, (-W / 2 + 6.5) / 2, H / 2, BZ);
  wb(W / 2 - 10.5, H, 0.6, (10.5 + W / 2) / 2, H / 2, BZ);
  wb(4, H - 9, 0.6, 8.5, 9 + (H - 9) / 2, BZ);
  for (const x of [6.4, 10.6]) box(g, 0.35, 9.2, 0.8, 0xffffff, x, 4.6, BZ + 0.1, { r: 0.05 });
  box(g, 4.6, 0.35, 0.8, 0xffffff, 8.5, 9.1, BZ + 0.1, { r: 0.05 });
  // the left wall (the TV on it) and the right wall, with a window (z -2.5..4.5) whose sunbeam falls behind the couch
  wb(0.6, H, D, -W / 2, H / 2, 0);
  const WZ = 1.0, WY = 8.4, RX = W / 2;
  wb(0.6, H, (D / 2 + WZ - 3.6), RX, H / 2, (-D / 2 + WZ - 3.6) / 2);
  wb(0.6, H, (D / 2 - WZ - 3.6), RX, H / 2, (D / 2 + WZ + 3.6) / 2);
  wb(0.6, WY - 3.1, 7.2, RX, (WY - 3.1) / 2, WZ); wb(0.6, H - WY - 3.1, 7.2, RX, WY + 3.1 + (H - WY - 3.1) / 2, WZ);
  box(g, 0.3, 6.6, 7.6, 0xffffff, RX - 0.35, WY, WZ, { r: 0.04 });
  { const sky = new THREE.Mesh(new THREE.PlaneGeometry(7, 6), new THREE.MeshBasicMaterial({ map: viewTex('#4a9ae8', '#cfe8ff', '#fff6c0'), toneMapped: false }));
    sky.rotation.y = -Math.PI / 2; sky.position.set(RX - 0.52, WY, WZ); g.add(sky); }
  box(g, 0.2, 6, 0.2, 0xffffff, RX - 0.6, WY, WZ, { r: 0.02 }); box(g, 0.2, 0.2, 7, 0xffffff, RX - 0.6, WY, WZ, { r: 0.02 });
  for (const sz of [-1, 1]) box(g, 0.3, 8, 1.6, 0x58c8f0, RX - 0.7, WY, WZ + sz * 4.6, { r: 0.1 });
  // the sunbeam: a soft shaft from the window down to the floor behind the couch, with dust drifting in it
  const A = new THREE.Vector3(RX - 0.6, WY, WZ), B = new THREE.Vector3(9.6, 0.05, -2.2);
  const len = A.distanceTo(B);
  const beamM = new THREE.MeshBasicMaterial({ color: 0xfff0c0, transparent: true, opacity: 0.05, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.FrontSide, fog: false });
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 3.6, len, 24, 1, true), beamM);
  beam.position.copy(A).add(B).multiplyScalar(0.5); beam.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), A.clone().sub(B).normalize()); beam.scale.set(1, 1, 0.75); g.add(beam);
  const pool = new THREE.Mesh(new THREE.CircleGeometry(3.4, 28), new THREE.MeshBasicMaterial({ color: 0xfff0c0, transparent: true, opacity: 0.16, blending: THREE.AdditiveBlending, depthWrite: false }));
  pool.rotation.x = -Math.PI / 2; pool.scale.set(1.1, 0.75, 1); pool.position.set(B.x + 0.4, 0.03, B.z); g.add(pool);
  const MN = 46, mr = rng(23);
  const motes = Array.from({ length: MN }, () => { const s = sprite(scene, GLOW, 0xfff4d0, true, 0); s.renderOrder = 4;
    s.onBeforeRender = (r, sc, camera) => { const d = camera.position.distanceTo(s.position); s.material.opacity = (s.userData.op || 0) * clamp((d - 2.0) / 4.0); };
    return { s, u: mr(), a: mr() * 6.3, r: mr(), sp: 0.3 + mr() * 0.7, sz: 0.05 + mr() * 0.09 }; });
  const AX = B.clone().sub(A), P = new THREE.Vector3(), N1 = new THREE.Vector3(0, 0, 1), N2 = new THREE.Vector3().crossVectors(AX, N1).normalize();
  S.motes = (T, k) => motes.forEach((o) => {
    o.s.visible = k > 0.01; if (!o.s.visible) return;
    const u = (o.u + T * 0.012 * o.sp) % 1; P.copy(A).addScaledVector(AX, 0.15 + u * 0.8);
    const rr = (2.6 + 1.0 * u) * o.r; P.addScaledVector(N1, Math.cos(o.a + T * 0.2 * o.sp) * rr * 0.75).addScaledVector(N2, Math.sin(o.a + T * 0.2 * o.sp) * rr);
    o.s.position.copy(P); const tw = 0.6 + 0.4 * Math.sin(T * 3 * o.sp + o.a * 5); o.s.scale.set(o.sz * 1.8, o.sz * 1.8, 1); o.s.userData.op = k * tw; o.s.material.opacity = k * tw;
  });
  S.beam = { A, B };
  const ceil = new THREE.Mesh(new THREE.BoxGeometry(W, 0.6, D), mat(0xfbfbf8)); ceil.position.set(0, H + 0.3, 0); g.add(ceil);
  box(g, W, 0.8, 0.3, 0xffffff, 0, 0.4, BZ + 0.4, { r: 0.03 });
  box(g, 0.3, 0.8, D, 0xffffff, -W / 2 + 0.4, 0.4, 0, { r: 0.03 });
  box(g, 0.3, 0.8, D, 0xffffff, W / 2 - 0.4, 0.4, 0, { r: 0.03 });
  // the kitchen beyond the door
  const kg = new THREE.Group(); kg.position.set(8.5, 0, BZ - 6); g.add(kg);
  const km = new THREE.MeshStandardMaterial({ color: 0xffe6b8, roughness: 0.9, emissive: new THREE.Color(0xffc070), emissiveIntensity: 0.18 });
  const kb = new THREE.Mesh(new THREE.BoxGeometry(16, H, 0.6), km); kb.position.set(0, H / 2, -5.6); kg.add(kb);
  for (const sx of [-1, 1]) { const s = new THREE.Mesh(new THREE.BoxGeometry(0.6, H, 12), km); s.position.set(sx * 8, H / 2, 0); kg.add(s); }
  const kf = new THREE.Mesh(new THREE.BoxGeometry(16, 0.4, 12), new THREE.MeshStandardMaterial({ map: K.tileTex(5), roughness: 0.5 })); kf.position.y = -0.2; kg.add(kf);
  const tb = K.table(kg, 0, -2.5, { W: 7, D: 3.5, H: 3.4, cloth: 0x8ad0ff });
  { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.85, 1.0, 20), mat(0xe0453a, { roughness: 0.35 })); p.position.set(-1.6, tb.userData.top + 0.5, -2.8); kg.add(p); }
  const kl = new THREE.PointLight(0xffc888, 30, 26, 1.3); kl.position.set(8.5, 10, BZ - 5); scene.add(kl);
  // the window on the back wall (curtains Lily looks behind)
  const WX = -5;
  box(g, 7.6, 6.6, 0.3, 0xffffff, WX, 8.0, BZ + 0.35, { r: 0.04 });
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(7, 6), new THREE.MeshBasicMaterial({ map: viewTex('#4a9ae8', '#cfe8ff', '#fff6c0'), toneMapped: false })); sky.position.set(WX, 8.0, BZ + 0.52); g.add(sky);
  box(g, 0.2, 6, 0.2, 0xffffff, WX, 8.0, BZ + 0.6, { r: 0.02 }); box(g, 7, 0.2, 0.2, 0xffffff, WX, 8.0, BZ + 0.6, { r: 0.02 });
  for (const sx of [-1, 1]) box(g, 1.6, 8, 0.3, 0xff9a5a, WX + sx * 4.6, 8.0, BZ + 0.7, { r: 0.1 });
  // the wall clock
  const cg = new THREE.Group(); cg.position.set(1.8, 10.2, BZ + 0.5); g.add(cg);
  const cf = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 0.3, 32), new THREE.MeshStandardMaterial({ map: clockTex() })); cf.rotation.x = Math.PI / 2; cg.add(cf);
  const hh = new THREE.Group(), mh = new THREE.Group(); hh.position.z = 0.2; mh.position.z = 0.24; cg.add(hh, mh);
  box(hh, 0.16, 0.85, 0.06, 0x2a2a3a, 0, 0.38, 0, { r: 0.03 }); box(mh, 0.1, 1.2, 0.06, 0x2a2a3a, 0, 0.55, 0, { r: 0.03 });
  S.setClock = (h, m) => { mh.rotation.z = -(m / 60) * Math.PI * 2; hh.rotation.z = -((h % 12) / 12 + m / 720) * Math.PI * 2; };
  // the TV (off) and its stand on the left wall
  const tx = -14.2, tz = -2.0;
  box(g, 2.4, 2.2, 9, 0x8a5a3a, tx + 0.2, 1.1, tz, { r: 0.08, material: new THREE.MeshStandardMaterial({ map: K.woodTex(), color: 0xc8a080, roughness: 0.6 }) });
  box(g, 0.5, 5.0, 8.6, 0x1a1a22, tx - 0.4, 5.0, tz, { r: 0.12 });
  const scrOff = new THREE.Mesh(new THREE.PlaneGeometry(8.0, 4.4), mat(0x15151c, { roughness: 0.25 })); scrOff.rotation.y = Math.PI / 2; scrOff.position.set(tx - 0.12, 5.0, tz); g.add(scrOff);
  // the couch (facing the TV), its cushions (one of them can pop up), a side table and lamp, a rug, a plant, a bookshelf
  const [cx, cz] = COUCH; const cg2 = new THREE.Group(); cg2.position.set(cx, 0, cz); cg2.rotation.y = -Math.PI / 2; g.add(cg2);
  box(cg2, 11, 1.8, 4.2, 0xe0703a, 0, 1.3, 0, { r: 0.3 });
  box(cg2, 11, 3.6, 1.2, 0xe0703a, 0, 3.1, -1.7, { r: 0.4 });
  for (const sx of [-1, 1]) box(cg2, 1.2, 2.8, 4.2, 0xd0602a, sx * 5.6, 1.9, 0, { r: 0.4 });
  for (const sx of [-2.6, 0]) box(cg2, 2.5, 0.6, 3.2, 0xf08a4a, sx, 2.45, 0.3, { r: 0.25 });
  const cush = new THREE.Group(); cg2.add(cush); box(cush, 2.5, 0.6, 3.2, 0xf08a4a, 0, 0, 0, { r: 0.25 });
  const pillow = new THREE.Group(); cg2.add(pillow); box(pillow, 1.6, 1.6, 0.6, 0x58c8f0, 0, 0, 0, { r: 0.3 });
  S.cushion = (k, spin = 0) => { cush.position.set(2.6, 2.45 + k * 2.2, 0.3 + k * 0.4); cush.rotation.set(-k * 0.5 - spin, 0, k * 0.3); pillow.position.set(-3.6, 3.4 + k * 3.2, -0.9 + k * 1.2); pillow.rotation.set(spin * 1.3, k * 0.6, -k * 0.8); };
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(cg2, 0.4, 0.4, 0.4, 0x5a3a24, sx * 5.4, 0.2, sz * 1.7, { r: 0.08 });
  const LX = 13.4, LZ = -8.4; box(g, 2.2, 2.6, 2.2, 0xc8a080, LX, 1.3, LZ, { r: 0.1 });
  { const lb = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.7, 1.4, 16), mat(0x58c8f0)); lb.position.set(LX, 3.3, LZ); g.add(lb);
    const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.3, 1.4, 16, 1, true), mat(0xfff6e0, { emissive: 0xffd890, emissiveIntensity: 0.6, side: THREE.DoubleSide })); sh.position.set(LX, 4.6, LZ); g.add(sh);
    const ll = new THREE.PointLight(0xffd8a0, 10, 14, 1.4); ll.position.set(LX, 4.4, LZ); scene.add(ll); }
  K.rug(g, -3.5, -0.4, 14, 10, 0x6a8ae0);
  { const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.7, 1.6, 16), mat(0xe0e0e8)); pot.position.set(-13.2, 0.8, -8.6); g.add(pot);
    for (let k = 0; k < 7; k++) { const lf = new THREE.Mesh(new THREE.SphereGeometry(0.9, 10, 8), mat(0x3f9b3c)); lf.scale.set(0.45, 1.3, 0.25); lf.position.set(-13.2 + Math.sin(k * 0.9) * 0.6, 2.6 + (k % 3) * 0.5, -8.6 + Math.cos(k * 0.9) * 0.6); lf.rotation.z = Math.sin(k * 0.9) * 0.5; g.add(lf); } }
  box(g, 6, 0.3, 1.4, 0x9a6a43, -9, 6.2, BZ + 1.0, { r: 0.04 }); K.shelf(g, -9, 6.2, BZ + 1.0, 6, 8, 5);
  K.frame(g, 13.0, 9.0, BZ + 0.45, 4, 3, 0x8a5a3a, '#ffd0a0');
  // toys on the floor behind the couch (Max's hideout), a basket of laundry
  box(g, 1.0, 1.0, 1.0, 0xff5a5a, 12.6, 0.5, -6.4, { r: 0.12 }); box(g, 0.9, 0.9, 0.9, 0x4ab0ff, 13.3, 0.45, -5.2, { r: 0.12 });
  { const ball = new THREE.Mesh(new THREE.SphereGeometry(0.7, 20, 14), mat(0x4fae45)); ball.position.set(11.6, 0.7, 2.6); g.add(ball); }
  const fill = new THREE.PointLight(0xfff0e0, 14, 40, 1.2); fill.position.set(2, 11, 8); scene.add(fill);
  const fill2 = new THREE.PointLight(0xfff0d8, 8, 18, 1.3); fill2.position.set(13.5, 5, -2.0); scene.add(fill2);
}

// ---------- the hospital room ----------
const neckTex = () => canvasTex(512, 640, (g, w, h) => {
  g.fillStyle = '#0a1420'; g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(140,190,235,0.16)';
  g.beginPath(); g.moveTo(120, 0); g.bezierCurveTo(60, 120, 70, 240, 150, 300); g.lineTo(170, 640); g.lineTo(430, 640); g.lineTo(420, 330); g.bezierCurveTo(470, 240, 470, 80, 440, 0); g.closePath(); g.fill();
  g.fillStyle = 'rgba(215,235,255,0.85)'; for (let k = 0; k < 8; k++) { g.beginPath(); g.roundRect(330, 170 + k * 56, 70, 44, 10); g.fill(); }
  g.fillStyle = 'rgba(200,225,255,0.5)'; g.beginPath(); g.ellipse(300, 120, 140, 90, 0, 0, 6.3); g.fill();
  g.fillStyle = 'rgba(8,10,18,0.95)'; g.beginPath(); g.moveTo(255, 200); g.bezierCurveTo(250, 260, 255, 330, 250, 640); g.lineTo(300, 640); g.bezierCurveTo(305, 330, 312, 260, 300, 200); g.closePath(); g.fill();
  g.fillStyle = 'rgba(200,225,255,0.55)'; g.beginPath(); g.roundRect(190, 150, 70, 14, 7); g.fill();
  g.strokeStyle = 'rgba(160,200,240,0.6)'; g.lineWidth = 4; g.strokeRect(10, 10, w - 20, h - 20);
  g.fillStyle = '#8fe8ff'; g.font = '700 26px Montserrat'; g.fillText('NECK  •  SIDE', 26, 44);
});
const tearTex = () => canvasTex(256, 256, (g, w, h) => {
  g.clearRect(0, 0, w, h); g.lineCap = 'round'; g.lineJoin = 'round';
  g.strokeStyle = '#ff3a3a'; g.lineWidth = 12; g.beginPath(); g.arc(128, 128, 96, 0, 6.3); g.stroke();
  g.lineWidth = 9; g.beginPath(); g.moveTo(118, 76); g.lineTo(138, 100); g.lineTo(116, 124); g.lineTo(140, 150); g.lineTo(120, 178); g.stroke();
});
const ecgTex = () => canvasTex(512, 128, (g, w, h) => {
  g.fillStyle = '#04140c'; g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(60,200,120,0.18)'; g.lineWidth = 1; for (let x = 0; x < w; x += 16) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } for (let y = 0; y < h; y += 16) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
  g.strokeStyle = '#4dff8a'; g.lineWidth = 5; g.lineJoin = 'round'; g.beginPath();
  for (let b = 0; b < 4; b++) { const x0 = b * 128; g.moveTo(x0, 70); g.lineTo(x0 + 30, 70); g.quadraticCurveTo(x0 + 38, 58, x0 + 46, 70); g.lineTo(x0 + 54, 70); g.lineTo(x0 + 60, 82); g.lineTo(x0 + 68, 14); g.lineTo(x0 + 76, 102); g.lineTo(x0 + 82, 70); g.lineTo(x0 + 92, 70); g.quadraticCurveTo(x0 + 104, 52, x0 + 116, 70); g.lineTo(x0 + 128, 70); }
  g.stroke();
}, { repeat: [1, 1] });
function hospital(scene, S) {
  const [hx, hz] = HOSP;
  K.room(scene, hx, hz, { W: 28, D: 18, H: 13, wall: 0xd6f0e6, floor: 'wood', floorColor: 0xe8f0f4, window: false, wallpaper: '#d6f0e6' });
  const BZ = hz - 9;
  // the bed, head against the back wall (x hx-4), the patient sits up at its head
  const BX = hx - 4, BY = 2.7;
  box(scene, 5.2, 0.5, 8.6, 0xc8d0d8, BX, BY - 1.0, BZ + 5.0, { r: 0.08 });
  for (const sx of [-1, 1]) for (const z of [BZ + 1.0, BZ + 9.0]) box(scene, 0.3, BY - 1.2, 0.3, 0xa0a8b0, BX + sx * 2.3, (BY - 1.2) / 2, z, { r: 0.05 });
  box(scene, 5.0, 0.9, 8.4, 0xffffff, BX, BY - 0.3, BZ + 5.0, { r: 0.2 });
  box(scene, 5.6, 4.2, 0.4, 0xd0d8e0, BX, BY + 0.6, BZ + 0.75, { r: 0.12 });
  box(scene, 5.6, 2.0, 0.4, 0xd0d8e0, BX, BY - 0.4, BZ + 9.3, { r: 0.12 });
  box(scene, 3.6, 1.0, 1.8, 0xffffff, BX, BY + 0.7, BZ + 1.7, { r: 0.4 });
  // the blanket over his legs
  box(scene, 5.1, 0.6, 5.0, 0x7ab8e8, BX, BY + 0.35, BZ + 6.4, { r: 0.25 });
  S.bed = { x: BX, y: BY, z: BZ + 2.7 };
  // the heart monitor on a stand by the bed, and an IV pole
  const mx = BX - 4.6, mz = BZ + 2.2;
  box(scene, 0.3, 6.0, 0.3, 0xa0a8b0, mx, 3.0, mz, { r: 0.05 }); box(scene, 1.6, 0.2, 1.6, 0xa0a8b0, mx, 0.1, mz, { r: 0.05 });
  box(scene, 3.0, 2.2, 0.6, 0x2a2e38, mx, 6.8, mz, { r: 0.15 });
  const em = new THREE.MeshBasicMaterial({ map: ecgTex(), toneMapped: false }); em.map.wrapS = THREE.RepeatWrapping;
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.8), em); scr.position.set(mx, 6.8, mz + 0.31); scene.add(scr);
  S.hospEcg = (T) => { em.map.offset.x = T * 0.35; };
  box(scene, 0.15, 9, 0.15, 0xc0c8d0, BX + 3.4, 4.5, BZ + 1.4, { r: 0.04 });
  { const bag = new THREE.Mesh(new THREE.BoxGeometry(0.8, 1.2, 0.3), mat(0xe8f6ff, { transparent: true, opacity: 0.8 })); bag.position.set(BX + 3.4, 8.2, BZ + 1.6); scene.add(bag); }
  // the light box with the neck x-ray, on the back wall to the right of the bed; the red circle round the tear
  const LBX = hx + 4.5, LBY = 7.4;
  box(scene, 6.4, 7.6, 0.4, 0xe8ecf0, LBX, LBY, BZ + 0.45, { r: 0.1 });
  const xr = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 7.0), new THREE.MeshBasicMaterial({ map: neckTex(), toneMapped: false })); xr.position.set(LBX, LBY, BZ + 0.68); scene.add(xr);
  const tear = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.9), new THREE.MeshBasicMaterial({ map: tearTex(), transparent: true, opacity: 0, toneMapped: false, depthWrite: false })); tear.position.set(LBX + 0.17, LBY + 1.55, BZ + 0.72); scene.add(tear);
  const glow = new THREE.PointLight(0xbfe0ff, 0, 10, 1.5); glow.position.set(LBX, LBY, BZ + 2.5); scene.add(glow);
  S.lightbox = (k, pop = 1) => { tear.material.opacity = k; tear.scale.setScalar(pop); glow.intensity = 6; };
  S.lb = { x: LBX, y: LBY, z: BZ + 0.7, tear: [LBX + 0.17, LBY + 1.55, BZ + 0.72] };
  // a chart and a picture on the wall, a chair
  K.frame(scene, hx - 10.5, 8.0, BZ + 0.45, 3.4, 2.6, 0xffffff, '#9fd8a8');
  box(scene, 2.0, 0.3, 2.0, 0x4ab0ff, hx + 9, 2.0, BZ + 6, { r: 0.08 }); box(scene, 2.0, 2.4, 0.3, 0x4ab0ff, hx + 9, 3.2, BZ + 5.1, { r: 0.08 });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(scene, 0.2, 2.0, 0.2, 0x8a9098, hx + 9 + sx * 0.85, 1.0, BZ + 6 + sz * 0.85, { r: 0.04 });
  const lamp = new THREE.PointLight(0xffffff, 60, 40, 1.3); lamp.position.set(hx, 11.5, hz + 2); scene.add(lamp);
  const fill = new THREE.PointLight(0xf0fff8, 30, 40, 1.3); fill.position.set(hx - 4, 7, hz + 8); scene.add(fill);
  S.monitor = () => {};
}

// ---------- the x-ray Max, the nose tunnel, the sneeze button ----------
const muscleTex = () => canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#e8384a'; g.fillRect(0, 0, w, h);
  const r = rng(31); g.strokeStyle = 'rgba(255,170,170,0.55)'; g.lineWidth = 3;
  for (let k = 0; k < 60; k++) { const x = r() * w; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + (r() - 0.5) * 30, h * 0.3, x + (r() - 0.5) * 30, h * 0.7, x + (r() - 0.5) * 20, h); g.stroke(); }
  g.fillStyle = 'rgba(255,230,230,0.5)'; g.fillRect(0, 0, w, 18);
});
const lungTex = () => canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#ff9ab8'; g.fillRect(0, 0, w, h);
  const r = rng(7); g.strokeStyle = 'rgba(210,70,120,0.5)'; g.lineCap = 'round';
  const branch = (x, y, a, len, wd, d) => { if (d > 5 || len < 6) return; const x2 = x + Math.cos(a) * len, y2 = y + Math.sin(a) * len; g.lineWidth = wd; g.beginPath(); g.moveTo(x, y); g.lineTo(x2, y2); g.stroke();
    branch(x2, y2, a - 0.5 + (r() - 0.5) * 0.3, len * 0.72, wd * 0.7, d + 1); branch(x2, y2, a + 0.5 + (r() - 0.5) * 0.3, len * 0.72, wd * 0.7, d + 1); };
  branch(128, 0, Math.PI / 2, 70, 10, 0);
  g.fillStyle = 'rgba(255,255,255,0.18)'; for (let k = 0; k < 40; k++) { g.beginPath(); g.arc(r() * w, r() * h, 6 + r() * 10, 0, 6.3); g.fill(); }
});
const pipeTex = (base, ring) => canvasTex(64, 256, (g, w, h) => {
  g.fillStyle = base; g.fillRect(0, 0, w, h); g.fillStyle = ring; for (let y = 4; y < h; y += 18) g.fillRect(0, y, w, 7);
}, { repeat: [1, 6] });
const brainTex = () => canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#ffa8c4'; g.fillRect(0, 0, w, h);
  const r = rng(11); g.strokeStyle = 'rgba(200,70,120,0.55)'; g.lineWidth = 5; g.lineCap = 'round';
  for (let k = 0; k < 34; k++) { let x = r() * w, y = r() * h; g.beginPath(); g.moveTo(x, y); for (let j = 0; j < 5; j++) { x += (r() - 0.5) * 50; y += (r() - 0.5) * 50; g.quadraticCurveTo(x + (r() - 0.5) * 30, y + (r() - 0.5) * 30, x, y); } g.stroke(); }
});
const fleshTex = () => canvasTex(512, 512, (g, w, h) => {
  g.fillStyle = '#ff8a9e'; g.fillRect(0, 0, w, h); const r = rng(13); g.lineCap = 'round';
  g.strokeStyle = 'rgba(200,40,80,0.28)'; for (let k = 0; k < 36; k++) { let x = r() * w, y = r() * h; g.lineWidth = 1.5 + r() * 2.5; g.beginPath(); g.moveTo(x, y); for (let j = 0; j < 6; j++) { x += (r() - 0.5) * 70; y += (r() - 0.5) * 70; g.lineTo(x, y); } g.stroke(); }
  g.fillStyle = 'rgba(255,225,230,0.25)'; for (let k = 0; k < 90; k++) { g.beginPath(); g.arc(r() * w, r() * h, 4 + r() * 16, 0, 6.3); g.fill(); }
}, { repeat: [4, 9] });
const hazardTex = () => canvasTex(256, 32, (g, w, h) => {
  g.fillStyle = '#ffd21f'; g.fillRect(0, 0, w, h); g.fillStyle = '#1a1a1a';
  for (let x = -h; x < w + h; x += 32) { g.beginPath(); g.moveTo(x, h); g.lineTo(x + 16, h); g.lineTo(x + 16 + h, 0); g.lineTo(x + h, 0); g.closePath(); g.fill(); }
}, { repeat: [4, 1] });
const gaugeTex = () => canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#ffffff'; g.beginPath(); g.arc(128, 128, 122, 0, 6.3); g.fill(); g.lineWidth = 10; g.strokeStyle = '#2a2e38'; g.stroke();
  const arc = (a0, a1, c) => { g.strokeStyle = c; g.lineWidth = 26; g.beginPath(); g.arc(128, 136, 88, a0, a1); g.stroke(); };
  const A0 = Math.PI * 0.75, SPAN = Math.PI * 1.5;
  arc(A0, A0 + SPAN * 0.45, '#3ecf5e'); arc(A0 + SPAN * 0.45, A0 + SPAN * 0.72, '#ffd21f'); arc(A0 + SPAN * 0.72, A0 + SPAN, '#ff3a3a');
  g.fillStyle = '#2a2e38'; for (let k = 0; k <= 10; k++) { const a = A0 + SPAN * k / 10; g.beginPath(); g.arc(128 + Math.cos(a) * 62, 136 + Math.sin(a) * 62, k % 5 ? 3 : 6, 0, 6.3); g.fill(); }
  g.font = '900 26px Montserrat'; g.textAlign = 'center'; g.fillText('PRESSURE', 128, 210);
});
const noTex = () => canvasTex(128, 128, (g, w, h) => {
  g.clearRect(0, 0, w, h); g.lineWidth = 16; g.strokeStyle = '#ff2a2a'; g.fillStyle = 'rgba(255,255,255,0.9)';
  g.beginPath(); g.arc(64, 64, 50, 0, 6.3); g.fill(); g.stroke(); g.beginPath(); g.moveTo(30, 30); g.lineTo(98, 98); g.stroke();
});
const arrowTex = (c = '#ff5a5a') => canvasTex(128, 128, (g, w, h) => {
  g.clearRect(0, 0, w, h); g.fillStyle = c; g.strokeStyle = '#1a1a2a'; g.lineWidth = 7; g.lineJoin = 'round';
  g.beginPath(); g.moveTo(10, 46); g.lineTo(70, 46); g.lineTo(70, 18); g.lineTo(118, 64); g.lineTo(70, 110); g.lineTo(70, 82); g.lineTo(10, 82); g.closePath(); g.fill(); g.stroke();
});
// the x-ray head's faces
const xFace = (kind) => canvasTex(256, 256, (g, w, h) => {
  g.clearRect(0, 0, w, h); g.lineCap = 'round'; g.lineJoin = 'round';
  const eye = (x, y, r, lx = 0, ly = 0) => { g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x, y, r, r * 1.15, 0, 0, Math.PI * 2); g.fill(); g.lineWidth = 6; g.strokeStyle = '#1a1a1a'; g.stroke();
    g.fillStyle = '#1a1a1a'; g.beginPath(); g.arc(x + lx * r * 0.45, y + r * 0.1 + ly * r * 0.4, r * 0.5, 0, Math.PI * 2); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x + lx * r * 0.45 - r * 0.15, y - r * 0.12 + ly * r * 0.4, r * 0.15, 0, Math.PI * 2); g.fill(); };
  const brow = (x0, y0, x1, y1) => { g.strokeStyle = '#1a1a1a'; g.lineWidth = 11; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); };
  const squint = (x, y, s) => { g.strokeStyle = '#1a1a1a'; g.lineWidth = 11; g.beginPath(); g.moveTo(x - 24 * s, y - 18); g.lineTo(x + 6 * s, y); g.lineTo(x - 24 * s, y + 18); g.stroke(); };
  const lid = (x, y) => { g.strokeStyle = '#1a1a1a'; g.lineWidth = 10; g.beginPath(); g.arc(x, y - 8, 26, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke(); };
  g.strokeStyle = '#1a1a1a'; g.lineWidth = 10;
  if (kind === 'happy') { eye(84, 100, 28); eye(172, 100, 28); g.beginPath(); g.arc(128, 160, 36, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke(); }
  if (kind === 'calm') { eye(84, 104, 26); eye(172, 104, 26); g.beginPath(); g.arc(128, 172, 22, 0.2 * Math.PI, 0.8 * Math.PI); g.stroke(); }
  if (kind === 'sniff') { eye(84, 104, 26, 0, -0.5); eye(172, 104, 26, 0, -0.5); brow(56, 62, 108, 70); brow(148, 70, 200, 62);
    g.beginPath(); g.moveTo(104, 186); g.quadraticCurveTo(118, 178, 128, 186); g.quadraticCurveTo(138, 194, 152, 186); g.stroke(); }
  if (kind === 'ahh') { lid(84, 104); lid(172, 104); brow(56, 58, 108, 52); brow(148, 52, 200, 58);
    g.fillStyle = '#1a1a1a'; g.beginPath(); g.ellipse(128, 186, 26, 30, 0, 0, Math.PI * 2); g.fill(); }
  if (kind === 'squeeze') { squint(96, 102, 1); squint(160, 102, -1); g.fillStyle = '#1a1a1a'; g.beginPath(); g.ellipse(128, 186, 22, 24, 0, 0, Math.PI * 2); g.fill(); }
  if (kind === 'achoo') { squint(96, 98, 1); squint(160, 98, -1); brow(54, 50, 104, 62); brow(152, 62, 202, 50);
    g.fillStyle = '#1a1a1a'; g.beginPath(); g.ellipse(128, 186, 46, 40, 0, 0, Math.PI * 2); g.fill(); }
  if (kind === 'hold') { eye(80, 98, 32); eye(176, 98, 32); brow(46, 52, 108, 40); brow(148, 40, 210, 52);
    g.beginPath(); g.moveTo(104, 190); g.lineTo(152, 190); g.stroke(); g.fillStyle = 'rgba(255,110,140,0.55)'; for (const x of [60, 196]) { g.beginPath(); g.arc(x, 170, 26, 0, 6.3); g.fill(); } }
  if (kind === 'ouch') { squint(96, 102, 1); squint(160, 102, -1); brow(56, 60, 108, 72); brow(148, 72, 200, 60);
    g.beginPath(); g.moveTo(96, 194); g.lineTo(110, 182); g.lineTo(124, 194); g.lineTo(138, 182); g.lineTo(152, 194); g.lineTo(162, 186); g.stroke(); }
  if (kind === 'huh') { eye(84, 104, 27, 0.6, -0.4); eye(172, 104, 27, 0.6, -0.4); brow(56, 60, 108, 68); brow(146, 56, 198, 42);
    g.beginPath(); g.moveTo(100, 180); g.quadraticCurveTo(128, 168, 158, 184); g.stroke(); }
});
function makeXray(scene, S) {
  const X = new THREE.Group(); X.position.set(XR[0], 0, XR[1]); scene.add(X);
  backdrop(X, 230, '#0b1530', '#14365a');
  const floor = new THREE.Mesh(new THREE.CircleGeometry(160, 64), new THREE.MeshStandardMaterial({ map: gridTex(), roughness: 0.8, emissive: new THREE.Color(0x0a2a4a), emissiveIntensity: 0.6 }));
  floor.rotation.x = -Math.PI / 2; X.add(floor);
  const key = new THREE.PointLight(0xbfe0ff, 0, 170, 1.0); key.position.set(-16, 56, 46); X.add(key);
  const rim = new THREE.PointLight(0x7a9aff, 0, 170, 1.0); rim.position.set(30, 62, -30); X.add(rim);
  const front = new THREE.PointLight(0xffe0e8, 0, 60, 1.0); front.position.set(4, 34, 24); X.add(front);
  const L = { X };
  const TMP = new THREE.Vector3();

  // --- the see-through body, with Max's messy orange hair ---
  const skinM = new THREE.MeshStandardMaterial({ color: SKIN, transparent: true, opacity: 0.22, roughness: 0.4, emissive: new THREE.Color(0xffb890), emissiveIntensity: 0.2, depthWrite: false, side: THREE.DoubleSide });
  const shellM = new THREE.MeshBasicMaterial({ color: 0xffd8c0, transparent: true, opacity: 0.14, wireframe: true, depthWrite: false });
  const part = (p, w, h, d, x, y, z, r = 1.4) => {
    const m = box(p, w, h, d, 0, x, y, z, { r, material: skinM, cast: false, receive: false }); m.renderOrder = 3;
    const sh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d, 3, 3, 2), shellM); sh.position.set(x, y, z); sh.renderOrder = 3; p.add(sh);
  };
  for (const s of [-1, 1]) part(X, 8.4, 18, 8.4, s * 4.5, 9, 0);
  part(X, 18.4, 18, 9.2, 0, 27, 0, 1.8);
  // the arms hang from the shoulders; the right one (on our left) can swing up to pinch the nose
  const arms = [-1, 1].map((s) => { const a = new THREE.Group(); a.position.set(s * 13.6, 35.4, 0); X.add(a); part(a, 7.8, 17, 7.8, 0, -8.0, 0); return a; });
  const DOWN = new THREE.Vector3(0, -1, 0), Q0 = new THREE.Quaternion(), QP = new THREE.Quaternion();
  QP.setFromUnitVectors(DOWN, new THREE.Vector3(NOSE[0] - 0.4 - arms[0].position.x, NOSE[1] - arms[0].position.y, NOSE[2] + 1.2).normalize());
  L.pinch = (k) => { arms[0].quaternion.copy(Q0).slerp(QP, clamp(k)); };
  { const n = new THREE.Mesh(new THREE.CylinderGeometry(2.7, 2.9, 3.4, 20, 1, true), skinM); n.position.set(0, 37.4, 0); n.renderOrder = 3; X.add(n); }
  part(X, 12.6, 11, 11.2, 0, 43.6, 0, 2.2);
  part(X, 2.0, 2.4, 1.4, 0, 42.4, 5.9, 0.6);   // the nose
  const hairM = mat(0xd9572b, { roughness: 0.7 });
  box(X, 13.2, 2.6, 11.8, 0, 0, 49.6, -0.2, { r: 1.0, material: hairM });
  box(X, 13.2, 1.6, 1.4, 0, 0, 48.2, 5.4, { r: 0.6, material: hairM });
  for (const [x, z, ry] of [[-4, 4.6, 0.5], [0.5, 5.2, -0.3], [4.5, 4.4, 0.7], [-2, -3, 0.2], [3, -2, -0.5]]) { const t = box(X, 3.2, 2.2, 2.6, 0, x, 51.0, z, { r: 0.6, material: hairM }); t.rotation.set(0.3, ry, 0.4 * Math.sign(x || 1)); }
  const FACES = Object.fromEntries(['happy', 'calm', 'sniff', 'ahh', 'squeeze', 'achoo', 'hold', 'ouch', 'huh'].map((k) => [k, xFace(k)]));
  const faceP = new THREE.Mesh(new THREE.PlaneGeometry(9, 9), new THREE.MeshBasicMaterial({ map: FACES.happy, color: 0xbcbcbc, transparent: true, depthWrite: false })); faceP.position.set(0, 43.2, 5.66); faceP.renderOrder = 4; X.add(faceP);
  L.face = (k) => { faceP.material.map = FACES[k]; faceP.material.needsUpdate = true; };
  // puffed cheeks
  const chM = new THREE.MeshStandardMaterial({ color: 0xffb0c0, transparent: true, opacity: 0.45, roughness: 0.4, emissive: new THREE.Color(0xff6a8a), emissiveIntensity: 0.3, depthWrite: false });
  const cheeks = [-1, 1].map((s) => { const c = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), chM); c.position.set(s * 3.9, 40.8, 5.2); c.renderOrder = 4; X.add(c); return c; });
  L.cheeks = (k) => cheeks.forEach((c) => { c.visible = k > 0.01; c.scale.set(2.2 * k, 1.9 * k, 1.3 * k); });

  // --- bones: the spine and faint ribs ---
  const boneM = new THREE.MeshStandardMaterial({ color: 0xf4f0e6, transparent: true, opacity: 0.32, roughness: 0.6, depthWrite: false, emissive: new THREE.Color(0xff3a3a), emissiveIntensity: 0 });
  for (let k = 0; k < 10; k++) box(X, 1.7, 1.25, 1.5, 0, 0, 19.0 + k * 1.75, -3.5, { r: 0.3, material: boneM, cast: false });
  for (const s of [-1, 1]) for (const y of [35.0, 33.0, 31.0, 29.0]) {
    const c = curvePts([[s * 0.9, y, -3.6], [s * 6.2, y - 0.3, -3.0], [s * 8.4, y - 1.0, 0], [s * 7.0, y - 1.8, 3.2], [s * 2.8, y - 2.4, 4.1]]);
    X.add(new THREE.Mesh(new THREE.TubeGeometry(c, 30, 0.24, 6, false), boneM));
  }

  // --- the airway: nose passage, throat, windpipe, lungs ---
  const lungM = new THREE.MeshStandardMaterial({ map: lungTex(), roughness: 0.5, emissive: new THREE.Color(0xff5a8a), emissiveIntensity: 0.22 });
  const lungs = [-1, 1].map(() => { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 24), lungM); X.add(m); return m; });
  let breath = 0, dDown = 0;
  const placeLungs = () => lungs.forEach((m, i) => { const s = i ? 1 : -1; const k = breath;
    m.scale.set(3.5 * (1 + 0.14 * k), 4.7 * (1 + 0.1 * k), 3.1 * (1 + 0.14 * k)); m.position.set(s * 4.3, 31.0 - 0.3 * k, -0.4); });
  L.breathe = (k) => { breath = k; placeLungs(); };
  const tubeOf = (pts, r, material, seg = 60) => { const c = curvePts(pts); const m = new THREE.Mesh(new THREE.TubeGeometry(c, seg, r, 12, false), material); X.add(m); return c; };
  const pipeM = new THREE.MeshStandardMaterial({ map: pipeTex('#bfe4ff', '#eaf7ff'), roughness: 0.4, emissive: new THREE.Color(0x5aa0d0), emissiveIntensity: 0.3 });
  const TRACH = [[0, 40.2, 2.0], [0, 39.2, 1.6], [0, 37.2, 1.2], [0, 34.6, 0.9], [0, 33.4, 0.8]];
  tubeOf(TRACH, 0.72, pipeM);
  for (const s of [-1, 1]) tubeOf([[0, 33.6, 0.8], [s * 1.6, 32.8, 0.5], [s * 3.0, 31.8, 0.1], [s * 3.8, 31.0, -0.2]], 0.42, pipeM, 24);
  const mucM = new THREE.MeshStandardMaterial({ color: 0xff9ab0, roughness: 0.35, emissive: new THREE.Color(0xff5a7a), emissiveIntensity: 0.25, transparent: true, opacity: 0.85 });
  const NAS = [[0, 41.7, 6.7], [0, 42.8, 5.0], [0, 43.3, 2.8], [0, 42.6, 0.9], [0, 41.2, 0.5], [0, 40.2, 1.6]];
  tubeOf(NAS, 0.62, mucM);
  const MOU = [[0, 40.4, 5.6], [0, 40.5, 3.8], [0, 40.3, 2.4], [0, 40.2, 1.8]];
  tubeOf(MOU, 0.55, mucM, 24);
  const throatGlow = sprite(X, GLOW, 0xff3a3a, true, 0); throatGlow.position.set(...THROAT); throatGlow.position.z += 0.4; throatGlow.renderOrder = 7; throatGlow.material.depthTest = false;
  L.throat = (k, T = 0) => { throatGlow.visible = k > 0.01; const p = 1 + 0.12 * Math.sin(T * 18); throatGlow.scale.set(6.5 * k * p, 6.5 * k * p, 1); throatGlow.material.opacity = 0.8 * k; mucM.emissive.setHex(k > 0.3 ? 0xff2a3a : 0xff5a7a); mucM.emissiveIntensity = 0.25 + 0.8 * k; };
  // the tubes up to the ears and the eardrums
  const earM = new THREE.MeshStandardMaterial({ color: 0xffc0a0, roughness: 0.4, emissive: new THREE.Color(0xff8a5a), emissiveIntensity: 0.25 });
  const EAR = [-1, 1].map((s) => tubeOf([[s * 0.5, 41.8, 0.6], [s * 2.4, 42.4, 0.3], [s * 4.2, 43.0, 0.1], [s * 5.4, 43.2, 0.0]], 0.3, earM, 24));
  const drumM = new THREE.MeshStandardMaterial({ color: 0xffe0c8, roughness: 0.3, emissive: new THREE.Color(0xff7a5a), emissiveIntensity: 0.3, side: THREE.DoubleSide });
  const drums = [-1, 1].map((s) => { const d = new THREE.Mesh(new THREE.SphereGeometry(1.0, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), drumM); d.rotation.z = -s * Math.PI / 2; d.position.set(s * 5.6, 43.2, 0); X.add(d); return d; });
  const earGlow = [-1, 1].map((s) => { const g = sprite(X, GLOW, 0xff4a3a, true, 0); g.position.set(s * 6.0, 43.2, 0.6); g.renderOrder = 7; g.material.depthTest = false; return g; });
  L.ears = (k, T = 0) => { drums.forEach((d) => d.scale.set(1, 0.25 + 0.9 * k, 1)); drumM.emissiveIntensity = 0.3 + 1.2 * k; drumM.emissive.setHex(k > 0.3 ? 0xff3a2a : 0xff7a5a);
    earGlow.forEach((g) => { g.visible = k > 0.01; const p = 1 + 0.15 * Math.sin(T * 20); g.scale.set(4.6 * k * p, 4.6 * k * p, 1); g.material.opacity = 0.75 * k; }); };
  // the brain and the nerve from the nose up to it
  const brM = new THREE.MeshStandardMaterial({ map: brainTex(), roughness: 0.5, emissive: new THREE.Color(0xff70a0), emissiveIntensity: 0.2 });
  for (const s of [-1, 1]) { const b = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 20), brM); b.scale.set(2.6, 2.7, 4.4); b.position.set(s * 2.45, 46.0, -0.6); X.add(b); }
  const brGlow = sprite(X, GLOW, 0xffe066, true, 0); brGlow.position.set(0, 46.2, 0.5); brGlow.renderOrder = 7; brGlow.material.depthTest = false;
  L.brain = (k, T = 0) => { brM.emissiveIntensity = 0.2 + 0.9 * k; brM.emissive.setHex(k > 0.3 ? 0xffd060 : 0xff70a0); brGlow.visible = k > 0.01; const p = 1 + 0.1 * Math.sin(T * 14); brGlow.scale.set(8 * k * p, 6 * k * p, 1); brGlow.material.opacity = 0.32 * k; };
  const nM = new THREE.MeshStandardMaterial({ color: 0xffd84d, emissive: new THREE.Color(0xffb000), emissiveIntensity: 0.9, roughness: 0.35 });
  const NERVE = tubeOf([[0.9, 42.6, 5.4], [1.1, 43.6, 4.9], [1.2, 44.6, 4.0], [1.1, 45.4, 2.8], [0.8, 46.0, 1.6]], 0.2, nM, 30);
  const sparks = Array.from({ length: 10 }, () => { const s = sprite(X, GLOW, 0xfff6c0, true, 0); s.renderOrder = 8; s.material.depthTest = false; return s; });
  L.signal = (k, T, t0 = 0) => sparks.forEach((s, i) => {
    const u = (T - t0) * 1.4 - i * 0.07; const show = k > 0.01 && u > 0 && u < 1; s.visible = show; if (!show) return;
    NERVE.getPointAt(u, TMP); s.position.set(TMP.x, TMP.y, TMP.z + 0.2); const sc = (0.9 - i * 0.06) * (0.8 + 0.2 * Math.sin(T * 30 + i)); s.scale.set(sc, sc, 1); s.material.opacity = k * (1 - i * 0.08);
  });
  // a little heart
  const heart = new THREE.Group(); heart.position.set(1.5, 29.0, 2.2); heart.rotation.z = -0.35; X.add(heart);
  { const hm = mat(0xff3050, { roughness: 0.4, emissive: 0xc01030, emissiveIntensity: 0.35 });
    for (const s of [-1, 1]) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.85, 16, 12), hm); b.position.set(s * 0.55, 0.3, 0); heart.add(b); }
    const cn = new THREE.Mesh(new THREE.ConeGeometry(1.2, 1.6, 16), hm); cn.rotation.z = Math.PI; cn.position.y = -0.7; heart.add(cn); }
  L.beat = (T, big = 1) => heart.scale.setScalar(big * (1 + 0.12 * Math.max(0, Math.sin(T * 7.5)) ** 4));

  // --- the diaphragm (it pulls down for the big breath, and shoves up for the squeeze) ---
  const R = 9, TH = 0.95;
  const dg = new THREE.SphereGeometry(R, 56, 18, 0, Math.PI * 2, 0, TH); dg.translate(0, -R * Math.cos(TH), 0); dg.scale(1.15, 0.6, 0.56);
  const dmM = new THREE.MeshStandardMaterial({ map: muscleTex(), roughness: 0.5, emissive: new THREE.Color(0xa01828), emissiveIntensity: 0.3, side: THREE.DoubleSide });
  const dia = new THREE.Mesh(dg, dmM); dia.position.set(0, DIA_Y, 0); X.add(dia);
  L.setDia = (down = 0) => { dDown = down; dia.position.y = DIA_Y - down; };
  L.diaGlow = (k) => { dmM.emissiveIntensity = 0.3 + 0.9 * k; dmM.emissive.setHex(k > 0.01 ? 0xff3a4a : 0xa01828); };
  // the squeeze: the chest and belly glow, arrows push in from both sides
  const AT = arrowTex('#ff5a5a');
  const arrows = [0, 1, 2, 3].map((i) => { const s = sprite(X, AT, 0xffffff, false, 0); s.renderOrder = 9; s.material.depthTest = false; return s; });
  L.squeeze = (k, T = 0) => {
    skinM.emissive.setHex(k > 0.05 ? 0xff5a4a : 0xffb890); skinM.emissiveIntensity = 0.2 + 0.5 * k; boneM.emissiveIntensity = 0.5 * k;
    arrows.forEach((s, i) => { s.visible = k > 0.01; if (!s.visible) return; const side = i % 2 ? 1 : -1, y = i < 2 ? 31 : 23;
      const wob = Math.sin(T * 12 + i) * 0.4; s.position.set(side * (14.5 - 2.5 * k + wob), y, 6); s.material.rotation = side > 0 ? Math.PI : 0; s.scale.set(5.5 * k, 5.5 * k, 1); s.material.opacity = k; });
  };

  // --- air: glowing puffs; 'in' through the nose to the lungs; 'out' blasts up and out of the nose and mouth; 'trap' rises
  //     and bounces in the throat, and some shove up the tubes to the ears ---
  const lungPts = (s) => [[0, 33.4, 0.8], [s * 1.6, 32.7, 0.5], [s * 3.0, 31.6, 0.1], [s * 4.2, 30.4, 0.2]];
  const inPaths = [-1, 1].map((s) => curvePts([[0, 41.0, 13], [0, 41.6, 7.4], [0, 42.8, 5.0], [0, 43.3, 2.8], [0, 42.6, 0.9], [0, 41.2, 0.5], [0, 40.0, 1.6], [0, 37.2, 1.2], [0, 34.6, 0.9], ...lungPts(s)]));
  const outPaths = [-1, 1].flatMap((s) => [
    curvePts([...lungPts(s).reverse(), [0, 34.6, 0.9], [0, 37.2, 1.2], [0, 40.0, 1.6], [0, 41.2, 0.5], [0, 42.6, 0.9], [0, 43.3, 2.8], [0, 42.8, 5.0], [0, 41.7, 6.8], [0, 41.0, 10], [0, 40.4, 20], [0, 39.6, 34]]),
    curvePts([...lungPts(s).reverse(), [0, 34.6, 0.9], [0, 37.2, 1.2], [0, 39.4, 1.7], [0, 40.3, 2.4], [0, 40.5, 3.8], [0, 40.4, 5.8], [0, 40.2, 9], [0, 39.8, 20], [0, 39.0, 34]])]);
  const trapPaths = [-1, 1].map((s) => curvePts([...lungPts(s).reverse(), [0, 34.6, 0.9], [0, 37.2, 1.2], [0, 39.6, 1.6], [0, 40.6, 1.4]]));
  const earPaths = [-1, 1].map((s) => curvePts([[0, 40.6, 1.4], [s * 0.5, 41.8, 0.6], [s * 2.4, 42.4, 0.3], [s * 4.2, 43.0, 0.1], [s * 5.4, 43.2, 0.0]]));
  const puffs = Array.from({ length: 40 }, () => { const s = sprite(X, GLOW, 0xbfeaff, true, 0); s.renderOrder = 8; s.material.depthTest = false; return s; });
  const pr = rng(77); const pd = puffs.map(() => [pr(), pr() * 2 - 1, pr() * 2 - 1, pr() * 2 - 1, pr()]);
  L.air = (mode, T, { n = 16, speed = 0.5, t0 = 0, size = 1.3, ears = 0, color = 0xbfeaff } = {}) => puffs.forEach((s, i) => {
    let show = false, op = 1; const [ph, a, b, c, q] = pd[i];
    if (mode === 'in' && i < n) { const u = ((((T - t0) * speed + i / n) % 1) + 1) % 1; inPaths[i & 1].getPointAt(u, TMP); show = true; op = Math.min(1, u * 8, (1 - u) * 5); }
    if (mode === 'out' && i < n) { const u = (T - t0) * speed * (1.3 + q * 0.5) - (i / n) * 0.35; show = u > 0 && u < 1; if (show) { outPaths[i % 4].getPointAt(u, TMP); const ex = Math.max(0, u - 0.62);
      TMP.x += a * ex * 26; TMP.y += b * ex * 18; op = Math.min(1, u * 10, (1 - u) * 3); } }
    if (mode === 'trap' && i < n) { const f = (T - t0) * speed - i * 0.03;
      if (f > 0) { show = true;
        if (f < 1) trapPaths[i & 1].getPointAt(f, TMP);
        else { const g2 = f - 1; const toEar = ears > 0 && i % 3 === 0;
          if (toEar) { earPaths[i & 1].getPointAt(clamp(ears * (0.4 + 0.6 * q)), TMP); TMP.x += Math.sin(T * 23 + i) * 0.15; }
          else { TMP.set(THROAT[0] + Math.sin(T * (9 + q * 6) + i) * 1.3 * (0.6 + q), THROAT[1] + 0.4 + Math.sin(T * (7 + q * 5) + i * 2) * 1.0, THROAT[2] + 1.2 + Math.cos(T * (8 + q * 4) + i) * 1.4); }
          op = Math.min(1, 0.6 + g2); } } }
    s.visible = show && op > 0.01; if (!s.visible) return;
    s.position.copy(TMP); s.material.color.setHex(color); const sc = size * (0.8 + 0.3 * Math.sin(i * 2.1)); s.scale.set(sc, sc, 1); s.material.opacity = op * 0.9;
  });
  // the blocks: red no-entry signs over the nose and the mouth
  const NT = noTex();
  const blocks = [[NOSE[0] - 1.7, NOSE[1] + 0.4, NOSE[2] + 2.8], [MOUTH[0] + 1.7, MOUTH[1] - 0.5, MOUTH[2] + 3.2]].map((p) => { const s = sprite(X, NT, 0xffffff, false, 0); s.position.set(...p); s.renderOrder = 9; s.material.depthTest = false; return s; });
  L.block = (k, op = 1) => blocks.forEach((s) => { s.visible = k > 0.01; const pop = k < 1 ? easeBack(k) : 1; s.scale.set(2.6 * pop, 2.6 * pop, 1); s.material.opacity = clamp(k * 3) * op; });
  // droplets out of the nose and mouth
  L.spray = spray(X, 220, 31);
  // the pressure gauge
  const G = new THREE.Group(); G.position.set(...GAUGE); X.add(G);
  { const rimM = mat(0x9aa0aa, { metalness: 0.5, roughness: 0.3 }); const r = new THREE.Mesh(new THREE.CylinderGeometry(4.6, 4.6, 0.8, 40), rimM); r.rotation.x = Math.PI / 2; G.add(r);
    const f = new THREE.Mesh(new THREE.CircleGeometry(4.2, 40), new THREE.MeshBasicMaterial({ map: gaugeTex(), toneMapped: false })); f.position.z = 0.42; G.add(f); }
  const needle = new THREE.Group(); needle.position.set(0, -0.26, 0.5); G.add(needle);
  box(needle, 0.34, 3.2, 0.1, 0x1a1a2a, 0, 1.4, 0, { r: 0.08 }); { const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.2, 16), mat(0x1a1a2a)); hub.rotation.x = Math.PI / 2; needle.add(hub); }
  const gLight = new THREE.PointLight(0xff3a3a, 0, 30, 1.2); gLight.position.set(GAUGE[0], GAUGE[1], GAUGE[2] + 4); X.add(gLight);
  L.gauge = (on, k = 0, T = 0) => { G.visible = on; const shake = k > 0.8 ? Math.sin(T * 40) * 0.06 * (k - 0.8) * 5 : 0; needle.rotation.z = Math.PI * 0.75 - Math.PI * 1.5 * clamp(k) + shake; gLight.intensity = on && k > 0.75 ? 30 * (0.5 + 0.5 * Math.sin(T * 16)) : 0; };
  // the heart monitor
  const E = new THREE.Group(); E.position.set(...ECG); E.rotation.y = 0.35; X.add(E);
  box(E, 11, 7, 1.2, 0x2a2e38, 0, 0, 0, { r: 0.6 }); box(E, 1.0, 8, 1.0, 0x3a3e48, 0, -7.5, -0.2, { r: 0.3 }); box(E, 6, 0.8, 4, 0x3a3e48, 0, -11.5, 0, { r: 0.3 });
  const eM = new THREE.MeshBasicMaterial({ map: ecgTex(), toneMapped: false }); eM.map.wrapS = THREE.RepeatWrapping;
  const eS = new THREE.Mesh(new THREE.PlaneGeometry(10, 6), eM); eS.position.z = 0.62; E.add(eS);
  const beep = sprite(E, GLOW, 0x4dff8a, true, 0); beep.position.set(4.2, 2.4, 0.8); beep.renderOrder = 7;
  L.ecg = (on, T = 0) => { E.visible = on; eM.map.offset.x = T * 0.45; beep.visible = on; const b = Math.max(0, Math.sin(T * 7.5)) ** 8; beep.scale.set(1.2 + b, 1.2 + b, 1); beep.material.opacity = 0.4 + 0.6 * b; };

  // --- the tunnel inside the nose (looking in: hairs at the door, the pink walls, the pollen grain, the tickle) ---
  const N = new THREE.Group(); N.position.set(NZ, 0, 0); X.add(N);
  const TY = 20, TR = 9;
  const tg = new THREE.CylinderGeometry(TR, TR * 0.8, 120, 56, 30, true); tg.rotateX(Math.PI / 2);
  const wob = (a, zl) => 1 + 0.08 * Math.sin(a * 5 + zl * 0.15) + 0.05 * Math.sin(a * 11 - zl * 0.3) + 0.04 * Math.sin(zl * 0.5);
  { const p = tg.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); const f = wob(Math.atan2(y, x), z); p.setXYZ(i, x * f, y * f, z); } tg.computeVertexNormals(); }
  // the wall's distance from the tunnel's axis at angle a (round the axis) and depth z (N's coordinates)
  const wallR = (a, z) => (TR * 0.8 + (z + 40 + 60) / 120 * TR * 0.2) * wob(a, z + 40);
  L.wallR = wallR; L.TY = TY;
  const tM = new THREE.MeshStandardMaterial({ map: fleshTex(), roughness: 0.6, metalness: 0.0, emissive: new THREE.Color(0xff4a6a), emissiveIntensity: 0.1, side: THREE.BackSide });
  const tube = new THREE.Mesh(tg, tM); tube.position.set(0, TY, -40); N.add(tube);
  { const end = new THREE.Mesh(new THREE.CircleGeometry(TR, 32), new THREE.MeshBasicMaterial({ color: 0x3a0812 })); end.position.set(0, TY, -99); N.add(end); }
  const nr = rng(19);
  const hairMat = mat(0x5a3a2a, { roughness: 0.8 });
  for (let k = 0; k < 46; k++) { const a = nr() * 6.3, z = 16 - nr() * 18, l = 2.2 + nr() * 3.2; const h = new THREE.Mesh(new THREE.ConeGeometry(0.16, l, 6), hairMat);
    const rr = wallR(a, z); h.position.set(Math.cos(a) * (rr - l * 0.4), TY + Math.sin(a) * (rr - l * 0.4), z); h.lookAt(N.position.x * 0 + 0, TY, z); h.rotateX(Math.PI / 2); N.add(h); }
  const nLight = new THREE.PointLight(0xffd0d8, 0, 120, 1.0); nLight.position.set(0, TY + 2, 22); N.add(nLight);
  const nLight2 = new THREE.PointLight(0xff8aa0, 0, 80, 1.0); nLight2.position.set(0, TY, -30); N.add(nLight2);
  // the pollen grain: a yellow spiky ball
  const pol = new THREE.Group(); N.add(pol);
  { const pm = new THREE.MeshStandardMaterial({ color: 0xffd23a, roughness: 0.5, emissive: new THREE.Color(0xffa000), emissiveIntensity: 0.25 });
    pol.add(new THREE.Mesh(new THREE.IcosahedronGeometry(1.3, 2), pm));
    const ico = new THREE.IcosahedronGeometry(1.3, 1).attributes.position; const seen = new Set();
    for (let i = 0; i < ico.count; i++) { const v = new THREE.Vector3(ico.getX(i), ico.getY(i), ico.getZ(i)); const key = v.toArray().map((q) => q.toFixed(2)).join(); if (seen.has(key)) continue; seen.add(key);
      const sp = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.8, 6), pm); sp.position.copy(v.clone().multiplyScalar(1.12)); sp.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.clone().normalize()); pol.add(sp); } }
  L.pollen = (p, rot = 0, vis = true, sc = 1) => { pol.visible = vis; if (!vis) return; pol.position.set(...p); pol.rotation.set(rot * 0.7, rot, rot * 0.3); pol.scale.setScalar(sc); };
  { const a = -0.62, z = -14, rr = wallR(a, z) - 1.15; L.POL_REST = [Math.cos(a) * rr, TY + Math.sin(a) * rr, z]; }
  // dust flecks drifting in the tunnel
  const flecks = Array.from({ length: 7 }, (_, i) => { const s = sprite(N, DUST, 0xffffff, false, 0); s.renderOrder = 5; return { s, a: nr() * 6.3, r: 2 + nr() * 5, z: 12 - nr() * 40, sp: 0.4 + nr() }; });
  L.flecks = (k, T) => flecks.forEach((o) => { o.s.visible = k > 0.01; if (!o.s.visible) return; o.s.position.set(Math.cos(o.a + T * 0.3 * o.sp) * o.r, TY + Math.sin(o.a + T * 0.25 * o.sp) * o.r, o.z + Math.sin(T * 0.4 + o.a) * 2); o.s.scale.set(1.6, 1.6, 1); o.s.material.opacity = k; o.s.material.rotation = T * o.sp; });
  // the tickle: a glow where the grain lands, and yellow nerve lines running off up the tunnel
  const tk = sprite(N, GLOW, 0xffe066, true, 0); tk.renderOrder = 7; tk.position.set(L.POL_REST[0] + 0.8, L.POL_REST[1] - 0.6, L.POL_REST[2]);
  const tnM = new THREE.MeshStandardMaterial({ color: 0xffd84d, emissive: new THREE.Color(0xffb000), emissiveIntensity: 0.4, roughness: 0.4, transparent: true, opacity: 0 });
  const tn = [0, 1, 2].map((j) => { const pts = []; for (let k = 0; k <= 8; k++) { const z = L.POL_REST[2] - k * 7; const a = Math.atan2(L.POL_REST[1] - TY, L.POL_REST[0]) + (j - 1) * 0.35 * (k / 8) + 0.12 * Math.sin(k * 1.7 + j);
      const rr = wallR(a, z) - 0.12; pts.push([Math.cos(a) * rr, TY + Math.sin(a) * rr, z]); } const c = curvePts(pts); N.add(new THREE.Mesh(new THREE.TubeGeometry(c, 60, 0.16, 6, false), tnM)); return c; });
  const tsp = Array.from({ length: 12 }, () => { const s = sprite(N, GLOW, 0xfff6c0, true, 0); s.renderOrder = 8; return s; });
  L.tickle = (k, T, t0 = 0) => { tk.visible = k > 0.01; const p = 1 + 0.25 * Math.sin(T * 22); tk.scale.set(7 * k * p, 7 * k * p, 1); tk.material.opacity = 0.8 * k; tnM.opacity = k; tnM.emissiveIntensity = 0.4 + 0.8 * k;
    tsp.forEach((s, i) => { const u = ((T - t0) * 0.9 + (i >> 2) / 3) % 1; const show = k > 0.01 && T > t0; s.visible = show; if (!show) return; tn[i % 3].getPointAt(u, TMP); s.position.copy(TMP); const sc = 1.3 * (0.8 + 0.3 * Math.sin(T * 30 + i)); s.scale.set(sc, sc, 1); s.material.opacity = k * Math.min(1, (1 - u) * 4, u * 10); }); };
  // the wind: puffs racing up the tunnel toward us
  const wind = Array.from({ length: 34 }, () => { const s = sprite(N, PUFF, 0xffffff, false, 0); s.renderOrder = 6; return s; });
  const wr = rng(5); const wd = wind.map(() => [wr() * 6.3, wr(), wr()]);
  L.wind = (k, T, t0 = 0) => wind.forEach((s, i) => { const [a, r, ph] = wd[i]; const f = ((T - t0) * 1.1 + ph) % 1; const show = k > 0.01 && T > t0 + ph * 0.3; s.visible = show; if (!show) return;
    const z = -95 + f * 125; const rr = r * TR * 0.7; s.position.set(Math.cos(a + f * 2) * rr, TY + Math.sin(a + f * 2) * rr, z); const sc = 3 + 5 * f; s.scale.set(sc, sc, 1); s.material.opacity = k * Math.min(1, f * 4, (1 - f) * 3) * 0.9; });

  // --- the brain's big red SNEEZE button, and the glove that hits it ---
  const Bn = new THREE.Group(); Bn.position.set(BTN, 0, 0); X.add(Bn);
  const conM = new THREE.MeshStandardMaterial({ color: 0x2a3550, roughness: 0.4, metalness: 0.3 });
  box(Bn, 18, 9, 12, 0, 0, 4.5, 0, { r: 0.8, material: conM });
  box(Bn, 18.4, 0.6, 12.4, 0x3a4870, 0, 9.2, 0, { r: 0.3 });
  { const hz = new THREE.Mesh(new THREE.CylinderGeometry(4.8, 5.0, 0.7, 40, 1, true), new THREE.MeshStandardMaterial({ map: hazardTex(), roughness: 0.5, side: THREE.DoubleSide })); hz.position.set(0, 9.85, 0.5); Bn.add(hz);
    const hzT = new THREE.Mesh(new THREE.RingGeometry(3.6, 4.8, 40), mat(0x1a1a1a)); hzT.rotation.x = -Math.PI / 2; hzT.position.set(0, 10.21, 0.5); Bn.add(hzT); }
  const btn = new THREE.Group(); btn.position.set(0, 10.2, 0.5); Bn.add(btn);
  const btnM = new THREE.MeshStandardMaterial({ color: 0xff2a2a, roughness: 0.18, metalness: 0.1, emissive: new THREE.Color(0xff0000), emissiveIntensity: 0.2 });
  { const c = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.5, 1.4, 40), btnM); c.position.y = 0.7; btn.add(c);
    const d = new THREE.Mesh(new THREE.SphereGeometry(3.4, 40, 16, 0, Math.PI * 2, 0, Math.PI / 2), btnM); d.scale.y = 0.45; d.position.y = 1.4; btn.add(d); }
  { const pl = new THREE.Mesh(new THREE.PlaneGeometry(11, 2.8), new THREE.MeshStandardMaterial({ map: signTex('SNEEZE', '#ff2a2a', '#ffffff', 512, 128, 92), roughness: 0.4 })); pl.position.set(0, 5.2, 6.02); Bn.add(pl); }
  const lamps = [-1, 1].map((s) => { const m = new THREE.MeshStandardMaterial({ color: 0xff8a2a, emissive: new THREE.Color(0xff6a00), emissiveIntensity: 0.2, roughness: 0.3 });
    const l = new THREE.Mesh(new THREE.SphereGeometry(1.0, 20, 14), m); l.position.set(s * 7.2, 10.2, 3.6); Bn.add(l); return m; });
  { const sg = new THREE.Mesh(new THREE.PlaneGeometry(13, 3.4), new THREE.MeshBasicMaterial({ map: signTex('🧠 BRAIN HQ', '#ff8ab8', '#ffffff', 768, 200, 120), toneMapped: false })); sg.position.set(0, 20.5, -10); Bn.add(sg);
    box(Bn, 13.8, 4.2, 0.6, 0x2a3550, 0, 20.5, -10.4, { r: 0.4 }); for (const s of [-1, 1]) box(Bn, 0.8, 20, 0.8, 0x2a3550, s * 6.2, 10, -10.6, { r: 0.2 }); }
  // the wire bringing the signal in, with its sparks
  const wireM = new THREE.MeshStandardMaterial({ color: 0xffd84d, emissive: new THREE.Color(0xffb000), emissiveIntensity: 0.7, roughness: 0.35 });
  const WIRE = curvePts([[-46, 0.6, 28], [-30, 0.6, 18], [-18, 0.6, 10], [-12, 2.0, 4], [-9.2, 4.0, 0]]); Bn.add(new THREE.Mesh(new THREE.TubeGeometry(WIRE, 80, 0.4, 8, false), wireM));
  const wsp = Array.from({ length: 8 }, () => { const s = sprite(Bn, GLOW, 0xfff6c0, true, 0); s.renderOrder = 8; return s; });
  // the glove: a white cartoon hand, palm down
  const glove = new THREE.Group(); Bn.add(glove);
  { const gm = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5 });
    box(glove, 5.4, 1.8, 5.2, 0, 0, 0, 0, { r: 0.8, material: gm });
    for (let k = 0; k < 4; k++) box(glove, 1.2, 1.5, 3.8, 0, -1.9 + k * 1.27, -0.15, 3.9, { r: 0.55, material: gm });
    box(glove, 1.4, 1.5, 3.2, 0, 3.4, -0.1, 0.8, { r: 0.6, material: gm }).rotation.y = -0.6;
    box(glove, 5.8, 2.2, 2.0, 0x8ad0ff, 0, 0.2, -3.4, { r: 0.6 });
    box(glove, 4.4, 1.6, 12, 0x3a7ad9, 0, 0.2, -10, { r: 0.6 }); }
  const bLight = new THREE.PointLight(0xff2a2a, 0, 60, 1.2); bLight.position.set(0, 18, 10); Bn.add(bLight);
  const spot = new THREE.PointLight(0xfff0f0, 0, 60, 1.0); spot.position.set(4, 26, 18); Bn.add(spot);
  L.button = (press, T, { glove: gk = 0, signal = 0, t0 = 0, alarm = 0 } = {}) => {
    btn.position.y = 10.2 - 0.95 * press; btnM.emissiveIntensity = 0.2 + 1.2 * alarm * (0.6 + 0.4 * Math.sin(T * 20));
    lamps.forEach((m, i) => { m.emissiveIntensity = 0.2 + 1.6 * alarm * (Math.sin(T * 14 + i * Math.PI) > 0 ? 1 : 0.15); });
    bLight.intensity = 60 * alarm * (0.6 + 0.4 * Math.sin(T * 14));
    glove.visible = gk > 0.001; glove.position.set(0.6, lerp(30, 14.0, gk) - 0.95 * press, 0.2 + lerp(10, 0, gk)); glove.rotation.set(lerp(-0.6, 0.15, gk), 0.25, 0);
    wsp.forEach((s, i) => { const u = (T - t0) * 1.6 - i * 0.05; const show = signal > 0.01 && u > 0 && u < 1; s.visible = show; if (!show) return; WIRE.getPointAt(u, TMP); s.position.copy(TMP); s.position.y += 0.3; const sc = 2.2 - i * 0.18; s.scale.set(sc, sc, 1); s.material.opacity = signal * (1 - i * 0.1); });
  };

  L.on = (on, where = 'body') => { X.visible = on; key.intensity = on ? 55 : 0; rim.intensity = on ? 36 : 0; front.intensity = on ? 14 : 0;
    nLight.intensity = on && where === 'nose' ? 55 : 0; nLight2.intensity = on && where === 'nose' ? 30 : 0; spot.intensity = on && where === 'button' ? 60 : 0; };
  L.reset = () => { L.on(true); L.setDia(0); L.breathe(0); L.diaGlow(0); L.air('none', 0); L.face('happy'); L.cheeks(0); L.pinch(0); L.throat(0); L.ears(0); L.brain(0); L.signal(0, 0);
    L.beat(0); L.squeeze(0); L.block(0); L.spray.hide(); L.gauge(false); L.ecg(false); L.pollen([0, 0, 0], 0, false); L.flecks(0, 0); L.tickle(0, 0); L.wind(0, 0); L.button(0, 0); };
  S.xr = L;
}
function easeBack(k) { const c = 1.9; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); }
