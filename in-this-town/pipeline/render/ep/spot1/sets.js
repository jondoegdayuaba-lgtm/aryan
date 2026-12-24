// Sets for "Spot the Difference #1" (a new series: the same picture twice, top and bottom; the bottom one has three
// differences). The family's breakfast kitchen from the Explained series (imported from #17's sets), plus:
//  - a round wall clock between the cabinets over the table (it is gone in the bottom picture);
//  - a blue fruit bowl on the table with three red apples, one on top (the top apple is missing in the bottom picture);
//  - Pepper's collar gets its own material, so it can be blue in the top picture and red in the bottom one.
// S.diff(on) switches the three differences; S.marks() gives the world positions of the three things for the rings.
import * as THREE from 'three';
import { box, mat, canvasTex } from '/src/lib.js';
import { makeHome as makeHome17, TABLE, TTOP, SEATS, DOGP } from '../explain17/sets.js';
export { TABLE, TTOP, SEATS, DOGP };

export const CLOCK = [6.25, 10.3, -10.55];
export const BOWL = [4.9, TTOP, 4.5];

export function makeHome() {
  const S = makeHome17();
  const scene = S.scene;
  // the clock: a red rim, a white face with twelve ticks, hands at ten past eight
  const ck = new THREE.Group(); ck.position.set(...CLOCK); scene.add(ck);
  { const rim = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.25, 0.3, 40), mat(0xe0453a, { roughness: 0.4 })); rim.rotation.x = Math.PI / 2; ck.add(rim);
    const face = new THREE.Mesh(new THREE.CircleGeometry(1.08, 40), new THREE.MeshStandardMaterial({ roughness: 0.5, map: canvasTex(256, 256, (g, w, h) => {
      g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); g.strokeStyle = '#2a2a3a'; g.lineCap = 'round';
      for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; g.lineWidth = k % 3 ? 6 : 12;
        g.beginPath(); g.moveTo(128 + Math.sin(a) * 100, 128 - Math.cos(a) * 100); g.lineTo(128 + Math.sin(a) * (k % 3 ? 86 : 76), 128 - Math.cos(a) * (k % 3 ? 86 : 76)); g.stroke(); }
      const hand = (a, l, lw, c) => { g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.sin(a) * l, 128 - Math.cos(a) * l); g.stroke(); };
      hand((8 + 10 / 60) / 12 * Math.PI * 2, 52, 14, '#2a2a3a'); hand(10 / 60 * Math.PI * 2, 78, 9, '#2a2a3a');
      g.fillStyle = '#e0453a'; g.beginPath(); g.arc(128, 128, 11, 0, 7); g.fill(); }) }));
    face.position.z = 0.16; ck.add(face); }
  // the fruit bowl with three apples (the third sits on top)
  const fb = new THREE.Group(); fb.position.set(...BOWL); scene.add(fb);
  { const bw = new THREE.Mesh(new THREE.SphereGeometry(0.95, 28, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), mat(0x4ab0ff, { roughness: 0.3, side: THREE.DoubleSide })); bw.position.y = 0.9; fb.add(bw);
    box(fb, 0.9, 0.12, 0.9, 0x3a90d8, 0, 0.06, 0, { r: 0.4 }); }
  const apples = [];
  for (const [x, y, z] of [[-0.36, 0.62, 0.05], [0.38, 0.6, -0.08], [0.0, 1.22, 0.02]]) {
    const a = new THREE.Group(); a.position.set(x, y, z); fb.add(a);
    const ap = new THREE.Mesh(new THREE.SphereGeometry(0.42, 22, 16), mat(0xe0302a, { roughness: 0.3 })); ap.scale.set(1, 0.92, 1); ap.castShadow = true; a.add(ap);
    box(a, 0.07, 0.24, 0.07, 0x6a4020, 0, 0.45, 0, { r: 0.03 });
    const lf = box(a, 0.26, 0.04, 0.13, 0x4cc05a, 0.14, 0.5, 0, { r: 0.05 }); lf.rotation.z = 0.5;
    apples.push(a);
  }
  // the kitchen's own clock (left of the window) goes, so the only clock is ours
  scene.traverse((o) => { if (o.isMesh && o.geometry.type === 'CircleGeometry' && Math.abs(o.position.x + 1.5) < 0.01 && Math.abs(o.position.y - 10.2) < 0.01) o.visible = false; });
  // Pepper's collar: its own material (the shared one is used elsewhere in the kitchen)
  let collar = null;
  S.dog.root.traverse((o) => { if (!collar && o.isMesh && o.userData.keep && o.material.color && o.material.color.getHex() === 0x2f8fd6) collar = o; });
  if (collar) {
    collar.material = collar.material.clone();
    // a chunkier collar, lower on the neck, so it shows under her chin from the front
    collar.scale.set(1.2, 1.7, 1.25); collar.position.y = -0.2; collar.position.z = 0.42;
    collar.parent.children.forEach((o) => { if (o.isMesh && o.geometry.type === 'CylinderGeometry') o.position.set(0, -0.32, 1.25); });
  }
  S.diff = (on) => {
    ck.visible = !on; apples[2].visible = !on;
    if (collar) collar.material.color.setHex(on ? 0xe0202a : 0x2f8fd6);
  };
  S.marks = () => {
    const c = new THREE.Vector3(); if (collar) collar.getWorldPosition(c); else S.dog.root.getWorldPosition(c);
    return [c, new THREE.Vector3(...CLOCK), apples[2].getWorldPosition(new THREE.Vector3())];
  };
  S.extra = { ck, fb, apples };
  return S;
}
