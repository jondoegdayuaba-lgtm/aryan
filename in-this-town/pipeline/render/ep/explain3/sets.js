// Sets for "Explained #3: What happens if you swallow gum?".
// One scene: a sunny living room (sofa, coffee table with a pack of bubble gum, rug, shelves, a lamp, a window) with
// the little brother and his big brother; and far away the "zoom inside" dioramas: the stomach (a big pink chamber
// with folds, a pool of bubbling acid, food that melts into mush and one piece of gum that won't) and the intestines
// (a long winding pink tunnel the gum rides through, like a water slide, out into the light).
import * as THREE from 'three';
import { box, mat, geo, canvasTex, rng, clamp, lerp, glowSprite, rbox } from '/src/lib.js';
import { Character } from '/src/char.js';
import * as K from '/src/kit.js';

export const SOFA = [2, -8];        // the sofa (centre of the seat), facing +z
export const TABLE = [1, -2.4];     // the coffee table
export const LAB = [0, -2600];      // the stomach, far beyond the house and the mountains
export const GUT = [400, -2600];    // the intestine tunnel

const KID = { roblox: true, skin: 0xc68a5e, hair: 0x1f1a18, hairStyle: 'curly', shirt: 0xffd34d, tee: true, pants: 0x3a4660, jeans: true,
  sneakers: 0xe0453a, sole: 0xffffff, scale: 0.8 };
const BRO = { roblox: true, skin: 0xc68a5e, hair: 0x1f1a18, hairStyle: 'buzz', shirt: 0x6a4ad9, pants: 0x2e2e38,
  sneakers: 0xffffff, sole: 0x2a2a2a, scale: 0.98 };

const fleshTex = (base, seed = 3, rep = [3, 3], stripes = false) => canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = base; g.fillRect(0, 0, w, h);
  const r = rng(seed);
  for (let i = 0; i < 260; i++) { g.fillStyle = r() < 0.5 ? 'rgba(255,255,255,0.08)' : 'rgba(120,10,40,0.1)'; g.beginPath(); g.arc(r() * w, r() * h, 3 + r() * 16, 0, 7); g.fill(); }
  if (stripes) for (let y = 0; y < h; y += 32) { const gr = g.createLinearGradient(0, y, 0, y + 32); gr.addColorStop(0, 'rgba(120,10,40,0.0)'); gr.addColorStop(0.5, 'rgba(120,10,40,0.3)'); gr.addColorStop(1, 'rgba(120,10,40,0.0)'); g.fillStyle = gr; g.fillRect(0, y, w, 32); }
  g.strokeStyle = 'rgba(200,40,70,0.35)'; g.lineWidth = 2;
  for (let i = 0; i < 26; i++) { g.beginPath(); let x = r() * w, y = r() * h; g.moveTo(x, y); for (let k = 0; k < 5; k++) { x += (r() - 0.5) * 50; y += (r() - 0.5) * 50; g.lineTo(x, y); } g.stroke(); }
}, { repeat: rep });
const packTex = () => canvasTex(256, 96, (g, w, h) => {
  g.fillStyle = '#ff5c9a'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#ffffff'; g.font = '900 34px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('BUBBLE GUM', w / 2, h / 2 + 2);
  g.fillStyle = '#ffe11f'; for (const [x, y, rr] of [[18, 18, 9], [236, 76, 11], [228, 20, 6], [26, 74, 6]]) { g.beginPath(); g.arc(x, y, rr, 0, 7); g.fill(); }
});
const tvTex = () => canvasTex(256, 160, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#4ab0ff'); gr.addColorStop(1, '#8a5cff'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = '#5dd65d'; g.fillRect(0, h * 0.72, w, h * 0.28);
  g.fillStyle = '#ffe11f'; g.fillRect(60, 80, 26, 34); g.fillStyle = '#ff5a5a'; g.fillRect(170, 70, 30, 44);
  g.fillStyle = '#ffffff'; g.font = '900 22px Montserrat'; g.fillText('LEVEL 7', 12, 28);
});

// a gum blob: a soft pink lump with a shine (the shape of chewed gum)
export function gumBlob(s = 1, color = 0xff7eb6) {
  const g = new THREE.Group(); g.scale.setScalar(s);
  const ge = new THREE.SphereGeometry(1, 28, 20); const p = ge.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const k = 1 + 0.12 * Math.sin(v.x * 4.1 + v.y * 2.3) + 0.08 * Math.sin(v.z * 5.3 - v.y * 3.1); v.multiplyScalar(k); v.y *= 0.72; p.setXYZ(i, v.x, v.y, v.z); }
  ge.computeVertexNormals();
  const m = new THREE.Mesh(ge, new THREE.MeshStandardMaterial({ color, roughness: 0.38, emissive: new THREE.Color(0xff3a8a), emissiveIntensity: 0.12 })); m.castShadow = true; g.add(m);
  g.userData.mat = m.material;
  return g;
}

export function makeHome() {
  const scene = new THREE.Scene();
  const S = { scene, chars: {} };
  Object.assign(S, K.daylight(scene, { top: 0x3f8fe0, bottom: 0xcfe8ff, fog: 0xd6ebfb, near: 200, far: 1200, sun: 1.6, hemi: 1.25, shadow: 30 }));
  S.sun.color.setHex(0xfff0dc);
  S.sunIn = () => { S.sun.position.set(26, 42, 80); S.sun.target.position.set(0, 0, -4); S.sun.shadow.camera.updateProjectionMatrix(); };
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000), mat(0x6cc04a, { roughness: 0.95 })); ground.rotation.x = -Math.PI / 2; ground.position.y = -0.45; scene.add(ground);
  K.room(scene, 0, 0, { W: 34, D: 24, H: 15, wall: 0xcfe6f2, floor: 'wood', window: true, wallpaper: '#cfe6f2' });
  const lamp = new THREE.PointLight(0xffe2b8, 160, 50, 1.4); lamp.position.set(0, 12.5, -2); scene.add(lamp);
  const fillL = new THREE.PointLight(0xffffff, 70, 60, 1.4); fillL.position.set(-6, 8, 10); scene.add(fillL);
  // the sofa (seat top at y 2.4), with cushions
  { const g = new THREE.Group(); g.position.set(SOFA[0], 0, SOFA[1]); scene.add(g);
    const c = 0xe0453a;
    box(g, 14, 1.8, 5.2, c, 0, 1.1, 0, { r: 0.3 }); box(g, 14, 4.2, 1.6, c, 0, 3.3, -2.4, { r: 0.4 });
    for (const sx of [-1, 1]) box(g, 1.6, 3.0, 5.4, c, sx * 7.4, 1.6, 0, { r: 0.35 });
    for (const sx of [-3.3, 3.3]) box(g, 6.2, 0.6, 4.4, 0xf06050, sx, 2.2, 0.2, { r: 0.25 });
    box(g, 2.4, 2.0, 0.6, 0xffd34d, -5.2, 3.4, -1.2, { r: 0.3 }).rotation.z = 0.2; }
  // the coffee table and the pack of gum on it
  K.table(scene, TABLE[0], TABLE[1], { W: 8, D: 4, H: 1.9, color: 0x9a6a43 });
  S.pack = new THREE.Group(); scene.add(S.pack);
  { const b = box(S.pack, 1.9, 0.5, 0.9, 0xff5c9a, 0, 0.25, 0, { r: 0.08 });
    const lab = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 0.68), new THREE.MeshStandardMaterial({ map: packTex(), roughness: 0.5 })); lab.rotation.x = -Math.PI / 2; lab.position.y = 0.51; S.pack.add(lab); }
  S.PACK = [TABLE[0] - 2.9, 2.35, TABLE[1] + 0.6]; S.pack.scale.setScalar(0.8);
  S.pack.position.set(...S.PACK); S.pack.rotation.y = -0.3;
  box(scene, 1.4, 0.3, 0.9, 0xffffff, TABLE[0] + 2.2, 2.25, TABLE[1] - 0.4, { r: 0.1 });   // a plate
  // rug, shelves, a frame, a floor lamp, a plant, the TV glow (the TV is off camera, toward +z)
  K.rug(scene, 1, -1, 18, 10, 0x4ab0ff);
  K.shelf(scene, -11, 7, -11.4, 6, 6, 3); K.shelf(scene, -11, 9.6, -11.4, 6, 5, 7);
  K.frame(scene, 11, 8.6, -11.6, 5, 3.4, 0x8a5a3a, '#ffd08a');
  { box(scene, 0.4, 8, 0.4, 0x2a2a2a, 13.5, 4, -9.5, { r: 0.1 }); const sh = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.6, 2.0, 18, 1, true), mat(0xfff1d6, { side: THREE.DoubleSide, emissive: new THREE.Color(0xffe0a0), emissiveIntensity: 0.4 })); sh.position.set(13.5, 8.6, -9.5); scene.add(sh); }
  { box(scene, 1.8, 2, 1.8, 0xd98a4e, -14.5, 1, -9.5, { r: 0.2 }); K.bush(scene, -14.5, -9.5, 0.55, 0x4fae45, [0x4fae45]); }
  S.tvGlow = new THREE.PointLight(0x6aa8ff, 30, 30, 1.6); S.tvGlow.position.set(2, 5, 6); scene.add(S.tvGlow);
  // the TV itself (seen only from behind the sofa in one shot)
  { const tv = box(scene, 9, 5.2, 0.4, 0x1a1a1e, 2, 6, 11.4, { r: 0.1 }); const scr = new THREE.Mesh(new THREE.PlaneGeometry(8.4, 4.7), new THREE.MeshBasicMaterial({ map: tvTex(), toneMapped: false })); scr.position.set(2, 6, 11.18); scr.rotation.y = Math.PI; scene.add(scr); }

  // ---------- the brothers ----------
  const mk = (k, look) => { const c = new Character(look); c.root.visible = false; scene.add(c.root); S.chars[k] = c; return c; };
  S.kid = mk('kid', KID); S.bro = mk('bro', BRO);
  // the big brother's hoodie pocket and hood; his headphones round his neck
  box(S.bro.torso, 1.6, 0.6, 0.12, 0x5a3ac8, 0, 0.75, 0.62, { r: 0.08 });
  box(S.bro.torso, 2.3, 0.5, 1.3, 0x5a3ac8, 0, 1.95, -0.25, { r: 0.2 });
  for (const sx of [-1, 1]) box(S.bro.torso, 0.34, 0.62, 0.62, 0x2fd0c0, sx * 0.8, 2.15, 0.35, { r: 0.14 });   // headphones round his neck
  box(S.bro.torso, 1.9, 0.18, 0.2, 0x2fd0c0, 0, 2.05, 0.62, { r: 0.08 });
  // the game controller
  S.pad = box(scene, 1.1, 0.25, 0.6, 0x2a2a2e, 0, 0, 0, { r: 0.12 }); S.pad.visible = false;
  // the bubble at the kid's mouth (S.bubble.scale = its size) and the gum in his mouth
  S.bubble = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 20), new THREE.MeshStandardMaterial({ color: 0xff8ac0, roughness: 0.22, transparent: true, opacity: 0.92, emissive: new THREE.Color(0xff4a9a), emissiveIntensity: 0.1 }));
  S.kid.head.add(S.bubble); S.bubble.position.set(0, 0.36, 0.7); S.bubble.visible = false;
  S.burst = K.sparkle(scene, 0xffc0e0);
  // a pink "x-ray" glow on the kid's belly (where the gum is)
  S.belly = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowSprite(), color: 0xff4a9a, transparent: true, opacity: 0, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending }));
  S.belly.position.set(0, 0.9, 0.75); S.belly.scale.set(1.5, 1.5, 1); S.belly.renderOrder = 12; S.kid.torso.add(S.belly);
  S.bellyB = S.belly.clone(); S.bellyB.material = S.belly.material.clone(); S.bro.torso.add(S.bellyB);

  makeStomach(scene, S);
  makeGut(scene, S);

  // inside the body: the sun and the sky light the dioramas too, so turn them down there
  const SUN0 = S.sun.intensity, HEMI0 = S.hemi.intensity;
  S.inside = (on) => { S.sun.intensity = on ? 0.15 : SUN0; S.hemi.intensity = on ? 0.3 : HEMI0; };
  S.put = (c, x, z, ry, pose = {}, face = 'neutral', y = 0) => { c.root.visible = true; c.at(x, y, z, ry); c.pose(pose); if (face) c.setFace(face); return c; };
  S.hand = (c, right = true, along = 1.85) => { c.root.updateMatrixWorld(true); const v = new THREE.Vector3(0, -along, 0.12); (right ? c.shR : c.shL).localToWorld(v); return v; };
  S.reset = () => {
    for (const c of Object.values(S.chars)) c.root.visible = false;
    S.pad.visible = false; S.bubble.visible = false; S.burst([0, 0, 0], 1, 0);
    S.belly.material.opacity = 0; S.bellyB.material.opacity = 0;
    S.pack.visible = true; S.pack.position.set(...S.PACK); S.pack.rotation.set(0, -0.3, 0);
    S.stomach.g.visible = false; S.gut.g.visible = false;
    S.sunIn(); S.inside(false);
  };
  S.reset();
  return S;
}

// ---------- the stomach: a pink chamber with folds, a pool of acid, food, and the gum ----------
function makeStomach(scene, S) {
  const g = new THREE.Group(); g.position.set(LAB[0], 0, LAB[1]); scene.add(g);
  const R = 16;
  const ge = new THREE.SphereGeometry(R, 96, 64); const p = ge.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const th = Math.atan2(v.z, v.x), ph = Math.acos(clamp(v.y / R, -1, 1));
    const k = 1 + 0.045 * Math.sin(th * 14 + Math.sin(ph * 5) * 1.6) + 0.02 * Math.sin(ph * 22); v.multiplyScalar(k); p.setXYZ(i, v.x, v.y, v.z); }
  ge.computeVertexNormals();
  const wallMat = new THREE.MeshStandardMaterial({ color: 0xffffff, map: fleshTex('#e87a8c', 5, [6, 4]), roughness: 0.35, side: THREE.BackSide });
  const wall = new THREE.Mesh(ge, wallMat); wall.scale.set(1.35, 1, 1); g.add(wall);
  // the way in at the top (the food pipe) and the way out low on the right
  const inTube = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 3.4, 14, 32, 1, true), new THREE.MeshStandardMaterial({ color: 0xffffff, map: fleshTex('#d86a7c', 7, [3, 2], true), roughness: 0.35, side: THREE.BackSide }));
  inTube.position.set(-7, R + 4, -2); g.add(inTube);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(3.2, 0.9, 16, 40), new THREE.MeshStandardMaterial({ color: 0xd85a6c, roughness: 0.4 })); ring.position.set(-7, R - 1.6, -2); ring.rotation.x = Math.PI / 2; g.add(ring);
  const exitRing = new THREE.Mesh(new THREE.TorusGeometry(2.6, 0.9, 16, 40), new THREE.MeshStandardMaterial({ color: 0xd85a6c, roughness: 0.4 })); exitRing.position.set(R * 1.35 - 2.2, -3, -1); exitRing.rotation.y = Math.PI / 2; g.add(exitRing);
  const exitHole = new THREE.Mesh(new THREE.CircleGeometry(2.4, 32), new THREE.MeshBasicMaterial({ color: 0x3a0812 })); exitHole.position.set(R * 1.35 - 1.6, -3, -1); exitHole.rotation.y = -Math.PI / 2; g.add(exitHole);
  // lights
  const key = new THREE.PointLight(0xfff0e8, 60, 90, 1.5); key.position.set(-6, 9, 12); g.add(key);
  const rim = new THREE.PointLight(0xff8aa0, 34, 90, 1.5); rim.position.set(14, 6, -10); g.add(rim);
  const acidL = new THREE.PointLight(0xc8ff4a, 26, 40, 1.6); acidL.position.set(0, -4, 0); g.add(acidL);
  // the acid: a glowing green-yellow pool with a wobbling surface, and bubbles
  const AY = -6.5;
  const pg = new THREE.CircleGeometry(19, 64, 0, Math.PI * 2); pg.rotateX(-Math.PI / 2);
  const acidMat = new THREE.MeshStandardMaterial({ color: 0xb8f04a, emissive: new THREE.Color(0x8ad42a), emissiveIntensity: 0.55, transparent: true, opacity: 0.82, roughness: 0.15 });
  const acid = new THREE.Mesh(pg, acidMat); acid.position.y = AY; g.add(acid);
  const pa = pg.attributes.position, base = Float32Array.from(pa.array);
  const NB = 90, bub = new THREE.InstancedMesh(geo('acidBub', () => new THREE.SphereGeometry(0.3, 10, 8)), new THREE.MeshStandardMaterial({ color: 0xe8ff9a, emissive: new THREE.Color(0xb8f04a), emissiveIntensity: 0.6, transparent: true, opacity: 0.8 }), NB);
  bub.frustumCulled = false; g.add(bub);
  const r = rng(23), bb = Array.from({ length: NB }, () => [r(), r(), r(), r()]);
  // food: a pizza slice, an apple piece, broccoli, a bread cube, a carrot coin
  const food = [];
  const addFood = (o, x, z, sp) => { o.userData = { x, z, sp }; g.add(o); food.push(o); };
  { const pz = new THREE.Group(); const t = new THREE.Mesh(new THREE.CylinderGeometry(2.0, 2.0, 0.4, 3, 1), mat(0xf6c860)); pz.add(t); for (let k = 0; k < 3; k++) { const pp = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.12, 14), mat(0xd9303d)); pp.position.set(Math.cos(k * 2.1) * 0.7, 0.24, Math.sin(k * 2.1) * 0.7); pz.add(pp); } addFood(pz, -6, 3, 0.9); }
  { const ap = new THREE.Mesh(new THREE.SphereGeometry(1.3, 20, 14, 0, Math.PI), mat(0xd9303d, { roughness: 0.4 })); const in_ = new THREE.Mesh(new THREE.CircleGeometry(1.3, 20), mat(0xfff1c8)); in_.rotation.y = Math.PI / 2; const apg = new THREE.Group(); apg.add(ap); apg.add(in_); addFood(apg, 5, 4, 1.2); }
  { const br = new THREE.Group(); box(br, 0.5, 1.4, 0.5, 0x7ac84a, 0, 0.5, 0, { r: 0.15 }); for (let k = 0; k < 5; k++) { const b = new THREE.Mesh(geo('broc', () => new THREE.SphereGeometry(0.55, 10, 8)), mat(0x3f9b3c, { roughness: 0.8 })); b.position.set(Math.cos(k * 1.3) * 0.5, 1.4 + (k % 2) * 0.3, Math.sin(k * 1.3) * 0.5); br.add(b); } addFood(br, -2, -5, 0.7); }
  { const bc = box(g, 1.8, 1.4, 1.6, 0xf0d29a, 0, 0, 0, { r: 0.35 }); g.remove(bc); addFood(bc, 7.5, -3, 1.0); }
  { const ca = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 0.35, 20), mat(0xff8a2a)); addFood(ca, -9, -3, 1.3); }
  // mush: little blobs that appear as the food melts
  const NM = 70, mush = new THREE.InstancedMesh(geo('mush', () => new THREE.SphereGeometry(0.4, 8, 6)), mat(0xc8a060, { roughness: 0.6 }), NM);
  mush.frustumCulled = false; g.add(mush);
  const mb = Array.from({ length: NM }, () => [r() * 2 - 1, r() * 2 - 1, r(), r()]);
  // the gum
  const gum = gumBlob(1.5); g.add(gum);
  const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), Sc = new THREE.Vector3();
  const st = { g, AY, R, exit: new THREE.Vector3(LAB[0] + R * 1.35 - 2.2, -3, LAB[1] - 1), gum };
  // drop: 0..1 food and gum falling in from the top; melt: 0..1 food dissolving; squeeze: 0..1 the walls squeeze
  // and everything slides to the exit (gum: 0..1 along the way to the exit); slide: how far the gum has gone
  st.set = (T, { drop = 1, melt = 0, squeeze = 0, gumGo = 0, bob = 1 } = {}) => {
    g.visible = true; S.inside(true);
    const sq = squeeze * (0.5 + 0.5 * Math.sin(T * 5));
    wall.scale.set(1.35 * (1 - 0.08 * sq), 1 - 0.05 * sq, 1 - 0.1 * sq);
    // the acid surface wobbles
    for (let i = 0; i < pa.count; i++) { const x = base[i * 3], z = base[i * 3 + 2]; pa.setY(i, 0.18 * Math.sin(x * 0.7 + T * 2.2) * Math.cos(z * 0.6 - T * 1.7) + sq * 0.4 * Math.sin(x * 0.3 - T * 6)); }
    pa.needsUpdate = true; pg.computeVertexNormals();
    // bubbles rise in the acid and pop at the surface
    bb.forEach(([a, b, c, ph], i) => {
      const f = (ph + T * (0.3 + c * 0.4)) % 1;
      V.set((a - 0.5) * 30, AY - 1.5 + f * 1.7, (b - 0.5) * 24); Sc.setScalar(f > 0.92 ? 0 : 0.5 + c);
      M4.compose(V, Q, Sc); bub.setMatrixAt(i, M4);
    });
    bub.instanceMatrix.needsUpdate = true;
    // food falls in, floats, melts (shrinks and sinks), and mush appears where it was
    food.forEach((o, i) => {
      const d = clamp((drop - i * 0.08) / 0.6), y = lerp(R + 6, AY + 0.3, easeOutBounce(d));
      const m = clamp(melt * 1.25 - i * 0.06);
      o.visible = d > 0.01 && m < 0.98;
      const ex = lerp(0, 1, gumGo);
      o.position.set(o.userData.x + Math.sin(T * 1.3 + i) * 0.3 + ex * 8, y - m * 1.2 + Math.sin(T * 2 + i * 2) * 0.15, o.userData.z);
      o.rotation.set(Math.sin(T * 0.8 + i) * 0.3, T * 0.3 * o.userData.sp + i, Math.cos(T * 0.9 + i) * 0.25);
      o.scale.setScalar((1 - 0.9 * m) * 1.0);
    });
    const nm_ = Math.round(NM * clamp(melt * 1.2));
    mb.forEach(([a, b, c, ph], i) => {
      if (i >= nm_) { M4.makeScale(0, 0, 0); mush.setMatrixAt(i, M4); return; }
      const fx = food[i % food.length].userData;
      V.set(fx.x + a * 2.6 + gumGo * 8 + Math.sin(T + i) * 0.2, AY + 0.1 + Math.sin(T * 2 + ph * 9) * 0.1, fx.z + b * 2.6); Sc.setScalar(0.5 + c * 0.7);
      M4.compose(V, Q, Sc); mush.setMatrixAt(i, M4);
    });
    mush.instanceMatrix.needsUpdate = true;
    // the gum: falls in last, bobs on the acid, unharmed; then rides toward the exit
    const dg = clamp((drop - 0.35) / 0.6);
    const gx = lerp(-1, st.exit.x - LAB[0] - 2.5, easeInOut(gumGo)), gy = lerp(lerp(R + 6, AY + 0.9, easeOutBounce(dg)), -3, easeInOut(gumGo)), gz = lerp(1.5, -1, gumGo);
    gum.position.set(gx, gy + bob * Math.sin(T * 2.4) * 0.25, gz); gum.rotation.set(Math.sin(T * 1.1) * 0.2, T * 0.4, Math.cos(T * 1.3) * 0.15);
    gum.visible = dg > 0.01;
    acidMat.emissiveIntensity = 0.55 + 0.1 * Math.sin(T * 3);
  };
  st.reset = () => { g.visible = false; };
  S.stomach = st;
}
const easeOutBounce = (x) => { const n1 = 7.5625, d1 = 2.75; x = clamp(x); if (x < 1 / d1) return n1 * x * x; if (x < 2 / d1) return n1 * (x -= 1.5 / d1) * x + 0.75; if (x < 2.5 / d1) return n1 * (x -= 2.25 / d1) * x + 0.9375; return n1 * (x -= 2.625 / d1) * x + 0.984375; };
const easeInOut = (x) => { x = clamp(x); return x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2; };

// ---------- the intestines: a long winding tunnel; the gum rides it like a slide ----------
function makeGut(scene, S) {
  const g = new THREE.Group(); g.position.set(GUT[0], 0, GUT[1]); scene.add(g);
  const pts = [];
  for (let k = 0; k <= 14; k++) pts.push(new THREE.Vector3(k * 9, 6 * Math.sin(k * 0.9) + Math.cos(k * 0.4) * 2, 8 * Math.sin(k * 0.62 + 1)));
  const curve = new THREE.CatmullRomCurve3(pts);
  const RT = 3.2;
  const tubeMat = new THREE.MeshStandardMaterial({ color: 0xffffff, map: fleshTex('#e07084', 9, [40, 3], true), roughness: 0.33, side: THREE.BackSide });
  const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 400, RT, 28, false), tubeMat); g.add(tube);
  // ring folds along the tunnel
  const NRF = 120, rf = new THREE.InstancedMesh(geo('gutRing', () => new THREE.TorusGeometry(RT - 0.15, 0.22, 8, 32)), new THREE.MeshStandardMaterial({ color: 0xd8607a, roughness: 0.4 }), NRF);
  const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), Sc = new THREE.Vector3(1, 1, 1), Z = new THREE.Vector3(0, 0, 1);
  for (let i = 0; i < NRF; i++) { const u = (i + 0.5) / NRF; curve.getPointAt(u, V); const tg = curve.getTangentAt(u); Q.setFromUnitVectors(Z, tg); M4.compose(V, Q, Sc); rf.setMatrixAt(i, M4); }
  g.add(rf);
  // the light at the end of the tunnel
  const endP = curve.getPointAt(1);
  const glow = new THREE.Mesh(new THREE.CircleGeometry(RT * 1.1, 32), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }));
  glow.position.copy(endP); glow.lookAt(curve.getPointAt(0.98)); g.add(glow);
  // lights that travel with the gum
  const lamp = new THREE.PointLight(0xffe8e0, 14, 40, 1.4); g.add(lamp);
  const lamp2 = new THREE.PointLight(0xff9ab0, 8, 40, 1.4); g.add(lamp2);
  const warn = new THREE.PointLight(0xff2a2a, 0, 30, 1.4); g.add(warn);
  // the gum riding; and a giant ball of gum, stuck
  const gum = gumBlob(1.1); g.add(gum);
  const ball = gumBlob(2.9, 0xff6ea8); g.add(ball);
  const gut = { g, curve, RT, gum, ball };
  // pos: 0..1 where the gum is; ball: show the stuck ball at bpos (warning light pulsing)
  gut.at = (u) => g.localToWorld(curve.getPointAt(clamp(u)).clone());
  gut.set = (T, { pos = 0, ball: showBall = false, bpos = 0.45, wobble = 1 } = {}) => {
    g.visible = true; S.inside(true);
    g.updateMatrixWorld(true);
    const u = clamp(pos); const P = curve.getPointAt(u), tg = curve.getTangentAt(u);
    gum.visible = !showBall;
    gum.position.copy(P).add(new THREE.Vector3(0, -RT * 0.45 + Math.sin(T * 6) * 0.1 * wobble, 0)); gum.rotation.set(T * 2, T * 1.3, 0);
    lamp.position.copy(curve.getPointAt(clamp(u + 0.012))); lamp2.position.copy(curve.getPointAt(clamp(u - 0.01)));
    ball.visible = showBall;
    if (showBall) { const B = curve.getPointAt(bpos); ball.position.copy(B); ball.rotation.set(0.2, T * 0.2, 0); ball.scale.setScalar(2.9 * (1 + 0.03 * Math.sin(T * 9))); warn.position.copy(curve.getPointAt(clamp(bpos - 0.02))); warn.intensity = 16 * (0.5 + 0.5 * Math.sin(T * 9)); lamp.position.copy(curve.getPointAt(clamp(bpos - 0.03))); }
    else warn.intensity = 0;
  };
  gut.reset = () => { g.visible = false; };
  S.gut = gut;
}
