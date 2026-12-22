// Sets for "One Second Late": a bathroom and mom's bedroom, each with a mirror.
// A mirror is a hole in the back wall (plane z = 0). Behind it the whole room is built a
// second time inside a group with scale.z = -1, with its own "reflection" characters that
// the shots pose independently (so a reflection can lag, smile first, or be missing).
import * as THREE from 'three';
import { box, mat, rbox, geo, canvasTex } from '/src/lib.js';
import { Character, LOOKS } from '/src/char.js';

const cache = {};
const once = (k, f) => cache[k] || (cache[k] = f());

function tileTex(rx, ry, color = '#f7fbff', grout = '#b9c9d3') {
  return canvasTex(128, 128, (g, W, H) => {
    g.fillStyle = grout; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = color; g.fillRect(i * 32 + 2, j * 32 + 2, 28, 28); g.fillStyle = 'rgba(255,255,255,0.5)'; g.fillRect(i * 32 + 4, j * 32 + 4, 10, 3); }
  }, { repeat: [rx, ry] });
}
function checkerTex(rx, ry) {
  return canvasTex(128, 128, (g, W, H) => {
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { g.fillStyle = (i + j) % 2 ? '#8fc6e8' : '#f4f8fb'; g.fillRect(i * 64, j * 64, 64, 64); }
    g.strokeStyle = 'rgba(80,110,130,0.35)'; g.lineWidth = 2; g.strokeRect(0, 0, W, H);
  }, { repeat: [rx, ry] });
}
function plankTex(rx, ry) {
  return canvasTex(256, 256, (g, W, H) => {
    for (let i = 0; i < 4; i++) {
      const v = 120 + i * 9;
      g.fillStyle = `rgb(${v},${Math.floor(v * 0.66)},${Math.floor(v * 0.45)})`; g.fillRect(0, i * 64, W, 64);
      g.fillStyle = 'rgba(30,15,5,0.45)'; g.fillRect(0, i * 64, W, 3); g.fillRect((i * 97) % W, i * 64, 3, 64);
    }
  }, { repeat: [rx, ry] });
}
function wallpaperTex(rx, ry) {
  return canvasTex(128, 128, (g, W, H) => {
    g.fillStyle = '#b8a6d6'; g.fillRect(0, 0, W, H);
    g.fillStyle = 'rgba(255,255,255,0.22)';
    for (const [x, y] of [[32, 32], [96, 96]]) { g.beginPath(); g.moveTo(x, y - 14); g.lineTo(x + 10, y); g.lineTo(x, y + 14); g.lineTo(x - 10, y); g.fill(); }
    g.fillStyle = 'rgba(80,50,120,0.18)'; g.fillRect(0, 0, 3, H);
  }, { repeat: [rx, ry] });
}
export function fabricTex() {
  return once('fabric', () => canvasTex(256, 256, (g, W, H) => {
    g.fillStyle = '#6a4fb3'; g.fillRect(0, 0, W, H);
    g.fillStyle = 'rgba(255,255,255,0.12)'; for (let i = 0; i < W; i += 32) g.fillRect(i, 0, 12, H);
    g.fillStyle = '#ffe680';
    const star = (x, y, r) => { g.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? r * 0.45 : r; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.fill(); };
    for (const [x, y] of [[40, 50], [150, 30], [210, 120], [90, 150], [30, 220], [180, 210], [120, 90]]) star(x, y, 14);
  }));
}
function noteTex() {
  return once('rulenote', () => canvasTex(256, 256, (g, W, H) => {
    g.fillStyle = '#ffe66b'; g.fillRect(0, 0, W, H);
    g.fillStyle = 'rgba(0,0,0,0.08)'; g.fillRect(0, 0, W, 26);
    g.fillStyle = '#c0262d'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = '900 34px Montserrat, Arial Black, sans-serif'; g.fillText('IF IT', W / 2, 62); g.font = '900 29px Montserrat, Arial Black, sans-serif'; g.fillText('MOVES FIRST', W / 2, 106);
    g.fillStyle = '#1d1d2b'; g.font = '900 32px Montserrat, Arial Black, sans-serif'; g.fillText('COVER IT', W / 2, 162); g.font = '900 26px Montserrat, Arial Black, sans-serif'; g.fillText('& WALK AWAY', W / 2, 208);
  }));
}
function glassTex() {
  return once('glass', () => canvasTex(256, 256, (g, W, H) => {
    g.clearRect(0, 0, W, H);
    g.fillStyle = 'rgba(255,255,255,0.10)'; g.fillRect(0, 0, W, H);
    g.strokeStyle = 'rgba(255,255,255,0.55)';
    for (const [x, w] of [[40, 16], [78, 6], [170, 22], [205, 7]]) { g.lineWidth = w; g.beginPath(); g.moveTo(x, H + 20); g.lineTo(x + 120, -20); g.stroke(); }
  }));
}

const wallBox = (p, m, w, h, d, x, y, z) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.receiveShadow = true; b.castShadow = true; p.add(b); return b; };
const plane = (p, w, h, material, x, y, z, rx = 0, ry = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), material); m.position.set(x, y, z); m.rotation.set(rx, ry, 0); m.receiveShadow = true; p.add(m); return m; };

function brushMesh(color) {
  const g = new THREE.Group();
  box(g, 0.14, 1.15, 0.14, color, 0, 0, 0, { r: 0.05 });
  box(g, 0.16, 0.3, 0.12, 0xffffff, 0, 0.62, 0.08, { r: 0.04 });
  return g;
}
// put a toothbrush in a character's right hand (bristles up)
export function giveBrush(ch, color) {
  const b = brushMesh(color);
  b.position.set(-0.45, -1.85, 0.2); b.rotation.set(0, 0, Math.PI / 2);
  ch.shR.add(b); b.visible = false;
  return b;
}

// ---------------------------------------------------------------- bathroom
const BW = 16, BD = 14, BH = 12;
export const MIRROR_B = { x0: -3, x1: 3, y0: 3.3, y1: 9.0 };

function bathInto(g, o) {
  const real = !o.mirrored;
  const wallM = mat(0x9fd8cb, { roughness: 0.9 });
  const M = MIRROR_B;
  // back wall around the mirror hole (z 0..0.3)
  wallBox(g, wallM, 5, BH, 0.3, -5.5, BH / 2, 0.15);
  wallBox(g, wallM, 5, BH, 0.3, 5.5, BH / 2, 0.15);
  wallBox(g, wallM, 6, M.y0, 0.3, 0, M.y0 / 2, 0.15);
  wallBox(g, wallM, 6, BH - M.y1, 0.3, 0, (BH + M.y1) / 2, 0.15);
  // side walls
  wallBox(g, wallM, 0.4, BH, BD, -BW / 2 - 0.2, BH / 2, BD / 2);
  wallBox(g, wallM, 0.4, BH, BD, BW / 2 + 0.2, BH / 2, BD / 2);
  // far wall with a door (x 1.2..4.8)
  wallBox(g, wallM, 9.2, BH, 0.4, -3.4, BH / 2, BD + 0.2);
  wallBox(g, wallM, 3.2, BH, 0.4, 6.4, BH / 2, BD + 0.2);
  wallBox(g, wallM, 3.6, BH - 7.4, 0.4, 3.0, (BH + 7.4) / 2, BD + 0.2);
  for (const x of [1.05, 4.95]) box(g, 0.3, 7.6, 0.6, 0xf6f3ec, x, 3.8, BD, { r: 0.05 });
  box(g, 4.2, 0.3, 0.6, 0xf6f3ec, 3.0, 7.55, BD, { r: 0.05 });
  // dark hallway beyond the door
  const hallM = mat(0x3a3550, { roughness: 1 });
  wallBox(g, hallM, 8, 8, 0.3, 3.0, 4, BD + 6);
  wallBox(g, hallM, 0.3, 8, 6, -1.0, 4, BD + 3); wallBox(g, hallM, 0.3, 8, 6, 7.0, 4, BD + 3);
  plane(g, 8, 6, mat(0x4a3b33), 3.0, 0.01, BD + 3, -Math.PI / 2);
  wallBox(g, hallM, 8, 0.3, 6, 3.0, 8, BD + 3);
  const hl = new THREE.PointLight(0xffc98a, o.night ? 4 : 10, 12, 1.6); hl.position.set(3, 6.5, BD + 4); g.add(hl);
  // floor + ceiling
  plane(g, BW, BD + 0.4, new THREE.MeshStandardMaterial({ map: checkerTex(BW / 2.4, BD / 2.4), roughness: 0.35 }), 0, 0, BD / 2, -Math.PI / 2);
  plane(g, BW, BD, mat(0xf4f1ea), 0, BH, BD / 2, Math.PI / 2);
  // tiles on the lower walls
  const tiles = (w, h) => new THREE.MeshStandardMaterial({ map: tileTex(w / 2, h / 2), roughness: 0.3 });
  plane(g, 5, 3.3, tiles(5, 3.3), -5.5, 1.65, 0.31);
  plane(g, 5, 3.3, tiles(5, 3.3), 5.5, 1.65, 0.31);
  plane(g, BD, 3.3, tiles(BD, 3.3), -BW / 2 + 0.01, 1.65, BD / 2, 0, Math.PI / 2);
  plane(g, BD, 3.3, tiles(BD, 3.3), BW / 2 - 0.01, 1.65, BD / 2, 0, -Math.PI / 2);
  for (const x of [-5.5, 5.5]) box(g, 5, 0.25, 0.2, 0xffffff, x, 3.35, 0.36, { r: 0.05, cast: false });
  // mirror frame
  const fr = 0xf1ece2;
  box(g, 6.8, 0.4, 0.3, fr, 0, M.y1 + 0.2, 0.42, { r: 0.08 });
  box(g, 6.8, 0.4, 0.3, fr, 0, M.y0 - 0.2, 0.42, { r: 0.08 });
  box(g, 0.4, 5.4, 0.3, fr, M.x0 - 0.2, (M.y0 + M.y1) / 2, 0.42, { r: 0.08 });
  box(g, 0.4, 5.4, 0.3, fr, M.x1 + 0.2, (M.y0 + M.y1) / 2, 0.42, { r: 0.08 });
  // little lamp bar above the mirror
  box(g, 4.4, 0.35, 0.45, 0xd9dde3, 0, M.y1 + 0.75, 0.55, { r: 0.1 });
  for (const x of [-1.5, 0, 1.5]) {
    const bulb = new THREE.Mesh(geo('bulbS', () => new THREE.SphereGeometry(0.26, 14, 10)), new THREE.MeshStandardMaterial({ color: 0xfff4dc, emissive: 0xffe3b0, emissiveIntensity: o.night ? 1.6 : 1.4 }));
    bulb.position.set(x, M.y1 + 0.5, 0.85); g.add(bulb);
  }
  // vanity
  box(g, 7.2, 2.6, 2.3, 0xf4f1ea, 0, 1.3, 1.45);
  for (const x of [-1.8, 1.8]) { box(g, 3.3, 2.0, 0.12, 0xffffff, x, 1.25, 2.62, { r: 0.06 }); box(g, 0.18, 0.5, 0.18, 0xb8c0c8, x + (x < 0 ? 1.2 : -1.2), 1.6, 2.74, { r: 0.05 }); }
  box(g, 7.6, 0.3, 2.6, 0xd9dde3, 0, 2.75, 1.5, { r: 0.08, matOpts: { roughness: 0.25 } });
  const basin = new THREE.Mesh(geo('basin', () => new THREE.CircleGeometry(1, 32)), mat(0xbfcad3, { roughness: 0.2 }));
  basin.scale.set(1.4, 0.8, 1); basin.rotation.x = -Math.PI / 2; basin.position.set(0, 2.91, 1.6); g.add(basin);
  const chrome = { matOpts: { roughness: 0.2, metalness: 0.85 } };
  box(g, 0.25, 0.8, 0.25, 0xd0d6dc, 0, 3.25, 0.75, { r: 0.08, ...chrome });
  box(g, 0.22, 0.2, 0.7, 0xd0d6dc, 0, 3.6, 1.0, { r: 0.08, ...chrome });
  for (const x of [-0.7, 0.7]) box(g, 0.3, 0.25, 0.3, 0xd0d6dc, x, 3.05, 0.8, { r: 0.08, ...chrome });
  // cup + toothbrushes, soap
  const cup = new THREE.Mesh(geo('cup', () => new THREE.CylinderGeometry(0.34, 0.3, 0.8, 18)), mat(0xff9fb8, { roughness: 0.4 }));
  cup.position.set(-2.5, 3.3, 1.0); cup.castShadow = true; g.add(cup);
  const cb = brushMesh(0x3b6fd1); cb.position.set(-2.6, 3.8, 1.0); cb.rotation.z = 0.25; g.add(cb);
  box(g, 0.6, 0.9, 0.6, 0x7fd6b9, 2.5, 3.35, 1.0, { r: 0.18 }); box(g, 0.14, 0.4, 0.14, 0xffffff, 2.5, 3.95, 1.0, { r: 0.04 });
  // bathtub + shower curtain on the left
  box(g, 4.0, 2.6, 8.5, 0xffffff, -5.9, 1.3, 9.0, { r: 0.4 });
  box(g, 3.2, 0.1, 7.7, 0xbfe8f5, -5.9, 2.52, 9.0, { r: 0.05, matOpts: { roughness: 0.1 } });
  box(g, 0.5, 0.45, 0.6, 0xffd23f, -4.2, 2.85, 6.0, { r: 0.15 }); box(g, 0.35, 0.35, 0.35, 0xffd23f, -4.2, 3.25, 6.15, { r: 0.12 }); box(g, 0.2, 0.1, 0.2, 0xff8a1f, -4.2, 3.2, 6.4, { r: 0.04 });
  box(g, 0.12, 0.12, 8.6, 0xd0d6dc, -3.8, 10.5, 9.0, { r: 0.04, ...chrome });
  const stripes = canvasTex(64, 64, (c, W) => { c.fillStyle = '#e9f6ff'; c.fillRect(0, 0, W, W); c.fillStyle = '#7cc6ea'; c.fillRect(0, 0, 20, W); c.fillStyle = '#ffb3c7'; c.fillRect(34, 0, 8, W); }, { repeat: [5, 1] });
  const curtain = new THREE.Mesh(rbox(0.1, 7.0, 4.4, 0.04), new THREE.MeshStandardMaterial({ map: stripes, roughness: 0.8 }));
  curtain.position.set(-3.8, 6.9, 7.0); curtain.castShadow = true; g.add(curtain);
  // towel rail + towel on the right
  box(g, 0.15, 0.15, 3.4, 0xd0d6dc, BW / 2 - 0.25, 7.2, 6.0, { r: 0.05, ...chrome });
  box(g, 0.3, 3.4, 2.8, 0xff9fb8, BW / 2 - 0.3, 5.6, 6.0, { r: 0.15 });
  // frosted window high on the right wall
  box(g, 0.25, 3.0, 3.8, 0xf6f3ec, BW / 2 - 0.05, 9.4, 10.5, { r: 0.05 });
  plane(g, 3.4, 2.6, new THREE.MeshStandardMaterial({ color: o.night ? 0x1a2550 : 0xe8f6ff, emissive: o.night ? 0x3b55a8 : 0xeaf7ff, emissiveIntensity: o.night ? 0.7 : 1.2 }), BW / 2 - 0.2, 9.4, 10.5, 0, -Math.PI / 2);
  // bath mat
  box(g, 4.2, 0.08, 2.4, 0x8fd3ff, 0, 0.04, 4.6, { r: 0.04, cast: false });
  // ceiling light
  const disc = new THREE.Mesh(geo('ceilDisc', () => new THREE.CylinderGeometry(1.3, 1.3, 0.2, 28)), new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff1d6, emissiveIntensity: o.night ? 0.05 : 1.3 }));
  disc.position.set(0, BH - 0.1, 7); g.add(disc);
  const pl = new THREE.PointLight(0xffe6c2, o.night ? 0 : 30, 36, 1.3); pl.position.set(0, BH - 1.2, 7); g.add(pl);
  const vl = new THREE.PointLight(0xffc98a, o.night ? 13 : 0, 16, 1.5); vl.position.set(0, MIRROR_B.y1 + 0.3, 2.2); g.add(vl);
  const spot = new THREE.SpotLight(0xfff0d8, o.night ? 0 : 70, 40, 0.95, 0.7, 1.2);
  spot.position.set(0.5, BH - 0.4, 8.5); spot.target.position.set(0, 0, 3.2);
  spot.castShadow = true; spot.shadow.mapSize.set(1024, 1024); spot.shadow.bias = -0.0005;
  g.add(spot); g.add(spot.target);
  return { pl, spot, hl };
}

function makeMirrorScene(builder, o, names, reflNames) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(o.night ? 0x080a14 : 0xdfefff);
  const S = { scene, chars: {}, refl: {}, night: !!o.night };
  S.hemi = new THREE.HemisphereLight(o.night ? 0x6274c4 : 0xf4fbff, o.night ? 0x1d1626 : 0x9aa7a0, o.night ? (o.room ? 0.85 : 0.38) : 1.25);
  scene.add(S.hemi);
  S.realL = builder(scene, { ...o, mirrored: false });
  const M = new THREE.Group(); M.scale.z = -1; scene.add(M); S.mirror = M;
  S.reflL = builder(M, { ...o, mirrored: true });
  for (const n of names) { const c = new Character(LOOKS[n === 'copy' ? 'girl' : n]); c.root.visible = false; scene.add(c.root); S.chars[n] = c; }
  for (const n of reflNames) { const c = new Character(LOOKS[n]); c.root.visible = false; M.add(c.root); S.refl[n] = c; }
  return S;
}

export function makeBathroom(night) {
  const S = makeMirrorScene(bathInto, { night }, ['girl', 'mom', 'copy'], ['girl', 'mom']);
  const scene = S.scene, M = MIRROR_B;
  // glass (real side only)
  S.glassMat = new THREE.MeshStandardMaterial({ color: 0xdff0ff, map: glassTex(), transparent: true, opacity: 0.32, roughness: 0.05, depthWrite: false, emissive: 0x9fc8ff, emissiveIntensity: 0.0 });
  S.glass = plane(scene, M.x1 - M.x0, M.y1 - M.y0, S.glassMat, 0, (M.y0 + M.y1) / 2, 0.02);
  // the rule note
  S.note = plane(scene, 1.6, 1.6, new THREE.MeshStandardMaterial({ map: noteTex(), roughness: 0.8 }), 4.4, 7.8, 0.34);
  S.note.rotation.z = -0.07;
  // blanket over the mirror + blanket heap on the floor
  const fm = new THREE.MeshStandardMaterial({ map: fabricTex(), roughness: 0.95 });
  S.cover = new THREE.Mesh(rbox(7.4, 6.6, 0.16, 0.06), fm); S.cover.position.set(0, 6.35, 0.7); S.cover.castShadow = true; S.cover.visible = false; scene.add(S.cover);
  S.heap = new THREE.Group(); scene.add(S.heap); S.heap.visible = false;
  for (const [x, y, z, w, h, d, r] of [[-0.6, 0.35, 3.4, 3.6, 0.7, 2.6, 0.2], [0.9, 0.55, 3.9, 2.6, 0.9, 2.0, -0.4], [-0.2, 0.95, 3.7, 2.2, 0.6, 1.6, 0.7]]) {
    const m = new THREE.Mesh(rbox(w, h, d, 0.3), fm); m.position.set(x, y, z); m.rotation.y = r; m.castShadow = true; S.heap.add(m);
  }
  S.brush = { girl: giveBrush(S.chars.girl, 0x3b6fd1), mom: giveBrush(S.chars.mom, 0xe8738f), girlR: giveBrush(S.refl.girl, 0x3b6fd1), momR: giveBrush(S.refl.mom, 0xe8738f) };
  S.dropBrush = brushMesh(0x3b6fd1); S.dropBrush.visible = false; scene.add(S.dropBrush);
  // a soft fill we can steer onto faces
  S.fill = new THREE.PointLight(0xffe6d0, 0, 14, 1.5); scene.add(S.fill);
  return S;
}

// ---------------------------------------------------------------- mom's room
const RW = 20, RD = 18, RH = 13;
export const MIRROR_M = { x0: -2.4, x1: 2.4, y0: 0.5, y1: 10.0 };

function momInto(g, o) {
  const M = MIRROR_M;
  const wp = (w, h) => new THREE.MeshStandardMaterial({ map: wallpaperTex(w / 2.5, h / 2.5), roughness: 0.9 });
  const sideM = wp(RD, RH);
  wallBox(g, wp(7.6, RH), 7.6, RH, 0.3, -6.2, RH / 2, 0.15);
  wallBox(g, wp(7.6, RH), 7.6, RH, 0.3, 6.2, RH / 2, 0.15);
  wallBox(g, sideM, 4.8, M.y0, 0.3, 0, M.y0 / 2, 0.15);
  wallBox(g, sideM, 4.8, RH - M.y1, 0.3, 0, (RH + M.y1) / 2, 0.15);
  wallBox(g, sideM, 0.4, RH, RD, -RW / 2 - 0.2, RH / 2, RD / 2);
  wallBox(g, sideM, 0.4, RH, RD, RW / 2 + 0.2, RH / 2, RD / 2);
  // far wall with door (x 3.2..6.8)
  wallBox(g, sideM, 13.2, RH, 0.4, -3.4, RH / 2, RD + 0.2);
  wallBox(g, sideM, 3.2, RH, 0.4, 8.4, RH / 2, RD + 0.2);
  wallBox(g, sideM, 3.6, RH - 7.4, 0.4, 5.0, (RH + 7.4) / 2, RD + 0.2);
  for (const x of [3.05, 6.95]) box(g, 0.3, 7.6, 0.6, 0x5a3a22, x, 3.8, RD, { r: 0.05 });
  box(g, 4.2, 0.3, 0.6, 0x5a3a22, 5.0, 7.55, RD, { r: 0.05 });
  const hallM = mat(0x2e2a40, { roughness: 1 });
  wallBox(g, hallM, 8, 8, 0.3, 5, 4, RD + 6); wallBox(g, hallM, 0.3, 8, 6, 1.0, 4, RD + 3); wallBox(g, hallM, 0.3, 8, 6, 9.0, 4, RD + 3);
  plane(g, 8, 6, mat(0x3a2e28), 5, 0.01, RD + 3, -Math.PI / 2); wallBox(g, hallM, 8, 0.3, 6, 5, 8, RD + 3);
  const hl = new THREE.PointLight(0xffc98a, 5, 12, 1.6); hl.position.set(5, 6.5, RD + 4); g.add(hl);
  // the door leaf, swung open against the inside of the far wall
  const leafP = new THREE.Group(); leafP.position.set(6.8, 0, RD - 0.1); g.add(leafP);
  box(leafP, 3.0, 7.2, 0.25, 0x8a5a3a, 1.6, 3.6, -0.2, { r: 0.06 }); box(leafP, 0.3, 0.3, 0.4, 0xd6b25a, 2.8, 3.6, -0.45, { r: 0.08 });
  // floor, ceiling, skirting
  plane(g, RW, RD + 0.4, new THREE.MeshStandardMaterial({ map: plankTex(RW / 6, RD / 6), roughness: 0.6 }), 0, 0, RD / 2, -Math.PI / 2);
  plane(g, RW, RD, mat(0xe9e2d6), 0, RH, RD / 2, Math.PI / 2);
  box(g, RW, 0.5, 0.2, 0x5a3a22, 0, 0.25, 0.4, { r: 0.04, cast: false });
  // ornate gold frame
  const gold = { matOpts: { roughness: 0.3, metalness: 0.7 } };
  box(g, 5.8, 0.5, 0.4, 0xd6b25a, 0, M.y1 + 0.25, 0.45, { r: 0.12, ...gold });
  box(g, 5.8, 0.5, 0.4, 0xd6b25a, 0, M.y0 - 0.1, 0.45, { r: 0.12, ...gold });
  box(g, 0.5, M.y1 - M.y0 + 0.8, 0.4, 0xd6b25a, M.x0 - 0.25, (M.y0 + M.y1) / 2, 0.45, { r: 0.12, ...gold });
  box(g, 0.5, M.y1 - M.y0 + 0.8, 0.4, 0xd6b25a, M.x1 + 0.25, (M.y0 + M.y1) / 2, 0.45, { r: 0.12, ...gold });
  box(g, 1.6, 0.9, 0.4, 0xd6b25a, 0, M.y1 + 0.75, 0.45, { r: 0.3, ...gold });
  // bed along the left wall
  box(g, 0.5, 5.2, 9, -RW / 2 + 0.25, 2.6, 9, { r: 0.12, matOpts: {} });
  box(g, 6.6, 1.4, 9, -6.6, 0.9, 9, { r: 0.1 });
  box(g, 6.4, 1.1, 8.8, -6.6, 2.1, 9, { r: 0.2 });
  for (const z of [6.9, 11.1]) box(g, 1.7, 0.7, 3.4, 0xffffff, -8.7, 2.95, z, { r: 0.25 });
  box(g, 4.6, 0.55, 8.9, 0x3e5aa0, -5.6, 2.8, 9, { r: 0.22 });
  // nightstand + lamp
  box(g, 2.4, 2.6, 2.2, 0x7a4f32, -8.6, 1.3, 2.6, { r: 0.1 });
  box(g, 0.2, 1.6, 0.2, 0xd9c7a8, -8.6, 3.4, 2.6, { r: 0.05 });
  const shade = new THREE.Mesh(geo('mshade', () => new THREE.CylinderGeometry(0.6, 0.95, 1.1, 16, 1, true)), new THREE.MeshStandardMaterial({ color: 0xfff1d8, emissive: 0xffb870, emissiveIntensity: 1.4, side: THREE.DoubleSide }));
  shade.position.set(-8.6, 4.6, 2.6); g.add(shade);
  const lampL = new THREE.PointLight(0xffb870, 20, 24, 1.5); lampL.position.set(-8.6, 4.4, 3.4); g.add(lampL);
  // window on the right wall (moonlight)
  box(g, 0.3, 5.4, 4.6, 0xf6f3ec, RW / 2 - 0.05, 7.5, 9, { r: 0.06 });
  plane(g, 4.0, 4.8, new THREE.MeshStandardMaterial({ color: 0x0c1430, emissive: 0x4f6fd6, emissiveIntensity: 0.9 }), RW / 2 - 0.22, 7.5, 9, 0, -Math.PI / 2);
  for (const z of [6.2, 11.8]) box(g, 0.3, 7.2, 1.2, 0x7a5a8a, RW / 2 - 0.4, 7.2, z, { r: 0.1 });
  // rug, plant, pictures
  const rug = new THREE.Mesh(geo('mrug', () => new THREE.CircleGeometry(3.4, 32)), mat(0xa8404a, { roughness: 1 })); rug.rotation.x = -Math.PI / 2; rug.position.set(0, 0.03, 4.4); g.add(rug);
  const pot = new THREE.Mesh(geo('pot', () => new THREE.CylinderGeometry(0.8, 0.6, 1.4, 16)), mat(0xc4683a)); pot.position.set(8.4, 0.7, 2.2); g.add(pot);
  for (const [x, y, z, s] of [[8.4, 2.2, 2.2, 1.3], [8.0, 3.2, 2.0, 1.0], [8.8, 3.0, 2.5, 0.9]]) box(g, s, s, s, 0x4fae45, x, y, z, { r: 0.3 });
  for (const [x, c] of [[-6.4, '#f3dcae'], [6.4, '#bfe3ff']]) {
    box(g, 2.6, 3.2, 0.2, 0x5a3a22, x, 7.8, 0.4, { r: 0.05 });
    plane(g, 2.2, 2.8, new THREE.MeshStandardMaterial({ map: canvasTex(64, 80, (c2, W, H) => { c2.fillStyle = c; c2.fillRect(0, 0, W, H); c2.fillStyle = '#e8738f'; c2.beginPath(); c2.arc(W / 2, H * 0.45, 16, 0, 7); c2.fill(); c2.fillStyle = '#5fae4b'; c2.fillRect(0, H * 0.75, W, H); }) }), x, 7.8, 0.52);
  }
  return { lampL, hl, leafP };
}

export function makeMomRoom() {
  const S = makeMirrorScene(momInto, { night: true, room: true }, ['mom', 'girl'], ['mom', 'girl']);
  const scene = S.scene, M = MIRROR_M;
  const moon = new THREE.DirectionalLight(0x9fb4ff, 1.6); moon.position.set(40, 26, 8); moon.target.position.set(0, 0, 8);
  moon.castShadow = true; moon.shadow.mapSize.set(1024, 1024); Object.assign(moon.shadow.camera, { left: -26, right: 26, top: 20, bottom: -20, far: 90 });
  scene.add(moon); scene.add(moon.target); S.moon = moon;
  S.glassMat = new THREE.MeshStandardMaterial({ color: 0xdff0ff, map: glassTex(), transparent: true, opacity: 0.4, roughness: 0.05, depthWrite: false });
  S.glass = plane(scene, M.x1 - M.x0, M.y1 - M.y0, S.glassMat, 0, (M.y0 + M.y1) / 2, 0.02);
  const fm = new THREE.MeshStandardMaterial({ map: fabricTex(), roughness: 0.95 });
  S.cover = new THREE.Mesh(rbox(6.0, 10.4, 0.16, 0.06), fm); S.cover.position.set(0, 5.3, 0.75); S.cover.castShadow = true; S.cover.visible = false; scene.add(S.cover);
  S.fill = new THREE.PointLight(0xc8d4ff, 0, 14, 1.5); scene.add(S.fill);
  return S;
}

// kitchen extras: a pan with a pancake, and a spatula for mom
export function kitchenExtras(S) {
  if (S.pan) return;
  const pan = new THREE.Group(); S.scene.add(pan); S.pan = pan;
  const body = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.0, 0.32, 24), mat(0x2b2b33, { roughness: 0.4, metalness: 0.4 })); pan.add(body);
  box(pan, 2.0, 0.18, 0.3, 0x2b2b33, 1.9, 0.05, 0, { r: 0.06 });
  S.flip = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.85, 0.2, 22), mat(0xe0a456, { roughness: 0.7 })); S.flip.castShadow = true; S.scene.add(S.flip);
  const stove = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.08, 2.8), mat(0x1d1d24, { roughness: 0.3 })); stove.position.set(-6.6, 4.53, 1.9); S.scene.add(stove);
  for (const [x, z] of [[-7.6, 1.4], [-5.6, 1.4], [-7.6, 2.5], [-5.6, 2.5]]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.06, 6, 20), mat(0x55555f)); r.rotation.x = Math.PI / 2; r.position.set(x, 4.6, z); S.scene.add(r); }
  const sp = new THREE.Group();
  box(sp, 0.14, 1.3, 0.14, 0x7a4f32, 0, 0, 0, { r: 0.05 });
  box(sp, 0.7, 0.05, 0.6, 0x9aa0a8, 0, -0.75, 0.15, { r: 0.03 });
  sp.position.set(0, -1.9, 0.3); sp.rotation.set(-1.2, 0, 0);
  S.chars.mom.shR.add(sp); S.spatula = sp;
}
