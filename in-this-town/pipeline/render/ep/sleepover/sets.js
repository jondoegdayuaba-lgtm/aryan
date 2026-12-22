// Sets for "The Fourth Sleeping Bag": the living room on a sleepover night (couch, TV, wall clock, three sleeping
// bags on the rug and, after midnight, a fourth one in front of the TV) and the kitchen the next morning.
import * as THREE from 'three';
import { box, mat, geo, canvasTex, noise1, lerp } from '/src/lib.js';
import { Character, LOOKS } from '/src/char.js';
import * as SETS from '/src/sets.js';

const FONT = 'Montserrat, Arial Black, sans-serif';
export const GIRL = { ...LOOKS.girl };
export const LILY = { skin: 0xf3d0b0, hair: 0xd8692a, hairStyle: 'long', shirt: 0x9b6fe0, pants: 0x3e3a5c, shoes: 0xf4f4f4, sole: 0x9b6fe0, scale: 0.95 };
export const JAY = { ...LOOKS.neighborA, shirt: 0x3b82c4, scale: 0.97 };
export const MOM = { ...LOOKS.mom };
// the fourth one: grey-pale skin, black bob, a hoodie the colour of its sleeping bag
export const FOURTH = { skin: 0xc3c9d0, hair: 0x15151a, hairStyle: 'bob', shirt: 0x3d4f3a, pants: 0x262b26, hoodie: true,
  shoes: 0x262626, sole: 0x262626, scale: 0.96 };

export const COUCH = [0, 8.4];                                   // couch centre (x, z); it faces +z, the TV
export const BAGS = { girl: [-4.6, 11.4], lily: [0, 11.4], jay: [4.6, 11.4] };   // pillow centre (x, z); bags run to +z
export const BAG_COL = { girl: 0x7a5ad6, lily: 0x2fa39a, jay: 0xe0702a };
export const BAG_LEN = 4.6, BAG_W = 4.2, BAG_H = 1.6;
export const HIP_Y = 0.95;                                       // hip height of a kid lying in a bag
export const FOURTH_BAG = { x0: -3.4, z: 20.4, len: 7.2 };       // hood end at x0, runs toward +x
export const TVP = [0, 5.65, 24.44];
export const CLOCKP = [0, 10.7, 25.8];
export const LAMP = [8.4, COUCH[1]];                             // side-table lamp (x, z)

function addChar(S, name, look) {
  const c = new Character(look); c.root.visible = false; S.scene.add(c.root); S.chars[name] = c; return c;
}

function plaidTex(a = '#c8323c', b = '#f3e6cc') {
  return canvasTex(128, 128, (g, W, H) => {
    g.fillStyle = b; g.fillRect(0, 0, W, H);
    g.fillStyle = a; g.globalAlpha = 0.55;
    for (let i = 0; i < W; i += 32) { g.fillRect(i, 0, 12, H); g.fillRect(0, i, W, 12); }
    g.globalAlpha = 0.25; g.fillStyle = '#1a1a1a'; for (let i = 16; i < W; i += 32) { g.fillRect(i, 0, 3, H); g.fillRect(0, i, W, 3); }
  }, { repeat: [2, 1] });
}

function clockTex() {
  return canvasTex(256, 256, (g, W) => {
    g.fillStyle = '#f6efdc'; g.beginPath(); g.arc(W / 2, W / 2, W / 2 - 2, 0, 7); g.fill();
    g.fillStyle = '#2a2420'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `900 30px ${FONT}`;
    for (let i = 1; i <= 12; i++) { const a = (i / 12) * Math.PI * 2; g.fillText(String(i), W / 2 + Math.sin(a) * 96, W / 2 - Math.cos(a) * 96); }
    for (let i = 0; i < 60; i++) { const a = (i / 60) * Math.PI * 2, r0 = i % 5 ? 116 : 110; g.fillRect(W / 2 + Math.sin(a) * r0 - 1.5, W / 2 - Math.cos(a) * r0 - 1.5, 3, 3); }
  });
}

const tvCache = new Map();
function tvTex(kind) {
  if (tvCache.has(kind)) return tvCache.get(kind);
  const t = canvasTex(640, 384, (g, W, H) => {
    g.textAlign = 'center'; g.textBaseline = 'middle';
    if (kind === 'movie') {
      // a cartoon on TV: sky, hills, a big smiling sun
      const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#4fb4ff'); gr.addColorStop(1, '#bfe8ff');
      g.fillStyle = gr; g.fillRect(0, 0, W, H);
      g.fillStyle = '#5cc85a'; g.beginPath(); g.ellipse(160, H + 40, 300, 170, 0, 0, 7); g.fill();
      g.fillStyle = '#3fae4a'; g.beginPath(); g.ellipse(520, H + 60, 280, 190, 0, 0, 7); g.fill();
      g.fillStyle = '#ffd34d'; g.beginPath(); g.arc(470, 110, 62, 0, 7); g.fill();
      g.fillStyle = '#2a2420'; g.fillRect(448, 96, 10, 14); g.fillRect(482, 96, 10, 14);
      g.lineWidth = 7; g.strokeStyle = '#2a2420'; g.beginPath(); g.arc(470, 118, 26, 0.3, Math.PI - 0.3); g.stroke();
      g.fillStyle = '#ffffff'; for (const [x, y, s] of [[120, 80, 1], [260, 60, 0.8]]) { g.beginPath(); g.arc(x, y, 30 * s, 0, 7); g.arc(x + 34 * s, y - 10 * s, 36 * s, 0, 7); g.arc(x + 70 * s, y, 28 * s, 0, 7); g.fill(); }
    } else if (kind === 'blue') {
      const gr = g.createRadialGradient(W / 2, H / 2, 20, W / 2, H / 2, W * 0.7); gr.addColorStop(0, '#2346c8'); gr.addColorStop(1, '#0a1a6a');
      g.fillStyle = gr; g.fillRect(0, 0, W, H);
      g.font = `900 44px ${FONT}`; g.fillStyle = 'rgba(255,255,255,0.85)'; g.fillText('NO SIGNAL', W / 2, H / 2);
      g.fillStyle = 'rgba(0,0,0,0.18)'; for (let y = 0; y < H; y += 6) g.fillRect(0, y, W, 2);
    } else {
      g.fillStyle = '#050608'; g.fillRect(0, 0, W, H);
      const gr = g.createLinearGradient(0, 0, W, H); gr.addColorStop(0, 'rgba(255,255,255,0.06)'); gr.addColorStop(0.5, 'rgba(255,255,255,0)');
      g.fillStyle = gr; g.fillRect(0, 0, W, H);
    }
  });
  tvCache.set(kind, t);
  return t;
}

// A sleeping bag lying on the floor. Origin: middle of its head edge, on the floor; it runs toward local +z.
function makeBag(col, len = BAG_LEN, { hood = false, lining = null } = {}) {
  const g = new THREE.Group();
  const shell = new THREE.Group(); g.add(shell);
  box(shell, BAG_W, BAG_H, len, col, 0, BAG_H / 2, len / 2, { r: 0.6 });
  box(shell, 0.1, 0.14, len - 0.9, 0xe2e6ec, BAG_W / 2 + 0.02, BAG_H * 0.55, len / 2 + 0.2, { r: 0.04, cast: false, matOpts: { metalness: 0.5, roughness: 0.35 } });   // zipper
  // quilted stitching across the top
  const dark = new THREE.Color(col).multiplyScalar(0.72).getHex();
  for (let z = 1.6; z < len - 0.3; z += 0.95) box(shell, BAG_W - 0.5, 0.06, 0.12, dark, 0, BAG_H + 0.005, z, { r: 0.02, cast: false });
  if (hood) {
    box(shell, BAG_W - 0.3, BAG_H * 1.08, 1.8, col, 0, BAG_H * 0.54, 0.75, { r: 0.75 });
  } else {
    // the lining folded back at the head end
    const lm = new THREE.MeshStandardMaterial({ map: lining || plaidTex(), roughness: 0.9 });
    box(shell, BAG_W - 0.15, 0.16, 1.2, 0, 0, BAG_H + 0.02, 0.62, { r: 0.07, material: lm });
  }
  return { g, shell };
}

export function makeSleepover() {
  const scene = new THREE.Scene();
  const S = { scene, chars: {} };
  scene.background = new THREE.Color(0x040508);
  SETS.room(scene, { w: 32, d: 26, h: 14, wall: 0xb9c7d9, wainscot: 0x5a4a6a });
  // wallpaper: little stars
  const wp = canvasTex(256, 256, (g, W, H) => { g.fillStyle = '#b9c7d9'; g.fillRect(0, 0, W, H); g.fillStyle = 'rgba(70,90,150,0.18)';
    for (let y = 16; y < H; y += 64) for (let x = 16; x < W; x += 64) { const ox = (y / 64) % 2 ? 32 : 0; g.save(); g.translate(x + ox, y); g.beginPath();
      for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283 - Math.PI / 2, r = i % 2 ? 4 : 10; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.fill(); g.restore(); } }, { repeat: [8, 3] });
  for (const [w, x, z, ry] of [[32, 0, 25.98, Math.PI], [26, -15.98, 13, Math.PI / 2], [26, 15.98, 13, -Math.PI / 2], [32, 0, 0.02, 0]]) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, 10.6), new THREE.MeshStandardMaterial({ map: wp, roughness: 0.9 }));
    m.position.set(x, 3.3 + 5.3, z); m.rotation.y = ry; m.receiveShadow = true; scene.add(m);
  }

  // ---------- lights ----------
  S.hemi = new THREE.HemisphereLight(0xfff1dc, 0x6a4a3a, 1.0); scene.add(S.hemi);
  S.key = new THREE.DirectionalLight(0xfff0d8, 0.6); S.key.position.set(10, 26, 4); S.key.target.position.set(0, 0, 15);
  S.key.castShadow = true; S.key.shadow.mapSize.set(1024, 1024); Object.assign(S.key.shadow.camera, { left: -20, right: 20, top: 20, bottom: -20 });
  S.key.shadow.bias = -0.0005; scene.add(S.key); scene.add(S.key.target);
  S.moon = new THREE.DirectionalLight(0x8fa8ff, 0); S.moon.position.set(-34, 20, 15); S.moon.target.position.set(2, 0, 15);
  S.moon.castShadow = true; S.moon.shadow.mapSize.set(1024, 1024); Object.assign(S.moon.shadow.camera, { left: -20, right: 20, top: 20, bottom: -20, far: 120 });
  S.moon.shadow.bias = -0.0005; scene.add(S.moon); scene.add(S.moon.target);
  S.tvL = new THREE.PointLight(0x4a6cff, 0, 30, 1.3); S.tvL.position.set(0, 5.2, 22.6); scene.add(S.tvL);
  S.fill = new THREE.PointLight(0xa8c0ff, 0, 18, 1.5); scene.add(S.fill);
  S.eyeL = new THREE.PointLight(0x9ff3ff, 0, 6, 1.6); scene.add(S.eyeL);

  // ---------- window (left wall) ----------
  S.skyMat = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: new THREE.Color(0x24345e), emissiveIntensity: 1.0 });
  const win = SETS.windowWall(scene, -15.85, 7.4, 16, 7, 5.6, Math.PI / 2, { color: 0x000000 });
  const glass = win.children.find((m) => m.geometry && m.geometry.type === 'PlaneGeometry'); glass.material = S.skyMat;
  S.moonDisc = new THREE.Mesh(new THREE.CircleGeometry(0.75, 24), new THREE.MeshBasicMaterial({ color: 0xf4f6ff }));
  S.moonDisc.position.set(-15.62, 8.8, 17.6); S.moonDisc.rotation.y = Math.PI / 2; scene.add(S.moonDisc);
  for (const dz of [-4.7, 4.7]) box(scene, 0.4, 9.6, 1.8, 0x3a4a7a, -15.55, 6.9, 16 + dz, { r: 0.2 });
  box(scene, 0.3, 0.3, 12.4, 0x5a3a22, -15.5, 11.9, 16, { r: 0.1 });

  // ---------- couch ----------
  const cc = 0x4a6a8a, cl = 0x5a7c9e;
  const [CX, CZ] = COUCH;
  box(scene, 11.6, 1.6, 3.9, cc, CX, 1.2, CZ, { r: 0.2 });
  for (const sx of [-3.6, 0, 3.6]) box(scene, 3.5, 0.75, 3.1, cl, CX + sx, 2.42, CZ + 0.3, { r: 0.25 });
  box(scene, 11.6, 3.6, 1.2, cc, CX, 3.3, CZ - 1.85, { r: 0.25 });
  for (const sx of [-3.6, 0, 3.6]) box(scene, 3.4, 2.3, 0.8, cl, CX + sx, 4.0, CZ - 1.05, { r: 0.3 });
  for (const sx of [-6.2, 6.2]) box(scene, 1.0, 2.9, 4.0, cc, CX + sx, 2.0, CZ, { r: 0.3 });
  box(scene, 2.2, 1.6, 0.6, 0xe8c34a, CX - 4.6, 3.4, CZ - 0.55, { r: 0.25 }).rotation.z = 0.2;
  box(scene, 2.0, 1.5, 0.6, 0xe8738f, CX + 4.7, 3.4, CZ - 0.55, { r: 0.25 }).rotation.z = -0.15;
  box(scene, 3.4, 0.25, 2.2, 0xe8d8b0, CX - 2, 5.15, CZ - 1.6, { r: 0.1 });

  // side tables + table lamp
  for (const sx of [-8.4, 8.4]) box(scene, 2.6, 2.8, 2.6, 0x6a4530, CX + sx, 1.4, CZ, { r: 0.08 });
  box(scene, 0.9, 0.5, 0.9, 0xd9c7a8, LAMP[0], 3.05, LAMP[1], { r: 0.1 });
  box(scene, 0.2, 1.6, 0.2, 0xd9c7a8, LAMP[0], 3.9, LAMP[1], { r: 0.05 });
  S.switchBtn = box(scene, 0.3, 0.22, 0.3, 0x8a6a4a, LAMP[0] + 0.15, 3.38, LAMP[1] + 0.48, { r: 0.05 });
  S.shadeMat = new THREE.MeshStandardMaterial({ color: 0xfff1d8, emissive: new THREE.Color(0xffc98a), emissiveIntensity: 1.6, side: THREE.DoubleSide, roughness: 0.6 });
  const shade = new THREE.Mesh(geo('tshade', () => new THREE.CylinderGeometry(0.7, 1.1, 1.3, 18, 1, true)), S.shadeMat); shade.position.set(LAMP[0], 5.1, LAMP[1]); scene.add(shade);
  S.lampL = new THREE.PointLight(0xffc98a, 30, 28, 1.5); S.lampL.position.set(LAMP[0], 5.0, LAMP[1] + 0.8); scene.add(S.lampL);
  const cup = (x, z, c) => { const m = new THREE.Mesh(geo('cupS', () => new THREE.CylinderGeometry(0.3, 0.24, 0.8, 14)), mat(c, { roughness: 0.4 })); m.position.set(x, 3.2, z); m.castShadow = true; scene.add(m); };
  cup(CX - 7.8, CZ + 0.7, 0xe8c34a); cup(CX - 9.0, CZ + 0.5, 0xd8dde6);

  // rug
  const rugT = canvasTex(256, 256, (g, W) => { g.fillStyle = '#3a4a8a'; g.beginPath(); g.arc(W / 2, W / 2, W / 2, 0, 7); g.fill();
    g.strokeStyle = '#e8c34a'; g.lineWidth = 8; for (const r of [110, 80, 40]) { g.beginPath(); g.arc(W / 2, W / 2, r, 0, 7); g.stroke(); } });
  const rug = new THREE.Mesh(new THREE.CircleGeometry(1, 48), new THREE.MeshStandardMaterial({ map: rugT, roughness: 1, transparent: true }));
  rug.rotation.x = -Math.PI / 2; rug.scale.set(9.5, 6.6, 1); rug.position.set(0, 0.03, 15.6); rug.receiveShadow = true; scene.add(rug);

  // TV stand + TV
  box(scene, 10.4, 3.2, 2.4, 0x5a3a28, 0, 1.6, 24.6, { r: 0.1 });
  for (const sx of [-2.6, 2.6]) { box(scene, 4.6, 2.4, 0.1, 0x6a4632, sx, 1.6, 23.38, { r: 0.04 }); box(scene, 0.8, 0.18, 0.2, 0xc9a24a, sx, 2.1, 23.32, { r: 0.05 }); }
  box(scene, 7.9, 4.75, 0.5, 0x111114, 0, TVP[1], 24.75, { r: 0.12 });
  box(scene, 2.2, 0.4, 1.2, 0x111114, 0, 3.4, 24.75, { r: 0.08 });
  S.tvMat = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: new THREE.Color(0xffffff), emissiveMap: tvTex('off'), emissiveIntensity: 1.0, roughness: 0.7 });
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(7.3, 4.3), S.tvMat); screen.rotation.y = Math.PI; screen.position.set(TVP[0], TVP[1], 24.48); scene.add(screen);
  // game console + controller
  box(scene, 2.0, 0.4, 1.4, 0xf2f2f2, -3.2, 3.42, 24.4, { r: 0.08 });
  box(scene, 1.0, 0.25, 0.6, 0x222228, 3.0, 3.34, 23.9, { r: 0.1 }).rotation.y = 0.4;

  // wall clock above the TV
  const clock = new THREE.Group(); clock.position.set(...CLOCKP); clock.rotation.y = Math.PI; scene.add(clock);
  const rim = new THREE.Mesh(geo('crimS', () => new THREE.TorusGeometry(1.35, 0.14, 10, 40)), mat(0x5a3a22, { roughness: 0.4 })); clock.add(rim);
  const face = new THREE.Mesh(new THREE.CircleGeometry(1.32, 40), new THREE.MeshStandardMaterial({ map: clockTex(), roughness: 0.7 })); face.position.z = -0.02; clock.add(face);
  const hand = (len, w, c, z) => { const p = new THREE.Group(); p.position.z = z; clock.add(p); box(p, w, len, 0.04, c, 0, len / 2 - 0.12, 0, { r: 0.015, cast: false }); return p; };
  S.hourH = hand(0.75, 0.12, 0x1c1a24, 0.04); S.minH = hand(1.08, 0.08, 0x1c1a24, 0.07); S.secH = hand(1.15, 0.035, 0xd8323c, 0.1);
  S.setClock = (h, m, s) => { S.secH.rotation.z = -(s / 60) * Math.PI * 2; S.minH.rotation.z = -((m + s / 60) / 60) * Math.PI * 2; S.hourH.rotation.z = -(((h % 12) + m / 60) / 12) * Math.PI * 2; };
  S.clock = clock;

  // floor lamp (off), plant, bookshelf, pictures
  box(scene, 1.4, 0.3, 1.4, 0x2a2420, -12.6, 0.15, 23.4, { r: 0.1 }); box(scene, 0.22, 8.2, 0.22, 0x2a2420, -12.6, 4.2, 23.4, { r: 0.05 });
  const fshade = new THREE.Mesh(geo('fshade', () => new THREE.CylinderGeometry(1.0, 1.6, 1.8, 18, 1, true)), mat(0xe8dcc8, { side: THREE.DoubleSide })); fshade.position.set(-12.6, 8.9, 23.4); scene.add(fshade);
  const pot = new THREE.Mesh(geo('pot', () => new THREE.CylinderGeometry(1.0, 0.75, 1.6, 14)), mat(0xb0603a)); pot.position.set(12.6, 0.8, 23.4); scene.add(pot);
  for (let i = 0; i < 7; i++) { const l = new THREE.Mesh(geo('leaf', () => new THREE.SphereGeometry(1, 10, 8)), mat(0x3f8a4a, { roughness: 0.8 })); l.scale.set(0.5, 1.6, 0.25); l.position.set(12.6 + Math.cos(i * 0.9) * 0.8, 3.0 + (i % 3) * 0.5, 23.4 + Math.sin(i * 0.9) * 0.8); l.rotation.set(Math.sin(i) * 0.5, i * 0.9, Math.cos(i * 1.3) * 0.5); scene.add(l); }
  const shelf = new THREE.Group(); shelf.position.set(15.2, 0, 13); shelf.rotation.y = -Math.PI / 2; scene.add(shelf);
  box(shelf, 6.4, 8.6, 1.6, 0x5a3a28, 0, 4.3, 0, { r: 0.08 });
  for (let r = 0; r < 4; r++) for (let i = 0; i < 9; i++) { const h = 1.2 + ((i * 7 + r) % 4) * 0.18; box(shelf, 0.5, h, 1.1, [0xd8483f, 0x3a6a8a, 0xe8c34a, 0x4f9a5a, 0x7a3b5c][(i + r) % 5], -2.6 + i * 0.62, 0.7 + r * 2.0 + h / 2, -0.15, { r: 0.04, cast: false }); }
  const pic = (x, y, z, ry, w, h, c) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; scene.add(g); box(g, w + 0.35, h + 0.35, 0.15, 0x8a6a3a, 0, 0, 0, { r: 0.05 }); box(g, w, h, 0.05, c, 0, 0, 0.08, { r: 0.02, cast: false }); };
  pic(-15.8, 8.0, 6.5, Math.PI / 2, 2.4, 3.0, 0x6a8ab0); pic(-5, 8.6, 0.12, 0, 3.2, 2.4, 0x7aa07a); pic(5, 8.6, 0.12, 0, 2.2, 2.8, 0xa08a6a);
  pic(-8.5, 8.4, 25.85, Math.PI, 2.6, 2.0, 0xc0a0b0); pic(8.5, 8.4, 25.85, Math.PI, 2.0, 2.6, 0x8ab0a0);

  // ---------- the sleeping bags ----------
  S.bags = {};
  for (const [k, [x, z]] of Object.entries(BAGS)) {
    const b = makeBag(BAG_COL[k]); b.g.position.set(x, 0, z + 0.7); scene.add(b.g);
    const pil = box(scene, 2.7, 0.45, 1.5, 0xf4f1ea, x, 0.24, z, { r: 0.22 });
    S.bags[k] = { ...b, pil };
  }
  // popcorn bowl between the girl and Lily, a flashlight, a stray pillow
  const bowl = new THREE.Mesh(geo('bowl', () => new THREE.SphereGeometry(0.8, 18, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2)), mat(0xd8483f, { side: THREE.DoubleSide }));
  bowl.position.set(-2.3, 0.82, 12.9); scene.add(bowl); S.bowl = bowl;
  for (let i = 0; i < 14; i++) { const p = new THREE.Mesh(geo('pop', () => new THREE.SphereGeometry(0.16, 8, 6)), mat(i % 3 ? 0xfff4d6 : 0xf2d27a)); p.position.set(-2.3 + Math.cos(i * 2.4) * 0.45 * ((i % 3) / 2 + 0.4), 0.66 + (i % 4) * 0.07, 12.9 + Math.sin(i * 2.4) * 0.45 * ((i % 3) / 2 + 0.4)); scene.add(p); }
  const fl = new THREE.Group(); fl.position.set(6.9, 0.3, 14.6); fl.rotation.y = 0.7; scene.add(fl);
  box(fl, 0.5, 0.5, 1.6, 0x2d6fd0, 0, 0, 0, { r: 0.2 }); box(fl, 0.62, 0.62, 0.3, 0x2a2a2a, 0, 0, 0.9, { r: 0.1 });

  // the fourth: zipped all the way up, over its head. Hood at x0, runs toward +x.
  const F = makeBag(0x55705a, FOURTH_BAG.len, { hood: true });
  F.g.position.set(FOURTH_BAG.x0, 0, FOURTH_BAG.z); F.g.rotation.y = Math.PI / 2; scene.add(F.g);
  S.fourth = F;
  // zipper pull at the top of the hood, on the side facing the kids (local +x = world -z)
  const pull = new THREE.Group(); pull.position.set(BAG_W / 2 - 0.05, BAG_H * 0.95, 0.9); F.shell.add(pull);
  box(pull, 0.1, 0.45, 0.22, 0xd0d4da, 0, -0.22, 0, { r: 0.04, matOpts: { metalness: 0.6, roughness: 0.3 } });
  // the opening: a dark slit near the hood that widens, two eyes inside it
  S.slit = new THREE.Group(); S.slit.position.set(BAG_W / 2 - 0.02, BAG_H * 0.72, 0.85); F.shell.add(S.slit);
  box(S.slit, 0.12, 0.5, 1.3, 0x020203, 0, 0, 0, { r: 0.08, matOpts: { roughness: 1 } });
  S.eyeMat = new THREE.MeshStandardMaterial({ color: 0x0a0a0a, emissive: new THREE.Color(0x9ff3ff), emissiveIntensity: 0 });
  S.eyes = new THREE.Group(); S.slit.add(S.eyes);
  for (const dz of [-0.28, 0.28]) { const e = new THREE.Mesh(geo('eyeS', () => new THREE.SphereGeometry(0.075, 12, 8)), S.eyeMat); e.position.set(0.07, 0.02, dz); e.scale.set(0.5, 1.15, 1); S.eyes.add(e); }
  // k: how far it is unzipped (0..1); glow: eye brightness
  S.peek = (k, glow = 0) => {
    S.slit.visible = k > 0.01; S.slit.scale.set(1, Math.max(0.05, k), Math.max(0.2, k));
    S.eyes.visible = k > 0.35; S.eyeMat.emissiveIntensity = glow;
    S.eyeL.intensity = glow * 1.6;
    const p = new THREE.Vector3(); S.slit.updateWorldMatrix(true, false); S.slit.localToWorld(p.set(0.6, 0, 0)); S.eyeL.position.copy(p);
  };
  // slow breathing: the shell swells and settles
  S.breathe = (T, amp = 0.05, rate = 0.42) => {
    const b = Math.sin(T * rate * Math.PI * 2);
    F.shell.scale.set(1 + amp * 0.35 * b, 1 + amp * b, 1);
  };

  // ---------- people ----------
  S.girl = addChar(S, 'girl', GIRL);
  S.lily = addChar(S, 'lily', LILY);
  S.jay = addChar(S, 'jay', JAY);
  S.mom = addChar(S, 'mom', MOM);
  // a kid in a bag. lie: 1 = lying on the pillow, 0 = sitting up
  S.inBag = (c, key, { lie = 1, face = 'sleep', glow = 0, head = [0, 0, 0], armL = null, armR = null, twist = 0 } = {}) => {
    const sc = c.o.scale || 1; const [x, pz] = BAGS[key];
    c.root.visible = true; c.at(x, HIP_Y - 1.85 * sc, pz + 2.64 * sc, 0);
    c.pose({ sit: true, lean: -Math.PI / 2 * lie, twist, head, armL: armL ?? [lerp(-0.7, 0, lie), 0, 0.12], armR: armR ?? [lerp(-0.7, 0, lie), 0, -0.12] });
    c.shL.visible = c.shR.visible = lie < 0.55;
    c.setFace(face, glow);
    return c;
  };

  // ---------- TV + light modes ----------
  const TVC = { movie: [0x9fd0ff, 10], blue: [0x3a5cff, 22], off: [0x000000, 0] };
  S.setTV = (kind, k = 1) => {
    const t = tvTex(kind); if (S.tvMat.emissiveMap !== t) { S.tvMat.emissiveMap = t; S.tvMat.needsUpdate = true; }
    S.tvMat.emissiveIntensity = kind === 'off' ? 1 : 1.1 * k;
    S.tvL.color.set(TVC[kind][0]); S.tvL.intensity = TVC[kind][1] * k;
  };
  const MODES = {
    evening: { sky: 0xfff1dc, gnd: 0x6a4a3a, hemi: 0.75, key: 0.45, lamp: 34, moon: 0, win: [0x24345e, 1.0], tv: 'movie' },
    night: { sky: 0x2a3466, gnd: 0x07060c, hemi: 0.2, key: 0, lamp: 0, moon: 1.0, win: [0x1a2550, 1.0], tv: 'blue' },
    morning: { sky: 0xf4f8ff, gnd: 0x8a7a64, hemi: 1.3, key: 0.4, lamp: 0, moon: 2.8, win: [0xd8f1ff, 1.1], tv: 'off' },
  };
  S.setMode = (m, { lamp = null } = {}) => {
    const o = MODES[m]; S.mode = m;
    S.hemi.color.set(o.sky); S.hemi.groundColor.set(o.gnd); S.hemi.intensity = o.hemi;
    S.key.intensity = o.key; S.moon.intensity = o.moon; S.moon.color.set(m === 'morning' ? 0xfff4e0 : 0x8fa8ff);
    const l = lamp ?? o.lamp; S.lampL.intensity = l; S.shadeMat.emissiveIntensity = l > 0 ? 1.6 * Math.min(1, l / 30) : 0.04;
    S.skyMat.emissive.set(o.win[0]); S.skyMat.emissiveIntensity = o.win[1]; S.moonDisc.visible = m !== 'morning';
    S.setTV(o.tv);
  };

  S.reset = (mode, T, { fourth = false } = {}) => {
    for (const c of Object.values(S.chars)) { c.root.visible = false; c.root.rotation.set(0, 0, 0); c.setFace('neutral'); c.pose({}); c.shL.visible = c.shR.visible = true; }
    S.setMode(mode); S.fill.intensity = 0; S.setClock(9, 30, 0);
    S.fourth.g.visible = fourth; S.peek(0, 0); S.breathe(T, 0);
    for (const b of Object.values(S.bags)) b.shell.scale.set(1, 1, 1);
  };
  S.reset('evening', 0);
  return S;
}

// The kitchen the next morning: table with four plates of pancakes, four chairs.
export const KTABLE = [0, 12];                   // table centre (x, z); top at y 4.25
export const KSEATS = { lily: [-2.5, 16.0, Math.PI], fourth: [2.5, 16.0, Math.PI], girl: [-2.5, 8.0, 0], jay: [2.5, 8.0, 0] };
export const KSEAT_Y = 2.8;
export function makeBreakfast() {
  const scene = new THREE.Scene();
  const S = { scene, chars: {} };
  scene.background = new THREE.Color(0xe9f4ff);
  SETS.room(scene, { w: 30, d: 24, h: 14, wall: 0xf2e2b8, wainscot: 0xffffff });
  S.hemi = new THREE.HemisphereLight(0xf4fbff, 0x9a7a5a, 1.35); scene.add(S.hemi);
  S.sun = new THREE.DirectionalLight(0xfff0d0, 2.4); S.sun.position.set(-16, 22, 20); S.sun.target.position.set(0, 0, 10);
  S.sun.castShadow = true; S.sun.shadow.mapSize.set(1024, 1024); Object.assign(S.sun.shadow.camera, { left: -25, right: 25, top: 25, bottom: -25 });
  scene.add(S.sun); scene.add(S.sun.target);
  S.fill = new THREE.PointLight(0xffe8d0, 0, 16, 1.5); scene.add(S.fill);
  S.eyeL = new THREE.PointLight(0x9ff3ff, 0, 5, 1.6); scene.add(S.eyeL);
  // counters + cabinets on the back wall (z ~ 22, behind the far side of the table), fridge
  const BZ = 22.2;
  box(scene, 22, 4, 3.4, 0xf6f3ec, -2, 2, BZ, { r: 0.08 });
  box(scene, 22.4, 0.5, 3.8, 0x8a8f99, -2, 4.25, BZ - 0.1, { r: 0.08, matOpts: { roughness: 0.35 } });
  for (let i = 0; i < 5; i++) {
    box(scene, 4, 3.2, 0.2, 0xffffff, -11 + i * 4.4, 2, BZ - 1.75, { r: 0.08 });
    box(scene, 0.8, 0.2, 0.2, 0x555555, -11 + i * 4.4, 3.1, BZ - 1.9, { r: 0.05 });
    box(scene, 4, 3.4, 2, 0xf6f3ec, -11 + i * 4.4, 10.5, BZ + 0.8, { r: 0.08 });
  }
  box(scene, 4.6, 11, 3.6, 0xe9eef5, 12, 5.5, BZ, { r: 0.3, matOpts: { roughness: 0.3 } });
  box(scene, 0.25, 3.5, 0.25, 0xb0b6c0, 10, 7.8, BZ - 1.9, { r: 0.05 });
  SETS.windowWall(scene, -2, 8.2, 23.8, 5.5, 3.6, Math.PI, { color: 0xbfe6ff, emissive: new THREE.Color(0xe6f6ff), emissiveIntensity: 1.1 });
  // stove with a pan
  box(scene, 3.2, 0.1, 2.6, 0x1e1e22, 6, 4.52, BZ - 0.2, { r: 0.04 });
  const pan = new THREE.Mesh(geo('pan', () => new THREE.CylinderGeometry(0.9, 0.8, 0.25, 22)), mat(0x2a2a2e, { roughness: 0.4, metalness: 0.4 })); pan.position.set(6, 4.7, BZ - 0.2); scene.add(pan);
  box(scene, 0.25, 0.15, 1.6, 0x2a2a2e, 6, 4.75, BZ - 1.6, { r: 0.05 });
  // table + chairs
  const [TX, TZ] = KTABLE;
  box(scene, 10.4, 0.5, 6.2, 0xa8714a, TX, 4.0, TZ, { r: 0.12 });
  for (const [lx, lz] of [[-4.6, -2.6], [4.6, -2.6], [-4.6, 2.6], [4.6, 2.6]]) box(scene, 0.5, 3.8, 0.5, 0x7a4f32, TX + lx, 1.9, TZ + lz, { r: 0.08 });
  S.chairs = {};
  for (const [k, [x, z, ry]] of Object.entries(KSEATS)) {
    const ch = new THREE.Group(); ch.position.set(x, 0, z); ch.rotation.y = ry; scene.add(ch);
    box(ch, 3.0, 0.4, 2.8, 0x7a4f32, 0, 2.6, 0, { r: 0.08 });
    box(ch, 3.0, 4.0, 0.4, 0x7a4f32, 0, 4.6, -1.3, { r: 0.08 });
    for (const [lx, lz] of [[-1.2, -1.1], [1.2, -1.1], [-1.2, 1.1], [1.2, 1.1]]) box(ch, 0.35, 2.6, 0.35, 0x7a4f32, lx, 1.3, lz, { r: 0.05 });
    S.chairs[k] = ch;
  }
  // plates of pancakes, one per seat
  S.plates = {};
  for (const [k, [x, z]] of Object.entries(KSEATS)) {
    const g = new THREE.Group(); g.position.set(x, 4.25, z > TZ ? TZ + 1.6 : TZ - 1.6); scene.add(g);
    const p = new THREE.Mesh(geo('plate', () => new THREE.CylinderGeometry(1.2, 1.0, 0.14, 28)), mat(0xffffff, { roughness: 0.3 })); p.position.y = 0.07; p.castShadow = true; g.add(p);
    for (let i = 0; i < 3; i++) { const c = new THREE.Mesh(geo('pancake', () => new THREE.CylinderGeometry(0.85, 0.85, 0.2, 24)), mat(0xd99a4e, { roughness: 0.7 })); c.position.y = 0.24 + i * 0.2; c.castShadow = true; g.add(c); }
    const sy = new THREE.Mesh(geo('syrupS', () => new THREE.CylinderGeometry(0.65, 0.7, 0.06, 24)), mat(0x8a3b12, { roughness: 0.2 })); sy.position.y = 0.66; g.add(sy);
    box(g, 0.4, 0.26, 0.4, 0xffe680, 0, 0.8, 0, { r: 0.06 });
    // fork + glass of milk
    box(g, 0.12, 0.06, 1.3, 0xc9ced6, 1.5, 0.04, 0, { r: 0.02, matOpts: { metalness: 0.6, roughness: 0.3 } });
    const gl = new THREE.Mesh(geo('milk', () => new THREE.CylinderGeometry(0.3, 0.26, 1.0, 16)), mat(0xf8f8f4, { roughness: 0.25 })); gl.position.set(-1.6, 0.5, 0); g.add(gl);
    S.plates[k] = g;
  }
  // a little vase of flowers in the middle
  const vase = new THREE.Mesh(geo('vaseK', () => new THREE.CylinderGeometry(0.3, 0.4, 0.9, 14)), mat(0x3a6a8a, { roughness: 0.3 })); vase.position.set(TX - 0.2, 4.7, TZ); scene.add(vase);
  for (let i = 0; i < 4; i++) { const f = new THREE.Mesh(geo('flwK', () => new THREE.SphereGeometry(0.2, 10, 8)), mat([0xf26d9c, 0xffffff, 0xf7c948][i % 3])); f.position.set(TX - 0.2 + Math.sin(i * 1.6) * 0.25, 5.35 + (i % 2) * 0.2, TZ + Math.cos(i * 1.6) * 0.25); scene.add(f); }

  // people
  S.girl = addChar(S, 'girl', GIRL);
  S.lily = addChar(S, 'lily', LILY);
  S.jay = addChar(S, 'jay', JAY);
  S.four = addChar(S, 'four', FOURTH);
  S.mom = addChar(S, 'mom', MOM);
  // the plate Mom carries (child of her root, held in front of her)
  S.carry = new THREE.Group(); S.carry.position.set(0, 2.95, 1.75); S.mom.root.add(S.carry);
  const cpl = new THREE.Mesh(geo('plate', () => new THREE.CylinderGeometry(1.2, 1.0, 0.14, 28)), mat(0xffffff, { roughness: 0.3 })); S.carry.add(cpl);
  for (let i = 0; i < 4; i++) { const c = new THREE.Mesh(geo('pancake', () => new THREE.CylinderGeometry(0.85, 0.85, 0.2, 24)), mat(0xd99a4e, { roughness: 0.7 })); c.position.y = 0.17 + i * 0.2; S.carry.add(c); }
  S.seat = (c, k, p = {}) => {
    const sc = c.o.scale || 1; const [x, z, ry] = KSEATS[k]; c.root.visible = true;
    c.at(x, KSEAT_Y - 1.85 * sc, z + (ry ? -0.3 : 0.3), ry);
    c.pose({ sit: true, armL: [-1.25, 0, 0.18], armR: [-1.25, 0, -0.18], ...p });
    return c;
  };
  S.reset = () => {
    for (const c of Object.values(S.chars)) { c.root.visible = false; c.root.rotation.set(0, 0, 0); c.setFace('neutral'); c.pose({}); }
    S.carry.visible = false; S.fill.intensity = 0; S.eyeL.intensity = 0;
    for (const p of Object.values(S.plates)) p.visible = true;
  };
  return S;
}
