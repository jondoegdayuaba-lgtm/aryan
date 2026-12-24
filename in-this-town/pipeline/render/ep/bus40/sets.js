// Sets for "In This Town - The Flying School Bus" (Part 40). The bus flies only if every kid on it is happy.
// 'town': our street from Part 21 (imported), plus a big lake south of town (blue water, a sandy shore, a little dock,
//         reeds), the yellow school bus from Part 7 (imported: windows, the folding door, the driver, six kids), which
//         flies: little stubby wings pop out of its sides, the wheels tuck up, a puff trail; and a big cloud to fly through.
// Cast: me, Oliver (the new kid, grey hoodie, never smiles), Ms. Rosa the driver (the bus's own driver), the class,
//       and my hamster Nugget in a tiny leather pilot hat with goggles.
import * as THREE from 'three';
import { box, mat, rng, clamp, lerp } from '/src/lib.js';
import { Character } from '/src/char.js';
import { makeTown as makeTown21, MY_H } from '../balloon/sets.js';
import { makeBus } from '/ep/bus/sets.js';
export { MY_H };

export const ME = { roblox: true, hoodie: true, skin: 0xf3c9a2, hair: 0x4a2a16, hairStyle: 'messy', shirt: 0x2f8fd6, pants: 0x2a3a5a, jeans: true,
  sneakers: 0xffffff, sole: 0xd6d6d6, scale: 0.82 };
export const OLIVER = { roblox: true, hoodie: true, skin: 0xe8c09a, hair: 0x1a1210, hairStyle: 'short', shirt: 0x7a7f8a, pants: 0x2a2f3a, jeans: true,
  sneakers: 0x3a3a44, sole: 0xd6d6d6, scale: 0.82 };

// inside the bus (its own frame: front at +x, the door side at +z, floor top at y 2.4): green bench seats
export const ROWS = [5.4, 2.8, 0.2, -2.4, -5.0, -7.6, -10.2];
export const SIDE = 2.3;                                  // seat centres at z = +-SIDE (the aisle down the middle)
export const SEAT_TOP = 3.9;
export const seatY = (c) => SEAT_TOP - 1.36 * (c.o.scale ?? 1);
export const LAKE = { x: 0, z: 230, w: 300, d: 170 };      // the lake, south of town
export const CLOUD = [40, 62, 150];                        // the big cloud we shoot up through

// Nugget the hamster, in a pilot hat with goggles (about 1 unit long)
function hamster() {
  const g = new THREE.Group();
  const fur = mat(0xe8a35a, { roughness: 0.9 }), white = mat(0xfff3e0, { roughness: 0.9 }), pink = mat(0xffa0b0), blk = mat(0x111111, { roughness: 0.3 });
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.5, 20, 14), fur); body.scale.set(1, 0.85, 1.2); body.position.y = 0.42; g.add(body);
  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.42, 18, 12), white); belly.scale.set(0.9, 0.75, 1.0); belly.position.set(0, 0.36, 0.16); g.add(belly);
  const head = new THREE.Group(); head.position.set(0, 0.78, 0.36); g.add(head);
  const hd = new THREE.Mesh(new THREE.SphereGeometry(0.36, 20, 14), fur); head.add(hd);
  const muz = new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 10), white); muz.scale.set(1.1, 0.8, 0.9); muz.position.set(0, -0.08, 0.26); head.add(muz);
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), pink); nose.position.set(0, -0.02, 0.44); head.add(nose);
  for (const s of [-1, 1]) {
    const e = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 8), blk); e.position.set(s * 0.15, 0.08, 0.3); head.add(e);
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 8), pink); ear.scale.set(1, 1, 0.4); ear.position.set(s * 0.24, 0.3, 0.02); head.add(ear);
    const ch = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 8), fur); ch.position.set(s * 0.2, -0.1, 0.16); head.add(ch);
  }
  // the pilot hat: a leather cap, ear flaps, goggles up on the forehead
  const lea = mat(0x7a4a26, { roughness: 0.6 });
  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.37, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.5), lea); cap.position.y = 0.04; head.add(cap);
  for (const s of [-1, 1]) { const f = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.26, 0.2), lea); f.position.set(s * 0.34, -0.06, 0.02); head.add(f); }
  const strap = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.035, 8, 24), mat(0x3a2a1a)); strap.rotation.x = Math.PI / 2 - 0.5; strap.position.y = 0.16; head.add(strap);
  for (const s of [-1, 1]) {
    const gg = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.03, 8, 16), mat(0xc8c8d0, { metalness: 0.7, roughness: 0.3 })); gg.position.set(s * 0.11, 0.26, 0.27); gg.rotation.x = -0.6; head.add(gg);
    const gl = new THREE.Mesh(new THREE.CircleGeometry(0.07, 16), mat(0x9fe0ff, { emissive: 0x3a7aa0, emissiveIntensity: 0.4 })); gl.position.set(s * 0.11, 0.26, 0.28); gl.rotation.x = -0.6; head.add(gl);
  }
  // a little white scarf
  const sc = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.07, 8, 20), mat(0xffffff)); sc.rotation.x = Math.PI / 2; sc.position.set(0, 0.62, 0.18); g.add(sc);
  const tail = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.07, 0.12), mat(0xffffff)); tail.position.set(0.28, 0.6, 0.0); tail.rotation.z = -0.4; g.add(tail);
  for (const s of [-1, 1]) for (const fz of [0.32, -0.3]) { const p = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), pink); p.position.set(s * 0.25, 0.06, fz); g.add(p); }
  g.userData.head = head;
  return g;
}

function lake(scene) {
  const g = new THREE.Group(); scene.add(g);
  const sand = new THREE.Mesh(new THREE.CircleGeometry(1, 64), mat(0xeed9a2, { roughness: 1 }));
  sand.rotation.x = -Math.PI / 2; sand.scale.set(LAKE.w / 2 + 10, LAKE.d / 2 + 10, 1); sand.position.set(LAKE.x, 0.04, LAKE.z); sand.receiveShadow = true; g.add(sand);
  const water = new THREE.Mesh(new THREE.CircleGeometry(1, 64), new THREE.MeshStandardMaterial({ color: 0x2f9be0, roughness: 0.12, metalness: 0.25, emissive: 0x0a3a6a, emissiveIntensity: 0.25 }));
  water.rotation.x = -Math.PI / 2; water.scale.set(LAKE.w / 2, LAKE.d / 2, 1); water.position.set(LAKE.x, 0.09, LAKE.z); water.receiveShadow = true; g.add(water);
  // a dock and a few reeds
  box(g, 4, 0.5, 26, 0xa87a4a, LAKE.x - 40, 0.6, LAKE.z - LAKE.d / 2 + 8, { r: 0.05 });
  const r = rng(12);
  for (let k = 0; k < 60; k++) { const a = r() * Math.PI * 2, rr = 0.96 + r() * 0.05;
    const x = LAKE.x + Math.cos(a) * LAKE.w / 2 * rr, z = LAKE.z + Math.sin(a) * LAKE.d / 2 * rr;
    box(g, 0.3, 2 + r() * 2, 0.3, 0x4f9a3a, x, 1.2, z, { r: 0.05 }); }
  return { g, water };
}

function bigCloud(scene, x, y, z, s = 1) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(s); scene.add(g);
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, emissive: 0xc8d4e8, emissiveIntensity: 0.3, transparent: true, opacity: 1 });
  const r = rng(5);
  for (let k = 0; k < 26; k++) {
    const sp = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), m);
    sp.position.set((r() - 0.5) * 20, (r() - 0.4) * 5, (r() - 0.5) * 12); sp.scale.setScalar(3.2 + r() * 3); g.add(sp);
  }
  g.userData.mat = m;
  return g;
}

export function makeTown() {
  const S = makeTown21();
  const scene = S.scene;
  S.chair.visible = false;
  const mk = (k, look) => { const c = new Character(look); c.root.visible = false; scene.add(c.root); S.chars[k] = c; return c; };
  S.me = mk('me40', ME); S.oli = mk('oli', OLIVER);
  S.lake = lake(scene);
  S.cloud = bigCloud(scene, ...CLOUD, 1.6);
  // the bus: wings that pop out of its sides, wheels that tuck up
  S.bus = makeBus(scene); S.bus.setFog(0);
  // take out the old bus's own tall seats; ours are lower so the kids can be seen
  { const kill = []; S.bus.g.traverse((o) => { if (o.isMesh && o.material && o.material.color && o.material.color.getHex() === 0x3f6e52) kill.push(o); });
    for (const o of kill) o.visible = false; S.oldSeats = kill.length; }
  S.bus.kids.forEach((c) => c.setFace('happy')); S.bus.lily.root.visible = false;
  const wingM = mat(0xf5b90f, { roughness: 0.5 });
  S.wings = [1, -1].map((s) => { const w = new THREE.Group(); w.position.set(-1.5, 4.0, s * 3.9); S.bus.g.add(w);
    const p = new THREE.Mesh(new THREE.BoxGeometry(7, 0.35, 5), wingM); p.position.z = s * 2.5; p.castShadow = true; w.add(p);
    const tip = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.4, 0.5), mat(0xe0453a)); tip.position.set(0, 0, s * 5); w.add(tip);
    w.userData.s = s; return w; });
  S.setWings = (k) => S.wings.forEach((w) => { w.scale.set(1, 1, Math.max(0.001, k)); w.visible = k > 0.01; });
  // bench seats
  const vinyl = mat(0x2f6a4a, { roughness: 0.55 }), frame = mat(0xb8bcc4, { metalness: 0.5, roughness: 0.4 });
  S.seatBack = {};
  for (const x of ROWS) for (const z of [-SIDE, SIDE]) {
    box(S.bus.g, 1.5, 0.55, 2.4, 0x2f6a4a, x, SEAT_TOP - 0.28, z, { r: 0.12, material: vinyl });
    S.seatBack[ROWS.indexOf(x) + (z > 0 ? '+' : '-')] = box(S.bus.g, 0.4, 1.15, 2.4, 0x2f6a4a, x - 0.85, SEAT_TOP + 0.33, z, { r: 0.15, material: vinyl });
    box(S.bus.g, 0.2, SEAT_TOP - 2.9, 0.2, 0xb8bcc4, x, (SEAT_TOP + 2.4) / 2 - 0.3, z + Math.sign(z) * -1.0, { r: 0.03, material: frame });
  }
  // everyone rides in the bus's own frame
  for (const c of [S.me, S.oli]) S.bus.g.add(c.root);
  S.nugget = hamster(); S.bus.g.add(S.nugget); S.nugget.visible = false;
  // a backpack for me (on the seat beside me), cookies
  S.pack = new THREE.Group(); S.bus.g.add(S.pack);
  box(S.pack, 1.1, 1.3, 0.7, 0xe0453a, 0, 0.65, 0, { r: 0.2 }); box(S.pack, 0.8, 0.5, 0.2, 0xc0302a, 0, 0.45, 0.4, { r: 0.08 });
  S.cookieM = mat(0xc88a4a, { roughness: 0.9 });
  S.cookies = Array.from({ length: 14 }, () => { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.1, 14), S.cookieM); S.bus.g.add(c); c.visible = false; return c; });
  S.hideCookies = () => S.cookies.forEach((c) => { c.visible = false; });
  // flying: put the bus at a point with a heading (ry), a bank (roll) and a pitch
  S.fly = (x, y, z, ry = 0, roll = 0, pitch = 0, wings = 1) => {
    const g = S.bus.g; g.visible = true; g.position.set(x, y, z); g.rotation.set(0, 0, 0, 'YXZ'); g.rotation.order = 'YXZ';
    g.rotation.y = ry; g.rotation.x = roll; g.rotation.z = pitch; S.setWings(wings);
    S.bus.wheels.forEach((wl) => { wl.position.y = lerp(wl.userData.y0 ??= wl.position.y, wl.position.y, 1); });
  };
  const reset0 = S.reset;
  S.reset = () => { reset0(); S.chair.visible = false; S.nugget.visible = false; S.bus.g.visible = false; S.setWings(0); for (const c of S.clouds) c.visible = false; S.cloud.visible = true; S.hideCookies(); S.pack.visible = false; for (const m of Object.values(S.seatBack)) if (m) m.visible = true; S.bus.kids.forEach((c) => { c.root.visible = false; }); S.bus.driver.root.visible = true; S.bus.setDoor(0); S.bus.driver.at(8.7, 2.35, -2.0, Math.PI / 2); S.bus.driver.pose({ sit: true, armL: [-1.2, 0, 0.1], armR: [-1.2, 0, -0.1] }); S.bus.driver.setFace('happy'); };
  S.reset();
  return S;
}
