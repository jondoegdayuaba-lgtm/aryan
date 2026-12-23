// Instanced crowds: hundreds of blocky Roblox-style people for a handful of draw calls.
// Each body part is one InstancedMesh (colour per instance); faces come in a few expression variants.
import * as THREE from 'three';
import { rng, rbox } from './lib.js';
import { faceTexture } from './char.js';

const SKINS = [0xf3c9a2, 0xe8b48a, 0xc68e62, 0x9c6a45, 0x7a4f33, 0xf6d2b0, 0xe3b48b];
const HAIRS = [0x1c1712, 0x4a2a17, 0x6b3a1e, 0xf2c75c, 0xd8692a, 0x2d2119, 0x8a5a3a, 0xbfbfbf];
const SHIRTS = [0xe0453a, 0x2f8fd6, 0x3ecf8e, 0xffd34d, 0xff6f91, 0x8e44ad, 0xf28c28, 0x2a9d8f, 0xffffff, 0x58c4f0, 0xb68cf0, 0x9bd25a];
const PANTS = [0x23262e, 0x2b3a67, 0x34405e, 0x3c3a5c, 0x2f3550, 0x4a3a2a, 0x2a4fb0];

const FACES = ['happy', 'neutral', 'smile'];

export class Crowd {
  // spots: [{x, z, ry?, s?}] ; opts: { seed, faces: [...expr], maxFaces }
  constructor(parent, spots, { seed = 1, faces = FACES, look = null } = {}) {
    this.spots = spots;
    this.n = spots.length;
    const r = rng(seed);
    this.people = spots.map((p, i) => ({
      x: p.x, z: p.z, y: p.y ?? 0, ry: p.ry ?? 0, s: (p.s ?? 1) * (0.86 + r() * 0.2),
      skin: SKINS[Math.floor(r() * SKINS.length)], hair: HAIRS[Math.floor(r() * HAIRS.length)],
      shirt: SHIRTS[Math.floor(r() * SHIRTS.length)], pants: PANTS[Math.floor(r() * PANTS.length)],
      long: r() < 0.35, ph: r() * 10, f: Math.floor(r() * faces.length), i,
    }));
    this.group = new THREE.Group(); parent.add(this.group);
    const N = this.n;
    const mk = (geo, count, matOpts = {}) => {
      const m = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ roughness: 0.62, ...matOpts }), count);
      m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false;
      m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      this.group.add(m); return m;
    };
    this.legs = mk(rbox(0.98, 1.75, 0.98, 0.04), N * 2);
    this.shoes = mk(rbox(1.02, 0.4, 1.1, 0.04), N * 2);
    this.torso = mk(rbox(2, 2, 1, 0.04), N);
    this.sleeves = mk(rbox(1.0, 0.62, 1.0, 0.04), N * 2);
    this.arms = mk(rbox(0.94, 1.98, 0.94, 0.04), N * 2);
    this.head = mk(rbox(1.28, 1.22, 1.22, 0.28, 3), N);
    this.hair = mk(rbox(1.38, 0.42, 1.34, 0.08), N);
    this.hairBack = mk(rbox(1.4, 1.5, 0.32, 0.08), N);
    this.faceVariants = faces;
    this.faces = faces.map((e) => {
      const m = new THREE.InstancedMesh(new THREE.PlaneGeometry(1.16, 1.12), new THREE.MeshStandardMaterial({ map: faceTexture(e), transparent: false, alphaTest: 0.35, roughness: 0.55 }), N);
      m.frustumCulled = false; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); this.group.add(m); return m;
    });
    const col = new THREE.Color();
    this.people.forEach((p, i) => {
      for (const k of [0, 1]) {
        this.legs.setColorAt(i * 2 + k, col.setHex(p.pants)); this.shoes.setColorAt(i * 2 + k, col.setHex(0x1c1c22));
        this.sleeves.setColorAt(i * 2 + k, col.setHex(p.shirt)); this.arms.setColorAt(i * 2 + k, col.setHex(p.skin));
      }
      this.torso.setColorAt(i, col.setHex(p.shirt)); this.head.setColorAt(i, col.setHex(p.skin));
      this.hair.setColorAt(i, col.setHex(p.hair)); this.hairBack.setColorAt(i, col.setHex(p.hair));
    });
    for (const m of [this.legs, this.shoes, this.torso, this.sleeves, this.arms, this.head, this.hair, this.hairBack]) m.instanceColor.needsUpdate = true;
    this._m = new THREE.Matrix4(); this._p = new THREE.Matrix4(); this._l = new THREE.Matrix4();
    this._q = new THREE.Quaternion(); this._e = new THREE.Euler(); this._v = new THREE.Vector3(); this._s = new THREE.Vector3();
    this.look = look;
    this.update(0, {});
  }
  // mode: 'idle' | 'cheer' | 'laugh' | 'gasp' | 'point' | 'clap' | 'walk', or a function of the person giving one
  // look: [x, z] everyone faces; face: expression (one of faces) or null for the random mix; vis: 0..1 keep fraction
  update(T, { mode = 'idle', look = this.look, face = null, faceMix = null, lean = 0, walk = null, keep = null } = {}) {
    const P = this._p, L = this._l, M = this._m, q = this._q, e = this._e, v = this._v, sc = this._s;
    const counts = this.faces.map(() => 0);
    let n = 0;
    const comp = (mesh, idx, x, y, z, rx = 0, ry = 0, rz = 0, pivot = null) => {
      // local transform: optional rotation about a pivot point
      if (pivot) {
        L.makeTranslation(pivot[0], pivot[1], pivot[2]);
        L.multiply(M.makeRotationFromEuler(e.set(rx, ry, rz)));
        L.multiply(M.makeTranslation(x - pivot[0], y - pivot[1], z - pivot[2]));
      } else {
        L.makeRotationFromEuler(e.set(rx, ry, rz)); L.setPosition(x, y, z);
      }
      M.multiplyMatrices(P, L);
      mesh.setMatrixAt(idx, M);
    };
    for (const p of this.people) {
      if (keep && !keep(p)) continue;
      const i = n++;
      const t = T + p.ph;
      let ry = p.ry;
      if (look) ry = Math.atan2(look[0] - p.x, look[1] - p.z) + Math.sin(p.ph * 3) * 0.12;
      let bob = 0, armL = 0, armR = 0, armLz = 0, armRz = 0, headX = Math.sin(t * 0.6) * 0.06, headY = Math.sin(t * 0.45) * 0.15, legA = 0, lz = 0;
      let px = p.x, pz = p.z;
      const md = typeof mode === 'function' ? mode(p) : mode;   // a mode per person
      if (md === 'cheer') { bob = Math.abs(Math.sin(t * 6.5)) * 0.45; armL = -2.8 + Math.sin(t * 6.5) * 0.3; armR = -2.8 + Math.sin(t * 6.5 + 1) * 0.3; armLz = -0.35; armRz = 0.35; }
      else if (md === 'laugh') { bob = Math.abs(Math.sin(t * 9)) * 0.22; lz = Math.sin(t * 9) * 0.1; armL = -0.4; armR = -0.4; armLz = 0.45; armRz = -0.45; headX = -0.25; }
      else if (md === 'gasp') { armL = -1.6; armR = -1.6; armLz = 0.5; armRz = -0.5; headX = -0.08; }
      else if (md === 'point') { armR = -1.5 + Math.sin(t * 5) * 0.08; }
      else if (md === 'clap') { armL = -1.2; armR = -1.2; armLz = 0.75 + Math.sin(t * 14) * 0.2; armRz = -0.75 - Math.sin(t * 14) * 0.2; bob = Math.abs(Math.sin(t * 7)) * 0.1; }
      else if (md === 'sleep') { const b = Math.sin(t * 1.6); headX = 0.62 + b * 0.04; headY = Math.sin(p.ph * 5) * 0.35; lz = Math.sin(p.ph * 7) * 0.12; armL = 0.05; armR = 0.05; armLz = 0.12; armRz = -0.12; bob = -0.12 + b * 0.03; }
      else if (md === 'yawn') { armL = -2.9; armR = -2.9; armLz = -0.25; armRz = 0.25; headX = -0.3; }
      else if (md === 'coffee') { armR = -1.9 + Math.max(0, Math.sin(t * 0.9)) * -0.5; armRz = 0.45; headX = -0.1 - Math.max(0, Math.sin(t * 0.9)) * 0.3; }
      else if (md === 'walk' && walk) { const d = walk(p, T); px = d[0]; pz = d[1]; ry = d[2]; legA = Math.sin(T * 7 + p.ph) * 0.6; armL = -legA * 0.8; armR = legA * 0.8; bob = Math.abs(Math.cos(T * 7 + p.ph)) * 0.15; }
      else { armL = Math.sin(t * 0.9) * 0.06; armR = -Math.sin(t * 0.8) * 0.06; }
      // person matrix
      e.set(lean, ry, lz); q.setFromEuler(e);
      P.compose(v.set(px, bob + p.y, pz), q, sc.set(p.s, p.s, p.s));
      for (const k of [0, 1]) {
        const sx = k ? 0.5 : -0.5, a = k ? -legA : legA;
        comp(this.legs, i * 2 + k, sx, 1.12, 0, a, 0, 0, [sx, 2, 0]);
        comp(this.shoes, i * 2 + k, sx, 0.2, 0.05, a, 0, 0, [sx, 2, 0]);
        const ax = k ? armR : armL, az = k ? armRz : armLz, shx = k ? 1.5 : -1.5;
        comp(this.sleeves, i * 2 + k, shx, 3.63, 0, ax, 0, az, [shx, 3.9, 0]);
        comp(this.arms, i * 2 + k, shx, 2.92, 0, ax, 0, az, [shx, 3.9, 0]);
      }
      comp(this.torso, i, 0, 3, 0);
      comp(this.head, i, 0, 4.64, 0, headX, headY, 0, [0, 4.0, 0]);
      comp(this.hair, i, 0, 5.27, -0.02, headX, headY, 0, [0, 4.0, 0]);
      comp(this.hairBack, i, 0, p.long ? 4.3 : 4.85, -0.55, headX, headY, 0, [0, 4.0, 0]);
      if (!p.long) { /* short hair: tuck the back piece up */ }
      let fi = p.f;
      if (face) fi = Math.max(0, this.faceVariants.indexOf(face));
      if (faceMix) fi = faceMix(p) ?? fi;
      const fm = this.faces[fi];
      comp(fm, counts[fi]++, 0, 4.62, 0.613, headX, headY, 0, [0, 4.0, 0]);
    }
    for (const m of [this.legs, this.shoes, this.sleeves, this.arms]) { m.count = n * 2; m.instanceMatrix.needsUpdate = true; }
    for (const m of [this.torso, this.head, this.hair, this.hairBack]) { m.count = n; m.instanceMatrix.needsUpdate = true; }
    this.faces.forEach((m, k) => { m.count = counts[k]; m.instanceMatrix.needsUpdate = true; });
    this.group.visible = n > 0;
  }
  set visible(v) { this.group.visible = v; }
}

// helpers to lay out spots
export function rows({ cx, cz, cols, nrows, dx = 3.2, dz = 3.4, ry = 0, jitter = 0.6, seed = 3, skip = null }) {
  const r = rng(seed), out = [];
  const c = Math.cos(ry), s = Math.sin(ry);
  for (let j = 0; j < nrows; j++) for (let i = 0; i < cols; i++) {
    const lx = (i - (cols - 1) / 2) * dx + (j % 2) * dx * 0.5 + (r() - 0.5) * jitter, lz = j * dz + (r() - 0.5) * jitter;
    const x = cx + lx * c + lz * s, z = cz - lx * s + lz * c;
    if (skip && skip(x, z)) continue;
    out.push({ x, z, ry });
  }
  return out;
}
export function blob({ cx, cz, n, rad, minR = 0, seed = 5, skip = null }) {
  const r = rng(seed), out = [];
  let tries = 0;
  while (out.length < n && tries++ < n * 30) {
    const a = r() * Math.PI * 2, d = minR + Math.sqrt(r()) * (rad - minR);
    const x = cx + Math.cos(a) * d, z = cz + Math.sin(a) * d;
    if (skip && skip(x, z)) continue;
    if (out.some((o) => (o.x - x) ** 2 + (o.z - z) ** 2 < 10.5)) continue;
    out.push({ x, z });
  }
  return out;
}
