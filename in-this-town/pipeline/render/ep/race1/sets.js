// Sets for "Pick Your Racer #1: Sky Obby" (a new format: six racers, one obstacle course floating in the sky).
// The course runs east (+x) at y 0 over a sea of clouds: the start platform and gate (x 12), the spinning bar (a disc at
// x 56), the falling tiles (x 68..84), the giant hammer (x 94), three bounce pads (x 108, 116, 124) with the slime pool
// off to the side (z +20), the final runway and ramp (to x 160), the gap, and the finish platform (the line at x 174, the
// podium and the golden crown at x 188). Six blocky racers, one colour each.
import * as THREE from 'three';
import { box, mat, geo, canvasTex, rng, clamp, lerp, smooth, glowSprite } from '/src/lib.js';
import { Character } from '/src/char.js';
import * as K from '/src/kit.js';

export const LANES = [-6.5, -3.9, -1.3, 1.3, 3.9, 6.5];
export const START = 12, SPIN = [56, 0], SPIN_R = 10, TILE0 = 68, TILE1 = 84, HAM = 94, PADS = [108, 116, 124], RAMP0 = 168, RAMP1 = 174,
  FIN0 = 184, FINISH = 188, POD = 202, SLIME = [116, 21];
export const RAMP_H = 2.2;
// the course height at x (where there is floor), or null over a gap
export const floorY = (x, z = 0) => {
  if (Math.abs(z) > 9.2 && !(x > SLIME[0] - 8 && x < SLIME[0] + 8)) return null;
  if (x < 49) return 0;
  if (x < 63) return Math.hypot(x - SPIN[0], z - SPIN[1]) < SPIN_R ? 0 : null;
  if (x < 68) return 0;
  if (x < 84) return 0;   // the tiles (if they are still there)
  if (x < 104) return 0;
  if (x < 128) { for (const p of PADS) if (Math.abs(x - p) < 2.6) return 0.5; return null; }
  if (x < RAMP0) return 0;
  if (x < RAMP1) return RAMP_H * (x - RAMP0) / (RAMP1 - RAMP0);
  if (x < FIN0) return null;
  return 0;
};
export const COLORS = { blaze: 0xe8322c, pickle: 0x3ccf4e, splash: 0x2f8bff, sunny: 0xffd02a, grape: 0x9b4dff, tango: 0xff8a1c };
export const NAMES = { blaze: 'BLAZE', pickle: 'PICKLE', splash: 'SPLASH', sunny: 'SUNNY', grape: 'GRAPE', tango: 'TANGO' };
export const ORDER = ['blaze', 'pickle', 'splash', 'sunny', 'grape', 'tango'];   // by lane, -z to +z

const dk = (c, k) => K.shadeHex(c, k);
const LOOK = {
  blaze: { roblox: true, skin: 0xf0c09a, hair: 0x2a1a12, hairStyle: 'messy', shirt: COLORS.blaze, pants: dk(COLORS.blaze, 0.45), sneakers: 0xffffff, sole: COLORS.blaze,
    hat: 'headband', hatColor: 0xffffff, scale: 0.72 },
  pickle: { roblox: true, skin: 0xc68a5e, hair: 0x1f1a18, hairStyle: 'short', shirt: COLORS.pickle, pants: dk(COLORS.pickle, 0.45), sneakers: 0xffffff, sole: COLORS.pickle,
    hat: 'beanie', hatColor: dk(COLORS.pickle, 0.75), scale: 0.7 },
  splash: { roblox: true, skin: 0x9c6a45, hair: 0x1a1412, hairStyle: 'short', shirt: COLORS.splash, pants: dk(COLORS.splash, 0.45), sneakers: 0xffffff, sole: COLORS.splash,
    hat: 'cap', hatColor: 0x1d4fb0, scale: 0.72 },
  sunny: { roblox: true, skin: 0xf3c9a2, hair: 0x8a4a22, hairStyle: 'pigtails', shirt: COLORS.sunny, pants: dk(COLORS.sunny, 0.5), sneakers: 0xffffff, sole: 0xff5c8a,
    hat: 'bow', hatColor: 0xff5c8a, scale: 0.68 },
  grape: { roblox: true, skin: 0xe8b894, hair: 0x3a2416, hairStyle: 'messy', shirt: COLORS.grape, pants: dk(COLORS.grape, 0.45), sneakers: 0xffffff, sole: COLORS.grape,
    hat: 'tophat', hatColor: 0x4a1f8a, scale: 0.7 },
  tango: { roblox: true, skin: 0xf0c8a8, hair: 0xc85a1a, hairStyle: 'messy', shirt: COLORS.tango, pants: dk(COLORS.tango, 0.45), sneakers: 0xffffff, sole: COLORS.tango,
    hat: 'helmet', hatColor: 0xffb020, scale: 0.7 },
};

const stripeTex = (a, b, n = 8) => canvasTex(256, 32, (g, w, h) => { for (let i = 0; i < n; i++) { g.fillStyle = i % 2 ? b : a; g.fillRect(i * w / n, 0, w / n + 1, h); } });
const laneTex = () => canvasTex(512, 512, (g, w, h) => {
  g.fillStyle = '#e9eef7'; g.fillRect(0, 0, w, h);
  const r = rng(4); for (let i = 0; i < 500; i++) { g.fillStyle = 'rgba(160,175,205,0.12)'; g.fillRect(r() * w, r() * h, 2 + r() * 3, 2 + r() * 3); }
  g.fillStyle = 'rgba(255,255,255,0.9)'; for (let k = 1; k < 6; k++) g.fillRect(0, k * h / 6 - 3, w, 6);
}, { repeat: [6, 1] });
const checkTex = (n = 8, m = 2) => canvasTex(256, 64, (g, w, h) => { for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { g.fillStyle = (i + j) % 2 ? '#111' : '#fafafa'; g.fillRect(i * w / n, j * h / m, w / n + 1, h / m + 1); } });
const chevTex = () => canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#ffd34d'; g.fillRect(0, 0, w, h); g.fillStyle = '#1e1e24';
  for (let k = -1; k < 3; k++) { g.beginPath(); g.moveTo(k * 128, 0); g.lineTo(k * 128 + 64, h / 2); g.lineTo(k * 128, h); g.lineTo(k * 128 + 40, h); g.lineTo(k * 128 + 104, h / 2); g.lineTo(k * 128 + 40, 0); g.fill(); }
}, { repeat: [1, 3] });
const signT = (text, bg, fg, w = 1024, h = 220, px = 150) => canvasTex(w, h, (g) => {
  g.fillStyle = bg; g.fillRect(0, 0, w, h); g.strokeStyle = fg; g.lineWidth = 14; g.strokeRect(10, 10, w - 20, h - 20);
  g.font = `900 ${px}px Montserrat`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = fg; g.fillText(text, w / 2, h / 2 + 6);
});

// a platform slab: a coloured top, darker sides, a white rim
function slab(p, x0, x1, z0, z1, top, side, th = 2.4, y = 0, map = null) {
  const g = new THREE.Group(); p.add(g);
  const w = x1 - x0, d = z1 - z0;
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, th, d), [mat(side), mat(side), new THREE.MeshStandardMaterial({ color: top, map, roughness: 0.7 }), mat(side), mat(side), mat(side)]);
  m.position.set((x0 + x1) / 2, y - th / 2, (z0 + z1) / 2); m.receiveShadow = true; m.castShadow = true; g.add(m);
  for (const z of [z0, z1]) box(g, w, 0.35, 0.35, 0xffffff, (x0 + x1) / 2, y - 0.1, z, { r: 0.05 });
  return g;
}
// a little floating island (grass top, rock underneath) far off in the sky
function island(p, x, y, z, s, seed) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(s); p.add(g);
  const top = new THREE.Mesh(new THREE.CylinderGeometry(6, 5.6, 1.4, 9), mat(0x5ccf55, { flatShading: true })); g.add(top);
  const rock = new THREE.Mesh(new THREE.ConeGeometry(5.6, 8, 9), mat(0x9a7a5a, { flatShading: true })); rock.rotation.x = Math.PI; rock.position.y = -4.6; g.add(rock);
  K.leafyTree(g, 1.5, -1, 0.35, seed); return g;
}

export function makeObby() {
  const scene = new THREE.Scene();
  const S = { scene, chars: {} };
  Object.assign(S, K.daylight(scene, { top: 0x2f7fe6, bottom: 0xd6ecff, fog: 0xd8ecff, near: 220, far: 1500, sun: 3.0, hemi: 1.35, shadow: 46 }));
  // the sea of clouds below
  { const r = rng(21), cm = [];
    for (let i = 0; i < 220; i++) {
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: K.cloudTex(), color: 0xffffff, transparent: true, depthWrite: false, opacity: 0.95 }));
      s.position.set(-160 + r() * 520, -34 - r() * 14, -190 + r() * 380); const k = 40 + r() * 50; s.scale.set(k, k * 0.45, 1); scene.add(s); cm.push(s); }
    const sea = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000), new THREE.MeshBasicMaterial({ color: 0xf2f8ff, fog: true })); sea.rotation.x = -Math.PI / 2; sea.position.y = -46; scene.add(sea);
    // puffy clouds up in the sky around the course
    for (let i = 0; i < 26; i++) {
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: K.cloudTex(), color: 0xffffff, transparent: true, depthWrite: false, opacity: 0.9 }));
      const a = r() * Math.PI * 2, rr = 120 + r() * 160; s.position.set(100 + Math.cos(a) * rr, 10 + r() * 50, Math.sin(a) * rr); const k = 40 + r() * 40; s.scale.set(k, k * 0.5, 1); scene.add(s); }
    [[30, -14, -70, 1.4], [150, -6, -90, 1.8], [230, -10, 60, 1.6], [-40, -8, 60, 1.2], [90, 4, 120, 1.5], [260, 8, -40, 2.2]].forEach(([x, y, z, s], i) => island(scene, x, y, z, s, i + 3));
  }

  // ---- the course ----
  const course = new THREE.Group(); scene.add(course);
  slab(course, -10, 49, -9.2, 9.2, 0xffffff, 0x4a6fd8, 2.4, 0, laneTex());
  // the start line, the start gate (with a barrier that lifts at GO and its three lights)
  { const ln = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 18.4), new THREE.MeshStandardMaterial({ map: checkTex(2, 16), roughness: 0.6 })); ln.rotation.x = -Math.PI / 2; ln.rotation.z = Math.PI / 2; ln.position.set(START, 0.03, 0); ln.rotation.set(-Math.PI / 2, 0, 0); course.add(ln);
    const g = new THREE.Group(); g.position.set(START + 1.6, 0, 0); course.add(g);
    for (const z of [-9.8, 9.8]) { box(g, 1.2, 9, 1.2, 0xff4a8a, 0, 4.5, z, { r: 0.1 }); box(g, 1.6, 0.6, 1.6, 0xffffff, 0, 0.3, z, { r: 0.1 }); }
    box(g, 1.4, 1.6, 21, 0xff4a8a, 0, 9.4, 0, { r: 0.15 });
    const sg = new THREE.Mesh(new THREE.PlaneGeometry(10, 2.15), new THREE.MeshBasicMaterial({ map: signT('START', '#1e1e2a', '#ffffff') })); sg.position.set(-0.72, 9.4, 0); sg.rotation.y = -Math.PI / 2; g.add(sg);
    S.gateLights = [];
    for (let k = 0; k < 4; k++) {
      const lm = new THREE.MeshStandardMaterial({ color: 0x331111, emissive: new THREE.Color(k < 3 ? 0xff2a2a : 0x2aff5a), emissiveIntensity: 0 });
      const l = new THREE.Mesh(new THREE.SphereGeometry(0.55, 16, 10), lm); l.position.set(-0.8, 7.6, -4.5 + k * 3); g.add(l); S.gateLights.push(lm); box(g, 0.3, 1.4, 1.4, 0x1e1e2a, -0.55, 7.6, -4.5 + k * 3, { r: 0.1 });
    }
    S.barrier = new THREE.Group(); S.barrier.position.set(0, 1.2, 0); g.add(S.barrier);
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.4, 19.4), new THREE.MeshStandardMaterial({ map: stripeTex('#ff3a3a', '#ffffff', 12), roughness: 0.5 })); S.barrier.add(bar);
  }
  // the spinning bar: a disc with a post and a striped bar on it
  { const g = new THREE.Group(); g.position.set(SPIN[0], 0, SPIN[1]); course.add(g);
    const d = new THREE.Mesh(new THREE.CylinderGeometry(SPIN_R, SPIN_R, 2.4, 48), [mat(0xff7a2a), new THREE.MeshStandardMaterial({ color: 0xffe9a8, roughness: 0.7 }), mat(0xff7a2a)]);
    d.position.y = -1.15; d.receiveShadow = true; d.castShadow = true; g.add(d);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(SPIN_R, 0.2, 8, 64), mat(0xffffff)); rim.rotation.x = Math.PI / 2; rim.position.y = 0.0; g.add(rim);
    for (let k = 0; k < 3; k++) { const r0 = new THREE.Mesh(new THREE.RingGeometry(2.5 + k * 2.6, 2.7 + k * 2.6, 48), new THREE.MeshBasicMaterial({ color: 0xff9a4a })); r0.rotation.x = -Math.PI / 2; r0.position.y = 0.06; g.add(r0); }
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.6, 2.2, 16), mat(0x2a2a34, { metalness: 0.4, roughness: 0.4 })); post.position.y = 1.1; post.castShadow = true; g.add(post);
    S.rod = new THREE.Group(); S.rod.position.y = 1.15; g.add(S.rod);
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, SPIN_R * 2 - 0.4, 20), new THREE.MeshStandardMaterial({ map: stripeTex('#ff2a2a', '#ffffff', 16), roughness: 0.45 }));
    rod.rotation.z = Math.PI / 2; rod.castShadow = true; S.rod.add(rod);
    for (const sx of [-1, 1]) { const cap = new THREE.Mesh(new THREE.SphereGeometry(0.6, 14, 10), mat(0xffd34d)); cap.position.x = sx * (SPIN_R - 0.2); S.rod.add(cap); }
    S.rodAngle = (a) => { S.rod.rotation.y = -a; };
  }
  slab(course, 63, 68, -9.2, 9.2, 0xffffff, 0x4a6fd8, 2.4, 0, laneTex());
  // the falling tiles: 6 rows x 6 lanes
  S.tiles = [];
  { const cols = [0xff5c8a, 0xffd34d, 0x3ecf8e, 0x4aa0ff, 0xb68cf0, 0xff8a3d], L = (TILE1 - TILE0) / 6;
    for (let i = 0; i < 6; i++) { S.tiles.push([]); for (let j = 0; j < 6; j++) {
      const t = new THREE.Group(); t.position.set(TILE0 + L * (i + 0.5), 0, LANES[j]); course.add(t);
      const m = box(t, L - 0.25, 0.7, 2.35, cols[(i + j) % 6], 0, -0.35, 0, { r: 0.08 }); m.castShadow = true; m.receiveShadow = true;
      box(t, L - 0.9, 0.06, 1.7, 0xffffff, 0, 0.02, 0, { r: 0.03, material: new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.35 }) });
      t.userData.home = t.position.clone(); S.tiles[i].push(t); } }
    // side rails (no floor under the tiles)
    for (const z of [-9.0, 9.0]) box(course, TILE1 - TILE0, 0.5, 0.5, 0xffffff, (TILE0 + TILE1) / 2, -0.3, z, { r: 0.08 });
    S.tileRow = (x) => Math.floor((x - TILE0) / L), S.tileL = L;
    // a tile's state: shake (0..1) and drop (s since it fell)
    S.tileAt = (i, j, shake, drop, T) => {
      const t = S.tiles[i][j], h = t.userData.home;
      t.visible = drop < 3.2;
      t.position.set(h.x + Math.sin(T * 61 + i * 3) * 0.12 * shake, h.y - 4.9 * drop * drop, h.z + Math.cos(T * 53 + j * 2) * 0.12 * shake);
      t.rotation.set(drop * 0.6 * ((i + j) % 2 ? 1 : -1), 0, drop * 0.4);
    };
  }
  // the giant hammer
  slab(course, 84, 104, -9.2, 9.2, 0xffffff, 0x4a6fd8, 2.4, 0, laneTex());
  { const g = new THREE.Group(); g.position.set(HAM, 0, 0); course.add(g);
    for (const z of [-10.4, 10.4]) { box(g, 1.4, 16, 1.4, 0x2a2a34, 0, 8, z, { r: 0.1 }); box(g, 2.2, 0.8, 2.2, 0xffd34d, 0, 0.4, z, { r: 0.1 }); }
    box(g, 1.6, 1.6, 22.4, 0x2a2a34, 0, 16, 0, { r: 0.15 });
    const warn = new THREE.Mesh(new THREE.PlaneGeometry(8, 1.6), new THREE.MeshStandardMaterial({ map: chevTex(), roughness: 0.6 })); warn.position.set(-0.82, 16, 0); warn.rotation.y = -Math.PI / 2; g.add(warn);
    S.ham = new THREE.Group(); S.ham.position.set(0, 14.4, 0); g.add(S.ham);
    box(g, 1.0, 1.0, 1.0, 0x8a8a96, 0, 14.9, 0, { r: 0.1 });
    box(S.ham, 0.5, 11, 0.5, 0x8a8a96, 0, -5.5, 0, { r: 0.05, material: mat(0x9a9aa6, { metalness: 0.6, roughness: 0.35 }) });
    const head = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 1.8, 5.2, 28), [new THREE.MeshStandardMaterial({ map: stripeTex('#ff2a2a', '#ffffff', 10), roughness: 0.45 }), mat(0xffd34d), mat(0xffd34d)]);
    head.rotation.z = Math.PI / 2; head.position.y = -12; head.castShadow = true; S.ham.add(head);
    S.hamLen = 12; S.hamPivot = 14.4;
    S.hamAngle = (th) => { S.ham.rotation.x = th; };
    // the head's centre in the world for an angle
    S.hamHead = (th) => new THREE.Vector3(HAM, S.hamPivot - 12 * Math.cos(th), 12 * Math.sin(th));
  }
  // bounce pads (trampolines over the gap)
  S.padMats = [];
  slab(course, 104, 105.6, -9.2, 9.2, 0xffffff, 0x4a6fd8, 2.4, 0, laneTex());
  for (const px of PADS) {
    const g = new THREE.Group(); g.position.set(px, 0, 0); course.add(g);
    box(g, 5.4, 0.6, 18, 0x1e1e2a, 0, 0.2, 0, { r: 0.1 });
    for (const z of [-8.2, -4, 0, 4, 8.2]) for (const x of [-2.2, 2.2]) box(g, 0.3, 2.6, 0.3, 0x8a8a96, x, -1.2, z, { r: 0.05 });
    const mt = new THREE.MeshStandardMaterial({ color: 0x2fd4ff, emissive: new THREE.Color(0x1aa8ff), emissiveIntensity: 0.25, roughness: 0.35 });
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.2, 17.2), mt); mesh.position.y = 0.52; mesh.receiveShadow = true; g.add(mesh);
    box(g, 4.8, 0.1, 0.4, 0xffffff, 0, 0.6, -8.5, { r: 0.03 }); box(g, 4.8, 0.1, 0.4, 0xffffff, 0, 0.6, 8.5, { r: 0.03 });
    g.userData.mat = mesh; S.padMats.push(mesh);
  }
  S.padPress = (k, amt) => { S.padMats[k].position.y = 0.52 - amt * 0.45; };
  // the slime pool on its own island
  { const g = new THREE.Group(); g.position.set(SLIME[0], 0, SLIME[1]); course.add(g);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(8, 7, 3, 28), mat(0x8a5ad8)); base.position.y = -1.5; base.castShadow = true; base.receiveShadow = true; g.add(base);
    const wall = new THREE.Mesh(new THREE.CylinderGeometry(7.4, 7.4, 1.6, 32, 1, true), mat(0xffffff, { side: THREE.DoubleSide })); wall.position.y = 0.8; g.add(wall);
    S.slimeM = new THREE.MeshStandardMaterial({ color: 0x6aff3a, emissive: new THREE.Color(0x2aa010), emissiveIntensity: 0.25, roughness: 0.15, metalness: 0.05 });
    const sl = new THREE.Mesh(new THREE.CylinderGeometry(7.2, 7.2, 0.4, 32), S.slimeM); sl.position.y = 1.1; g.add(sl);
    S.bubbles = [];
    const r = rng(12); for (let i = 0; i < 14; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.3 + r() * 0.35, 10, 8), S.slimeM); b.position.set((r() - 0.5) * 10, 1.3, (r() - 0.5) * 10); b.userData.ph = r() * 6; g.add(b); S.bubbles.push(b); }
    const sg = new THREE.Mesh(new THREE.PlaneGeometry(8, 1.8), new THREE.MeshBasicMaterial({ map: signT('SLIME', '#1e1e2a', '#7aff4a') })); sg.position.set(0, 3.6, 7.6); g.add(sg);
    box(g, 0.3, 2.4, 0.3, 0x2a2a34, -3.6, 2.4, 7.5); box(g, 0.3, 2.4, 0.3, 0x2a2a34, 3.6, 2.4, 7.5);
    S.slimeG = g;
    // the splash: a ring of green blobs
    S.splat = []; for (let i = 0; i < 18; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.45, 10, 8), S.slimeM); b.visible = false; scene.add(b); S.splat.push(b); }
    S.splash = (c, k) => S.splat.forEach((b, i) => { b.visible = k > 0 && k < 1.4; const a = i / 18 * Math.PI * 2, r0 = 0.8 + 6 * k; b.position.set(c[0] + Math.cos(a) * r0, c[1] + 9 * k - 9.8 * k * k, c[2] + Math.sin(a) * r0); b.scale.setScalar(1.2 - 0.5 * k); });
  }
  slab(course, 126.4, RAMP0, -9.2, 9.2, 0xffffff, 0x4a6fd8, 2.4, 0, laneTex());
  // the ramp
  { const L = RAMP1 - RAMP0, a = Math.atan2(RAMP_H, L), len = Math.hypot(L, RAMP_H);
    const r = new THREE.Mesh(new THREE.BoxGeometry(len, 0.5, 18.4), [mat(0x4a6fd8), mat(0x4a6fd8), new THREE.MeshStandardMaterial({ map: chevTex(), roughness: 0.6 }), mat(0x4a6fd8), mat(0x4a6fd8), mat(0x4a6fd8)]);
    r.position.set((RAMP0 + RAMP1) / 2, RAMP_H / 2 - 0.25, 0); r.rotation.z = a; r.castShadow = true; r.receiveShadow = true; course.add(r);
    const under = new THREE.Mesh(new THREE.BoxGeometry(L, 2.4, 18.4), mat(0x4a6fd8)); under.position.set((RAMP0 + RAMP1) / 2, -1.2, 0); course.add(under);
    for (let k = 0; k < 4; k++) box(course, 0.4, RAMP_H + 2.4, 18.4, 0x4a6fd8, RAMP1 - 0.2, (RAMP_H - 2.4) / 2, 0); }
  // the finish platform: the line, the arch, the podium and the crown
  slab(course, FIN0, 216, -9.2, 9.2, 0xfff3c8, 0xffb020, 2.4, 0, null);
  { const ln = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 18.4), new THREE.MeshStandardMaterial({ map: checkTex(2, 16), roughness: 0.6 })); ln.rotation.set(-Math.PI / 2, 0, 0); ln.position.set(FINISH, 0.03, 0); course.add(ln);
    const g = new THREE.Group(); g.position.set(FINISH, 0, 0); course.add(g); S.arch = g;
    for (const z of [-9.8, 9.8]) box(g, 1.2, 10, 1.2, 0x111111, 0, 5, z, { r: 0.1, material: new THREE.MeshStandardMaterial({ map: checkTex(2, 8), roughness: 0.6 }) });
    box(g, 1.4, 2.0, 21, 0xffd34d, 0, 10.4, 0, { r: 0.15 });
    for (const sy of [-1, 1]) { const sg = new THREE.Mesh(new THREE.PlaneGeometry(10.4, 1.9), new THREE.MeshBasicMaterial({ map: signT('FINISH', '#111111', '#ffd34d') })); sg.position.set(sy * 0.72, 10.4, 0); sg.rotation.y = sy * Math.PI / 2; g.add(sg); }
    // balloons on the arch
    [[-10.4, 0xff5c8a], [-10.4, 0x4aa0ff], [10.4, 0xffd34d], [10.4, 0x3ecf8e]].forEach(([z, c], i) => K.balloon(g, (i % 2 ? 0.8 : -0.8), 11.5, z, c, 1.4));
    // the podium: 2 1 3
    const pg = new THREE.Group(); pg.position.set(POD, 0, 0); course.add(pg); S.podium = pg;
    const pod = [[0, 3.0, 0xffd34d, '1'], [-4.2, 2.0, 0xd8dde8, '2'], [4.2, 1.3, 0xe09a5a, '3']];
    pod.forEach(([z, h, c, n]) => { box(pg, 4, h, 4, c, 0, h / 2, z, { r: 0.12 });
      const nm = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.4), new THREE.MeshBasicMaterial({ map: signT(n, '#ffffff', '#1e1e2a', 256, 160, 120), transparent: true })); nm.position.set(-2.02, h / 2, z); nm.rotation.y = -Math.PI / 2; pg.add(nm); });
    S.podTop = { 1: [POD, 3.0, 0], 2: [POD, 2.0, -4.2], 3: [POD, 1.3, 4.2] };
    // the golden crown (on a cushion above the first step until it is won)
    const gold = mat(0xffc81e, { metalness: 0.85, roughness: 0.22, emissive: 0x5a3a00 });
    const cr = new THREE.Group(); scene.add(cr); S.crown = cr;
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 0.5, 28, 1, true), gold); band.material.side = THREE.DoubleSide; cr.add(band);
    for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; const sp = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.55, 4), gold); sp.position.set(Math.sin(a) * 0.86, 0.5, Math.cos(a) * 0.86); cr.add(sp);
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), gold); b.position.set(Math.sin(a) * 0.86, 0.8, Math.cos(a) * 0.86); cr.add(b); }
    [0xe0304a, 0x2f8bff, 0x3ecf8e].forEach((c, i) => { const gm = new THREE.Mesh(new THREE.OctahedronGeometry(0.16), mat(c, { roughness: 0.15, metalness: 0.2 })); const a = (i - 1) * 0.8; gm.position.set(Math.sin(a) * 0.92, 0, Math.cos(a) * 0.92); cr.add(gm); });
    S.cushion = box(pg, 2.2, 0.6, 2.2, 0xd9303d, 0, 3.3, 0, { r: 0.25 });
    S.crownGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowSprite(), color: 0xffe08a, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.8 })); S.crownGlow.scale.set(5, 5, 1); cr.add(S.crownGlow);
  }
  // confetti
  { const n = 260, r = rng(31); S.conf = [];
    const cols = [0xff5c8a, 0xffd34d, 0x3ecf8e, 0x4aa0ff, 0xb68cf0, 0xff8a3d, 0xffffff];
    const g = geo('rc_conf', () => new THREE.PlaneGeometry(0.32, 0.18));
    for (let i = 0; i < n; i++) { const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: cols[i % cols.length], side: THREE.DoubleSide })); m.visible = false; scene.add(m);
      m.userData = { a: r() * Math.PI * 2, v: 6 + r() * 10, up: 8 + r() * 10, sp: r() * 8, ph: r() * 6 }; S.conf.push(m); }
    S.confetti = (c, t) => S.conf.forEach((m) => { const u = m.userData; m.visible = t > 0 && t < 6;
      if (!m.visible) return; const tt = Math.min(t, 6), drag = 1 - Math.exp(-tt * 1.6);
      m.position.set(c[0] + Math.cos(u.a) * u.v * drag * 0.6, c[1] + u.up * drag - 2.2 * tt, c[2] + Math.sin(u.a) * u.v * drag);
      m.rotation.set(tt * u.sp + u.ph, tt * 3 + u.ph, tt * 2); });
  }
  // bursts (an impact star, a twinkle)
  S.burst = K.sparkle(scene, 0xfff1b0);
  S.star = new THREE.Sprite(new THREE.SpriteMaterial({ map: K.burstTex(), color: 0xffffff, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); S.star.visible = false; scene.add(S.star);
  S.starAt = (p, s, a = 1, rot = 0) => { S.star.visible = s > 0.01; S.star.position.set(p[0], p[1], p[2]); S.star.scale.set(s, s, 1); S.star.material.opacity = a; S.star.material.rotation = rot; };
  // a puff of dust (a ring of sprites)
  S.puffs = []; for (let i = 0; i < 12; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: K.puffTex(), color: 0xffffff, transparent: true, depthWrite: false })); s.visible = false; scene.add(s); S.puffs.push(s); }
  S.puff = (c, k, size = 1) => S.puffs.forEach((s, i) => { s.visible = k > 0 && k < 1; if (!s.visible) return; const a = i / 12 * Math.PI * 2, r0 = (0.5 + 2.5 * k) * size;
    s.position.set(c[0] + Math.cos(a) * r0, c[1] + 0.4 + k * 0.8, c[2] + Math.sin(a) * r0); s.scale.setScalar((1 + 1.5 * k) * size); s.material.opacity = 0.8 * (1 - k); });

  // the racers
  for (const n of ORDER) { S.chars[n] = new Character(LOOK[n]); scene.add(S.chars[n].root); }
  S.put = (c, x, y, z, ry, pose = {}, face = 'neutral') => { c.root.visible = true; c.at(x, y, z, ry); c.pose(pose); if (face) c.setFace(face); return c; };
  S.key = new THREE.PointLight(0xffffff, 0, 30, 1.6); scene.add(S.key);
  S.reset = () => {
    for (const c of Object.values(S.chars)) c.root.visible = false;
    S.burst([0, 0, 0], 1, 0); S.starAt([0, 0, 0], 0); S.puff([0, 0, 0], 0); S.splash([0, 0, 0], 0); S.confetti([0, 0, 0], 0); S.key.intensity = 0;
    S.crown.visible = true; S.crown.position.set(POD, 4.2, 0); S.cushion.visible = true; S.arch.visible = true;
    for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) S.tileAt(i, j, 0, 0, 0);
    S.gateLights.forEach((m) => { m.emissiveIntensity = 0; }); S.barrier.rotation.x = 0; S.barrier.position.y = 1.2;
  };
  S.reset();
  return S;
}
