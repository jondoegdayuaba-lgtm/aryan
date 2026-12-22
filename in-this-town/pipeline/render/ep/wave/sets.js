// Sets for "Don't Wave Back": the street (with a lit bay window on the house across the street and
// our own upstairs window seen from inside), the kids' bedroom (with a painted view across the
// street in the window), the front hall door, and the kitchen.
import * as THREE from 'three';
import { box, mat, rbox, geo, canvasTex } from '/src/lib.js';
import { Character, LOOKS } from '/src/char.js';
import * as SETS from '/src/sets.js';

const FONT = 'Montserrat, Arial Black, sans-serif';
export const LADY = { skin: 0xeedccd, hair: 0xbab5c8, hairStyle: 'bun', shirt: 0x7a3b5c, pants: 0x3b2a3a, collar: 0xf4efe6,
  shoes: 0x2b1d1d, sole: 0x2b1d1d };
export const MAX = { skin: 0xf3c9a2, hair: 0x8a5a2e, hairStyle: 'spiky', shirt: 0x7cc6ea, pants: 0x7cc6ea, star: 0xffd34d,
  shoes: 0xf4f4f4, sole: 0xf4f4f4, scale: 0.8 };

function addChar(S, name, look, parent) {
  const c = new Character(look); c.root.visible = false; (parent || S.scene).add(c.root); S.chars[name] = c; return c;
}
const near = (m, x, y, z, e = 0.05) => Math.abs(m.position.x - x) < e && Math.abs(m.position.y - y) < e && Math.abs(m.position.z - z) < e;

// ---------- street ----------
export function makeStreet5(night) {
  const S = SETS.makeStreet(night);
  const scene = S.scene;
  const her = S.houses.find((h) => h.row === 1 && h.i === 0);
  S.her = her;
  const g = her.g;
  const siding = 0xe7e1f4, roof = 0x7a4b3a, trim = 0xf6f3ec;

  // bay window that sits on her porch roof, in front of the upstairs-middle window
  const bay = new THREE.Group(); bay.position.set(0, 11.2, 0); g.add(bay); S.bay = bay;
  const W = 4.6, H = 4.4, Z0 = 0.45, Z1 = 3.4;
  const paper = canvasTex(128, 128, (c, w, h) => {
    c.fillStyle = '#e8c47a'; c.fillRect(0, 0, w, h); c.fillStyle = '#d6a95c'; for (let i = 0; i < 8; i++) c.fillRect(i * 16 + 6, 0, 4, h);
    c.fillStyle = '#b8683a'; for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) if ((i + j) % 2 === 0) { c.beginPath(); c.arc(i * 16 + 14, j * 16 + 8, 2.4, 0, 7); c.fill(); }
  });
  S.paperMat = new THREE.MeshStandardMaterial({ map: paper, emissive: new THREE.Color(0xffd9a0), emissiveMap: paper, emissiveIntensity: 0, roughness: 0.9 });
  const back = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.3, H - 0.3), S.paperMat); back.position.set(0, 0, Z0 + 0.02); bay.add(back);
  const inner = new THREE.MeshStandardMaterial({ color: 0xe8c47a, roughness: 0.9, emissive: new THREE.Color(0xffd9a0), emissiveIntensity: 0 });
  S.innerMat = inner;
  const ib = (w, h, d, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), inner); m.position.set(x, y, z); bay.add(m); return m; };
  ib(0.2, H, Z1 - Z0, -W / 2 + 0.1, 0, (Z0 + Z1) / 2); ib(0.2, H, Z1 - Z0, W / 2 - 0.1, 0, (Z0 + Z1) / 2);
  ib(W, 0.2, Z1 - Z0, 0, H / 2 - 0.1, (Z0 + Z1) / 2); ib(W, 0.2, Z1 - Z0, 0, -H / 2 + 0.1, (Z0 + Z1) / 2);
  box(bay, W + 0.6, 0.4, Z1 - Z0 + 0.7, roof, 0, H / 2 + 0.2, (Z0 + Z1) / 2 + 0.2, { r: 0.08 });
  // front face with a 3.4 x 3.4 opening
  const op = 1.7;
  box(bay, W, H / 2 - op, 0.25, siding, 0, -(op + (H / 2 - op) / 2), Z1, { r: 0.03 });
  box(bay, W, H / 2 - op, 0.25, siding, 0, op + (H / 2 - op) / 2, Z1, { r: 0.03 });
  for (const s of [-1, 1]) box(bay, W / 2 - op, H, 0.25, siding, s * (op + (W / 2 - op) / 2), 0, Z1, { r: 0.03 });
  for (const s of [-1, 1]) { box(bay, 3.8, 0.22, 0.2, trim, 0, s * 1.8, Z1 + 0.15, { r: 0.03 }); box(bay, 0.22, 3.8, 0.2, trim, s * 1.8, 0, Z1 + 0.15, { r: 0.03 }); }
  box(bay, 4.2, 0.22, 0.7, trim, 0, -1.95, Z1 + 0.3, { r: 0.04 });
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 3.4), new THREE.MeshStandardMaterial({ color: 0x9fc4e8, transparent: true,
    opacity: 0.1, roughness: 0.05, metalness: 0.3, depthWrite: false }));
  glass.position.set(0, 0, Z1 - 0.05); bay.add(glass);
  // curtains (open = 0, closed = 1)
  const cm = mat(0x8e2f3f, { roughness: 0.95 });
  S.bayCurt = [-1, 1].map((s) => { const m = new THREE.Mesh(rbox(1.3, 3.7, 0.15, 0.05), cm); m.position.set(s * 1.75, 0.1, Z1 - 0.35); m.userData.s = s; bay.add(m); return m; });
  S.setBayCurtains = (k) => S.bayCurt.forEach((m) => { m.position.x = m.userData.s * (1.75 - 0.9 * k); });
  // a little table lamp in the corner
  box(bay, 0.8, 1.2, 0.8, 0x6b4a33, 1.55, -1.6, 1.3, { r: 0.06 });
  S.shadeMat = new THREE.MeshStandardMaterial({ color: 0xfff1c2, emissive: new THREE.Color(0xffc070), emissiveIntensity: 0, roughness: 0.6 });
  const shade = new THREE.Mesh(geo('bayShade', () => new THREE.CylinderGeometry(0.42, 0.62, 0.7, 16)), S.shadeMat); shade.position.set(1.55, -0.55, 1.3); bay.add(shade);
  S.bayLight = new THREE.PointLight(0xffc27a, 0, 9, 1.5); S.bayLight.position.set(0.2, 1.9, 3.2); bay.add(S.bayLight);
  S.setBay = (on) => { S.bayLight.intensity = 3.2 * on; S.paperMat.emissiveIntensity = 0.32 * on; inner.emissiveIntensity = 0.18 * on; S.shadeMat.emissiveIntensity = 1.6 * on; };
  S.setBayDark = (k) => { S.paperMat.color.setScalar(1 - 0.8 * k); inner.color.setHex(0xe8c47a).multiplyScalar(1 - 0.8 * k); };
  S.setBay(0);
  S.ladyBay = addChar(S, 'ladyBay', LADY, bay);
  S.maxBay = addChar(S, 'maxBay', MAX, bay);

  // her front door: a warm hallway glow behind the slab and a spill light
  S.doorGlowMat = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: new THREE.Color(0xffc27a), emissiveIntensity: 0 });
  const dg = new THREE.Mesh(new THREE.PlaneGeometry(3.5, 6.4), S.doorGlowMat); dg.position.set(-2.6, 1.0 + 3.24, 0.39); g.add(dg);
  S.doorLight = new THREE.PointLight(0xffc27a, 0, 16, 1.5); S.doorLight.position.set(-2.6, 4.5, 2.2); g.add(S.doorLight);
  if (night) { S.herPorch = new THREE.PointLight(0xffb066, 30, 20, 1.6); S.herPorch.position.set(0, 6.4, 27.4); scene.add(S.herPorch); }

  // SOLD sign on her lawn (daytime)
  const sign = new THREE.Group(); sign.position.set(4.0, 0, 18.5); sign.rotation.y = Math.PI; scene.add(sign); S.sign = sign;
  box(sign, 0.25, 4.2, 0.25, 0xf6f3ec, -1.4, 2.1, 0, { r: 0.04 }); box(sign, 0.25, 4.2, 0.25, 0xf6f3ec, 1.4, 2.1, 0, { r: 0.04 });
  box(sign, 3.4, 0.2, 0.2, 0xf6f3ec, 0, 4.1, 0, { r: 0.04 });
  const st = canvasTex(256, 160, (c, w, h) => { c.fillStyle = '#d63a3a'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.fillRect(8, 8, w - 16, h - 16);
    c.fillStyle = '#d63a3a'; c.font = `900 78px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('SOLD', w / 2, h / 2 + 4); });
  const sb = new THREE.Mesh(rbox(3.0, 1.9, 0.12, 0.04), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.6 }));
  sb.position.set(0, 3.0, 0); sign.add(sb);
  for (const s of [1, -1]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(2.9, 1.8), new THREE.MeshStandardMaterial({ map: st, roughness: 0.6 })); p.position.set(0, 3.0, s * 0.07); if (s < 0) p.rotation.y = Math.PI; sign.add(p); }
  sign.visible = false;

  // our upstairs window, seen from inside: hide the hero window unit and build an inner wall with a hole
  const hg = S.hero.g;
  S.heroWin = hg.children.filter((m) => m.isMesh && Math.abs(m.position.x + 8) < 2.4 && Math.abs(m.position.y - 11.2) < 2.4 && m.position.z > 0);
  S.setInside = (on) => { S.heroWin.forEach((m) => { m.visible = !on; }); S.ourWin.visible = on; };
  const ow = new THREE.Group(); ow.position.set(-8, 11.2, -30.7); scene.add(ow); S.ourWin = ow;
  const wallC = 0xc7b6e0;
  box(ow, 5.6, 11, 0.3, wallC, -(1.7 + 2.8), 0, 0, { r: 0.02 }); box(ow, 5.6, 11, 0.3, wallC, 1.7 + 2.8, 0, 0, { r: 0.02 });
  box(ow, 3.4, 3.8, 0.3, wallC, 0, 1.7 + 1.9, 0, { r: 0.02 }); box(ow, 3.4, 3.8, 0.3, wallC, 0, -1.7 - 1.9, 0, { r: 0.02 });
  for (const s of [-1, 1]) { box(ow, 4.0, 0.25, 0.3, trim, 0, s * 1.8, -0.25, { r: 0.03 }); box(ow, 0.25, 4.0, 0.3, trim, s * 1.8, 0, -0.25, { r: 0.03 }); }
  box(ow, 4.4, 0.25, 1.0, trim, 0, -1.95, -0.6, { r: 0.04 });
  S.ourCurt = [-1, 1].map((s) => { const m = new THREE.Mesh(rbox(1.5, 5.2, 0.3, 0.08), mat(0xe8738f, { roughness: 0.95 })); m.position.set(s * 2.55, 0.3, -0.6); ow.add(m); return m; });
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(16, 10), mat(0x8a5a3a, { roughness: 0.7 })); fl.rotation.x = -Math.PI / 2; fl.position.set(-8, 7.2, -35.5); scene.add(fl);
  S.roomLight = new THREE.PointLight(0x9fb2ff, 5, 14, 1.4); S.roomLight.position.set(-8.5, 13.5, -33.5); scene.add(S.roomLight);
  S.setInside(false);
  S.fill = new THREE.PointLight(0xa9c0ff, 0, 14, 1.5); scene.add(S.fill);
  S.girlWin = addChar(S, 'girlWin', LOOKS.girl);
  S.maxWin = addChar(S, 'maxWin', MAX);
  S.lady = addChar(S, 'lady', LADY);
  return S;
}

// ---------- the view across the street, painted for the bedroom window ----------
const viewCache = new Map();
function drawView(state) {
  return canvasTex(512, 512, (c, W, H) => {
    const sky = c.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#060b26'); sky.addColorStop(1, '#1b2b66');
    c.fillStyle = sky; c.fillRect(0, 0, W, H);
    c.fillStyle = 'rgba(255,255,255,0.8)'; for (let i = 0; i < 40; i++) { const x = (i * 97) % W, y = (i * 53) % 200; c.fillRect(x, y, 2, 2); }
    // neighbours on either side
    c.fillStyle = '#1d2244'; c.fillRect(-40, 250, 120, 210); c.fillRect(W - 80, 240, 140, 220);
    c.fillStyle = '#ffbf66'; c.fillRect(20, 300, 30, 30);
    // her house
    c.fillStyle = '#3c3858'; c.fillRect(120, 230, 272, 250);
    c.fillStyle = '#2a1d22'; c.beginPath(); c.moveTo(100, 232); c.lineTo(256, 150); c.lineTo(412, 232); c.fill();
    c.fillStyle = '#1a2040'; c.fillRect(140, 268, 46, 46); c.fillRect(326, 268, 46, 46); c.fillRect(140, 380, 52, 52); c.fillRect(320, 380, 52, 52);
    // porch + lamp + door
    c.fillStyle = '#2d2633'; c.fillRect(170, 360, 172, 12);
    c.fillStyle = '#ffd08a'; c.beginPath(); c.arc(256, 386, 5, 0, 7); c.fill();
    c.fillStyle = state === 'open' ? '#ffcf86' : '#5a2a2a'; c.fillRect(214, 392, 34, 70);
    // bay window
    const lit = state !== 'dark';
    c.fillStyle = '#4a4466'; c.fillRect(220, 268, 72, 76);
    c.fillStyle = lit ? '#ffcb78' : '#141a36'; c.fillRect(228, 276, 56, 58);
    if (lit) { const gl = c.createRadialGradient(256, 305, 4, 256, 305, 80); gl.addColorStop(0, 'rgba(255,200,120,0.45)'); gl.addColorStop(1, 'rgba(255,200,120,0)'); c.fillStyle = gl; c.fillRect(150, 220, 212, 170); }
    c.fillStyle = '#7a2434'; c.fillRect(228, 276, 9, 58); c.fillRect(275, 276, 9, 58);
    const who = state.startsWith('lady') ? 'lady' : state.startsWith('max') ? 'max' : null;
    if (who) {
      const up = state.endsWith('1');
      const body = who === 'lady' ? '#7a3b5c' : '#7cc6ea', hair = who === 'lady' ? '#bab5c8' : '#8a5a2e';
      const hy = who === 'lady' ? 292 : 300;
      c.fillStyle = body; c.fillRect(244, hy + 12, 24, 30);
      c.fillStyle = '#f0d4c0'; c.fillRect(249, hy - 2, 14, 14);
      c.fillStyle = hair; c.fillRect(248, hy - 5, 16, 5); if (who === 'lady') { c.beginPath(); c.arc(256, hy - 7, 4, 0, 7); c.fill(); }
      c.strokeStyle = body; c.lineWidth = 6; c.beginPath(); c.moveTo(266, hy + 16); c.lineTo(up ? 276 : 272, hy - 4); c.stroke();
      c.fillStyle = '#f0d4c0'; c.fillRect(up ? 273 : 269, hy - 10, 7, 7);
    }
    // street + lamp glow
    c.fillStyle = '#16203f'; c.fillRect(0, 470, W, 42);
    const lg = c.createRadialGradient(470, 420, 2, 470, 420, 60); lg.addColorStop(0, 'rgba(255,200,120,0.6)'); lg.addColorStop(1, 'rgba(255,200,120,0)');
    c.fillStyle = lg; c.fillRect(400, 360, 112, 120);
  });
}
function viewTex(state) { if (!viewCache.has(state)) viewCache.set(state, drawView(state)); return viewCache.get(state); }

// ---------- kids' bedroom ----------
export function makeKids() {
  const S = SETS.makeBedroom();
  const scene = S.scene;
  // find and tidy the stock window, curtains, moon and shelf
  scene.traverse((m) => {
    if (!m.isMesh) return;
    if (m.geometry.type === 'PlaneGeometry' && m.parent !== scene && Math.abs(m.parent.position.x - 7.5) < 0.01 && Math.abs(m.parent.position.y - 8) < 0.01) S.winGlass = m;
    if (m.geometry.type === 'CircleGeometry' && near(m, 8.6, 9.3, 0.45)) m.visible = false;
    if (m.position.y > 4 && m.position.y < 5 && m.position.x > 6.5 && m.position.x < 12.5 && m.position.z < 1.5) m.visible = false;
    if (near(m, 4.6, 7.8, 0.5)) S.curtL = m;
    if (near(m, 10.4, 7.8, 0.5)) S.curtR = m;
  });
  S.viewMat = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: new THREE.Color(0xffffff), emissiveMap: viewTex('lady0'), emissiveIntensity: 0.9 });
  S.winGlass.material = S.viewMat;
  S.setView = (state, k = 0.9) => { const t = viewTex(state); if (S.viewMat.emissiveMap !== t) { S.viewMat.emissiveMap = t; S.viewMat.needsUpdate = true; } S.viewMat.emissiveIntensity = k; };
  S.setCurtains = (k) => {   // 0 = open, 1 = closed
    S.curtL.position.x = 4.6 + (6.28 - 4.6) * k; S.curtL.scale.x = 1 + 0.82 * k;
    S.curtR.position.x = 10.4 + (8.72 - 10.4) * k; S.curtR.scale.x = 1 + 0.82 * k;
  };
  // window seat
  box(scene, 5.2, 2.6, 2.8, 0xf6f3ec, 7.5, 1.3, 1.4, { r: 0.08 });
  box(scene, 5.0, 0.4, 2.6, 0x7cc6ea, 7.5, 2.8, 1.45, { r: 0.15 });
  // Mom's note by the window
  const note = canvasTex(256, 256, (c, w, h) => {
    c.fillStyle = '#ffe66b'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(0,0,0,0.08)'; c.fillRect(0, 0, w, 26);
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillStyle = '#d42a2a'; c.font = `900 58px ${FONT}`; c.fillText('NEVER', w / 2, 82);
    c.fillStyle = '#1d1d1d'; c.font = `900 40px ${FONT}`; c.fillText('WAVE BACK!', w / 2, 140);
    c.fillStyle = '#3a3a3a'; c.font = `700 26px ${FONT}`; c.fillText('- Mom', w / 2 + 40, 205);
    c.fillStyle = '#e8738f'; c.beginPath(); const hx = 84, hy = 205; c.arc(hx - 8, hy - 4, 9, 0, 7); c.arc(hx + 8, hy - 4, 9, 0, 7); c.fill();
    c.beginPath(); c.moveTo(hx - 17, hy); c.lineTo(hx, hy + 18); c.lineTo(hx + 17, hy); c.fill();
  });
  S.note = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.7), new THREE.MeshStandardMaterial({ map: note, roughness: 0.8 }));
  S.note.position.set(2.75, 7.6, 0.03); S.note.rotation.z = 0.06; scene.add(S.note);
  // Max's bed along the right wall
  const starTex = canvasTex(128, 128, (c, w, h) => { c.fillStyle = '#3e9a5c'; c.fillRect(0, 0, w, h); c.fillStyle = '#ffd34d';
    for (let i = 0; i < 6; i++) { const x = (i * 47) % w + 10, y = (i * 71) % h + 10; c.beginPath(); for (let k = 0; k < 10; k++) { const a = k * Math.PI / 5 - Math.PI / 2, r = k % 2 ? 5 : 11; c.lineTo(x + r * Math.cos(a), y + r * Math.sin(a)); } c.fill(); } });
  const bm = new THREE.MeshStandardMaterial({ map: starTex, roughness: 0.9 });
  box(scene, 0.6, 4.4, 5.8, 0x6b4a33, 12.6, 2.2, 12.5, { r: 0.12 });
  box(scene, 0.5, 2.6, 5.8, 0x6b4a33, 4.3, 1.3, 12.5, { r: 0.1 });
  box(scene, 8.2, 1.1, 5.4, 0x6b4a33, 8.4, 0.55, 12.5, { r: 0.1 });
  box(scene, 7.8, 0.9, 5.0, 0xf4f1ea, 8.4, 1.55, 12.5, { r: 0.18 });
  box(scene, 1.5, 0.6, 3.2, 0xffffff, 11.4, 2.3, 12.5, { r: 0.25 });
  S.maxBlanket = new THREE.Mesh(rbox(5.6, 0.7, 5.3, 0.25), bm); S.maxBlanket.position.set(7.3, 2.15, 12.5); scene.add(S.maxBlanket);
  S.lump = new THREE.Mesh(rbox(5.4, 2.0, 4.8, 0.8), bm); S.lump.position.set(7.8, 2.6, 12.5); S.lump.visible = false; scene.add(S.lump);
  S.maxBlanket.castShadow = S.lump.castShadow = true; S.maxBlanket.receiveShadow = S.lump.receiveShadow = true;
  // window light + a fill
  S.winLight = new THREE.PointLight(0x8aa6ff, 7, 16, 1.5); S.winLight.position.set(7.5, 7.5, 3.0); scene.add(S.winLight);
  S.fill = new THREE.PointLight(0xc8d4ff, 0, 14, 1.5); scene.add(S.fill);
  addChar(S, 'max', MAX); addChar(S, 'lady', LADY); addChar(S, 'mom', LOOKS.mom);
  return S;
}

// ---------- front hall at night ----------
export function makeHall5() {
  const S = SETS.makeHall();
  const scene = S.scene;
  S.ceil.intensity = 0; S.lamp.light.intensity = 0; S.lamp.shade.material.emissiveIntensity = 0;
  S.amb.intensity = 0.5; S.moon.intensity = 0.75;
  const slab = S.red.slab;
  // frosted door window, with and without her silhouette behind it
  const frost = (who) => canvasTex(256, 160, (c, w, h) => {
    const gr = c.createRadialGradient(w / 2, h * 0.7, 10, w / 2, h * 0.6, w * 0.7); gr.addColorStop(0, '#ffd9a0'); gr.addColorStop(1, '#6a5a6a');
    c.fillStyle = gr; c.fillRect(0, 0, w, h);
    if (who) {
      c.fillStyle = 'rgba(20,12,18,0.92)'; c.beginPath(); c.ellipse(w / 2, h * 0.5, 34, 40, 0, 0, 7); c.fill();
      c.beginPath(); c.arc(w / 2, h * 0.5 - 44, 14, 0, 7); c.fill();
      c.fillRect(w / 2 - 70, h * 0.5 + 34, 140, 60);
      c.fillStyle = '#c8fbff'; c.beginPath(); c.arc(w / 2 - 12, h * 0.5, 5, 0, 7); c.arc(w / 2 + 12, h * 0.5, 5, 0, 7); c.fill();
    }
    c.fillStyle = 'rgba(255,255,255,0.08)'; for (let i = 0; i < 300; i++) c.fillRect((i * 37) % w, (i * 61) % h, 2, 2);
  });
  S.frostA = frost(false); S.frostB = frost(true);
  slab.traverse((m) => { if (m.isMesh && near(m, 0, 4.9, 0.18)) S.doorWin = m; });
  S.doorWinMat = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: new THREE.Color(0xffffff), emissiveMap: S.frostA, emissiveIntensity: 0.55, roughness: 0.3 });
  S.doorWin.material = S.doorWinMat;
  S.setDoorWin = (who, k = 0.55) => { const t = who ? S.frostB : S.frostA; if (S.doorWinMat.emissiveMap !== t) { S.doorWinMat.emissiveMap = t; S.doorWinMat.needsUpdate = true; } S.doorWinMat.emissiveIntensity = k; };
  // thumb-turn deadbolt
  box(slab, 0.5, 0.75, 0.06, 0xe8b830, 1.32, 4.15, 0.18, { r: 0.05, matOpts: { metalness: 0.8, roughness: 0.3 } });
  S.bolt = new THREE.Group(); S.bolt.position.set(1.32, 4.15, 0.26); slab.add(S.bolt);
  box(S.bolt, 0.16, 0.5, 0.18, 0xe8b830, 0, 0, 0.06, { r: 0.05, matOpts: { metalness: 0.8, roughness: 0.25 } });
  // light under the door + two shadows of feet
  S.gapMat = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: new THREE.Color(0xffc27a), emissiveIntensity: 0 });
  const gap = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 0.9), S.gapMat); gap.rotation.x = -Math.PI / 2; gap.position.set(-4.5, 0.035, 0.95); scene.add(gap);
  S.feet = [-0.6, 0.6].map((dx) => { const f = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.7), new THREE.MeshBasicMaterial({ color: 0x050307 }));
    f.rotation.x = -Math.PI / 2; f.position.set(-4.5 + dx, 0.04, 0.85); f.visible = false; scene.add(f); return f; });
  S.gapLight = new THREE.PointLight(0xffc27a, 0, 5, 1.6); S.gapLight.position.set(-4.5, 0.4, 1.4); scene.add(S.gapLight);
  S.doorFill = new THREE.PointLight(0xa9c0ff, 0, 14, 1.5); scene.add(S.doorFill);
  addChar(S, 'max', MAX);
  return S;
}

// ---------- kitchen, morning ----------
export function makeKitchen5() {
  const S = SETS.makeKitchen();
  addChar(S, 'max', MAX);
  // a coffee mug for Mom
  S.mug = new THREE.Group(); S.scene.add(S.mug);
  const cup = new THREE.Mesh(geo('mug', () => new THREE.CylinderGeometry(0.32, 0.3, 0.7, 18)), mat(0xd94a3d, { roughness: 0.4 })); S.mug.add(cup);
  const handle = new THREE.Mesh(geo('mugH', () => new THREE.TorusGeometry(0.2, 0.06, 8, 16)), mat(0xd94a3d, { roughness: 0.4 })); handle.position.x = 0.36; S.mug.add(handle);
  return S;
}
