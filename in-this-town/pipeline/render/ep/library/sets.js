// Sets for "The Quiet Rule": the town library after school. Tall shelves, two long reading tables with green
// lamps, the librarian's desk and the return cart, fluorescent panels that flicker and go out.
import * as THREE from 'three';
import { box, mat, geo, canvasTex, glowSprite, noise1, clamp, lerp, rng } from '/src/lib.js';
import { Character, LOOKS } from '/src/char.js';
import * as SETS from '/src/sets.js';

const FONT = 'Montserrat, Arial Black, sans-serif';
export const LIB = { skin: 0xe9d3c0, hair: 0x8a8680, hairStyle: 'bun', shirt: 0x56684a, pants: 0x3a3030, collar: 0xf4efe6,
  glasses: true, shoes: 0x2b1d1d, sole: 0x2b1d1d, scale: 1.08 };
export const GIRL = { ...LOOKS.girl };
export const LEO = { ...LOOKS.leo, scale: 0.97 };
export const READERS = [
  { ...LOOKS.neighborA, shirt: 0x8a6a4a },
  { skin: 0xf0d0b0, hair: 0x3a2a20, hairStyle: 'long', shirt: 0x7a4a8a, pants: 0x2a2a3a, shoes: 0x2b2b33, sole: 0x2b2b33 },
  { ...LOOKS.dad, shirt: 0x6a7a8a, glasses: true },
  { skin: 0xe8c8a8, hair: 0xd8b060, hairStyle: 'bob', shirt: 0x3a8a8a, pants: 0x34405e, shoes: 0xf4f4f4, sole: 0x3a8a8a, scale: 0.9 },
  { skin: 0x9c6a45, hair: 0x1f1a18, hairStyle: 'short', shirt: 0xb04a4a, pants: 0x2f3550, shoes: 0x222222, sole: 0x222222 },
  { skin: 0xeedccd, hair: 0xbab5c8, hairStyle: 'curly', shirt: 0x4a5a8a, pants: 0x3b2a3a, shoes: 0x2b1d1d, sole: 0x2b1d1d },
];

export const TABLE_Y = 3.6;
export const T1 = [0, 12];                 // front table (x, z) — along x
export const T2 = [0, 20.5];               // second table
export const SEAT_Y = 2.6;
// seats: [x, z, ry]
export const SEATS = {
  girl: [-1.8, 9.5, 0], leo: [1.8, 9.5, 0],
  r0: [-3.8, 14.5, Math.PI], r1: [3.8, 14.5, Math.PI],
  r2: [-3.6, 18.0, 0], r3: [2.6, 18.0, 0],
  r4: [-1.4, 23.0, Math.PI], r5: [4.2, 23.0, Math.PI],
};
export const DESK = [-11.5, 6.0];          // librarian's desk centre
export const LIBP = [-11.5, 0, 3.6];       // where she stands behind it
export const CART = [-6.2, 0, 4.4];        // return cart

function addChar(S, name, look) { const c = new Character(look); c.root.visible = false; S.scene.add(c.root); S.chars[name] = c; return c; }

const BOOKC = [0x8a2a2a, 0x2a4a7a, 0x2f6a3a, 0x7a5a2a, 0x5a2a6a, 0x2a2a2a, 0xa07a3a, 0x3a6a7a, 0x9a4a3a, 0x4a4a6a];

// one InstancedMesh for every book on every shelf
function bookStore(scene, max = 3000) {
  const im = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ roughness: 0.75 }), max);
  im.castShadow = false; im.receiveShadow = true; im.count = 0; scene.add(im);
  const dm = new THREE.Object3D(), col = new THREE.Color();
  return {
    im,
    add(x, y, z, w, h, d, ry, c) {
      if (im.count >= max) return;
      dm.position.set(x, y, z); dm.rotation.set(0, ry, 0); dm.scale.set(w, h, d); dm.updateMatrix();
      im.setMatrixAt(im.count, dm.matrix); im.setColorAt(im.count, col.set(c)); im.count++;
    },
    done() { im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; },
  };
}

// a bookcase: back at local z=0, opening toward local +z. w wide, h tall, shelves every 2.1.
function bookcase(scene, books, x, z, ry, w, h, seed, { double = false, depth = 1.6 } = {}) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g);
  const wood = 0x5a3a28;
  const D = double ? depth * 2 : depth;
  box(g, w, h, 0.2, wood, 0, h / 2, 0, { r: 0.04, cast: false });
  for (const sx of [-w / 2, w / 2]) box(g, 0.3, h, D + 0.1, wood, sx, h / 2, double ? 0 : D / 2, { r: 0.05 });
  box(g, w + 0.4, 0.4, D + 0.3, wood, 0, h + 0.2, double ? 0 : D / 2, { r: 0.08 });
  const r = rng(seed);
  const rows = Math.floor((h - 0.6) / 2.1);
  const c = Math.cos(ry), s = Math.sin(ry);
  const toW = (lx, lz) => [x + lx * c + lz * s, z - lx * s + lz * c];
  for (const side of double ? [1, -1] : [1]) {
    for (let i = 0; i <= rows; i++) {
      const y = 0.25 + i * 2.1;
      box(g, w, 0.18, depth, wood, 0, y, side * depth / 2, { r: 0.02, cast: false });
      if (i === rows) continue;
      let bx = -w / 2 + 0.25;
      while (bx < w / 2 - 0.4) {
        const bw = 0.22 + r() * 0.22, bh = 1.1 + r() * 0.7, bd = 1.0 + r() * 0.35;
        if (r() < 0.06) { bx += 0.5; continue; }
        const lean = r() < 0.05 ? 0.25 : 0;
        const [wx, wz] = toW(bx + bw / 2, side * (depth - bd / 2 - 0.05));
        books.add(wx, y + 0.09 + bh / 2, wz, bw, bh, bd, ry + lean, BOOKC[Math.floor(r() * BOOKC.length)]);
        bx += bw + 0.02;
      }
    }
  }
  return g;
}

function chair(p, x, z, ry, color = 0x7a4f32) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; p.add(g);
  box(g, 2.6, 0.3, 2.4, color, 0, SEAT_Y - 0.15, 0, { r: 0.06 });
  box(g, 2.6, 3.2, 0.3, color, 0, SEAT_Y + 1.5, -1.1, { r: 0.06 });
  for (const [lx, lz] of [[-1.1, -1.0], [1.1, -1.0], [-1.1, 1.0], [1.1, 1.0]]) box(g, 0.26, SEAT_Y - 0.3, 0.26, color, lx, (SEAT_Y - 0.3) / 2, lz, { r: 0.04 });
  return g;
}

function bankerLamp(S, scene, x, y, z) {
  box(scene, 0.9, 0.15, 0.6, 0xa08040, x, y + 0.08, z, { r: 0.05 });
  box(scene, 0.12, 1.0, 0.12, 0xa08040, x, y + 0.6, z, { r: 0.03 });
  const sh = new THREE.Mesh(geo('bshade', () => { const c = new THREE.CylinderGeometry(0.45, 0.45, 1.6, 16, 1, false, 0, Math.PI); c.rotateZ(Math.PI / 2); return c; }), S.lampMat);
  sh.position.set(x, y + 1.15, z); scene.add(sh);
  const l = new THREE.PointLight(0xffd8a0, 0, 12, 1.6); l.position.set(x, y + 0.9, z); scene.add(l); S.lampLights.push(l);
}

// an open book (held or lying): two pages in a shallow V
export function openBook(color = 0x8a2a2a, pagesTex = null) {
  const g = new THREE.Group();
  const pm = pagesTex ? new THREE.MeshStandardMaterial({ map: pagesTex, roughness: 0.9 }) : mat(0xf4ecd8, { roughness: 0.9 });
  for (const s of [-1, 1]) {
    const half = new THREE.Group(); half.rotation.z = s * 0.14; g.add(half);
    box(half, 1.25, 0.06, 1.7, color, s * 0.66, -0.05, 0, { r: 0.02, cast: true });
    box(half, 1.18, 0.12, 1.6, 0xf4ecd8, s * 0.64, 0.04, 0, { r: 0.02, cast: false, material: pm });
  }
  return g;
}

function spineTex(name) {
  return canvasTex(128, 512, (g, W, H) => {
    g.fillStyle = '#4a1418'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#c9a24a'; g.fillRect(0, 30, W, 10); g.fillRect(0, H - 40, W, 10);
    g.save(); g.translate(W / 2, H / 2); g.rotate(-Math.PI / 2);
    g.font = `900 92px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#e8c860'; g.fillText(name, 0, 4); g.restore();
  });
}

// the last page: a crayon drawing of me
function drawingTex() {
  return canvasTex(512, 680, (g, W, H) => {
    g.fillStyle = '#f2ead6'; g.fillRect(0, 0, W, H);
    g.globalAlpha = 0.15; g.fillStyle = '#8a7a60'; for (let y = 40; y < 120; y += 18) g.fillRect(40, y, W - 80 - (y % 3) * 40, 5); g.globalAlpha = 1;
    const cr = (c, wdt) => { g.strokeStyle = c; g.lineWidth = wdt; g.lineCap = 'round'; g.lineJoin = 'round'; };
    const jit = (x, k) => x + Math.sin(x * 12.9 + k) * 3;
    // body: blue tee (the boy narrator from the remake on), dark pants
    g.fillStyle = 'rgba(47,143,214,0.85)'; g.fillRect(170, 400, 180, 160);
    cr('#1d5f99', 6); g.strokeRect(170, 400, 180, 160);
    g.fillStyle = 'rgba(35,38,46,0.85)'; g.fillRect(180, 560, 70, 80); g.fillRect(270, 560, 70, 80);
    // head
    g.fillStyle = 'rgba(243,201,162,0.95)'; g.fillRect(185, 230, 150, 150); cr('#a07050', 5); g.strokeRect(185, 230, 150, 150);
    // short hair
    g.fillStyle = 'rgba(74,42,23,0.92)'; g.fillRect(178, 212, 164, 48); g.fillRect(176, 236, 22, 40); g.fillRect(322, 236, 22, 40);
    // eyes + mouth (crayon)
    g.fillStyle = '#1c1a24'; g.beginPath(); g.ellipse(232, 300, 11, 16, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(290, 300, 11, 16, 0, 0, 7); g.fill();
    cr('#1c1a24', 5); g.beginPath(); g.moveTo(240, 345); g.lineTo(282, 345); g.stroke();
    // a hand over the mouth: "shh" (a finger across the lips)
    cr('#a07050', 8); g.beginPath(); g.moveTo(262, 320); g.lineTo(262, 372); g.stroke();
    // scribbled table + "SHHH"
        g.font = `900 46px ${FONT}`; g.fillStyle = 'rgba(30,20,20,0.75)'; g.textAlign = 'center'; g.fillText('shhh', W / 2, 180);
    g.globalAlpha = 0.35; cr('#1c1a24', 2); for (let i = 0; i < 30; i++) { g.beginPath(); g.moveTo(jit(170 + i * 6, i), 400); g.lineTo(jit(170 + i * 6, i + 1), 560); g.stroke(); } g.globalAlpha = 1;
  });
}
function textPageTex() {
  return canvasTex(512, 680, (g, W, H) => {
    g.fillStyle = '#f2ead6'; g.fillRect(0, 0, W, H);
    g.fillStyle = 'rgba(60,50,40,0.45)';
    for (let y = 60; y < H - 60; y += 26) { const len = W - 120 - ((y * 7) % 5) * 30; g.fillRect(60, y, len, 7); }
  });
}

function phoneTex(ring) {
  return canvasTex(128, 256, (g, W, H) => {
    const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, ring ? '#2a6a4a' : '#0b0d12'); gr.addColorStop(1, ring ? '#0e2a20' : '#050608');
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    if (!ring) return;
    g.fillStyle = '#fff'; g.font = `700 16px ${FONT}`; g.textAlign = 'center'; g.fillText('incoming call', W / 2, 46);
    g.font = `900 22px ${FONT}`; g.fillText('MOM', W / 2, 80);
    g.fillStyle = '#e8eef0'; g.beginPath(); g.arc(W / 2, 128, 26, 0, 7); g.fill();
    g.fillStyle = '#3ad86a'; g.beginPath(); g.arc(W * 0.7, 210, 16, 0, 7); g.fill();
    g.fillStyle = '#e8403a'; g.beginPath(); g.arc(W * 0.3, 210, 16, 0, 7); g.fill();
  });
}

export function makeLibrary() {
  const scene = new THREE.Scene();
  const S = { scene, chars: {}, lampLights: [] };
  scene.background = new THREE.Color(0x050507);
  SETS.room(scene, { w: 40, d: 34, h: 18, wall: 0xcbb994, wainscot: 0x5a3a28 });
  const carpetT = canvasTex(128, 128, (g, W) => { g.fillStyle = '#3a5a46'; g.fillRect(0, 0, W, W); g.fillStyle = 'rgba(180,150,90,0.22)';
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.beginPath(); g.arc(16 + i * 32, 16 + j * 32, 5, 0, 7); g.fill(); }
    g.strokeStyle = 'rgba(20,30,25,0.35)'; g.lineWidth = 2; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 32, 0); g.lineTo(i * 32, W); g.stroke(); g.beginPath(); g.moveTo(0, i * 32); g.lineTo(W, i * 32); g.stroke(); } }, { repeat: [10, 9] });
  const carpet = new THREE.Mesh(new THREE.PlaneGeometry(40, 34), new THREE.MeshStandardMaterial({ map: carpetT, roughness: 1 }));
  carpet.rotation.x = -Math.PI / 2; carpet.position.set(0, 0.02, 17); carpet.receiveShadow = true; scene.add(carpet);

  // lights
  S.hemi = new THREE.HemisphereLight(0xfff4e0, 0x4a3a30, 1.0); scene.add(S.hemi);
  S.key = new THREE.DirectionalLight(0xfff6e8, 1.1); S.key.position.set(6, 30, 8); S.key.target.position.set(0, 0, 16);
  S.key.castShadow = true; S.key.shadow.mapSize.set(1024, 1024); Object.assign(S.key.shadow.camera, { left: -24, right: 24, top: 24, bottom: -24 });
  S.key.shadow.bias = -0.0005; scene.add(S.key); scene.add(S.key.target);
  S.moon = new THREE.DirectionalLight(0x6f86d0, 0.0); S.moon.position.set(-40, 26, 10); S.moon.target.position.set(0, 0, 14); scene.add(S.moon); scene.add(S.moon.target);
  S.fill = new THREE.PointLight(0xffd8b0, 0, 20, 1.5); scene.add(S.fill);
  S.lampMat = new THREE.MeshStandardMaterial({ color: 0x1f6a3a, emissive: new THREE.Color(0x3aff7a), emissiveIntensity: 0.25, roughness: 0.4, side: THREE.DoubleSide });

  // ceiling panels
  S.panelMat = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: new THREE.Color(0xf4f8ff), emissiveIntensity: 1.4 });
  for (const px of [-10, 0, 10]) for (const pz of [7, 16, 25]) {
    box(scene, 5.0, 0.25, 1.6, 0xdddddd, px, 17.85, pz, { r: 0.02, cast: false, material: S.panelMat });
  }
  S.panelL = [];
  for (const pz of [8, 20]) { const l = new THREE.PointLight(0xf4f8ff, 0, 40, 1.2); l.position.set(0, 16, pz); scene.add(l); S.panelL.push(l); }

  // shelves
  const books = bookStore(scene, 4000);
  for (let i = 0; i < 5; i++) bookcase(scene, books, -15.2 + i * 7.6, 33.7, Math.PI, 7.6, 13, 10 + i);
  for (let i = 0; i < 2; i++) bookcase(scene, books, -19.7, 21.5 + i * 7.6, Math.PI / 2, 7.6, 13, 20 + i);
  for (let i = 0; i < 3; i++) bookcase(scene, books, 19.7, 10.6 + i * 7.6, -Math.PI / 2, 7.6, 13, 30 + i);
  for (const x of [-13, 13]) bookcase(scene, books, x, 22, Math.PI / 2, 7.4, 9.6, 40 + x, { double: true });
  books.done();
  // high windows on the left wall (evening outside)
  S.winMat = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: new THREE.Color(0x3a4a8a), emissiveIntensity: 0.9 });
  for (const z of [6, 12]) {
    const wg = SETS.windowWall(scene, -19.85, 13.4, z, 4.2, 5.0, Math.PI / 2, { color: 0x000000 });
    wg.children.find((m) => m.geometry && m.geometry.type === 'PlaneGeometry').material = S.winMat;
  }
  // signs
  const sign = (txt, w, h, x, y, z, ry, fg = '#f4ecd8', bg = '#2a3a2a', fs = 90) => {
    const t = canvasTex(1024, Math.round(1024 * h / w), (g, W, H) => { g.fillStyle = bg; g.fillRect(0, 0, W, H); g.strokeStyle = '#c9a24a'; g.lineWidth = 14; g.strokeRect(10, 10, W - 20, H - 20);
      g.fillStyle = fg; g.font = `900 ${fs}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, W / 2, H / 2 + 4); });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, roughness: 0.7 })); m.position.set(x, y, z); m.rotation.y = ry; scene.add(m); return m;
  };
  sign('QUIET PLEASE', 9, 1.8, 0, 15.6, 33.9, Math.PI);
  sign('RETURNS', 4.2, 1.1, DESK[0], 9.0, 0.06, 0, '#f4ecd8', '#5a2a2a', 150);
  // a wall clock over the shelves on the right
  const clock = new THREE.Mesh(new THREE.CircleGeometry(1.1, 32), mat(0xf4ecd8)); clock.position.set(19.9 - 0.05, 15.4, 14); clock.rotation.y = -Math.PI / 2; scene.add(clock);
  box(scene, 0.06, 0.8, 0.1, 0x1c1a24, 19.8, 15.6, 14.0, { r: 0.01, cast: false }); box(scene, 0.06, 0.1, 0.6, 0x1c1a24, 19.8, 15.4, 14.25, { r: 0.01, cast: false });

  // tables + chairs + lamps
  for (const [tx, tz] of [T1, T2]) {
    box(scene, 12.4, 0.35, 3.9, 0x7a4f32, tx, TABLE_Y - 0.17, tz, { r: 0.08 });
    for (const [lx, lz] of [[-5.8, -1.6], [5.8, -1.6], [-5.8, 1.6], [5.8, 1.6]]) box(scene, 0.4, TABLE_Y - 0.35, 0.4, 0x6a4530, tx + lx, (TABLE_Y - 0.35) / 2, tz + lz, { r: 0.06 });
    bankerLamp(S, scene, tx - 3.0, TABLE_Y, tz); bankerLamp(S, scene, tx + 3.0, TABLE_Y, tz);
  }
  S.chairs = {};
  for (const [n, [x, z, ry]] of Object.entries(SEATS)) S.chairs[n] = chair(scene, x, z - Math.cos(ry) * 0.3, ry);
  // book piles and loose books on the tables
  const pile = (x, z, n, seed) => { const r = rng(seed); for (let i = 0; i < n; i++) box(scene, 1.3 - r() * 0.3, 0.28, 1.7 - r() * 0.3, BOOKC[Math.floor(r() * BOOKC.length)], x + (r() - 0.5) * 0.2, TABLE_Y + 0.14 + i * 0.29, z + (r() - 0.5) * 0.2, { r: 0.03 }).rotation.y = (r() - 0.5) * 0.4; };
  pile(-5.0, T1[1] + 0.6, 3, 1); pile(5.2, T2[1] - 0.6, 4, 2); pile(-0.2, T2[1] + 0.4, 2, 3);
  const lying = (x, z, c, ry) => { const b = openBook(c); b.position.set(x, TABLE_Y + 0.08, z); b.rotation.y = ry; scene.add(b); return b; };
  S.girlBook = lying(-1.8, T1[1] - 0.9, 0x2a4a7a, 0);
  S.leoBook0 = lying(1.8, T1[1] - 0.9, 0x2f6a3a, 0.1);

  // Leo's phone on the table + his backpack on his chair
  S.phone = new THREE.Group(); const PHX = 0.0; S.phone.position.set(PHX, TABLE_Y + 0.05, T1[1] + 0.3); S.phone.rotation.y = -0.3; scene.add(S.phone);
  box(S.phone, 0.62, 0.08, 1.15, 0x15161c, 0, 0, 0, { r: 0.03 });
  S.phoneTex = [phoneTex(false), phoneTex(true)];
  S.phoneMat = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: new THREE.Color(0xffffff), emissiveMap: S.phoneTex[0], emissiveIntensity: 1.0 });
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.54, 1.05), S.phoneMat); scr.rotation.x = -Math.PI / 2; scr.position.y = 0.045; S.phone.add(scr);
  S.phoneL = new THREE.PointLight(0x7affb0, 0, 6, 1.5); S.phoneL.position.set(0, 0.6, 0); S.phone.add(S.phoneL);
  S.setPhone = (ring, T = 0) => {
    const on = ring && Math.sin(T * 2 * Math.PI * 1.1) > -0.3;
    S.phoneMat.emissiveMap = S.phoneTex[ring ? 1 : 0]; S.phoneMat.needsUpdate = true; S.phoneMat.emissiveIntensity = ring ? (on ? 0.85 : 0.5) : 0.8;
    S.phoneL.intensity = ring ? (on ? 3 : 1.2) : 0;
    const buzz = ring && on ? 0.025 : 0;
    S.phone.position.x = PHX + Math.sin(T * 90) * buzz; S.phone.rotation.y = -0.3 + Math.sin(T * 70) * buzz * 2;
  };
  S.backpack = new THREE.Group(); scene.add(S.backpack);
  box(S.backpack, 1.7, 2.0, 0.9, 0xd8483f, 0, 0, 0, { r: 0.3 }); box(S.backpack, 1.3, 0.9, 0.35, 0xb03a32, 0, -0.35, 0.55, { r: 0.15 });
  box(S.backpack, 0.25, 1.6, 0.15, 0x2a2a2a, -0.5, 0.1, -0.5, { r: 0.05 }); box(S.backpack, 0.25, 1.6, 0.15, 0x2a2a2a, 0.5, 0.1, -0.5, { r: 0.05 });
  S.backpack.position.set(SEATS.leo[0], SEAT_Y + 2.2, SEATS.leo[1] - 2.0);

  // librarian's desk + cart
  box(scene, 7, 4.2, 2.2, 0x6a4530, DESK[0], 2.1, DESK[1], { r: 0.1 });
  box(scene, 7.4, 0.3, 2.6, 0x7a5a3a, DESK[0], 4.35, DESK[1], { r: 0.06 });
  pile(DESK[0] + 2.2, DESK[1], 5, 7);
  box(scene, 1.3, 0.9, 1.0, 0x2a2a2a, DESK[0] - 2.0, 4.95, DESK[1] + 0.2, { r: 0.08 });   // an old monitor
  const bellM = new THREE.Mesh(geo('dbell', () => new THREE.SphereGeometry(0.32, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2)), mat(0xd8c070, { metalness: 0.6, roughness: 0.3 })); bellM.position.set(DESK[0] + 3.0, 4.5, DESK[1] + 0.7); scene.add(bellM);
  S.cart = new THREE.Group(); S.cart.position.set(...CART); S.cart.rotation.y = 0.35; scene.add(S.cart);
  const metal = 0x8a8f98;
  for (const y of [1.0, 2.6]) box(S.cart, 4.2, 0.18, 1.6, metal, 0, y, 0, { r: 0.04 });
  for (const [lx, lz] of [[-2.0, -0.7], [2.0, -0.7], [-2.0, 0.7], [2.0, 0.7]]) { box(S.cart, 0.14, 3.2, 0.14, metal, lx, 1.8, lz, { r: 0.03 });
    const wl = new THREE.Mesh(geo('cw', () => new THREE.CylinderGeometry(0.22, 0.22, 0.14, 12)), mat(0x1c1c1c)); wl.rotation.x = Math.PI / 2; wl.position.set(lx, 0.22, lz); S.cart.add(wl); }
  box(S.cart, 0.14, 0.14, 1.5, metal, 2.0, 3.4, 0, { r: 0.03 });
  { const r = rng(9); let bx = -1.9; while (bx < 1.6) { const bw = 0.3 + r() * 0.2, bh = 1.2 + r() * 0.4;
      const b = box(S.cart, bw, bh, 1.2, BOOKC[Math.floor(r() * BOOKC.length)], bx + bw / 2, 2.69 + bh / 2, 0, { r: 0.03 }); b.rotation.z = (r() - 0.5) * 0.12; bx += bw + 0.03; if (bx > -0.2 && bx < 0.6) bx = 0.75; } }
  // the new book (LEO), and its spine
  S.leoBook = new THREE.Group(); S.cart.add(S.leoBook);
  const lb = new THREE.MeshStandardMaterial({ color: 0x5a1a20, roughness: 0.6 });
  const spine = new THREE.MeshStandardMaterial({ map: spineTex('LEO'), roughness: 0.5 });
  // box faces: +x, -x, +y, -y, +z, -z — the spine on +z (toward the room)
  const lbm = new THREE.Mesh(new THREE.BoxGeometry(0.62, 1.8, 1.25), [lb, lb, lb, lb, spine, lb]);
  lbm.castShadow = true; S.leoBook.add(lbm); S.leoBookMesh = lbm;
  S.leoBook.position.set(0.3, 2.69 + 0.9, 0.0);
  // in hand: the book open at the last page
  S.lastPage = openBook(0x5a1a20, null);
  S.lastPage.children.forEach((half, i) => {
    const pl = new THREE.Mesh(new THREE.PlaneGeometry(1.12, 1.52), new THREE.MeshStandardMaterial({ map: i === 0 ? textPageTex() : drawingTex(), roughness: 0.9 }));
    pl.rotation.x = -Math.PI / 2; pl.position.set((i === 0 ? -1 : 1) * 0.64, 0.112, 0); half.add(pl);
  });
  S.lastPage.visible = false; scene.add(S.lastPage);
  // k: 0 closed .. 1 open
  S.openLast = (k) => { S.lastPage.children.forEach((half, i) => { const s = i === 0 ? -1 : 1; half.rotation.z = s * lerp(Math.PI / 2 - 0.05, 0.14, k); }); };

  // people
  S.girl = addChar(S, 'girl', GIRL);
  S.leo = addChar(S, 'leo', LEO);
  S.lib = addChar(S, 'lib', LIB);
  S.readers = READERS.map((lk, i) => addChar(S, 'r' + i, lk));
  S.readerBooks = S.readers.map((c, i) => { const b = openBook(BOOKC[(i * 3 + 1) % BOOKC.length]); b.scale.setScalar(0.75); b.position.set(0, 1.2, 1.55); b.rotation.x = -1.0; c.torso.add(b); return b; });
  // the librarian's shush: a hand with one finger up, in front of her lips
  S.shush = new THREE.Group(); S.lib.head.add(S.shush);
  box(S.shush, 0.4, 0.34, 0.34, 0xd9bfa8, 0.05, -0.24, -0.02, { r: 0.1 });
  box(S.shush, 0.12, 0.5, 0.12, 0xd9bfa8, 0.0, 0.17, 0.02, { r: 0.05 });
  S.shush.position.set(0, 0, 0.7);
  S.setShush = (k) => { S.shush.visible = k > 0.01; S.shush.position.y = lerp(-1.0, 0, k); S.shush.position.z = lerp(0.5, 0.7, k); };

  // light states
  S.setLights = (k, { moon = 0.0 } = {}) => {
    S.hemi.intensity = 0.12 + 0.95 * k; S.hemi.color.set(k > 0.1 ? 0xfff4e0 : 0x5a6aa0);
    S.key.intensity = 1.1 * k; S.panelMat.emissiveIntensity = 0.05 + 1.35 * k;
    S.panelL.forEach((l) => { l.intensity = 30 * k; });
    S.moon.intensity = moon; S.winMat.emissiveIntensity = 0.5 + 0.4 * k;
    S.lampLights.forEach((l) => { l.intensity = 9 * k; }); S.lampMat.emissiveIntensity = 0.05 + 0.6 * k;
  };
  // the readers in their seats
  S.seat = (c, name, p = {}) => { const [x, z, ry] = SEATS[name]; const sc = c.o.scale || 1; c.root.visible = true; c.at(x, SEAT_Y + 0.2 - 1.85 * sc, z, ry); c.pose({ sit: true, armL: [-1.25, 0, 0.3], armR: [-1.25, 0, -0.3], head: [0.32, 0, 0], ...p }); return c; };
  S.seatReaders = (headTurn = null, faces = 'neutral', T = 0) => {
    S.readers.forEach((c, i) => {
      let hy = 0, hx = 0.32;
      if (headTurn) { const [x, z, ry] = SEATS['r' + i]; const a = Math.atan2(headTurn[0] - x, headTurn[1] - z) - ry; hy = Math.atan2(Math.sin(a), Math.cos(a)) * headTurn[2]; hx = 0.05; }
      S.seat(c, 'r' + i, { head: [hx + 0.015 * Math.sin(T * 0.7 + i), hy, 0] });
      c.setFace(typeof faces === 'function' ? faces(i) : faces, typeof faces === 'string' && faces.startsWith('evil') ? 1.4 : 0);
      S.readerBooks[i].visible = !headTurn;
    });
  };

  S.reset = (T, k = 1) => {
    for (const c of Object.values(S.chars)) { c.root.visible = false; c.root.rotation.set(0, 0, 0); c.setFace('neutral'); c.pose({}); }
    S.setLights(k); S.setPhone(false); S.setShush(0); S.fill.intensity = 0;
    S.backpack.visible = true; S.lastPage.visible = false; Object.values(S.chairs).forEach((c) => { c.visible = true; }); S.leoBook.visible = false; S.girlBook.visible = true; S.leoBook0.visible = true;
  };
  S.reset(0);
  return S;
}
