// Profile-picture stills (no captions): one option per second. The narrator kid in a little studio: a bright sunburst
// backdrop (unlit, so its colours stay true), his shadow dancing on it behind him. The frame's centre square is the picture.
import * as THREE from 'three';
import { canvasTex } from '/src/lib.js';
import { Character } from '/src/char.js';
import { ME, Shade } from '../shadow/sets.js';

const sunburst = (c0, c1, glow) => canvasTex(1024, 1024, (g, w, h) => {
  const cx = w / 2, cy = h * 0.46, n = 18;
  g.fillStyle = c0; g.fillRect(0, 0, w, h);
  g.fillStyle = c1;
  for (let k = 0; k < n; k++) { const a0 = (k / n) * Math.PI * 2, a1 = a0 + Math.PI / n; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a0) * 2000, cy + Math.sin(a0) * 2000); g.lineTo(cx + Math.cos(a1) * 2000, cy + Math.sin(a1) * 2000); g.closePath(); g.fill(); }
  const r = g.createRadialGradient(cx, cy, 0, cx, cy, w * 0.7); r.addColorStop(0, glow); r.addColorStop(0.3, 'rgba(255,255,255,0)'); r.addColorStop(1, 'rgba(0,0,0,0.22)');
  g.fillStyle = r; g.fillRect(0, 0, w, h);
});
function makeStudio(c0, c1, glow) {
  const scene = new THREE.Scene();
  const S = { scene, chars: {} };
  scene.background = new THREE.Color(c0);
  const bd = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshBasicMaterial({ map: sunburst(c0, c1, glow), fog: false, toneMapped: false }));
  bd.position.set(0, 6, -6); scene.add(bd);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x9a8a7a, 1.25));
  const key = new THREE.DirectionalLight(0xfff4e6, 2.1); key.position.set(-4, 9, 10); scene.add(key);
  const rim = new THREE.DirectionalLight(0xffffff, 1.4); rim.position.set(6, 6, -8); scene.add(rim);
  S.me = new Character(ME); scene.add(S.me.root); S.chars.me = S.me;
  S.sh = new Shade(scene, ME);
  S.put = (pose, face, ry = 0) => { const c = S.me; c.root.visible = true; c.at(0, 0, 0, ry); c.root.scale.setScalar(ME.scale ?? 1); c.pose(pose); c.setFace(face); };
  S.shadow = (pose, x = -2.2, s = 1.35, o = {}) => S.sh.wall(x, 0, -6, 0, s, { off: 0.2, ...o }).pose(pose);
  S.reset = () => {};
  return S;
}

export const makers = {
  sun: () => makeStudio('#ffb321', '#ffc94a', 'rgba(255,250,220,0.55)'),
  sky: () => makeStudio('#3aa6ff', '#62bbff', 'rgba(230,248,255,0.5)'),
  pink: () => makeStudio('#ff4f8b', '#ff74a5', 'rgba(255,235,245,0.5)'),
  mint: () => makeStudio('#21c48a', '#45d6a1', 'rgba(235,255,245,0.8)'),
  purple: () => makeStudio('#7b4dff', '#9570ff', 'rgba(245,235,255,0.5)'),
};
export const style = { roblox: true };

export function buildShots() {
  const look = (C, p, l, fov) => { C.position.set(...p); C.up.set(0, 1, 0); C.lookAt(...l); C.fov = fov; C.near = 0.3; C.far = 500; C.updateProjectionMatrix(); };
  const FX = { exposure: 1.0, bloom: [0.18, 0.4, 0.95], vignette: 0.05, sat: 1.12 };
  const DISCO = { armR: [-0.15, 0, -2.55], armL: [-0.3, 0, 0.8], tilt: 0.07, legR: [0, 0, -0.18], head: [0, 0, -0.09] };
  const STAR = { armR: [0, 0, -2.4], armL: [0, 0, 2.4], legR: [0, 0, -0.45], legL: [0, 0, 0.45] };
  const shot = (start, set, run) => ({ start, set, fx: FX, run(T, t, u, S, C) { S.reset(); run(S, C); } });
  // the face sits at about y 3.9 (scale 0.72); the camera centres the head-and-shoulders
  const shots = [
    // A: big grin and a wave (yellow)
    shot(0, 'sun', (S, C) => { S.put({ armR: [-0.2, 0, -2.6], armL: [0.05, 0, 0.1], head: [0, 0, 0.08] }, 'hugeGrin', 0.12);
      look(C, [0.15, 3.7, 6.1], [-0.2, 3.45, 0], 40); }),
    // B: starry eyes, both arms up (sky blue)
    shot(1, 'sky', (S, C) => { S.put({ armR: [-0.1, 0, -2.75], armL: [-0.1, 0, 2.75] }, 'starry');
      look(C, [0, 3.85, 6.6], [0, 3.6, 0], 40); }),
    // C: a wink, waving with the other hand (pink)
    shot(2, 'pink', (S, C) => { S.put({ armL: [-0.2, 0, 2.6], armR: [0.05, 0, -0.1], head: [0, 0, -0.08] }, 'winkGrin', -0.12);
      look(C, [-0.15, 3.7, 6.1], [0.2, 3.45, 0], 40); }),
    // D: shocked, hands on his head: the "in this town..." moment (purple)
    shot(3, 'purple', (S, C) => { S.put({ armR: [-2.6, 0, -0.3], armL: [-2.6, 0, 0.3], head: [0.05, 0, -0.05] }, 'shock', -0.08);
      look(C, [0.1, 3.7, 6.0], [0, 3.45, 0], 40); }),
  ];
  return { shots };
}
