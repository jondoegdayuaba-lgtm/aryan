// Sets for "The Midnight Ice Cream Truck": the truck, its freezer, menus, notes, mailbox.
import * as THREE from 'three';
import { box, mat, rbox, geo, canvasTex, glowSprite, rng } from '/src/lib.js';
import { Character, LOOKS, faceTexture } from '/src/char.js';
import * as SETS from '/src/sets.js';

const FLAVORS = [
  ['Vanilla', '#fff1c9'], ['Chocolate', '#7a4a2e'], ['Strawberry', '#ff9fb8'],
  ['Mint Chip', '#9ef0c4'], ['Bubblegum', '#8fd3ff'], ['Cookie Dough', '#e9c58f'],
];

// Menu texture. bottom: null (blank line), 'you' (scrawled red), 'leo' (with Leo's face)
export function menuTex(bottom = null, { paper = false } = {}) {
  return canvasTex(512, 720, (g, W, H) => {
    g.fillStyle = paper ? '#fffaf0' : '#fff6e6'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#ff6f91'; g.fillRect(0, 0, W, 120);
    for (let i = 0; i < W; i += 40) { g.fillStyle = '#ffffff'; g.beginPath(); g.arc(i + 20, 120, 18, 0, Math.PI); g.fill(); }
    g.font = '900 72px Montserrat, Arial Black, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.lineWidth = 10; g.strokeStyle = '#7a1f3d'; g.strokeText('MENU', W / 2, 62); g.fillStyle = '#fff'; g.fillText('MENU', W / 2, 62);
    g.textAlign = 'left'; g.font = '800 40px Montserrat, Arial, sans-serif';
    FLAVORS.forEach(([name, col], i) => {
      const y = 180 + i * 72;
      g.fillStyle = col; g.beginPath(); g.arc(64, y, 24, 0, Math.PI * 2); g.fill();
      g.lineWidth = 4; g.strokeStyle = '#5a3a2a'; g.stroke();
      g.fillStyle = '#4a2a3a'; g.fillText(name, 110, y + 2);
      g.textAlign = 'right'; g.fillText('$1', W - 36, y + 2); g.textAlign = 'left';
    });
    g.strokeStyle = 'rgba(90,58,42,0.35)'; g.setLineDash([10, 10]); g.lineWidth = 3;
    g.beginPath(); g.moveTo(40, 618); g.lineTo(W - 40, 618); g.stroke(); g.setLineDash([]);
    if (bottom === 'you') {
      g.save(); g.translate(W / 2, 664); g.rotate(-0.05);
      g.font = 'italic 900 78px Montserrat, Arial Black, sans-serif'; g.textAlign = 'center';
      g.fillStyle = '#c4121f'; g.shadowColor = 'rgba(196,18,31,0.6)'; g.shadowBlur = 12; g.fillText('YOU', 0, 0);
      g.restore();
    } else if (bottom === 'leo') {
      g.fillStyle = '#7fd69a'; g.beginPath(); g.arc(64, 664, 26, 0, Math.PI * 2); g.fill();
      g.lineWidth = 4; g.strokeStyle = '#5a3a2a'; g.stroke();
      g.fillStyle = '#c4121f'; g.font = '900 50px Montserrat, Arial Black, sans-serif'; g.fillText('Leo', 110, 666);
      g.textAlign = 'right'; g.fillText('NEW!', W - 36, 666);
    }
  });
}

// just the scrawled "YOU" on a transparent sheet, laid over the menu's empty bottom line
function youTex() {
  return canvasTex(512, 720, (g, W) => {
    g.clearRect(0, 0, W, 720);
    g.save(); g.translate(W / 2, 664); g.rotate(-0.05);
    g.font = 'italic 900 78px Montserrat, Arial Black, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = '#c4121f'; g.shadowColor = 'rgba(160,0,20,0.8)'; g.shadowBlur = 14; g.fillText('YOU', 0, 0);
    g.restore();
  });
}

function stripeTex(a = '#ff6f91', b = '#ffffff', n = 8) {
  return canvasTex(256, 64, (g, W, H) => { for (let i = 0; i < n; i++) { g.fillStyle = i % 2 ? b : a; g.fillRect(i * W / n, 0, W / n, H); } });
}

function signTex() {
  return canvasTex(512, 128, (g, W, H) => {
    g.fillStyle = '#fff6e6'; g.fillRect(0, 0, W, H);
    g.font = '900 84px Montserrat, Arial Black, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.lineWidth = 12; g.strokeStyle = '#7a1f3d'; g.strokeText('ICE CREAM', W / 2, H / 2 + 4);
    g.fillStyle = '#ff6f91'; g.fillText('ICE CREAM', W / 2, H / 2 + 4);
  });
}

export function noteTex() {
  return canvasTex(128, 128, (g) => {
    g.font = '900 104px Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.lineWidth = 10; g.strokeStyle = '#3a1a5a'; g.strokeText('♪', 64, 70); g.fillStyle = '#ffffff'; g.fillText('♪', 64, 70);
  });
}

// The truck. Origin at road level, body centred on x; serving window on the -z side.
export function makeTruck(parent, { night = true } = {}) {
  const T = new THREE.Group(); parent.add(T);
  const pink = 0xf59ab4, cream = 0xf3e3c0, mint = 0x8fe0b4;
  const wall = (w, h, d, x, y, z, c = pink) => box(T, w, h, d, c, x, y, z, { r: 0.08 });
  // chassis + wheels
  box(T, 18.6, 1.0, 6.6, 0x2b2f3a, 0.4, 1.7, 0, { r: 0.1 });
  const wg = geo('truckWheel', () => { const c = new THREE.CylinderGeometry(1.25, 1.25, 0.9, 22); c.rotateX(Math.PI / 2); return c; });
  for (const [wx, wz] of [[-6, 3.3], [-6, -3.3], [6.6, 3.3], [6.6, -3.3]]) {
    const w = new THREE.Mesh(wg, mat(0x16181d, { roughness: 0.9 })); w.position.set(wx, 1.25, wz); w.castShadow = true; T.add(w);
    const hub = new THREE.Mesh(geo('hub', () => { const c = new THREE.CylinderGeometry(0.55, 0.55, 0.95, 16); c.rotateX(Math.PI / 2); return c; }), mat(0xdedede, { metalness: 0.6, roughness: 0.3 }));
    hub.position.set(wx, 1.25, wz); T.add(hub);
  }
  // hollow body (x -9..4), window hole on -z wall: x -5.5..0.5, y 4.6..8.2
  wall(13.4, 0.4, 7.0, -2.5, 2.2, 0, 0xe8e2da);
  box(T, 13.8, 0.7, 7.6, cream, -2.5, 9.55, 0, { r: 0.25 });
  wall(13.4, 7.4, 0.4, -2.5, 5.6, 3.3);
  wall(0.4, 7.4, 7.0, -9.0, 5.6, 0); wall(0.4, 7.4, 7.0, 4.0, 5.6, 0);
  wall(13.4, 2.4, 0.4, -2.5, 3.4, -3.3);
  wall(13.4, 1.0, 0.4, -2.5, 8.7, -3.3);
  wall(3.5, 3.6, 0.4, -7.25, 6.4, -3.3); wall(3.5, 3.6, 0.4, 2.25, 6.4, -3.3);
  // stripes on both long sides
  for (const z of [-3.52, 3.52]) {
    box(T, 13.42, 0.7, 0.06, cream, -2.5, 3.1, z, { r: 0.02, cast: false });
    box(T, 13.42, 0.35, 0.06, mint, -2.5, 2.55, z, { r: 0.02, cast: false });
  }
  // cab
  box(T, 5.0, 5.6, 6.6, cream, 6.6, 4.5, 0, { r: 0.45 });
  box(T, 4.6, 1.2, 6.62, pink, 6.6, 2.4, 0, { r: 0.2 });
  box(T, 0.2, 2.2, 5.4, 0x1d2a3d, 9.05, 5.7, 0, { r: 0.08, matOpts: { roughness: 0.15, metalness: 0.3 } });
  for (const z of [-3.32, 3.32]) box(T, 2.6, 2.0, 0.1, 0x1d2a3d, 6.9, 5.7, z, { r: 0.08, matOpts: { roughness: 0.15, metalness: 0.3 } });
  const hl = night ? { emissive: 0xfff3d0, emissiveIntensity: 3.0 } : {};
  for (const z of [-2.3, 2.3]) box(T, 0.25, 0.8, 1.1, 0xfff7dd, 9.15, 3.2, z, { r: 0.1, matOpts: hl });
  box(T, 0.4, 0.6, 6.4, 0xd0d4dc, 9.2, 1.9, 0, { r: 0.15, matOpts: { metalness: 0.5, roughness: 0.3 } });
  // counter + awning
  box(T, 6.6, 0.3, 1.5, 0xe6ddd5, -2.5, 4.6, -3.95, { r: 0.08 });
  const awn = new THREE.Mesh(rbox(7.2, 0.14, 2.6, 0.04), new THREE.MeshStandardMaterial({ map: stripeTex(), roughness: 0.7 }));
  awn.position.set(-2.5, 8.95, -4.5); awn.rotation.x = -0.38; awn.castShadow = true; T.add(awn);
  // menu board (+ the scrawled bottom line, revealed by opacity)
  const menuMat = new THREE.MeshStandardMaterial({ map: menuTex(null), roughness: 0.6, emissive: new THREE.Color(0xffffff), emissiveMap: null, emissiveIntensity: 0 });
  const menu = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 4.2), menuMat); menu.position.set(2.25, 6.3, -3.57); menu.rotation.y = Math.PI; T.add(menu);
  box(T, 3.3, 4.5, 0.1, 0x7a1f3d, 2.25, 6.3, -3.48, { r: 0.04, cast: false });
  const youMat = new THREE.MeshBasicMaterial({ map: youTex(), transparent: true, opacity: 0, depthWrite: false, color: 0xdddddd });
  const youPlane = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 4.2), youMat); youPlane.position.set(2.25, 6.3, -3.6); youPlane.rotation.y = Math.PI; T.add(youPlane);
  // roof: sign, giant cone, speaker horn
  for (const z of [-1.2, 1.2]) {
    const sg = new THREE.Mesh(new THREE.PlaneGeometry(8, 2), new THREE.MeshStandardMaterial({ map: signTex(), roughness: 0.5,
      emissive: new THREE.Color(night ? 0xffd9e4 : 0x000000), emissiveMap: signTex(), emissiveIntensity: night ? 0.2 : 0 }));
    sg.position.set(-1.5, 11.0, z); sg.rotation.y = z < 0 ? Math.PI : 0; T.add(sg);
  }
  box(T, 8.2, 2.2, 2.3, 0xffffff, -1.5, 11.0, 0, { r: 0.1 });
  const cone = new THREE.Mesh(geo('bigCone', () => { const c = new THREE.ConeGeometry(1.2, 3.4, 18); c.rotateX(Math.PI); return c; }), mat(0xd9a05b, { roughness: 0.8 }));
  cone.position.set(-7, 11.6, 0); cone.castShadow = true; T.add(cone);
  const sc = geo('scoop', () => new THREE.SphereGeometry(1, 24, 16));
  for (const [y, c, s] of [[13.6, 0xff9fb8, 1.35], [14.9, 0xfff1c9, 1.1]]) { const m = new THREE.Mesh(sc, mat(c, { roughness: 0.6 })); m.position.set(-7, y, 0); m.scale.setScalar(s); m.castShadow = true; T.add(m); }
  const cherry = new THREE.Mesh(sc, mat(0xd91f3a, { roughness: 0.3 })); cherry.position.set(-7, 16.15, 0); cherry.scale.setScalar(0.35); T.add(cherry);
  const horn = new THREE.Mesh(geo('horn', () => { const c = new THREE.CylinderGeometry(0.9, 0.25, 1.6, 16, 1, true); c.rotateZ(-Math.PI / 2); return c; }),
    new THREE.MeshStandardMaterial({ color: 0xdedede, metalness: 0.7, roughness: 0.3, side: THREE.DoubleSide }));
  horn.position.set(3.6, 10.6, 0); T.add(horn);
  box(T, 0.6, 0.7, 0.6, 0x888888, 2.6, 10.2, 0, { r: 0.1 });
  // string lights along the serving side + roof edge
  const bulbs = [];
  const cols = [0xff6f91, 0xffe066, 0x6fe3ff, 0x9ef07a];
  const bg = geo('bulb', () => new THREE.SphereGeometry(0.17, 10, 8));
  const bulbAt = (x, y, z, i) => {
    const m = new THREE.MeshStandardMaterial({ color: cols[i % 4], emissive: new THREE.Color(cols[i % 4]), emissiveIntensity: night ? 1.4 : 0.3 });
    const b = new THREE.Mesh(bg, m); b.position.set(x, y, z); T.add(b); bulbs.push(m);
  };
  for (let i = 0; i < 12; i++) bulbAt(-5.9 + i * 0.62, 8.2 - 0.18 * Math.sin(((i % 4) / 4) * Math.PI), -5.78, i);       // awning edge
  for (let i = 0; i < 20; i++) bulbAt(-8.9 + i * 0.68, 9.9, -3.86, i + 1);                                              // roof edge
  // interior: shelves with cones, warm light, freezer chest with tubs
  box(T, 12.6, 0.2, 1.0, 0xffffff, -2.5, 7.2, 2.7, { r: 0.04 });
  for (let i = 0; i < 9; i++) {
    const c2 = new THREE.Mesh(geo('smallCone', () => { const c = new THREE.ConeGeometry(0.22, 0.7, 10); c.rotateX(Math.PI); return c; }), mat(0xd9a05b));
    c2.position.set(-7.5 + i * 1.2, 7.7, 2.7); T.add(c2);
    const s2 = new THREE.Mesh(sc, mat(parseInt(FLAVORS[i % 6][1].slice(1), 16))); s2.position.set(-7.5 + i * 1.2, 8.15, 2.7); s2.scale.setScalar(0.28); T.add(s2);
  }
  const fz = new THREE.Group(); fz.position.set(-6.2, 2.4, 1.4); T.add(fz);
  box(fz, 4.6, 2.6, 2.8, 0xf4f6fa, 0, 1.3, 0, { r: 0.12 });
  const tubs = [];
  const tubCols = [0xfff1c9, 0x7a4a2e, 0xff9fb8, 0x9ef0c4, 0x8fd3ff, 0x7fd69a];
  for (let i = 0; i < 6; i++) {
    const tg = new THREE.Group(); tg.position.set(-1.4 + (i % 3) * 1.4, 2.45, -0.6 + Math.floor(i / 3) * 1.2); fz.add(tg);
    box(tg, 1.2, 0.5, 1.0, 0xc9ced8, 0, 0, 0, { r: 0.06 });
    box(tg, 1.05, 0.1, 0.85, tubCols[i], 0, 0.27, 0, { r: 0.04, matOpts: { roughness: 0.8 } });
    tubs.push(tg);
  }
  // the Leo tub (hidden until he's put in): a label card
  const lab = canvasTex(256, 128, (g, W, H) => { g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); g.strokeStyle = '#c4121f'; g.lineWidth = 8; g.strokeRect(4, 4, W - 8, H - 8);
    g.font = '900 72px Montserrat, Arial Black, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#c4121f'; g.fillText('LEO', W / 2, H / 2 + 4); });
  const label = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.45), new THREE.MeshStandardMaterial({ map: lab, roughness: 0.6 }));
  label.position.set(0, 0.58, -0.42); label.rotation.set(0.5, Math.PI, 0); tubs[5].add(label);
  const lid = new THREE.Mesh(new THREE.PlaneGeometry(4.3, 2.5), new THREE.MeshStandardMaterial({ color: 0xbfe6ff, transparent: true, opacity: 0.35, roughness: 0.1, metalness: 0.2 }));
  lid.rotation.x = -Math.PI / 2; lid.position.set(0, 2.95, 0); fz.add(lid);
  let inside = null;
  if (night) { inside = new THREE.PointLight(0xffd6a0, 18, 18, 1.5); inside.position.set(-2.5, 8.4, 2.4); T.add(inside); }
  // scoop tool + scooped ball (with a face) for the freezer bit
  const scoopTool = new THREE.Group(); T.add(scoopTool); scoopTool.visible = false;
  box(scoopTool, 0.25, 2.2, 0.25, 0xdedede, 0, 1.1, 0, { r: 0.08, matOpts: { metalness: 0.7, roughness: 0.3 } });
  const ball = new THREE.Mesh(sc, mat(0x7fd69a, { roughness: 0.7 })); ball.scale.setScalar(0.75); ball.position.y = 2.6; scoopTool.add(ball);
  const ballFace = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.95), new THREE.MeshStandardMaterial({ map: faceTexture('melt'), transparent: true, alphaTest: 0.3 }));
  ballFace.position.set(0, 2.6, 0.74); scoopTool.add(ballFace);
  return { T, bulbs, menuMat, youMat, tubs, lid, fz, inside, scoopTool, label };
}

// A cone with a scoop that wears somebody's face.
export function faceCone(parent, expr = 'happy') {
  const g = new THREE.Group(); parent.add(g);
  const c = new THREE.Mesh(geo('handCone', () => { const k = new THREE.ConeGeometry(0.42, 1.3, 14); k.rotateX(Math.PI); return k; }), mat(0xd9a05b, { roughness: 0.8 }));
  c.position.y = -0.65; g.add(c);
  const s = new THREE.Mesh(geo('scoop', () => new THREE.SphereGeometry(1, 24, 16)), mat(0x7fd69a, { roughness: 0.65 })); s.scale.setScalar(0.55); s.position.y = 0.32; g.add(s);
  const cap = new THREE.Mesh(geo('scoop', () => new THREE.SphereGeometry(1, 24, 16)), mat(0xd94a3d, { roughness: 0.5 })); cap.scale.set(0.5, 0.2, 0.5); cap.position.y = 0.78; g.add(cap);
  const f = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.62), new THREE.MeshStandardMaterial({ map: faceTexture(expr), transparent: true, alphaTest: 0.3 }));
  f.position.set(0, 0.34, 0.53); g.add(f);
  return g;
}

function mailbox(parent, x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g);
  box(g, 0.45, 3.6, 0.45, 0x6b4a33, 0, 1.8, 0, { r: 0.06 });
  box(g, 1.3, 1.2, 2.2, 0x3b6fd1, 0, 4.1, 0, { r: 0.4 });
  const flag = new THREE.Group(); flag.position.set(0.7, 4.1, 0.4); g.add(flag);
  box(flag, 0.1, 1.1, 0.25, 0xd94a3d, 0, 0.5, 0, { r: 0.03 }); box(flag, 0.1, 0.45, 0.6, 0xd94a3d, 0, 0.9, -0.3, { r: 0.03 });
  return { g, flag };
}

function notes(scene, n = 10) {
  const t = noteTex(); const out = [];
  for (let i = 0; i < n; i++) {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, color: [0xffffff, 0xffd1e0, 0xd1f6ff][i % 3] }));
    sp.visible = false; scene.add(sp); out.push(sp);
  }
  return out;
}

// ---------- set makers ----------
export function makeTruckStreet(night = true) {
  const S = SETS.makeStreet(night);
  S.truck = makeTruck(S.scene, { night });
  S.truck.T.position.set(0, 0, -6.4);
  S.notes = notes(S.scene, 12);
  for (const name of ['leo', 'vendor']) {
    const c = new Character(LOOKS[name]); c.root.visible = false; S.scene.add(c.root); S.chars[name] = c;
  }
  S.chars.girl.o.scale = 0.86; S.chars.leo.o.scale = 0.86;
  S.mail = mailbox(S.scene, 3.6, -16.9);
  // puddle + drips used when Leo melts
  S.puddle = new THREE.Mesh(geo('puddle', () => new THREE.SphereGeometry(1, 28, 12)), mat(0x7fd69a, { roughness: 0.25 }));
  S.puddle.visible = false; S.scene.add(S.puddle);
  S.drips = [];
  for (let i = 0; i < 7; i++) { const d = new THREE.Mesh(geo('drip', () => new THREE.SphereGeometry(0.22, 10, 8)), mat(i % 2 ? 0x48b36a : 0x7fd69a, { roughness: 0.3 })); d.visible = false; S.scene.add(d); S.drips.push(d); }
  S.cone = faceCone(S.scene, 'happy'); S.cone.visible = false;
  S.coins = [];
  for (let i = 0; i < 4; i++) {
    const c = new THREE.Mesh(geo('coin', () => new THREE.CylinderGeometry(0.32, 0.32, 0.08, 20)), mat(0xf2c14e, { metalness: 0.8, roughness: 0.25 }));
    c.visible = false; S.scene.add(c); S.coins.push(c);
  }
  if (night) {
    // coloured light the truck throws on the sidewalk + a cool key so kids' faces read
    S.truckGlow = new THREE.PointLight(0xff8fb8, 10, 22, 1.4); S.truckGlow.position.set(-2.5, 2.6, -13.5); S.scene.add(S.truckGlow);
    S.kidKey = new THREE.PointLight(0xb9c8ff, 0, 24, 1.4); S.scene.add(S.kidKey);
  }
  return S;
}

// Hand-held menu close-up (morning)
export function makeMenuHands() {
  const scene = new THREE.Scene();
  const S = { scene, chars: {} };
  scene.background = new THREE.Color(0xbfe3ff);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x8fbf6a, 1.6));
  const sun = new THREE.DirectionalLight(0xfff0d8, 2.2); sun.position.set(-5, 10, 8); scene.add(sun);
  // soft blurry backdrop: house siding + lawn bands
  const bg = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.MeshBasicMaterial({ map: canvasTex(64, 256, (g, W, H) => {
    const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#a9d3ef'); gr.addColorStop(0.55, '#d9efff'); gr.addColorStop(0.6, '#7cc35f'); gr.addColorStop(1, '#5fae4b');
    g.fillStyle = gr; g.fillRect(0, 0, W, H); }) }));
  bg.position.z = -14; scene.add(bg);
  S.paper = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 4.2), new THREE.MeshStandardMaterial({ map: menuTex('leo', { paper: true }), roughness: 0.8, side: THREE.DoubleSide }));
  scene.add(S.paper);
  S.hands = [];
  for (const s of [-1, 1]) {
    const h = new THREE.Group(); scene.add(h);
    box(h, 0.94, 1.5, 0.94, 0xf3c9a2, 0, -1.2, -0.2, { r: 0.045 });   // bare Roblox arm (the boy narrator)
    box(h, 0.9, 0.62, 0.9, 0xf3c9a2, 0, 0, 0, { r: 0.14 });
    S.hands.push(h);
  }
  return S;
}
