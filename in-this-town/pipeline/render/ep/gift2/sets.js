// Sets for "Pick a Present #2" (Christmas Day edition: pick one of three presents, then see what was in each). Copied
// from #1's sets; only what is inside changed.
// The family's house from the Explained series is the base (lights, sky, Pepper's model); far away, a snowy Christmas
// stage at night: a deep-blue backdrop with falling snow, a round snowy platform, a Christmas tree with coloured lights
// and a gold star, and three wrapped presents in a row (red, green, blue) with ribbons, bows and number tags.
// Inside: 1. a lump of coal, 2. an orange kitten, 3. a giant chocolate cake.
// S.gift(k, {open, rise, T}): the lid pops off and spins away (open 0..1), the present rises out (rise 0..1).
import * as THREE from 'three';
import { box, mat, canvasTex, rng, clamp, lerp } from '/src/lib.js';
import { Pet } from '/src/animals.js';
import * as K from '/src/kit.js';
import { makeHome as makeHome17 } from '../explain17/sets.js';

export const XM = [-3800, -2600];
export const GX = [-3.05, 0, 3.05];
export const GZ = [-2.4, 0, -2.4];         // the middle present stands a step in front          // the presents' x (in the stage's space)
export const BOX = 2.7;                    // a present's size

const bgTex = () => canvasTex(256, 512, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0c1a4a'); gr.addColorStop(0.7, '#23408a'); gr.addColorStop(1, '#4a6ac0'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  const r = rng(3); g.fillStyle = 'rgba(255,255,255,0.5)';
  for (let i = 0; i < 70; i++) { g.globalAlpha = 0.2 + r() * 0.5; g.beginPath(); g.arc(r() * w, r() * h * 0.75, 0.6 + r() * 1.6, 0, 7); g.fill(); }
  g.globalAlpha = 1;
});
const tagTex = (n, col) => canvasTex(128, 128, (g, w, h) => {
  g.fillStyle = '#ffffff'; g.beginPath(); g.arc(64, 64, 58, 0, 7); g.fill();
  g.lineWidth = 10; g.strokeStyle = col; g.stroke();
  g.fillStyle = '#1a1a2a'; g.font = '900 84px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(n), 64, 70);
});
const snowTex = () => canvasTex(64, 64, (g, w, h) => {
  const gr = g.createRadialGradient(32, 32, 0, 32, 32, 30); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.5, 'rgba(255,255,255,0.7)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
});

function controller() {
  const c = new THREE.Group();
  const bodyM = mat(0x2a2f3a, { roughness: 0.4 }), dark = mat(0x16181e, { roughness: 0.5 });
  box(c, 8.4, 3.6, 1.4, 0x2a2f3a, 0, 0, 0, { r: 0.6, matOpts: { roughness: 0.4 } });
  for (const s of [-1, 1]) { const gr = new THREE.Mesh(new THREE.CapsuleGeometry(1.35, 2.2, 8, 20), bodyM); gr.position.set(s * 3.3, -1.7, -0.1); gr.rotation.z = s * 0.45; gr.scale.z = 0.62; c.add(gr); }
  box(c, 0.6, 1.8, 0.4, 0x16181e, -2.8, 0.45, 0.72, { r: 0.12 }); box(c, 1.8, 0.6, 0.4, 0x16181e, -2.8, 0.45, 0.72, { r: 0.12 });
  for (const [x, y] of [[-1.3, -1.0], [1.3, -1.0]]) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.3, 28), dark); b.rotation.x = Math.PI / 2; b.position.set(x, y, 0.7); c.add(b);
    const t = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.42, 0.5, 28), mat(0x3a404c, { roughness: 0.6 })); t.rotation.x = Math.PI / 2; t.position.set(x, y, 0.95); c.add(t); }
  for (const [x, y, col] of [[0, 0.62, 0x3ad86a], [0.62, 0, 0xff4a4a], [-0.62, 0, 0x4a8aff], [0, -0.62, 0xffd21f]]) {
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.3, 28), mat(col, { roughness: 0.2, emissive: col, emissiveIntensity: 0.12 })); b.rotation.x = Math.PI / 2; b.position.set(2.8 + x, 0.45 + y, 0.78); c.add(b); }
  return c;
}
function coal() {
  const c = new THREE.Group(); const m = mat(0x1c1c22, { roughness: 0.95, flatShading: true });
  for (const [x, y, z, r] of [[0, 0, 0, 0.95], [0.85, -0.3, 0.35, 0.55], [-0.8, -0.35, 0.2, 0.5]]) {
    const l = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 0), m); l.position.set(x, y, z); l.rotation.set(x * 2, y * 3 + 1, z); c.add(l); }
  return c;
}
function cake() {
  const c = new THREE.Group(); K.chocolateCake(c, 0, 0, 0, 1); return c;
}
function sock() {
  const s = new THREE.Group(); const R = 0.62;
  const stripe = (y, col, h = 0.42) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(R, R, h, 28), mat(col, { roughness: 0.85 })); m.position.y = y; s.add(m); };
  [0xff4a4a, 0xffffff, 0x3ad86a, 0xffffff, 0xff4a4a, 0xffffff].forEach((c, i) => stripe(0.21 + i * 0.42, c));
  const cuff = new THREE.Mesh(new THREE.TorusGeometry(R, 0.12, 12, 28), mat(0xffffff, { roughness: 0.9 })); cuff.rotation.x = Math.PI / 2; cuff.position.y = 2.55; s.add(cuff);
  const heel = new THREE.Mesh(new THREE.SphereGeometry(R, 24, 16), mat(0xff4a4a, { roughness: 0.85 })); heel.position.y = 0; s.add(heel);
  const foot = new THREE.Mesh(new THREE.CapsuleGeometry(R * 0.95, 1.3, 8, 20), mat(0xff4a4a, { roughness: 0.85 })); foot.rotation.x = Math.PI / 2; foot.position.set(0, -0.05, 0.75); s.add(foot);
  const toe = new THREE.Mesh(new THREE.SphereGeometry(R * 0.96, 24, 16), mat(0xffffff, { roughness: 0.85 })); toe.position.set(0, -0.05, 1.45); toe.scale.set(1, 1, 0.8); s.add(toe);
  return s;
}

const SC = [0.75, 1, 0.3];

export function makeHome() {
  const S = makeHome17();
  const scene = S.scene;
  const G = new THREE.Group(); G.position.set(XM[0], 0, XM[1]); scene.add(G);
  const bg = new THREE.Mesh(new THREE.PlaneGeometry(160, 220), new THREE.MeshBasicMaterial({ map: bgTex(), toneMapped: false })); bg.position.set(0, 14, -26); G.add(bg);
  // the snowy platform
  const plat = new THREE.Mesh(new THREE.CylinderGeometry(15, 15.6, 1.2, 64), mat(0xc8d6ee, { roughness: 0.95 })); plat.position.set(0, -0.6, -2); plat.receiveShadow = true; G.add(plat);
  const r = rng(21);
  for (let i = 0; i < 26; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.6 + r() * 1.2, 16, 10), mat(0xdde6f6, { roughness: 1 })); const a = r() * 6.28, rr = 11 + r() * 4; m.position.set(Math.cos(a) * rr, -0.2, -2 + Math.sin(a) * rr); m.scale.y = 0.45; G.add(m); }
  // the Christmas tree with lights and a star
  const tree = K.pine(G, 0, -11, 0.9);
  const lightCols = [0xff4a4a, 0xffd21f, 0x4ac8ff, 0x7aff8a, 0xff8ad0];
  S.bulbs = [];
  for (let i = 0; i < 46; i++) { const t = i / 46, y = 5.2 + t * 10.8, rad = (1 - t) * 6.0 + 0.7, a = i * 2.39996;
    const col = lightCols[i % 5]; const b = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 1.0, roughness: 0.3 }));
    b.position.set(Math.cos(a) * rad, y, -11 + Math.sin(a) * rad); G.add(b); S.bulbs.push(b); }
  const star = new THREE.Mesh(new THREE.OctahedronGeometry(1.1, 0), new THREE.MeshStandardMaterial({ color: 0xffd21f, emissive: 0xffb000, emissiveIntensity: 1.2, metalness: 0.4, roughness: 0.3 }));
  star.position.set(0, 17.6, -11); star.scale.set(1, 1.3, 0.5); G.add(star); S.star = star;
  // lights
  const kl = new THREE.PointLight(0xfff2e0, 120, 80, 1.3); kl.position.set(-6, 16, 16); G.add(kl);
  const fl = new THREE.PointLight(0x8ab0ff, 50, 80, 1.3); fl.position.set(10, 6, 12); G.add(fl);
  const tl = new THREE.PointLight(0xffb060, 40, 30, 1.5); tl.position.set(0, 8, -6); G.add(tl);
  // the presents
  const WR = [[0xe0303a, 0xffd21f], [0x2aa05a, 0xff4a4a], [0x2a6ae0, 0xffffff]];
  const TAGC = ['#e0303a', '#2aa05a', '#2a6ae0'];
  S.gifts = [];
  WR.forEach(([paper, rib], k) => {
    const g = new THREE.Group(); g.position.set(GX[k], 0, GZ[k]); G.add(g);
    const base = new THREE.Group(); g.add(base);
    box(base, BOX, BOX * 0.86, BOX, paper, 0, BOX * 0.43, 0, { r: 0.08, matOpts: { roughness: 0.45 } });
    box(base, BOX * 1.01, BOX * 0.86, 0.42, rib, 0, BOX * 0.43, 0, { r: 0.04, matOpts: { roughness: 0.35, metalness: 0.2 } });
    box(base, 0.42, BOX * 0.86, BOX * 1.01, rib, 0, BOX * 0.43, 0, { r: 0.04, matOpts: { roughness: 0.35, metalness: 0.2 } });
    // the dark inside, seen once the lid is off
    box(base, BOX * 0.9, 0.05, BOX * 0.9, 0x2a1a10, 0, BOX * 0.84, 0, {});
    const lid = new THREE.Group(); lid.position.set(0, BOX * 0.86, 0); g.add(lid);
    box(lid, BOX * 1.08, BOX * 0.22, BOX * 1.08, paper, 0, BOX * 0.11, 0, { r: 0.08, matOpts: { roughness: 0.45 } });
    box(lid, BOX * 1.09, BOX * 0.22, 0.44, rib, 0, BOX * 0.11, 0, { r: 0.04, matOpts: { roughness: 0.35, metalness: 0.2 } });
    box(lid, 0.44, BOX * 0.22, BOX * 1.09, rib, 0, BOX * 0.11, 0, { r: 0.04, matOpts: { roughness: 0.35, metalness: 0.2 } });
    const ribM = mat(rib, { roughness: 0.35, metalness: 0.2 });
    for (const s of [-1, 1]) { const loop = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.13, 12, 24), ribM); loop.position.set(s * 0.42, BOX * 0.22 + 0.32, 0); loop.rotation.set(0, 0, s * 0.5); loop.scale.set(1, 0.8, 0.6); lid.add(loop); }
    const knot = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 8), ribM); knot.position.set(0, BOX * 0.22 + 0.18, 0); lid.add(knot);
    // the number tag on the front
    const tag = new THREE.Mesh(new THREE.CircleGeometry(0.62, 32), new THREE.MeshBasicMaterial({ map: tagTex(k + 1, TAGC[k]), transparent: true, toneMapped: false }));
    tag.position.set(0, BOX * 0.43, BOX / 2 + 0.02); base.add(tag);
    // what's inside
    let item;
    if (k === 0) { item = coal(); item.scale.setScalar(SC[0]); }
    else if (k === 2) { item = cake(); item.scale.setScalar(SC[2]); }
    else { const p = new Pet({ kind: 'cat', fur: 0xf59a3a, belly: 0xfff2e0, ear: 0xd97a22, collar: 0xe0303a, tag: 0xf5c542, scale: 0.75 }); item = p.root; S.pup = p; }
    g.add(item);
    // a glow inside the box when it opens
    const glow = new THREE.PointLight(0xffe8a0, 0, 12, 1.5); glow.position.set(0, BOX + 0.8, 0.6); g.add(glow);
    S.gifts.push({ g, base, lid, item, glow, k });
  });
  // falling snow
  const N = 420, pos = new Float32Array(N * 3), seeds = [];
  for (let i = 0; i < N; i++) seeds.push([(r() - 0.5) * 46, r() * 30, -14 + r() * 30, r()]);
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const snow = new THREE.Points(sg, new THREE.PointsMaterial({ size: 0.32, map: snowTex(), transparent: true, depthWrite: false, toneMapped: false })); G.add(snow);
  S.snow = (T) => { for (let i = 0; i < N; i++) { const [x, y, z, q] = seeds[i]; const yy = ((y - T * (1.2 + q * 0.8)) % 30 + 30) % 30;
    pos[i * 3] = x + Math.sin(T * 0.7 + q * 9) * 0.6; pos[i * 3 + 1] = yy - 1; pos[i * 3 + 2] = z; } sg.attributes.position.needsUpdate = true; };

  // open: 0..1 the lid pops off and spins away; rise: 0..1 the present rises out
  S.gift = (k, { open = 0, rise = 0, T = 0, bob = 1 } = {}) => {
    const G2 = S.gifts[k];
    const o = clamp(open), up = o * (6 + 4 * o), side = (k - 1 || (k === 1 ? 1 : 0)) * 0;
    G2.lid.position.set(o * (k === 0 ? -3 : k === 2 ? 3 : 2.2) * o, BOX * 0.86 + up * (1 - o * 0.35), -o * 2);
    G2.lid.rotation.set(-o * 1.2, o * 2.5, o * (k === 0 ? 1.4 : -1.4));
    G2.lid.visible = o < 0.98;
    G2.glow.intensity = 9 * Math.sin(Math.PI * clamp(open * 0.9)) + 3 * clamp(rise);
    const rr = clamp(rise), e = 1 - Math.pow(1 - rr, 3);
    G2.item.visible = rr > 0.001;
    const y = BOX * 0.5 + e * BOX * 1.0 + Math.sin(T * 2.2 + k) * 0.12 * bob * rr;
    if (k === 1) { S.pup.at(0, y - 1.25, 0.2, 0); S.pup.pose({ sit: true, wag: T * 14, ears: 0.9, head: [0, 0.15 * Math.sin(T * 3), 0.1 * Math.sin(T * 2)] }); S.pup.setFace(rr > 0.5 ? 'happy' : 'happy'); S.pup.root.scale.setScalar(0.75 * (0.4 + 0.6 * e)); }
    else { G2.item.position.set(0, y + (k === 0 ? 0.3 : -0.9), 0.2); G2.item.rotation.set(k === 0 ? 0.15 : 0.12, Math.sin(T * 1.3) * 0.35 * rr, 0); G2.item.scale.setScalar(SC[k] * (0.4 + 0.6 * e)); }
  };
  S.places.gift = G;
  const reset0 = S.reset;
  S.reset = () => { reset0(); for (let k = 0; k < 3; k++) S.gift(k, {}); S.pup.root.visible = true; S.gifts[1].item.visible = false; };
  S.reset();
  return S;
}
