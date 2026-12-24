// Sets for "Town Legends #3: The Mailbox on the Hill".
// One autumn town: Windy Hill rises in the middle (a smooth grassy hill, a path winding up from the town), and on top
// of it the old red mailbox, a big orange oak and a bench looking out over the rooftops. Below, the cottages, and
// Mr. Pemberton's cottage with its own little mailbox at the gate. Three moods: a golden autumn afternoon, a moonlit
// night (warm windows down in the town, a torch bobbing up the path) and a pink-gold morning. Leaves fall all the time.
import * as THREE from 'three';
import { box, mat, geo, canvasTex, rng, clamp, lerp, rbox, glowSprite } from '/src/lib.js';
import { Character } from '/src/char.js';
import * as K from '/src/kit.js';

export const HILL_H = 14, HILL_R = 24;
export const H = (x, z) => HILL_H * Math.exp(-(x * x + z * z) / (2 * HILL_R * HILL_R));
export const MB = [0, 0];            // the red mailbox, on top; its front (slot and door) faces +z
export const OAK = [-7.5, -3.0];     // the oak; Maya hides behind its trunk (on its -x/-z side)
export const BENCH = [5.5, 1.2];
export const PEMH = [50, 100];       // Mr. Pemberton's cottage (its front at z = 100, facing +z)
export const PEMBOX = [53.2, 106.6]; // his own little mailbox, in the front yard beside the walk (its door faces -x)

const LOOK = {
  maya: { roblox: true, skin: 0x8a5a3a, hair: 0x1f1a18, hairStyle: 'pigtails', shirt: 0xffd34d, jacket: 0x7a4ad9, pants: 0x34405e, jeans: true,
    sneakers: 0xff6f91, sole: 0xffffff, scale: 0.74 },
  pem: { roblox: true, skin: 0xf0c8a8, hair: 0xe8e8ec, hairStyle: 'short', mustache: 0xe8e8ec, glasses: true, shirt: 0xf4efe2, jacket: 0x2f4f8a,
    pants: 0x5a5a66, shoes: 0x2a1c14, hat: 'cap', hatColor: 0x2f4f8a, scale: 0.95 },
  sam: { roblox: true, skin: 0xf3c9a2, hair: 0x8a5a2a, hairStyle: 'messy', shirt: 0x3ecf8e, hoodie: true, pants: 0x34405e, jeans: true, sneakers: 0xffffff, sole: 0x2a2a2a, scale: 0.76 },
  zoe: { roblox: true, skin: 0xf6d2b0, hair: 0xd9783a, hairStyle: 'long', shirt: 0xff6f91, jacket: 0xd94a3d, pants: 0x3a2f45, sneakers: 0xffd34d, scale: 0.72 },
  ben: { roblox: true, skin: 0xc68a5e, hair: 0x1f1a18, hairStyle: 'curly', shirt: 0x3a7bd5, pants: 0x2e2e38, sneakers: 0xe0453a, sole: 0xffffff, scale: 0.7 },
};

const grassTex = () => canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#8fae48'; g.fillRect(0, 0, w, h);
  const r = rng(5);
  for (let i = 0; i < 1400; i++) { const c = ['rgba(120,150,50,0.5)', 'rgba(180,190,80,0.45)', 'rgba(210,150,60,0.35)', 'rgba(90,120,40,0.4)'][Math.floor(r() * 4)]; g.fillStyle = c; g.fillRect(r() * w, r() * h, 1 + r() * 3, 2 + r() * 4); }
}, { repeat: [120, 120] });
const pathTex = () => canvasTex(128, 128, (g, w, h) => {
  g.fillStyle = '#c8a878'; g.fillRect(0, 0, w, h);
  const r = rng(9); for (let i = 0; i < 300; i++) { g.fillStyle = r() < 0.5 ? 'rgba(150,120,80,0.4)' : 'rgba(230,210,170,0.4)'; g.beginPath(); g.arc(r() * w, r() * h, 1 + r() * 3, 0, 7); g.fill(); }
}, { repeat: [1, 30] });
const skyTex = (top, mid, bot) => canvasTex(16, 512, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, top); gr.addColorStop(0.55, mid); gr.addColorStop(1, bot);
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
});
const textTex = (lines, { w = 256, h = 128, bg = '#f4efe2', fg = '#2a2a2e', px = 34, font = '900', fam = 'Montserrat', border = null } = {}) => canvasTex(w, h, (g) => {
  g.fillStyle = bg; g.fillRect(0, 0, w, h);
  if (border) { g.strokeStyle = border; g.lineWidth = 8; g.strokeRect(6, 6, w - 12, h - 12); }
  g.fillStyle = fg; g.font = `${font} ${px}px ${fam}`; g.textAlign = 'center'; g.textBaseline = 'middle';
  lines.forEach((t, i) => g.fillText(t, w / 2, h / 2 + (i - (lines.length - 1) / 2) * px * 1.15));
});
// an envelope: cream paper, a stamp, a line of writing (the side facing +z)
const envTex = (to, ink = '#2a4aa8') => canvasTex(256, 160, (g, w, h) => {
  g.fillStyle = '#fbf6e6'; g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(150,130,100,0.5)'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 0); g.lineTo(w / 2, h * 0.55); g.lineTo(w, 0); g.stroke();
  g.fillStyle = '#e0453a'; g.fillRect(w - 58, 12, 44, 52); g.fillStyle = '#ffffff'; g.fillRect(w - 52, 18, 32, 40); g.fillStyle = '#e0453a'; g.beginPath(); g.arc(w - 36, 38, 10, 0, 7); g.fill();
  if (to) { g.fillStyle = ink; g.font = '700 30px "DejaVu Sans"'; g.textAlign = 'center'; g.fillText(to, w / 2, h * 0.8); }
});

// ---------- props ----------
const AUTUMN = [0xe8742a, 0xf2a93b, 0xd9483a, 0xf6c84e, 0xc0582a, 0xe89a3a];
function autumnTree(p, x, y, z, s = 1, seed = 1) {
  const r = rng(seed);
  const t = new THREE.Group(); t.position.set(x, y, z); t.scale.setScalar(s); t.rotation.y = r() * 6; p.add(t);
  const bark = mat(0x6b4630, { roughness: 0.95, flatShading: true });
  const trunk = new THREE.Mesh(geo('aTrunk', () => new THREE.CylinderGeometry(0.6, 0.95, 8, 8)), bark); trunk.position.y = 4; trunk.castShadow = true; t.add(trunk);
  for (let k = 0; k < 3; k++) { const b = new THREE.Mesh(geo('aBranch', () => new THREE.CylinderGeometry(0.2, 0.36, 3.6, 6)), bark); const a = k * 2.1; b.position.set(Math.cos(a) * 1.0, 7.4, Math.sin(a) * 1.0); b.rotation.set(Math.sin(a) * 0.7, 0, -Math.cos(a) * 0.7); t.add(b); }
  for (let k = 0; k < 13; k++) {
    const a = r() * Math.PI * 2, d = k === 0 ? 0 : 1.5 + r() * 2.6;
    const m = new THREE.Mesh(geo('aLeaf', () => new THREE.IcosahedronGeometry(1, 1)), mat(AUTUMN[Math.floor(r() * AUTUMN.length)], { roughness: 0.85, flatShading: true }));
    const rad = 2.3 + r() * 1.5;
    m.position.set(Math.cos(a) * d, 9.2 + r() * 3.2 - d * 0.3, Math.sin(a) * d); m.scale.set(rad, rad * (0.8 + r() * 0.25), rad); m.rotation.set(r() * 3, r() * 3, 0);
    m.castShadow = true; m.receiveShadow = true; t.add(m);
  }
  return t;
}
// the old red mailbox: a rounded box on short legs, a curved top, the slot, a little door below it
function redMailbox(p) {
  const g = new THREE.Group(); p.add(g);
  const red = new THREE.MeshStandardMaterial({ color: 0xc42a2a, roughness: 0.55, metalness: 0.1 });
  for (const sx of [-0.8, 0.8]) for (const sz of [-0.6, 0.6]) box(g, 0.22, 0.7, 0.22, 0x2a2a2e, sx, 0.35, sz, { r: 0.04 });
  const body = new THREE.Mesh(rbox(2.1, 3.3, 1.8, 0.18, 3), red); body.position.y = 0.6 + 1.65; body.castShadow = true; body.receiveShadow = true; g.add(body);
  const top = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 2.1, 24, 1, false, 0, Math.PI), red); top.rotation.set(0, 0, Math.PI / 2); top.rotation.order = 'ZYX';
  top.rotation.set(Math.PI / 2, 0, Math.PI / 2); top.position.y = 3.9; top.castShadow = true; g.add(top);
  // the slot, with a lip
  box(g, 1.3, 0.16, 0.12, 0x140808, 0, 3.4, 0.86, { r: 0.04, cast: false });
  box(g, 1.5, 0.16, 0.3, 0xc42a2a, 0, 3.58, 0.92, { r: 0.05, material: red });
  // a faded plate: LETTERS · LAST PICKUP 1994
  const plate = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.5), new THREE.MeshStandardMaterial({ map: textTex(['LETTERS', 'LAST PICKUP 1994'], { w: 256, h: 92, bg: '#efe6cc', fg: '#6a2a2a', px: 26 }), roughness: 0.7 }));
  plate.position.set(0, 2.95, 0.905); g.add(plate);
  // the door (hinged on its left edge) and the dark inside behind it
  box(g, 1.5, 1.6, 0.04, 0x180c0c, 0, 1.65, 0.885, { r: 0.02, cast: false });
  const door = new THREE.Group(); door.position.set(-0.78, 0, 0.92); g.add(door);
  box(door, 1.56, 1.66, 0.09, 0xc42a2a, 0.78, 1.65, 0, { r: 0.05, material: red });
  box(door, 0.16, 0.16, 0.1, 0xe8c86a, 1.3, 1.65, 0.07, { r: 0.04, matOpts: { metalness: 0.7, roughness: 0.3 } });
  // rust spots and a strand of ivy up one leg
  const r = rng(4); for (let k = 0; k < 8; k++) { const sx = k % 2 ? 1 : -1; box(g, 0.1 + r() * 0.12, 0.1 + r() * 0.2, 0.02, 0x7a3a24, sx * (0.9 + r() * 0.08), 0.9 + r() * 2.9, 0.905, { r: 0.03, cast: false }); }
  for (let k = 0; k < 7; k++) box(g, 0.28, 0.2, 0.08, 0x3f9b3c, -0.95 + (k % 2) * 0.12, 0.4 + k * 0.42, 0.85 - k * 0.05, { r: 0.08 });
  g.userData.door = door;
  return g;
}
// a rural mailbox on a post (Mr. Pemberton's), with a flag that goes up; its door faces +z
function postMailbox(p) {
  const g = new THREE.Group(); p.add(g);
  box(g, 0.36, 3.4, 0.36, 0x7a5236, 0, 1.7, 0, { r: 0.05 });
  const bm = mat(0x2f5d8a, { roughness: 0.5 });
  box(g, 1.2, 0.9, 2.0, 0x2f5d8a, 0, 3.75, 0, { r: 0.2, material: bm });
  const arc = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 2.0, 16, 1, false, 0, Math.PI), bm); arc.rotation.set(Math.PI / 2, 0, Math.PI / 2); arc.position.y = 4.2; g.add(arc);
  box(g, 1.1, 1.2, 0.08, 0x1a2a40, 0, 3.95, 1.0, { r: 0.04, cast: false });
  const door = new THREE.Group(); door.position.set(0, 3.35, 1.02); g.add(door);
  box(door, 1.2, 1.4, 0.08, 0x2f5d8a, 0, 0.7, 0, { r: 0.08, material: bm });
  const nameP = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 0.45), new THREE.MeshStandardMaterial({ map: textTex(['PEMBERTON'], { w: 256, h: 68, bg: '#f4efe2', fg: '#2f4f8a', px: 40 }), roughness: 0.7 }));
  nameP.position.set(0.63, 3.75, 0); nameP.rotation.y = Math.PI / 2; g.add(nameP);
  const flag = new THREE.Group(); flag.position.set(-0.66, 3.6, -0.5); g.add(flag);
  box(flag, 0.08, 1.2, 0.18, 0xe0453a, 0, 0.6, 0, { r: 0.02 }); box(flag, 0.08, 0.45, 0.6, 0xe0453a, 0, 1.0, 0.3, { r: 0.02 });
  g.userData = { door, flag };
  return g;
}

export function makeTown() {
  const scene = new THREE.Scene();
  const S = { scene, chars: {} };
  Object.assign(S, K.daylight(scene, { top: 0x5a9ae0, bottom: 0xffe2b0, fog: 0xf0dcc0, near: 140, far: 700, sun: 2.2, hemi: 1.2, shadow: 50 }));
  S.sky.visible = false;
  const skyM = new THREE.MeshBasicMaterial({ side: THREE.BackSide, fog: false, depthWrite: false });
  scene.add(new THREE.Mesh(new THREE.SphereGeometry(1500, 32, 16), skyM));
  const SKY = { day: skyTex('#4a8ad8', '#9cc8ee', '#ffdcaa'), night: skyTex('#060a1c', '#101a3a', '#2a3460'), morning: skyTex('#6a9ae0', '#f0c0b8', '#ffd49a') };
  const starM = new THREE.PointsMaterial({ color: 0xffffff, size: 2.2, sizeAttenuation: false, transparent: true, opacity: 0, fog: false });
  { const r = rng(8), n = 700, pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { const a = r() * Math.PI * 2, e = 0.1 + r() * 1.2; pos[i * 3] = Math.cos(a) * Math.cos(e) * 1400; pos[i * 3 + 1] = Math.sin(e) * 1400; pos[i * 3 + 2] = Math.sin(a) * Math.cos(e) * 1400; }
    const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); scene.add(new THREE.Points(gg, starM)); }
  const moon = new THREE.Mesh(new THREE.SphereGeometry(34, 24, 16), new THREE.MeshBasicMaterial({ color: 0xfff6dc, fog: false })); moon.position.set(500, 420, 1150); scene.add(moon);
  const moonGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowSprite(), color: 0xc8d4ff, transparent: true, opacity: 0.5, fog: false, depthWrite: false })); moonGlow.scale.setScalar(260); moonGlow.position.copy(moon.position); scene.add(moonGlow);

  // the ground and the hill
  const gMat = new THREE.MeshStandardMaterial({ map: grassTex(), roughness: 0.95 });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000), gMat); ground.rotation.x = -Math.PI / 2; ground.position.y = -0.05; ground.receiveShadow = true; scene.add(ground);
  { const hg = new THREE.PlaneGeometry(180, 180, 180, 180); hg.rotateX(-Math.PI / 2); const pa = hg.attributes.position;
    for (let i = 0; i < pa.count; i++) pa.setY(i, H(pa.getX(i), pa.getZ(i)));
    const uv = hg.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 0.06, uv.getY(i) * 0.06);
    hg.computeVertexNormals();
    const hill = new THREE.Mesh(hg, gMat); hill.receiveShadow = true; scene.add(hill); }
  K.mountains(scene, { r0: 700, r1: 950, n: 26 });
  // the path: from the mailbox down the hill toward the town (+z), a ribbon laid on the ground
  const pc = new THREE.CatmullRomCurve3([[0, 1.6], [3, 8], [9, 18], [6, 30], [-4, 42], [-2, 56], [6, 70], [10, 84], [12, 100]].map(([x, z]) => new THREE.Vector3(x, 0, z)));
  { const N = 260, pos = [], uvs = [], idx = [];
    for (let i = 0; i <= N; i++) { const u = i / N, P = pc.getPointAt(u), Tg = pc.getTangentAt(u), n = new THREE.Vector3(-Tg.z, 0, Tg.x).normalize(); const wd = 1.7;
      for (const s of [-1, 1]) { const x = P.x + n.x * wd * s, z = P.z + n.z * wd * s; pos.push(x, H(x, z) + 0.06, z); uvs.push(s < 0 ? 0 : 1, u * 30); }
      if (i < N) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2)); g.setIndex(idx); g.computeVertexNormals();
    const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: pathTex(), roughness: 0.95, side: THREE.DoubleSide })); m.receiveShadow = true; scene.add(m); }
  S.pathAt = (u) => { const P = pc.getPointAt(clamp(u)); return [P.x, H(P.x, P.z), P.z]; };
  const on = (x, z) => { const g = new THREE.Group(); g.position.set(0, H(x, z), 0); scene.add(g); return g; };

  // the top of the hill: the mailbox, the oak, the bench, a few rocks and tufts
  S.mailbox = redMailbox(on(MB[0], MB[1])); S.mailbox.position.set(MB[0], 0, MB[1]); S.mbDoor = S.mailbox.userData.door;
  S.oak = autumnTree(scene, OAK[0], H(OAK[0], OAK[1]) - 0.3, OAK[1], 1.9, 3);
  K.bench(on(BENCH[0], BENCH[1]), BENCH[0], BENCH[1], -0.25, 0x8a5a3a);
  { const r = rng(12); for (let k = 0; k < 14; k++) { const a = r() * 6.28, d = 6 + r() * 30, x = Math.cos(a) * d, z = Math.sin(a) * d; const rk = new THREE.Mesh(geo('rock', () => new THREE.DodecahedronGeometry(1, 0)), mat(0x9a9088, { flatShading: true })); rk.scale.set(0.6 + r(), 0.4 + r() * 0.5, 0.6 + r()); rk.position.set(x, H(x, z) + 0.1, z); rk.castShadow = true; scene.add(rk); } }
  // leaves lying on the grass, thick round the oak
  { const NL = 900, lm = new THREE.InstancedMesh(geo('leafFlat', () => { const g = new THREE.CircleGeometry(0.32, 5); g.rotateX(-Math.PI / 2); return g; }), new THREE.MeshStandardMaterial({ roughness: 0.9, side: THREE.DoubleSide }), NL);
    const r = rng(17), M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), V = new THREE.Vector3(), Sc = new THREE.Vector3(), C = new THREE.Color();
    for (let i = 0; i < NL; i++) { const near = i < 500, a = r() * 6.28, d = near ? r() * 9 : 4 + r() * 50; const x = (near ? OAK[0] : 0) + Math.cos(a) * d, z = (near ? OAK[1] : 10) + Math.sin(a) * d;
      V.set(x, H(x, z) + 0.05, z); E.set((r() - 0.5) * 0.3, r() * 6, (r() - 0.5) * 0.3); Q.setFromEuler(E); Sc.setScalar(0.7 + r() * 0.8); M4.compose(V, Q, Sc); lm.setMatrixAt(i, M4); lm.setColorAt(i, C.setHex(AUTUMN[i % AUTUMN.length])); }
    lm.receiveShadow = true; scene.add(lm); }
  // the town below: cottages and autumn trees all round, Mr. Pemberton's among them
  S.wins = [];
  const cot = [[-40, 92, 0.15, 0xf3dcae, 0x2f5d8a], [-12, 112, 0, 0xbfe0f0, 0xd94a3d], [22, 124, -0.1, 0xf6c8d8, 0x2f8f5a], [84, 84, -0.6, 0xfff1b0, 0x2f5d8a],
    [-78, 66, 0.7, 0xd8c8f0, 0xd94a3d], [-64, 124, 0.3, 0xf3dcae, 0x2f8f5a], [64, -74, Math.PI + 0.4, 0xbfe0f0, 0xd94a3d], [-72, -62, Math.PI - 0.5, 0xf6c8d8, 0x2f5d8a],
    [0, -100, Math.PI, 0xfff1b0, 0x2f8f5a], [96, 20, -Math.PI / 2, 0xf3dcae, 0xd94a3d], [-98, 10, Math.PI / 2, 0xbfe0f0, 0x2f8f5a]];
  for (const [x, z, ry, siding, door] of cot) { const c = K.cottage(scene, { x, z, ry, siding, door, seed: x | 0, fence: true }); S.wins.push(c.winMat, c.lampMat); }
  S.pemH = K.cottage(scene, { x: PEMH[0], z: PEMH[1], ry: 0, siding: 0xe8d8b8, door: 0x2f4f8a, shutter: 0x2f4f8a, seed: 50, fence: true, porch: true });
  S.wins.push(S.pemH.winMat, S.pemH.lampMat);
  S.pemBox = postMailbox(scene); S.pemBox.position.set(PEMBOX[0], 0, PEMBOX[1]); S.pemBox.rotation.y = -Math.PI / 2;
  { const r = rng(21); for (let k = 0; k < 34; k++) { const a = r() * 6.28, d = 62 + r() * 90, x = Math.cos(a) * d, z = Math.sin(a) * d;
      if (Math.hypot(x - PEMH[0], z - PEMH[1] + 6) < 18) continue; autumnTree(scene, x, H(x, z) - 0.2, z, 0.9 + r() * 0.6, k + 5); } }
  for (const [x, z] of [[18, 40], [-16, 30], [24, 62], [-22, 70]]) autumnTree(scene, x, H(x, z) - 0.2, z, 1.1, x * 3 | 0);
  S.lampLights = [[8, 84], [-6, 58], [30, 108]].map(([x, z]) => { K.lampPost(scene, x, z); const l = new THREE.PointLight(0xffc070, 0, 30, 1.4); l.position.set(x, 9, z); scene.add(l); return l; });

  // ---------- people ----------
  const mk = (k, look) => { const c = new Character(look); c.root.visible = false; scene.add(c.root); S.chars[k] = c; return c; };
  S.maya = mk('maya', LOOK.maya); S.pem = mk('pem', LOOK.pem); S.sam = mk('sam', LOOK.sam); S.zoe = mk('zoe', LOOK.zoe); S.ben = mk('ben', LOOK.ben);
  box(S.maya.torso, 2.25, 0.42, 1.25, 0xf2a93b, 0, 2.02, 0, { r: 0.14 });   // Maya's orange scarf
  // Mr. Pemberton's satchel (strap and bag) and his postman's badge
  box(S.pem.torso, 0.25, 0.12, 1.3, 0x6b3a1e, 0.9, 1.3, 0, { r: 0.04 }).rotation.z = 0.9;
  box(S.pem.torso, 0.5, 1.2, 1.4, 0x8a5a3a, -1.25, 0.25, 0.1, { r: 0.12 });
  box(S.pem.torso, 0.3, 0.3, 0.06, 0xe8c86a, 0.55, 1.45, 0.52, { r: 0.08, matOpts: { metalness: 0.6, roughness: 0.3 } });
  // the torch: a little black torch, a glow and a spotlight
  S.torch = new THREE.Group(); scene.add(S.torch);
  box(S.torch, 0.24, 0.24, 0.9, 0x2a2a2e, 0, 0, 0, { r: 0.08 }); box(S.torch, 0.34, 0.34, 0.2, 0xfff6d8, 0, 0, 0.5, { r: 0.08, matOpts: { emissive: new THREE.Color(0xfff0c0), emissiveIntensity: 2 } });
  S.torchGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowSprite(), color: 0xfff0c0, transparent: true, opacity: 0.9, depthWrite: false, blending: THREE.AdditiveBlending }));
  S.torchGlow.scale.setScalar(1.1); S.torchGlow.position.z = 0.6; S.torch.add(S.torchGlow);
  S.torchSpot = new THREE.SpotLight(0xfff0c8, 0, 40, 0.42, 0.5, 1.2); S.torchSpot.position.set(0, 0, 0.5); S.torch.add(S.torchSpot);
  S.torchSpot.target.position.set(0, 0, 8); S.torch.add(S.torchSpot.target);
  S.torchLamp = new THREE.PointLight(0xfff0c8, 0, 12, 1.6); S.torchLamp.position.set(0, 0.4, 0.8); S.torch.add(S.torchLamp);
  // letters: envelopes that can be held, posted, lying in the mailbox
  const envs = [['Sam'], ['Zoe'], ['Ben'], ['Mr. P ♥', '#d9303d'], ['', ''], ['THE KIDS']];
  S.env = envs.map(([to, ink]) => { const m = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.64, 0.03), [mat(0xfbf6e6), mat(0xfbf6e6), mat(0xfbf6e6), mat(0xfbf6e6), new THREE.MeshStandardMaterial({ map: envTex(to, ink || '#2a4aa8'), roughness: 0.8 }), mat(0xf4ecd6)]);
    m.castShadow = true; m.visible = false; scene.add(m); return m; });
  // a stack of letters for his satchel
  S.stack = new THREE.Group(); for (let k = 0; k < 6; k++) { const e = box(S.stack, 1.0, 0.03, 0.64, k % 2 ? 0xfbf6e6 : 0xf0e6cc, (k % 3 - 1) * 0.05, k * 0.035, 0, { r: 0.01 }); e.rotation.y = (k % 2 - 0.5) * 0.15; }
  scene.add(S.stack); S.stack.visible = false;
  // falling leaves round a point
  const NF = 160, fl = new THREE.InstancedMesh(geo('leafFall', () => new THREE.CircleGeometry(0.22, 5)), new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.8 }), NF);
  fl.frustumCulled = false; scene.add(fl);
  { const C = new THREE.Color(); for (let i = 0; i < NF; i++) fl.setColorAt(i, C.setHex(AUTUMN[i % AUTUMN.length])); }
  const fb = Array.from({ length: NF }, (_, i) => { const r = rng(i * 7 + 1); return [r(), r(), r(), r(), r()]; });
  { const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), V = new THREE.Vector3(), Sc = new THREE.Vector3(1, 1, 1);
    S.leaves = (c, T, size = [30, 16, 30], show = true, C = null) => {
      fl.visible = show; if (!show) return;
      fb.forEach(([a, b, cc, ph, sp], i) => {
        const f = (ph + T * (0.05 + sp * 0.05)) % 1;
        V.set(c[0] + (a - 0.5) * size[0] + Math.sin(T * (0.8 + sp) + i) * 1.2 + f * 4, c[1] + size[1] * (1 - f) - 2, c[2] + (b - 0.5) * size[2] + Math.cos(T * 0.7 + i) * 0.8);
        E.set(T * (1.5 + sp * 2) + i, T * (1 + cc) + i * 2, Math.sin(T * 2 + i)); Q.setFromEuler(E);
        if (C && V.distanceTo(C.position) < 4.5) { M4.makeScale(0, 0, 0); fl.setMatrixAt(i, M4); return; }
        M4.compose(V, Q, Sc); fl.setMatrixAt(i, M4);
      });
      fl.instanceMatrix.needsUpdate = true;
    }; }
  S.burst = K.sparkle(scene, 0xfff1b0);

  S.mode = (m) => {
    skyM.map = SKY[m]; skyM.needsUpdate = true;
    const night = m === 'night';
    scene.fog.color.setHex({ day: 0xf0dcc0, night: 0x18203a, morning: 0xf6dcc8 }[m]); scene.fog.near = night ? 70 : 140; scene.fog.far = night ? 380 : 700;
    S.sun.intensity = { day: 2.3, night: 1.05, morning: 1.9 }[m];
    S.sun.color.setHex({ day: 0xffe2b8, night: 0x8fa4e0, morning: 0xffc8a0 }[m]);
    S.hemi.intensity = { day: 1.15, night: 1.05, morning: 1.05 }[m];
    S.hemi.color.setHex({ day: 0xe8f0ff, night: 0x6a7ac0, morning: 0xfff0dc }[m]);
    S.hemi.groundColor.setHex({ day: 0x8a7a50, night: 0x2a3458, morning: 0xc8a888 }[m]);
    starM.opacity = night ? 0.9 : 0; moon.visible = night; moonGlow.visible = night;
    S.lampLights.forEach((l) => { l.intensity = night ? 60 : 0; });
    S.wins.forEach((w) => { w.emissiveIntensity = night ? 1.2 : m === 'morning' ? 0.15 : 0; });
  };
  S.put = (c, x, z, ry, pose = {}, face = 'neutral', dy = 0) => { c.root.visible = true; c.at(x, H(x, z) + dy, z, ry); c.pose(pose); if (face) c.setFace(face); return c; };
  S.hand = (c, right = true) => { c.root.updateMatrixWorld(true); const v = new THREE.Vector3(0, -1.85, 0.12); (right ? c.shR : c.shL).localToWorld(v); return v; };
  S.torchOn = (on, p = null, dir = null, k = 1) => {
    S.torch.visible = on; S.torchSpot.intensity = on ? 320 * k : 0; S.torchLamp.intensity = on ? 7 * k : 0; S.torchGlow.material.opacity = 0.75 * k;
    if (on && p) { S.torch.position.copy(p); if (dir) S.torch.lookAt(p.clone().add(dir)); }
  };
  S.reset = (m = 'day') => {
    for (const c of Object.values(S.chars)) c.root.visible = false;
    S.env.forEach((e) => { e.visible = false; }); S.stack.visible = false;
    S.mbDoor.rotation.y = 0; S.pemBox.visible = true; S.pemBox.userData.door.rotation.x = 0; S.pemBox.userData.flag.rotation.set(0, 0, 0);
    S.torchOn(false); S.burst([0, 0, 0], 1, 0); S.mode(m);
  };
  S.reset('day');
  return S;
}
