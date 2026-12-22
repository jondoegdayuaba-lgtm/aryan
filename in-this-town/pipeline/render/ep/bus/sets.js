// Sets for "The Saturday Bus": a grey Saturday-morning street with the yellow bus (folding door,
// fogged windows with kids behind them, Lily's window with RUN written in the fog), the girl's
// bedroom at dawn (painted view through the window), and the classroom on Monday.
import * as THREE from 'three';
import { box, mat, rbox, geo, canvasTex } from '/src/lib.js';
import { Character, LOOKS } from '/src/char.js';
import * as SETS from '/src/sets.js';
import { makeStreet5, MAX } from '/ep/wave/sets.js';

const FONT = 'Montserrat, Arial Black, sans-serif';
const YEL = 0xf5b90f, BLK = 0x1b1c20;
export const BRO = { ...MAX, hoodie: true };
export const LILY = { skin: 0xf3d0b0, hair: 0xd8692a, hairStyle: 'long', shirt: 0x9b6fe0, pants: 0x3e3a5c, shoes: 0xf4f4f4, sole: 0x9b6fe0, scale: 0.86 };
export const DRIVER = { skin: 0xe9dccf, hair: 0x6d6a66, hairStyle: 'short', shirt: 0x2e3a5c, pants: 0x22273a, collar: 0xdedede,
  hat: 'cap', hatColor: 0x2e3a5c, shoes: 0x1e1e1e, sole: 0x1e1e1e };
export const KIDS = [
  { ...LOOKS.leo, scale: 0.86 },
  { ...LOOKS.neighborA, scale: 0.86 },
  { skin: 0xf0c8a0, hair: 0x2b1d14, hairStyle: 'bob', shirt: 0x3bb0a0, pants: 0x34405e, shoes: 0xf4f4f4, sole: 0x3bb0a0, scale: 0.86 },
  { ...LOOKS.neighborB, scale: 0.86 },
  { skin: 0x8d5a3b, hair: 0x1a1414, hairStyle: 'short', shirt: 0xf2c94c, pants: 0x2f3550, shoes: 0xf2f2f2, sole: 0xd8483f, scale: 0.86 },
  { skin: 0xf6d2b0, hair: 0xe9b949, hairStyle: 'curly', shirt: 0xd8483f, pants: 0x3c3a5c, shoes: 0x2b2b33, sole: 0xf2f2f2, scale: 0.86 },
];

function addChar(S, name, look, parent) {
  const c = new Character(look); c.root.visible = false; (parent || S.scene).add(c.root); S.chars[name] = c; return c;
}

// ---------- fogged glass ----------
function fogTex(seed = 1, word = '') {
  return canvasTex(256, 256, (c, W, H) => {
    let s = seed * 9301 + 49297;
    const rnd = () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
    c.fillStyle = 'rgba(226,232,238,0.97)'; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 26; i++) {
      const g = c.createRadialGradient(rnd() * W, rnd() * H, 2, rnd() * W, rnd() * H, 30 + rnd() * 60);
      g.addColorStop(0, `rgba(245,248,252,${0.25 + rnd() * 0.3})`); g.addColorStop(1, 'rgba(245,248,252,0)');
      c.fillStyle = g; c.fillRect(0, 0, W, H);
    }
    // drips: thin clearer streaks
    c.globalCompositeOperation = 'destination-out';
    for (let i = 0; i < 7; i++) {
      const x = 10 + rnd() * (W - 20), y0 = rnd() * H * 0.5, len = 40 + rnd() * 120;
      const g = c.createLinearGradient(0, y0, 0, y0 + len); g.addColorStop(0, 'rgba(0,0,0,0.75)'); g.addColorStop(1, 'rgba(0,0,0,0.15)');
      c.strokeStyle = g; c.lineWidth = 3 + rnd() * 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y0); c.lineTo(x + rnd() * 4 - 2, y0 + len); c.stroke();
    }
    if (word) {
      c.font = `900 78px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = 'rgba(0,0,0,0.92)'; c.lineWidth = 10;
      c.strokeText(word, W / 2 - (3 - word.length) * 30, H * 0.36);
      // drips running down from the letters
      c.lineWidth = 6;
      for (let i = 0; i < word.length; i++) { const x = W / 2 - 60 + i * 60 + 6; c.beginPath(); c.moveTo(x, H * 0.52); c.lineTo(x + 2, H * 0.52 + 30 + i * 18); c.stroke(); }
    }
    c.globalCompositeOperation = 'source-over';
  });
}

function plateTex() {
  return canvasTex(256, 128, (c, W, H) => {
    c.fillStyle = '#f5b90f'; c.fillRect(0, 0, W, H);
    c.font = `900 64px ${FONT}`; c.textBaseline = 'middle'; c.fillStyle = '#1b1c20'; c.fillText('No.', 18, H / 2 + 4);
    c.fillStyle = '#1b1c20'; c.fillRect(140, 30, 96, 66); c.fillStyle = '#f5b90f'; c.fillRect(148, 38, 80, 50);
  });
}
function signTex() {
  return canvasTex(512, 96, (c, W, H) => {
    c.fillStyle = '#f5b90f'; c.fillRect(0, 0, W, H);
    c.font = `900 70px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#1b1c20'; c.fillText('SCHOOL BUS', W / 2, H / 2 + 4);
  });
}

// ---------- the bus ----------
// Local frame: front at +x, door on +z (just behind the windshield), floor top at y 2.4.
export function makeBus(parent) {
  const g = new THREE.Group(); parent.add(g);
  const B = { g };
  const yel = (w, h, d, x, y, z, r = 0.08) => box(g, w, h, d, YEL, x, y, z, { r });
  const blk = (w, h, d, x, y, z, r = 0.04) => box(g, w, h, d, BLK, x, y, z, { r });
  const X0 = -13, X1 = 10, WZ = 3.8;
  const WIN_Y0 = 6.1, WIN_Y1 = 8.7, WY = (WIN_Y0 + WIN_Y1) / 2, WH = WIN_Y1 - WIN_Y0;
  const DOOR = [7.4, 9.8];
  const winX = []; for (let i = 0; i < 8; i++) winX.push(-11.3 + i * 2.55);
  B.winX = winX;
  // floors
  box(g, DOOR[0] - X0, 0.4, 7.6, 0x2b2d33, (X0 + DOOR[0]) / 2, 2.2, 0, { r: 0.02 });
  box(g, X1 - DOOR[0], 0.4, 5.6, 0x2b2d33, (DOOR[0] + X1) / 2, 2.2, -1.0, { r: 0.02 });
  // steps inside the door
  box(g, 2.4, 0.5, 0.9, 0x2b2d33, 8.6, 0.7, 3.35, { r: 0.04 });
  box(g, 2.4, 1.2, 0.9, 0x2b2d33, 8.6, 1.1, 2.45, { r: 0.04 });
  for (const [y, z] of [[0.96, 3.75], [1.71, 2.9]]) box(g, 2.4, 0.06, 0.12, 0xf5d020, 8.6, y, z, { r: 0.01, cast: false });
  // roof + ends
  yel(X1 - X0 + 0.4, 0.7, 7.9, (X0 + X1) / 2, 10.1, 0, 0.32);
  yel(0.4, 8.9, 7.6, X0, 5.4, 0);
  // side walls (with window holes), +z has the door
  for (const s of [-1, 1]) {
    const z = s * WZ;
    const xEnd = s > 0 ? DOOR[0] : X1;
    yel(xEnd - X0, WIN_Y0 - 1.2, 0.4, (X0 + xEnd) / 2, (1.2 + WIN_Y0) / 2, z);
    yel(X1 - X0, 9.8 - WIN_Y1, 0.4, (X0 + X1) / 2, (WIN_Y1 + 9.8) / 2, z);
    // pillars between windows
    const pil = [X0 + 0.25, ...winX.map((x) => x + 1.275)];
    for (const px of pil) { if (s > 0 && px > DOOR[0] - 0.2) continue; yel(0.45, WH, 0.4, px, WY, z, 0.04); }
    if (s < 0) { yel(0.45, WH, 0.4, 9.8, WY, z, 0.04); }
    // black rub rails
    for (const y of [3.0, 4.4, 5.55]) blk(xEnd - X0, 0.16, 0.06, (X0 + xEnd) / 2, y, z + s * 0.22);
  }
  // pillar beside the door, above the door
  yel(0.3, 8.6, 0.4, X1 - 0.15, 5.5, WZ, 0.04);
  yel(1.9, WH, 0.4, 6.45, WY, WZ, 0.04);
  // front wall under the windshield
  yel(0.4, 4.8, 7.6, X1, 3.6, 0);
  // windshield
  const wsMat = new THREE.MeshStandardMaterial({ color: 0x1d2a3d, roughness: 0.12, metalness: 0.3, transparent: true, opacity: 0.55, depthWrite: false });
  const ws = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 3.3), wsMat); ws.position.set(X1 + 0.05, 7.55, 0); ws.rotation.y = Math.PI / 2; g.add(ws);
  blk(0.12, 3.4, 0.25, X1 + 0.1, 7.55, 0, 0.02);
  yel(0.4, 0.7, 7.6, X1, 9.55, 0);
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 0.85), new THREE.MeshStandardMaterial({ map: signTex(), roughness: 0.6 }));
  sign.position.set(X1 + 0.22, 9.55, 0); sign.rotation.y = Math.PI / 2; g.add(sign);
  const signB = sign.clone(); signB.position.set(X0 - 0.22, 9.0, 0); signB.rotation.y = -Math.PI / 2; g.add(signB);
  // warning lights
  B.flashMats = [];
  for (const [x, rotY] of [[X1 + 0.22, Math.PI / 2], [X0 - 0.22, -Math.PI / 2]]) {
    for (const z of [-3.2, -2.4, 2.4, 3.2]) {
      const m = new THREE.MeshStandardMaterial({ color: Math.abs(z) > 3 ? 0xd9261c : 0xf29a1d, emissive: new THREE.Color(Math.abs(z) > 3 ? 0xff2a1a : 0xffa020), emissiveIntensity: 0.15, roughness: 0.3 });
      const l = new THREE.Mesh(geo('busFlash', () => { const c = new THREE.CylinderGeometry(0.3, 0.3, 0.2, 16); c.rotateZ(Math.PI / 2); return c; }), m);
      l.position.set(x, 10.05, z); g.add(l); B.flashMats.push(m);
    }
  }
  // hood, grille, lights, bumper
  yel(3.5, 4.0, 7.0, 11.7, 3.4, 0, 0.5);
  blk(0.12, 2.3, 3.6, 13.46, 3.7, 0, 0.06);
  for (let i = 0; i < 5; i++) box(g, 0.14, 0.12, 3.4, 0x55585f, 13.52, 2.8 + i * 0.45, 0, { r: 0.02, cast: false });
  B.headMats = [];
  for (const z of [-2.55, 2.55]) {
    const m = new THREE.MeshStandardMaterial({ color: 0xfff7dd, emissive: new THREE.Color(0xfff3d0), emissiveIntensity: 0.25, roughness: 0.2 });
    const h = new THREE.Mesh(geo('busHead', () => { const c = new THREE.CylinderGeometry(0.55, 0.55, 0.25, 22); c.rotateZ(Math.PI / 2); return c; }), m);
    h.position.set(13.45, 4.3, z); g.add(h); B.headMats.push(m);
    blk(0.25, 1.4, 1.4, 13.35, 4.3, z, 0.15);
  }
  blk(0.6, 0.8, 8.0, 13.7, 1.7, 0, 0.12);
  blk(0.6, 0.8, 8.0, X0 - 0.3, 1.7, 0, 0.12);
  // number plates: "No." and nothing
  const pm = new THREE.MeshStandardMaterial({ map: plateTex(), roughness: 0.6 });
  for (const [x, z, ry] of [[-10.6, -WZ - 0.23, Math.PI], [6.0, -WZ - 0.23, Math.PI]]) {
    const p = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.1), pm); p.position.set(x, 4.95, z); p.rotation.y = ry; g.add(p);
  }
  const fp = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 1.0), pm); fp.position.set(13.53, 5.0, 0); fp.rotation.y = Math.PI / 2; g.add(fp);
  B.plateFront = fp;
  // wheels + wells
  B.wheels = [];
  const wg = geo('busWheel', () => { const c = new THREE.CylinderGeometry(1.55, 1.55, 1.0, 26); c.rotateX(Math.PI / 2); return c; });
  const hg = geo('busHub', () => { const c = new THREE.CylinderGeometry(0.7, 0.7, 1.05, 16); c.rotateX(Math.PI / 2); return c; });
  const well = geo('busWell', () => { const c = new THREE.CylinderGeometry(1.95, 1.95, 0.06, 28); c.rotateX(Math.PI / 2); return c; });
  for (const wx of [-7.6, 11.3]) for (const s of [-1, 1]) {
    const w = new THREE.Mesh(wg, mat(0x16181d, { roughness: 0.9 })); w.position.set(wx, 1.55, s * (wx > 10 ? 3.45 : 3.75)); w.castShadow = true; g.add(w);
    const hb = new THREE.Mesh(hg, mat(0xd9261c, { roughness: 0.5 })); hb.position.copy(w.position); g.add(hb);
    const wl = new THREE.Mesh(well, mat(0x111214, { roughness: 1 })); wl.position.set(wx, 1.55, s * (wx > 10 ? 3.52 : 4.02)); g.add(wl);
    B.wheels.push(w, hb);
  }
  // stop arm (street side), folded
  const oct = new THREE.Mesh(new THREE.CircleGeometry(0.75, 8), mat(0xd9261c, { roughness: 0.5 }));
  oct.position.set(8.4, 5.4, -WZ - 0.3); oct.rotation.set(0, Math.PI, Math.PI / 8); g.add(oct);
  // folding door: two glass panels hinged at the outer edges
  const panel = (hx, sgn) => {
    const pv = new THREE.Group(); pv.position.set(hx, 0, WZ - 0.05); g.add(pv);
    const p = new THREE.Group(); p.position.x = sgn * 0.6; pv.add(p);
    for (const x of [-0.55, 0.55]) box(p, 0.12, 6.6, 0.14, BLK, x, 5.55, 0, { r: 0.03 });
    for (const y of [2.3, 5.75, 8.8]) box(p, 1.2, 0.14, 0.14, BLK, 0, y, 0, { r: 0.03 });
    const gm = new THREE.MeshStandardMaterial({ color: 0x8ea3b8, roughness: 0.12, metalness: 0.45, transparent: true, opacity: 0.7, depthWrite: false });
    const gl = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 2.95), gm); gl.position.set(0, 7.27, 0.02); p.add(gl);
    const gl2 = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 3.3), gm); gl2.position.set(0, 4.02, 0.02); p.add(gl2);
    return pv;
  };
  B.doorA = panel(DOOR[0], 1); B.doorB = panel(DOOR[1], -1);
  B.setDoor = (k) => { B.doorA.rotation.y = 1.45 * k; B.doorB.rotation.y = -1.45 * k; };
  // interior: dark panels, seats, ceiling light
  const inner = mat(0x3b3f48, { roughness: 0.9 });
  for (const s of [-1, 1]) { const xe = s > 0 ? 7.2 : 9.8; const m = new THREE.Mesh(new THREE.BoxGeometry(xe + 12.8, 3.6, 0.1), inner); m.position.set((xe - 12.8) / 2, 4.2, s * (WZ - 0.26)); g.add(m); }
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(X1 - X0, 7.4), mat(0xd8d8d0, { roughness: 0.9 })); ceil.rotation.x = Math.PI / 2; ceil.position.set((X0 + X1) / 2, 9.74, 0); g.add(ceil);
  const seatM = mat(0x3f6e52, { roughness: 0.7 });
  for (const x of winX) for (const s of [-1, 1]) {
    if (s > 0 && x > 6) continue;
    const zc = s * 2.0;
    const c1 = new THREE.Mesh(rbox(2.0, 0.6, 3.1, 0.15), seatM); c1.position.set(x, 3.9, zc); g.add(c1);
    const c2 = new THREE.Mesh(rbox(0.4, 2.6, 3.1, 0.15), seatM); c2.position.set(x - 1.05, 5.4, zc); g.add(c2);
  }
  // steering wheel + driver's seat
  const sw = new THREE.Mesh(geo('steer', () => new THREE.TorusGeometry(0.75, 0.09, 8, 24)), mat(0x1b1c20, { roughness: 0.5 }));
  sw.position.set(9.55, 5.5, -2.0); sw.rotation.set(0, Math.PI / 2, 0); sw.rotation.z = 0.5; g.add(sw);
  box(g, 2.0, 0.6, 2.2, 0x2b2d33, 8.6, 3.9, -2.0, { r: 0.12 });
  B.inLight = new THREE.PointLight(0xe6eeff, 7, 26, 1.2); B.inLight.position.set(-1.5, 8.8, 0.5); g.add(B.inLight);
  // fogged windows (house side + street side), Lily's window is #4 on the house side
  B.fogMats = [];
  const panes = [];
  for (const s of [-1, 1]) winX.forEach((x, i) => {
    if (s > 0 && x > 6) return;
    const m = new THREE.MeshStandardMaterial({ map: fogTex(i * 3 + (s > 0 ? 1 : 2)), transparent: true, opacity: 0.95, roughness: 0.35, depthWrite: false });
    const p = new THREE.Mesh(new THREE.PlaneGeometry(2.1, WH), m); p.position.set(x, WY, s * (WZ + 0.02)); p.rotation.y = s > 0 ? 0 : Math.PI; g.add(p);
    B.fogMats.push(m); panes.push({ p, s, i });
  });
  { // driver's side window and the window in the door pillar area on the street side
    const m = new THREE.MeshStandardMaterial({ map: fogTex(40), transparent: true, opacity: 0.95, roughness: 0.35, depthWrite: false });
    const p = new THREE.Mesh(new THREE.PlaneGeometry(1.9, WH), m); p.position.set(8.8, WY, -WZ - 0.02); p.rotation.y = Math.PI; g.add(p); B.fogMats.push(m);
  }
  B.LILY_I = 4;
  const lilyPane = panes.find((q) => q.s > 0 && q.i === B.LILY_I).p;
  B.runTex = ['', 'R', 'RU', 'RUN'].map((wd) => fogTex(B.LILY_I * 3 + 1, wd));
  B.setRun = (n) => { const m = lilyPane.material; if (m.map !== B.runTex[n]) { m.map = B.runTex[n]; m.needsUpdate = true; } };
  B.setFog = (k) => { B.fogMats.forEach((m) => { m.opacity = k; }); };
  B.lilyPane = lilyPane;
  // people inside
  B.driver = new Character(DRIVER); g.add(B.driver.root);
  B.kids = KIDS.map((look) => { const c = new Character(look); g.add(c.root); return c; });
  B.lily = new Character(LILY); g.add(B.lily.root);
  // kid spots: window index on the house side
  B.kidWin = [3, 2, 1, 5, 6, 0];
  B.seatKids = (press = 1) => {
    const put = (c, i, armUp) => {
      c.root.visible = true; c.at(winX[i], 3.2, 2.35, 0);
      c.pose({ sit: true, armL: [-2.3 * armUp - 0.4 * (1 - armUp), 0, 0.25], armR: [-2.3 * armUp - 0.4 * (1 - armUp), 0, -0.25], head: [0, 0, 0] });
    };
    B.kids.forEach((c, j) => put(c, B.kidWin[j], press));
    put(B.lily, B.LILY_I, press); B.lily.root.position.y = 3.55;
  };
  B.driver.at(8.7, 2.35, -2.0, 0.6); B.driver.pose({ sit: true, armL: [-1.2, 0, 0.1], armR: [-1.2, 0, -0.1] });
  B.seatKids(1);
  B.kids.forEach((c) => c.setFace('worried'));
  B.lily.setFace('worried');
  B.driver.setFace('smile');
  B.drive = (x) => { g.position.x = x; B.wheels.forEach((w) => { w.rotation.z = -x / 1.55; }); };
  return B;
}

// ---------- the street, grey Saturday morning ----------
export function makeBusStreet() {
  const S = makeStreet5(false);
  const scene = S.scene;
  scene.background = new THREE.Color(0xb7c2d0);
  scene.fog = new THREE.Fog(0xbcc6d3, 26, 150);
  scene.traverse((m) => { if (m.isHemisphereLight) { m.color.setHex(0xdfe6f0); m.groundColor.setHex(0x6f7d68); m.intensity = 1.05; } });
  S.sun.intensity = 0.9; S.sun.color.setHex(0xe2e8ff);
  S.sign.visible = false;
  S.cars.forEach((c) => { if (c.position.z < 0 && c.position.x > 30) c.visible = false; });
  S.bus = makeBus(scene);
  S.BUS_X = 8.6; S.BUS_Z = -5.4;
  S.bus.g.position.set(S.BUS_X, 0, S.BUS_Z); S.bus.g.rotation.y = Math.PI;
  S.girlS = addChar(S, 'girlS', LOOKS.girl);
  S.bro = addChar(S, 'bro', BRO);
  S.momS = addChar(S, 'momS', LOOKS.mom);
  S.walker = addChar(S, 'walker', { ...LOOKS.dad, glasses: false, shirt: 0x8a6fb0, hat: 'cap', hatColor: 0x3b6fd1 });
  // low mist hanging over the road
  const mistT = canvasTex(256, 64, (c, W, H) => { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(220,226,234,0)'); g.addColorStop(0.6, 'rgba(220,226,234,0.55)'); g.addColorStop(1, 'rgba(220,226,234,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); });
  S.mist = [];
  for (let i = 0; i < 6; i++) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(120, 6), new THREE.MeshBasicMaterial({ map: mistT, transparent: true, depthWrite: false, opacity: 0.6 }));
    m.position.set(0, 2.0, -14 + i * 6); scene.add(m); S.mist.push(m);
  }
  S.mistAt = (T) => S.mist.forEach((m, i) => { m.position.x = Math.sin(T * 0.1 + i) * 6; m.visible = true; });
  return S;
}

// ---------- bedroom at dawn ----------
const viewCache = new Map();
function drawView(state) {
  return canvasTex(512, 512, (c, W, H) => {
    const sky = c.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#8f9db4'); sky.addColorStop(1, '#cfd6df');
    c.fillStyle = sky; c.fillRect(0, 0, W, H);
    for (const [x, y, w, h, col] of [[-30, 240, 170, 170, '#b9a9c9'], [170, 220, 190, 190, '#e7e1f4'], [380, 250, 170, 160, '#a9c3b5']]) {
      c.fillStyle = col; c.fillRect(x, y, w, h);
      c.fillStyle = '#6e5a5a'; c.beginPath(); c.moveTo(x - 14, y + 4); c.lineTo(x + w / 2, y - 60); c.lineTo(x + w + 14, y + 4); c.fill();
      c.fillStyle = '#7f93ab'; c.fillRect(x + 24, y + 40, 32, 32); c.fillRect(x + w - 56, y + 40, 32, 32);
    }
    c.fillStyle = '#6d7480'; c.fillRect(0, 420, W, 92);
    if (state === 'bus' || state === 'busOpen') {
      c.fillStyle = '#f5b90f'; c.fillRect(30, 330, 452, 130); c.fillRect(-10, 380, 60, 80);
      c.fillStyle = '#dfe5ea'; for (let i = 0; i < 7; i++) c.fillRect(70 + i * 56, 345, 44, 38);
      c.fillStyle = '#1b1c20'; c.fillRect(30, 400, 452, 6); c.fillRect(30, 420, 452, 4);
      c.beginPath(); c.arc(120, 462, 26, 0, 7); c.arc(400, 462, 26, 0, 7); c.fill();
      if (state === 'busOpen') { c.fillStyle = '#20232b'; c.fillRect(56, 345, 40, 112); }
    }
    const mist = c.createLinearGradient(0, 300, 0, H); mist.addColorStop(0, 'rgba(210,216,224,0)'); mist.addColorStop(1, 'rgba(210,216,224,0.55)');
    c.fillStyle = mist; c.fillRect(0, 300, W, H - 300);
  });
}
function viewTex(state) { if (!viewCache.has(state)) viewCache.set(state, drawView(state)); return viewCache.get(state); }

export function makeRoom7() {
  const S = SETS.makeBedroom();
  const scene = S.scene;
  scene.background = new THREE.Color(0x1a1f2b);
  scene.traverse((m) => {
    if (m.isMesh && m.geometry.type === 'PlaneGeometry' && m.parent !== scene && Math.abs(m.parent.position.x - 7.5) < 0.01 && Math.abs(m.parent.position.y - 8) < 0.01) S.winGlass = m;
    if (m.isMesh && m.geometry.type === 'CircleGeometry' && Math.abs(m.position.x - 8.6) < 0.05 && Math.abs(m.position.y - 9.3) < 0.05) m.visible = false;
    if (m.isDirectionalLight) { m.color.setHex(0xc9d3e6); m.intensity = 1.1; }
    if (m.isHemisphereLight) { m.color.setHex(0x8a96b8); m.groundColor.setHex(0x2a2430); m.intensity = 0.9; }
  });
  S.viewMat = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: new THREE.Color(0xffffff), emissiveMap: viewTex('dawn'), emissiveIntensity: 0.8 });
  S.winGlass.material = S.viewMat;
  S.setView = (state, k = 0.8) => { const t = viewTex(state); if (S.viewMat.emissiveMap !== t) { S.viewMat.emissiveMap = t; S.viewMat.needsUpdate = true; } S.viewMat.emissiveIntensity = k; };
  S.hourHand.rotation.z = -Math.PI * 7 / 6; S.minHand.rotation.z = 0;
  S.winLight = new THREE.PointLight(0xd0d8ea, 5, 16, 1.5); S.winLight.position.set(7.5, 7.5, 3.0); scene.add(S.winLight);
  S.fill = new THREE.PointLight(0xc8d4ff, 0, 14, 1.5); scene.add(S.fill);
  return S;
}

// ---------- the classroom, Monday ----------
function boardTex() {
  return canvasTex(1024, 384, (c, W, H) => {
    c.fillStyle = '#2f4f3e'; c.fillRect(0, 0, W, H);
    c.fillStyle = 'rgba(255,255,255,0.05)'; for (let i = 0; i < 40; i++) c.fillRect(Math.random() * W, Math.random() * H, 120, 6);
    c.font = `800 92px ${FONT}`; c.fillStyle = 'rgba(245,245,240,0.92)'; c.textBaseline = 'middle'; c.fillText('Monday', 60, 100);
    c.font = `700 54px ${FONT}`; c.fillText('Spelling test today!', 60, 210);
    c.fillText('2 + 3 = 5', 640, 300);
    c.strokeStyle = 'rgba(255,240,150,0.9)'; c.lineWidth = 6; c.beginPath(); c.arc(880, 100, 40, 0, 7); c.stroke();
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; c.beginPath(); c.moveTo(880 + Math.cos(a) * 52, 100 + Math.sin(a) * 52); c.lineTo(880 + Math.cos(a) * 72, 100 + Math.sin(a) * 72); c.stroke(); }
  });
}
export function makeClass() {
  const scene = new THREE.Scene();
  const S = { scene, chars: {} };
  scene.background = new THREE.Color(0xe9f4ff);
  SETS.room(scene, { w: 34, d: 28, h: 15, wall: 0xf3e2b8, wainscot: 0x9a6a44 });
  scene.add(new THREE.HemisphereLight(0xfff6e6, 0x8a6a4a, 1.45));
  const sun = new THREE.DirectionalLight(0xfff0d0, 2.2); sun.position.set(-26, 20, 16); sun.target.position.set(0, 0, 12);
  sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -25, right: 25, top: 25, bottom: -25 });
  scene.add(sun); scene.add(sun.target);
  // chalkboard on the front wall (z = 0)
  box(scene, 17, 6.4, 0.3, 0x8a5a3a, 0, 8.4, 0.15, { r: 0.08 });
  const bd = new THREE.Mesh(new THREE.PlaneGeometry(16.2, 5.8), new THREE.MeshStandardMaterial({ map: boardTex(), roughness: 0.9 })); bd.position.set(0, 8.4, 0.32); scene.add(bd);
  box(scene, 16.4, 0.25, 0.6, 0x8a5a3a, 0, 5.15, 0.5, { r: 0.05 });
  // windows on the left wall
  for (const z of [7, 15, 23]) SETS.windowWall(scene, -16.75, 8.2, z, 5, 4.6, Math.PI / 2, { color: 0xbfe6ff, emissive: new THREE.Color(0xe6f6ff), emissiveIntensity: 1.1 });
  // alphabet strip + cubbies on the right wall
  const abc = canvasTex(1024, 64, (c, W, H) => { c.fillStyle = '#fff6d8'; c.fillRect(0, 0, W, H); c.font = `800 44px ${FONT}`; c.textBaseline = 'middle';
    const cols = ['#d94a3d', '#3b6fd1', '#2e8b57', '#f29a1d', '#8e44ad']; 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').forEach((ch, i) => { c.fillStyle = cols[i % 5]; c.fillText(ch, 14 + i * 38.6, H / 2 + 2); }); });
  const strip = new THREE.Mesh(new THREE.PlaneGeometry(26, 1.6), new THREE.MeshStandardMaterial({ map: abc, roughness: 0.8 })); strip.position.set(16.7, 12.6, 14); strip.rotation.y = -Math.PI / 2; scene.add(strip);
  for (let i = 0; i < 6; i++) box(scene, 0.9, 3.0, 3.6, [0xd94a3d, 0x3b6fd1, 0xf2c94c, 0x2e8b57][i % 4], 16.5, 1.5, 6 + i * 3.8, { r: 0.08 });
  // desks: 4 columns x 3 rows; one spot in the middle row is empty
  S.COLS = [-10.5, -3.5, 3.5, 10.5]; S.ROWS = [9, 15.5, 22];
  S.GAP = [3.5, 15.5];
  const deskTop = mat(0xd8b583, { roughness: 0.6 }), metal = mat(0x6c7a8a, { metalness: 0.4, roughness: 0.5 });
  S.desks = [];
  for (const z of S.ROWS) for (const x of S.COLS) {
    if (x === S.GAP[0] && z === S.GAP[1]) continue;
    const d = new THREE.Group(); d.position.set(x, 0, z); scene.add(d); S.desks.push(d);
    const top = new THREE.Mesh(rbox(3.6, 0.3, 2.4, 0.06), deskTop); top.position.y = 3.4; top.castShadow = true; d.add(top);
    for (const [lx, lz] of [[-1.6, -1], [1.6, -1], [-1.6, 1], [1.6, 1]]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.18, 3.3, 0.18), metal); l.position.set(lx, 1.65, lz); d.add(l); }
    box(d, 2.2, 0.3, 2.0, 0x3b6fd1, 0, 2.3, 2.3, { r: 0.08 });
    box(d, 2.2, 2.0, 0.25, 0x3b6fd1, 0, 3.6, 3.3, { r: 0.08 });
    for (const [lx, lz] of [[-0.9, 1.5], [0.9, 1.5], [-0.9, 3.1], [0.9, 3.1]]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.15, 2.2, 0.15), metal); l.position.set(lx, 1.1, lz); d.add(l); }
    const paper = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.6), mat(0xfbfbf6)); paper.rotation.set(-Math.PI / 2, 0, 0.2); paper.position.set(0.3, 3.56, 0.2); d.add(paper);
  }
  // where the desk used to stand: a cleaner patch of floor + the leg marks
  { const r = new THREE.Mesh(new THREE.PlaneGeometry(3.9, 5.0), new THREE.MeshBasicMaterial({ color: 0xf6d9a8, transparent: true, opacity: 0.32, depthWrite: false }));
    r.rotation.x = -Math.PI / 2; r.position.set(S.GAP[0], 0.015, S.GAP[1] + 1.0); scene.add(r); }
  for (const [lx, lz] of [[-1.6, -1], [1.6, -1], [-1.6, 1], [1.6, 1], [-0.9, 1.5], [0.9, 1.5], [-0.9, 3.1], [0.9, 3.1]]) {
    const m = new THREE.Mesh(new THREE.CircleGeometry(0.16, 12), new THREE.MeshBasicMaterial({ color: 0x6b4a30, transparent: true, opacity: 0.45 }));
    m.rotation.x = -Math.PI / 2; m.position.set(S.GAP[0] + lx, 0.02, S.GAP[1] + lz); scene.add(m);
  }
  // kids: the girl at (-3.5, row 2); the rest fill the other desks
  S.girl = addChar(S, 'girl', LOOKS.girl);
  S.girl.o.scale = 0.86;
  const looks = [...KIDS, KIDS[2], KIDS[4], KIDS[1]];
  S.kids = [];
  let k = 0;
  for (const z of S.ROWS) for (const x of S.COLS) {
    if (x === S.GAP[0] && z === S.GAP[1]) continue;
    if (x === -3.5 && z === S.ROWS[1]) continue;
    const c = addChar(S, 'kid' + k, { ...looks[k % looks.length], hat: null });
    c.home = [x, z]; S.kids.push(c); k++;
  }
  S.seat = (c, x, z, head = [0, 0, 0]) => { c.root.visible = true; c.at(x, 2.45 - 1.85 * 0.86, z + 2.3, Math.PI); c.pose({ sit: true, armL: [-1.25, 0, 0.15], armR: [-1.25, 0, -0.15], head }); };
  return S;
}
