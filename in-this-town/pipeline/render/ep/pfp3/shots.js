// Profile pictures, take 2: cooler and more unique. The narrator kid in four looks: on stage in a spotlight with
// shades while his shadow dances on the curtain; a pitch-black shadow twin with glowing eyes leaning over his shoulder;
// neon synthwave with a glowing halo ring; and gold-rush king with a crown and confetti. The frame's centre square is the picture.
import * as THREE from 'three';
import { canvasTex, mat, box, rng } from '/src/lib.js';
import { Character } from '/src/char.js';
import { ME, Shade } from '../shadow/sets.js';

const bg = (draw) => canvasTex(2048, 2048, draw);
const curtainBg = () => bg((g, w, h) => {
  g.fillStyle = '#3a0610'; g.fillRect(0, 0, w, h);
  for (let x = 0; x < w; x += 1) { const f = 0.5 + 0.5 * Math.sin(x / w * Math.PI * 56); const c = Math.round(70 + 90 * f); g.fillStyle = `rgb(${c},${Math.round(c * 0.08)},${Math.round(c * 0.16)})`; g.fillRect(x, 0, 1, h); }
  const r = g.createRadialGradient(w * 0.46, h * 0.52, 8, w * 0.46, h * 0.52, w * 0.21);
  r.addColorStop(0, 'rgba(255,226,170,0.9)'); r.addColorStop(0.75, 'rgba(255,170,110,0.6)'); r.addColorStop(1, 'rgba(255,150,100,0)');
  g.globalCompositeOperation = 'screen'; g.fillStyle = r; g.fillRect(0, 0, w, h);
  g.globalCompositeOperation = 'source-over';
  const v = g.createRadialGradient(w / 2, h / 2, w * 0.3, w / 2, h / 2, w * 0.75); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,0.6)'); g.fillStyle = v; g.fillRect(0, 0, w, h);
});
const twinBg = () => bg((g, w, h) => {
  const l = g.createLinearGradient(0, 0, 0, h); l.addColorStop(0, '#1a0d3a'); l.addColorStop(1, '#070414'); g.fillStyle = l; g.fillRect(0, 0, w, h);
  const r = g.createRadialGradient(w * 0.58, h * 0.4, 10, w * 0.58, h * 0.4, w * 0.42); r.addColorStop(0, 'rgba(190,140,255,0.95)'); r.addColorStop(0.5, 'rgba(120,70,220,0.45)'); r.addColorStop(1, 'rgba(60,20,140,0)');
  g.fillStyle = r; g.fillRect(0, 0, w, h);
  const R = rng(7); for (let k = 0; k < 60; k++) { g.fillStyle = `rgba(230,210,255,${0.25 + 0.5 * R()})`; const s = 1 + 3 * R(); g.fillRect(R() * w, R() * h * 0.8, s, s); }
});
const neonBg = () => bg((g, w, h) => {
  const l = g.createLinearGradient(0, 0, 0, h); l.addColorStop(0, '#0b0730'); l.addColorStop(0.55, '#3a0c5e'); l.addColorStop(0.62, '#ff3fa4'); l.addColorStop(0.64, '#2a0a48'); l.addColorStop(1, '#090418'); g.fillStyle = l; g.fillRect(0, 0, w, h);
  const sun = g.createLinearGradient(0, h * 0.25, 0, h * 0.6); sun.addColorStop(0, '#ffe25a'); sun.addColorStop(1, '#ff3f8e');
  g.save(); g.beginPath(); g.arc(w / 2, h * 0.6, w * 0.27, Math.PI, 0); g.closePath(); g.clip(); g.fillStyle = sun; g.fillRect(0, 0, w, h);
  g.fillStyle = '#2a0a48'; for (let k = 0; k < 7; k++) { const y = h * (0.44 + k * 0.025), t = 3 + k * 2; g.fillRect(0, y, w, t); } g.restore();
  g.strokeStyle = 'rgba(80,240,255,0.85)'; g.lineWidth = 3;
  for (let k = -12; k <= 12; k++) { g.beginPath(); g.moveTo(w / 2 + k * 18, h * 0.63); g.lineTo(w / 2 + k * 160, h); g.stroke(); }
  for (let k = 0; k < 9; k++) { const y = h * 0.63 + (h * 0.37) * ((k / 9) ** 1.8); g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
  const R = rng(3); for (let k = 0; k < 70; k++) { g.fillStyle = `rgba(255,255,255,${0.3 + 0.6 * R()})`; const s = 1 + 2.5 * R(); g.fillRect(R() * w, R() * h * 0.42, s, s); }
});
const goldBg = () => bg((g, w, h) => {
  const cx = w / 2, cy = h * 0.44, n = 24;
  g.fillStyle = '#ff9d00'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#ffc21a';
  for (let k = 0; k < n; k++) { const a0 = (k / n) * Math.PI * 2, a1 = a0 + Math.PI / n; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a0) * 2000, cy + Math.sin(a0) * 2000); g.lineTo(cx + Math.cos(a1) * 2000, cy + Math.sin(a1) * 2000); g.closePath(); g.fill(); }
  const r = g.createRadialGradient(cx, cy, 0, cx, cy, w * 0.75); r.addColorStop(0, 'rgba(255,250,220,0.55)'); r.addColorStop(0.12, 'rgba(255,240,180,0.0)'); r.addColorStop(1, 'rgba(120,30,0,0.5)');
  g.fillStyle = r; g.fillRect(0, 0, w, h);
});

// shades: two dark glossy lenses and a bridge, on the face (head-local coordinates)
function shades(head, tint = 0x0a0a12) {
  const g = new THREE.Group(); head.add(g);
  const lens = new THREE.MeshStandardMaterial({ color: tint, metalness: 0.9, roughness: 0.08 });
  const frame = mat(0x111114, { roughness: 0.3 });
  for (const x of [-0.31, 0.31]) {
    const l = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.34, 0.06), lens); l.position.set(x, 0.66, 0.66); g.add(l);
    const f = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.07, 0.08), frame); f.position.set(x, 0.84, 0.66); g.add(f);
  }
  const b = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.06, 0.07), frame); b.position.set(0, 0.76, 0.66); g.add(b);
  for (const x of [-0.62, 0.62]) { const a = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.7), frame); a.position.set(x, 0.8, 0.32); g.add(a); }
  return g;
}
function headphones(head, c = 0x26e0ff) {
  const g = new THREE.Group(); head.add(g);
  const m = mat(c, { roughness: 0.3, emissive: c, emissiveIntensity: 0.25 }), d = mat(0x16161c, { roughness: 0.4 });
  for (const x of [-0.78, 0.78]) { const e = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.62, 0.56), d); e.position.set(x, 0.6, 0); g.add(e);
    const r = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.4, 0.38), m); r.position.set(x * 1.18, 0.6, 0); g.add(r); }
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.8, 0.07, 8, 24, Math.PI), m); band.position.set(0, 0.62, 0); g.add(band);
  return g;
}
function crown(head) {
  const g = new THREE.Group(); head.add(g); g.position.y = -0.36; g.scale.setScalar(1.25);
  const gold = mat(0xffcc33, { metalness: 0.85, roughness: 0.2 });
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.66, 0.42, 20, 1, true), gold); band.position.y = 1.72; band.material.side = THREE.DoubleSide; g.add(band);
  for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2, big = k % 2 === 0;
    const sp = new THREE.Mesh(new THREE.ConeGeometry(0.13, big ? 0.55 : 0.36, 6), gold);
    sp.position.set(Math.sin(a) * 0.6, 1.93 + (big ? 0.27 : 0.18), Math.cos(a) * 0.6); g.add(sp);
    if (big) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), gold); b.position.set(Math.sin(a) * 0.6, 1.93 + 0.56, Math.cos(a) * 0.6); g.add(b); } }
  for (const [x, z, c] of [[0, 0.65, 0xe0304a], [0.46, 0.46, 0x2f8fd6], [-0.46, 0.46, 0x3ecf8e]]) { const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.12), mat(c, { roughness: 0.1, metalness: 0.3 })); gem.position.set(x, 1.72, z); g.add(gem); }
  return g;
}

function studio(tex, { hemi = 1.0, hemiSky = 0xffffff, hemiGround = 0x6a5a7a } = {}) {
  const scene = new THREE.Scene();
  const S = { scene, chars: {}, lights: {} };
  scene.background = new THREE.Color(0x000000);
  const bd = new THREE.Mesh(new THREE.PlaneGeometry(16, 16), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }));
  bd.position.set(0, 3.7, -6); scene.add(bd); S.backdrop = bd;
  S.hemi = new THREE.HemisphereLight(hemiSky, hemiGround, hemi); scene.add(S.hemi);
  S.me = new Character(ME); scene.add(S.me.root); S.chars.me = S.me;
  S.sh = new Shade(scene, ME);
  S.put = (c, x, z, ry, pose, face, glow = 0) => { c.root.visible = true; c.at(x, 0, z, ry); c.root.scale.setScalar(c.o?.scale ?? 0.72); c.pose(pose); c.setFace(face, glow); };
  S.dir = (color, I, p) => { const l = new THREE.DirectionalLight(color, I); l.position.set(...p); scene.add(l); return l; };
  S.point = (color, I, p, d = 30) => { const l = new THREE.PointLight(color, I, d, 1.2); l.position.set(...p); scene.add(l); return l; };
  S.reset = () => {};
  return S;
}

const CROSS = { armR: [-1.25, 0, 0.62], armL: [-1.25, 0, -0.62] };
const DISCO = { armR: [-0.15, 0, -2.55], armL: [-0.3, 0, 0.8], tilt: 0.07, legR: [0, 0, -0.18], head: [0, 0, -0.09] };

export const makers = {
  // A: SPOTLIGHT: on stage, shades on, arms folded; his shadow busts a move on the curtain
  spot: () => { const S = studio(curtainBg(), { hemi: 0.35, hemiSky: 0xffd0a0, hemiGround: 0x300810 });
    S.dir(0xfff0d8, 3.2, [0.5, 12, 6]); S.dir(0xff6a4a, 1.4, [-7, 4, -4]); S.dir(0xffb070, 1.0, [7, 4, -4]);
    shades(S.me.head); return S; },
  // B: SHADOW TWIN: a pitch-black me with glowing eyes leans over my shoulder
  twin: () => { const S = studio(twinBg(), { hemi: 0.5, hemiSky: 0xb8a0ff, hemiGround: 0x1a1030 });
    S.dir(0xfff2e6, 2.0, [-4, 6, 9]); S.dir(0xb070ff, 3.0, [6, 5, -6]); S.dir(0x40e0ff, 1.6, [-7, 3, -5]);
    S.twin = new Character({ ...ME, skin: 0x0c0a14, hair: 0x08060e, shirt: 0x0c0a14, pants: 0x0c0a14, jeans: false, sneakers: 0x0c0a14, sole: 0x0c0a14, scale: 0.8 });
    S.twin.torso.children.forEach((m) => { if (m.isMesh && m.position.z > 0.42) { m.material = m.material.clone(); m.material.color.set(0x0c0a14); } });
    S.scene.add(S.twin.root); S.chars.twin = S.twin; return S; },
  // C: NEON: synthwave sunset, a glowing halo ring, shades and headphones
  neon: () => { const S = studio(neonBg(), { hemi: 0.45, hemiSky: 0x8a6aff, hemiGround: 0x200830 });
    S.dir(0xffffff, 1.5, [0, 5, 9]); S.dir(0xff3fa4, 3.2, [-7, 4, -3]); S.dir(0x26e0ff, 3.2, [7, 4, -3]);
    shades(S.me.head, 0x10203a); headphones(S.me.head);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(2.15, 0.09, 12, 64), new THREE.MeshBasicMaterial({ color: 0xff4fd8, toneMapped: false }));
    ring.material.color.multiplyScalar(2.2); ring.position.set(0, 3.55, -2.2); S.scene.add(ring);
    const ring2 = new THREE.Mesh(new THREE.TorusGeometry(2.45, 0.05, 12, 64), new THREE.MeshBasicMaterial({ color: 0x40f0ff, toneMapped: false }));
    ring2.material.color.multiplyScalar(2.0); ring2.position.set(0, 3.55, -2.3); S.scene.add(ring2);
    return S; },
  // D: GOLD: the king of the town: crown, shades, confetti, gold rays
  gold: () => { const S = studio(goldBg(), { hemi: 0.9, hemiSky: 0xfff0c0, hemiGround: 0x8a4a10 });
    S.dir(0xfff4e0, 2.2, [-3, 8, 9]); S.dir(0xffd060, 1.6, [6, 5, -5]);
    shades(S.me.head); crown(S.me.head);
    const R = rng(11), cols = [0xff3f6a, 0x2f8fd6, 0x3ecf8e, 0xffffff, 0xb05cff, 0xffe040];
    for (let k = 0; k < 140; k++) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.12, 0.02), new THREE.MeshStandardMaterial({ color: cols[k % cols.length], roughness: 0.5, side: THREE.DoubleSide }));
      const x = (R() - 0.5) * 6.5, y = 1.4 + R() * 5.2, z = -2.5 + R() * 5.0; if (Math.abs(x) < 1.1 && y > 2.4 && y < 5.4 && z > -1.0) continue;
      p.position.set(x, y, z); p.rotation.set(R() * 6, R() * 6, R() * 6); S.scene.add(p); }
    return S; },
};
export const style = { roblox: true };

export function buildShots() {
  const look = (C, p, l, fov) => { C.position.set(...p); C.up.set(0, 1, 0); C.lookAt(...l); C.fov = fov; C.near = 0.3; C.far = 500; C.updateProjectionMatrix(); };
  const shot = (start, set, fx, run) => ({ start, set, fx, run(T, t, u, S, C) { S.reset(); run(S, C); } });
  const shots = [
    shot(0, 'spot', { exposure: 1.0, bloom: [0.35, 0.5, 0.82], vignette: 0.45, sat: 1.2 }, (S, C) => {
      S.put(S.me, 0.35, 0, 0.08, { armR: [0.0, 0, -0.08], armL: [0.0, 0, 0.08], head: [-0.06, 0.1, 0.06] }, 'smug');
      S.sh.wall(-1.75, 1.0, -6, 0, 0.98, { off: 0.15 }).pose(DISCO);
      look(C, [0.25, 3.75, 6.8], [-0.2, 3.6, 0], 40); }),
    shot(1, 'twin', { exposure: 1.02, bloom: [0.6, 0.5, 0.7], vignette: 0.4, sat: 1.15 }, (S, C) => {
      S.put(S.me, -0.45, 0.6, 0.25, { armR: [-0.2, 0, -0.1], armL: [-0.15, 0, 0.1], head: [0, 0.38, 0.05] }, 'nervous');
      S.put(S.twin, 0.95, -1.2, -0.35, { lean: 0.25, armR: [-0.9, 0, 0.3], armL: [-0.3, 0, 0.3], head: [0.1, -0.2, -0.18] }, 'evil', 3.2);
      look(C, [-0.05, 3.95, 7.6], [0.12, 3.8, 0], 40); }),
    shot(2, 'neon', { exposure: 1.0, bloom: [0.8, 0.55, 0.62], vignette: 0.35, sat: 1.25 }, (S, C) => {
      S.put(S.me, 0, 0, 0, { armR: [-0.1, 0, -0.08], armL: [-0.1, 0, 0.08], head: [-0.05, 0, 0.06] }, 'grin');
      look(C, [0, 3.65, 7.4], [0, 3.55, 0], 40); }),
    shot(3, 'gold', { exposure: 1.02, bloom: [0.4, 0.5, 0.85], vignette: 0.25, sat: 1.2 }, (S, C) => {
      S.put(S.me, 0, 0, -0.06, { ...CROSS, head: [-0.08, 0, -0.05] }, 'smug');
      look(C, [0.05, 3.85, 7.2], [0, 3.7, 0], 40); }),
  ];
  return { shots };
}
