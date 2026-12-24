// Sets for "In This Town - The Name in the Clouds" (Part 39). On your birthday morning the clouds write your name.
// 'town': our street from Part 21 (imported: my house with the porch and mailbox, Grandma's pink house, the climbing tree,
//         trees, the hills, the crowd), plus the sky writer: one instanced mesh of white cloud puffs (up to 3200) that drift
//         as loose clouds and gather into letters or a picture high over the houses, left to right like handwriting.
// Cast: me (Theo), Lily, Jake (the loud kid next door), Grandpa, Mom, Dad, and our dog.
import * as THREE from 'three';
import { mat, rng, clamp, lerp } from '/src/lib.js';
import { Character } from '/src/char.js';
import { Pet } from '/src/animals.js';
import { makeTown as makeTown21, MY_H, GMA_H, MAILBOX, TREE } from '../balloon/sets.js';
export { MY_H, GMA_H, MAILBOX, TREE };

export const THEO = { roblox: true, hoodie: true, skin: 0xf3c9a2, hair: 0x4a2a16, hairStyle: 'messy', shirt: 0x2f8fd6, pants: 0x2a3a5a, jeans: true,
  sneakers: 0xffffff, sole: 0xd6d6d6, scale: 0.72 };
export const LILY = { roblox: true, tee: true, skin: 0xf3c9a2, hair: 0x6a3a1a, hairStyle: 'pigtails', hat: 'bow', hatColor: 0xff5c8a, shirt: 0xff8fc0,
  pants: 0x6a5ab8, jeans: true, sneakers: 0xffffff, sole: 0xff5c8a, scale: 0.62 };
export const JAKE = { roblox: true, tee: true, skin: 0xf0c8a0, hair: 0xd8692a, hairStyle: 'spiky', shirt: 0xe0453a, pants: 0x23262e, sneakers: 0x111111,
  sole: 0xffffff, scale: 0.74 };
export const GRANDPA = { roblox: true, skin: 0xf0c8a0, hair: 0xe4e4ec, hairStyle: 'bald', mustache: 0xe4e4ec, glasses: true, shirt: 0xd8c8a8,
  jacket: 0x8a5a3a, pants: 0x4a4a5a, shoes: 0x3a2a1a, sole: 0x2a1a10, scale: 0.96 };
export const MOM = { roblox: true, skin: 0xf3c9a2, hair: 0x6a3a1a, hairStyle: 'ponytail', shirt: 0xff8fb0, jacket: 0xffffff, pants: 0x3c3a5c,
  shoes: 0xffffff, sole: 0xff8fb0, scale: 0.98 };
export const DAD = { roblox: true, skin: 0xf3c9a2, hair: 0x3a2214, hairStyle: 'short', beard: 0x3a2214, glasses: true, shirt: 0xffffff, jacket: 0x3a6ab0,
  pants: 0x2a2f3a, shoes: 0x3a2a1a, sole: 0x2a1a10, scale: 0.98 };
export const MIA = { roblox: true, tee: true, skin: 0xc68e62, hair: 0x15110e, hairStyle: 'curly', hat: 'bow', hatColor: 0x3ecf8e, shirt: 0xffd34d,
  pants: 0x2f5d8a, jeans: true, sneakers: 0xffffff, sole: 0x3ecf8e, scale: 0.66 };
export const DOG = { kind: 'dog', fur: 0xf2c27a, belly: 0xfff4e0, ear: 0xc98a3e, collar: 0xe0453a, tag: 0xf5c542, scale: 0.42 };

// where the sky writing goes: centred over our house, far behind it
export const SKY = { x: 0, y: 210, z: -190, w: 130 };           // over our house (north), high above the roofs
export const SKY_MIA = { x: -40, y: 200, z: -190, w: 100 };     // over Grandma's (Mia's opening)
export const SKY_JAKE = { x: 40, y: 230, z: -220, w: 210 };     // over Jake's house: huge
export const SKY_PIC = { x: 0, y: 210, z: 200, w: 160, flip: true };  // the picture: south, over the street (seen from our gate)

// ---------- the sky writer ----------
const FONT = (px) => `900 ${px}px Montserrat, 'Noto Color Emoji', sans-serif`;
function sample(draw, W = 1024, H = 360, step = 9) {
  const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  g.clearRect(0, 0, W, H); draw(g, W, H);
  const d = g.getImageData(0, 0, W, H).data, pts = [];
  for (let y = 0; y < H; y += step) for (let x = (y / step) % 2 ? step / 2 : 0; x < W; x += step) if (d[(y * W + x) * 4 + 3] > 140) pts.push([x / W - 0.5, (H / 2 - y) / W]);
  return pts;
}
const TEXT = (word) => (g, W, H) => {
  let px = 300; g.font = FONT(px); while (g.measureText(word).width > W * 0.92 && px > 60) { px -= 8; g.font = FONT(px); }
  g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(word, W / 2, H / 2 + px * 0.04);
};
// Lily's name with a little heart after it
const LILYH = (g, W, H) => {
  TEXT('LILY')(g, W * 0.8, H);
  g.save(); g.translate(W * 0.86, H * 0.47); g.scale(1.25, 1.25); g.beginPath();
  g.moveTo(0, 45); g.bezierCurveTo(-90, -15, -45, -85, 0, -40); g.bezierCurveTo(45, -85, 90, -15, 0, 45); g.fill(); g.restore();
};
// the picture: me blowing out ten candles on a big cake, with my family cheering around me (bold shapes: the puffs are big)
const PICTURE = (g, W, H) => {
  g.fillStyle = '#fff'; g.strokeStyle = '#fff'; g.lineCap = 'round'; g.lineJoin = 'round';
  // the cake: two tiers and a plate
  g.fillRect(W * 0.33, H * 0.64, W * 0.34, H * 0.24);
  g.fillRect(W * 0.38, H * 0.46, W * 0.24, H * 0.2);
  g.fillRect(W * 0.28, H * 0.9, W * 0.44, H * 0.05);
  // ten candles and flames
  for (let k = 0; k < 10; k++) { const x = W * (0.395 + k * 0.0233); g.fillRect(x - 6, H * 0.33, 12, H * 0.13);
    g.beginPath(); g.ellipse(x, H * 0.27, 10, 17, 0, 0, 7); g.fill(); }
  // me, behind the cake: a big head, a party hat, cheeks puffed, and three gusts of breath
  g.beginPath(); g.arc(W * 0.5, H * 0.1, 50, 0, 7); g.fill();
  g.beginPath(); g.moveTo(W * 0.5 - 34, H * 0.1 - 34); g.lineTo(W * 0.5 + 8, H * 0.1 - 150); g.lineTo(W * 0.5 + 40, H * 0.1 - 28); g.fill();
  g.lineWidth = 12; for (const dx of [-60, 0, 60]) { g.beginPath(); g.moveTo(W * 0.5 + dx * 0.4, H * 0.17); g.quadraticCurveTo(W * 0.5 + dx * 0.9, H * 0.2, W * 0.5 + dx * 1.3, H * 0.215); g.stroke(); }
  // a person cheering: head, body, arms up, legs
  const person = (cx, s) => {
    const top = H * 0.86 - 290 * s;
    g.beginPath(); g.arc(cx, top + 38 * s, 38 * s, 0, 7); g.fill();
    g.fillRect(cx - 34 * s, top + 86 * s, 68 * s, 120 * s);
    g.lineWidth = 24 * s; g.beginPath();
    g.moveTo(cx - 28 * s, top + 100 * s); g.lineTo(cx - 70 * s, top + 10 * s);
    g.moveTo(cx + 28 * s, top + 100 * s); g.lineTo(cx + 70 * s, top + 10 * s); g.stroke();
    g.fillRect(cx - 30 * s, top + 200 * s, 24 * s, 90 * s); g.fillRect(cx + 6 * s, top + 200 * s, 24 * s, 90 * s);
  };
  person(W * 0.09, 1.1); person(W * 0.21, 0.95); person(W * 0.79, 0.8); person(W * 0.91, 1.05);
  // the dog, sitting by the plate
  g.beginPath(); g.ellipse(W * 0.27, H * 0.82, 40, 34, 0, 0, 7); g.fill();
  g.beginPath(); g.arc(W * 0.255, H * 0.7, 28, 0, 7); g.fill();
  g.beginPath(); g.ellipse(W * 0.235, H * 0.65, 11, 22, -0.5, 0, 7); g.fill();
};

function skyWriter(scene, cap = 3200) {
  const geom = new THREE.SphereGeometry(1, 14, 10);
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, emissive: 0xb8c8e0, emissiveIntensity: 0.35 });
  const mesh = new THREE.InstancedMesh(geom, m, cap); mesh.frustumCulled = false; mesh.castShadow = false; scene.add(mesh);
  const r = rng(77);
  const seeds = Array.from({ length: cap }, () => [r(), r(), r(), r(), r()]);
  const blobs = Array.from({ length: 9 }, (_, i) => [(-0.5 + (i + 0.5) / 9) * 1.25 + (r() - 0.5) * 0.08, (r() - 0.5) * 0.12, (r() - 0.5) * 0.3]);
  const cache = {};
  const shapes = { THEO: TEXT('THEO'), THEA: TEXT('THEA'), TOE: TEXT('TOE'), JAKE: TEXT('JAKE'), JAEK: TEXT('JAEK'), MIA: TEXT('MIA'), LILY: LILYH, PICTURE };
  const get = (key) => (cache[key] ??= key === 'PICTURE' ? sample(PICTURE, 1024, 560, 8) : sample(shapes[key] || TEXT(key)));
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), Sc = new THREE.Vector3();
  const api = {
    mesh,
    // key: a word or 'PICTURE'; k: 0 loose clouds .. 1 formed (left to right); at: {x, y, z, w}; puff: puff size
    show(key, k, T, at = SKY, { puff = 1, drift = 1 } = {}) {
      const pts = get(key), n = Math.min(cap, pts.length), w = at.w, unit = w / 1024 * (key === 'PICTURE' ? 7.6 : 9);
      mesh.visible = true;
      for (let i = 0; i < cap; i++) {
        if (i >= n) { M.makeScale(0, 0, 0); mesh.setMatrixAt(i, M); continue; }
        const [u, v] = pts[i], s = seeds[i], b = blobs[i % blobs.length];
        // loose: around one of nine little clouds strung across the sky
        const lx = at.x + (at.flip ? -1 : 1) * (b[0] + (s[0] - 0.5) * 0.12) * w + Math.sin(T * 0.05 * drift + s[3] * 6) * 3;
        const ly = at.y + (b[1] + (s[1] - 0.5) * 0.05) * w;
        const lz = at.z + (b[2] + (s[2] - 0.5) * 0.08) * w;
        const tx = at.x + (at.flip ? -u : u) * w, ty = at.y + v * w, tz = at.z + (s[2] - 0.5) * unit * 1.2;
        const kk = clamp(k * 1.7 - (u + 0.5) * 0.7);
        const e = kk * kk * (3 - 2 * kk);
        P.set(lerp(lx, tx, e) + Math.sin(T * 0.7 + s[4] * 9) * unit * 0.08, lerp(ly, ty, e) + Math.cos(T * 0.6 + s[3] * 9) * unit * 0.08, lerp(lz, tz, e));
        const rr = unit * puff * (lerp(1.5 + s[4], 0.95 + 0.35 * s[4], e));
        Sc.set(rr, rr * 0.92, rr);
        M.compose(P, Q, Sc); mesh.setMatrixAt(i, M);
      }
      mesh.instanceMatrix.needsUpdate = true;
    },
    hide() { mesh.visible = false; },
  };
  api.hide();
  return api;
}

export function makeTown() {
  const S = makeTown21();
  const scene = S.scene;
  S.chair.visible = false;
  const mk = (k, look) => { const c = new Character(look); c.root.visible = false; scene.add(c.root); S.chars[k] = c; return c; };
  S.theo = mk('theo', THEO); S.lily = mk('lily', LILY); S.jake = mk('jake', JAKE); S.gpa = mk('gpa', GRANDPA);
  S.mom2 = mk('mom2', MOM); S.dad = mk('dad', DAD); S.mia = mk('mia', MIA);
  S.dog = new Pet(DOG); S.dog.root.visible = false; scene.add(S.dog.root);
  S.sky2 = skyWriter(scene);
  const reset0 = S.reset;
  S.reset = () => { reset0(); S.chair.visible = false; S.sky2.hide(); S.dog.root.visible = false; for (const c of S.clouds) c.visible = false; };
  S.reset();
  return S;
}
