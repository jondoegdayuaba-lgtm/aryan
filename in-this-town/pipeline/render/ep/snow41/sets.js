// Sets for "In This Town - The Great Snowball War" (Part 41).
// The snowy street from Town Legends #2 (imported): our house on the north side (front wall at z -8, door at x 5.6),
// number nine across the road (front wall at z 10). Added: our fort (a lumpy snow wall with a gap, at z -6.5), a
// snowball pyramid, a wooden catapult, the snowman I hide behind, their fort across the street (taller, made of
// separate snow blocks so it can burst, with their flag), a pool of flying snowballs and snow puffs, Grandma's giant
// snowball (S.ball, grown and rolled), and the cast: me, Jake, Lily, four kids from the other side, Grandma (purple
// coat, glasses, bun), Grandpa (their captain: aviator hat with goggles), and the two of them as kids in 1962.
import * as THREE from 'three';
import { box, mat, rng, clamp, lerp } from '/src/lib.js';
import { Character } from '/src/char.js';
import { makeTown as makeTown2, TOMH } from '../legend2/sets.js';
export { TOMH };

// The war runs along the street (x): our fort at x OUR_X facing +x, theirs at THEIR_X facing -x.
export const OUR_X = -4, THEIR_X = 16;           // the two forts (snow walls across the street)
export const DOOR = [5.6, -7.6];                // our front door (Grandma comes out into the middle of the battlefield)
export const SNOWMAN = [2.0, 3.5];              // the snowman I hide behind
export const DRIVE = [13.5, -11.5];             // the driveway next to our house
const SNOWC = 0xf6f9ff;

const L = {
  me: { roblox: true, skin: 0xf3c9a2, hair: 0x4a2a16, hairStyle: 'messy', shirt: 0x2f8fd6, jacket: 0x2f8fd6, pants: 0x2a3a5a, jeans: true,
    sneakers: 0xffffff, sole: 0xd6d6d6, hat: 'beanie', hatColor: 0xd9303d, scale: 0.8 },
  jake: { roblox: true, skin: 0xe8b48a, hair: 0xd8a040, hairStyle: 'short', shirt: 0x3ecf8e, jacket: 0x3ecf8e, pants: 0x34405e, jeans: true,
    sneakers: 0xf4f4f4, sole: 0xd6d6d6, hat: 'beanie', hatColor: 0xffd34d, scale: 0.8 },
  lily: { roblox: true, skin: 0x9c6a45, hair: 0x1f1a18, hairStyle: 'pigtails', shirt: 0xff6f91, jacket: 0xff6f91, pants: 0x34405e, sneakers: 0xb68cf0, scale: 0.74 },
  k1: { roblox: true, skin: 0xf0c8a0, hair: 0x2b1d14, hairStyle: 'short', shirt: 0x7a4ad8, jacket: 0x7a4ad8, pants: 0x2a2a3a, hat: 'beanie', hatColor: 0x7a4ad8, sneakers: 0x333333, sole: 0xd6d6d6, scale: 0.8 },
  k2: { roblox: true, skin: 0x8d5a3b, hair: 0x1a1414, hairStyle: 'short', shirt: 0xf28c28, jacket: 0xf28c28, pants: 0x2f3550, sneakers: 0xf2f2f2, sole: 0xd6d6d6, scale: 0.82 },
  k3: { roblox: true, skin: 0xf6d2b0, hair: 0xe9b949, hairStyle: 'bob', shirt: 0x2fb5c8, jacket: 0x2fb5c8, pants: 0x3c3a5c, sneakers: 0x2b2b33, sole: 0xd6d6d6, scale: 0.76 },
  k4: { roblox: true, skin: 0xc68a5e, hair: 0x2a1c14, hairStyle: 'messy', shirt: 0x5a6a7a, jacket: 0x5a6a7a, pants: 0x2a2a3a, hat: 'beanie', hatColor: 0xf28c28, sneakers: 0x333333, sole: 0xd6d6d6, scale: 0.8 },
  grandma: { roblox: true, skin: 0xf0c8a8, hair: 0xd8d8dc, hairStyle: 'bun', shirt: 0xf4efe2, jacket: 0x7a4a8a, pants: 0x3a2f45, glasses: true, shoes: 0x3a2418, scale: 0.92 },
  grandpa: { roblox: true, skin: 0xf0c8a8, hair: 0xd8d8dc, hairStyle: 'short', shirt: 0xf4efe2, jacket: 0x8a5a2a, pants: 0x2e2e38, glasses: false, mustache: 0xd8d8dc, shoes: 0x1e1e22, scale: 1.0 },
  youngG: { roblox: true, skin: 0xf0c8a8, hair: 0x7a3e1e, hairStyle: 'long', shirt: 0xf4efe2, jacket: 0x7a4a8a, pants: 0x3a2f45, shoes: 0x3a2418, scale: 0.72 },
  youngP: { roblox: true, skin: 0xf0c8a8, hair: 0x2a1c14, hairStyle: 'short', shirt: 0xf4efe2, jacket: 0x8a5a2a, pants: 0x2e2e38, hat: 'cap', hatColor: 0x2f5d8a, shoes: 0x1e1e22, scale: 0.74 },
};

function snowWall(p, x0, x1, z, h, seed, gap = null) {
  const g = new THREE.Group(); p.add(g); const r = rng(seed); const m = mat(SNOWC, { roughness: 0.9 });
  for (let x = x0; x <= x1; x += 1.1) {
    if (gap && x > gap[0] && x < gap[1]) continue;
    const b = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), m); b.scale.set(0.9 + r() * 0.3, h * (0.42 + r() * 0.12), 0.75 + r() * 0.2);
    b.position.set(x, h * 0.45, z + (r() - 0.5) * 0.3); b.castShadow = true; b.receiveShadow = true; g.add(b);
  }
  return g;
}

export function makeTown() {
  const S = makeTown2();
  const scene = S.scene;
  const snowM = mat(SNOWC, { roughness: 0.88 });
  // our fort (with a gap for the catapult) and a pyramid of snowballs behind it
  S.ourFort = snowWall(scene, -4.6, 4.6, 0, 2.0, 3); S.ourFort.rotation.y = Math.PI / 2; S.ourFort.position.x = OUR_X;
  S.pile = new THREE.Group(); scene.add(S.pile);
  { let k = 0; for (let row = 0; row < 6; row++) for (let i = 0; i < 6 - row; i++) for (let j = 0; j < 6 - row; j++) {
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 8), snowM); b.position.set(-9.9 + (i + row * 0.5) * 0.62, 0.3 + row * 0.5, -4.5 + (j + row * 0.5) * 0.62); b.castShadow = true; S.pile.add(b); k++; } }
  // the catapult: a wooden base, an arm on a pivot with a bucket
  S.cat = new THREE.Group(); S.cat.position.set(-5.8, 0, 6.2); S.cat.rotation.y = Math.PI / 2; scene.add(S.cat);
  const wood = mat(0x9a6a3a, { roughness: 0.8 });
  box(S.cat, 2.6, 0.4, 1.8, 0x9a6a3a, 0, 0.5, 0, { r: 0.05, material: wood });
  for (const s of [-1, 1]) box(S.cat, 0.3, 1.6, 0.3, 0x9a6a3a, 0, 1.3, s * 0.7, { r: 0.05, material: wood });
  S.catArm = new THREE.Group(); S.catArm.position.set(0, 2.0, 0); S.cat.add(S.catArm);
  box(S.catArm, 0.28, 0.28, 3.6, 0x7a4a26, 0, 0, -1.2, { r: 0.05 });
  { const bk = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.4, 0.45, 14, 1, true), mat(0x7a4a26, { side: THREE.DoubleSide })); bk.position.set(0, 0.2, -3.0); S.catArm.add(bk); }
  // their fort: separate snow blocks (so it can burst), and their flag
  S.blocks = [];
  { const r = rng(9);
    for (let row = 0; row < 3; row++) for (let z = -5.2; z <= 4.6; z += 1.5) {
      const b = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.95, 1.45), snowM); const p0 = new THREE.Vector3(THEIR_X + (r() - 0.5) * 0.1, 0.48 + row * 0.95, z + (row % 2) * 0.75);
      b.position.copy(p0); b.castShadow = true; b.receiveShadow = true; scene.add(b);
      b.userData = { p0, v: new THREE.Vector3(6 + r() * 6, 5 + r() * 7, z * 0.35 + (r() - 0.5) * 3), spin: new THREE.Vector3(r() * 6, r() * 6, r() * 6) };
      S.blocks.push(b);
    } }
  S.flag = new THREE.Group(); S.flag.position.set(THEIR_X + 0.9, 0, 0); scene.add(S.flag);
  box(S.flag, 0.15, 6.0, 0.15, 0x5a4a3a, 0, 3.0, 0, { r: 0.04 });
  S.flagCloth = box(S.flag, 0.06, 1.3, 2.0, 0x2f5d8a, 0, 5.3, 1.0, { r: 0.02 });
  // burst the fort: k = seconds since the hit (null = standing)
  S.burstFort = (k) => {
    const g = 22;
    for (const b of S.blocks) { const u = b.userData;
      if (k == null || k <= 0) { b.position.copy(u.p0); b.rotation.set(0, 0, 0); b.visible = true; continue; }
      const y = u.p0.y + u.v.y * k - 0.5 * g * k * k;
      b.position.set(u.p0.x + u.v.x * k, Math.max(0.4, y), u.p0.z + u.v.z * k); b.rotation.set(u.spin.x * k, u.spin.y * k, u.spin.z * k);
    }
    S.flag.rotation.z = k != null && k > 0 ? -Math.min(1.4, k * 2.5) : 0;
  };
  // flying snowballs and puffs
  S.balls = Array.from({ length: 40 }, () => { const b = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 8), snowM); b.castShadow = true; b.visible = false; scene.add(b); return b; });
  S.puffs = Array.from({ length: 16 }, () => { const g = new THREE.Group(); const m = new THREE.MeshStandardMaterial({ color: SNOWC, roughness: 1, transparent: true, opacity: 1 });
    for (let i = 0; i < 7; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.3, 10, 8), m); s.userData.d = new THREE.Vector3(Math.cos(i * 0.9) * (1 + (i % 3) * 0.3), 0.6 + (i % 2) * 0.6, Math.sin(i * 0.9) * (1 + (i % 2) * 0.4)); g.add(s); }
    g.userData.m = m; g.visible = false; scene.add(g); return g; });
  S.clearFx = () => { S.balls.forEach((b) => { b.visible = false; }); S.puffs.forEach((p) => { p.visible = false; }); };
  // a puff at p, k seconds old (fades by 0.6 s)
  S.puff = (i, p, k, s = 1) => { const g = S.puffs[i % S.puffs.length]; if (k < 0 || k > 0.6) return; g.visible = true; g.position.set(...p);
    const e = k / 0.6; g.children.forEach((c) => { c.position.copy(c.userData.d).multiplyScalar(e * 1.2 * s); c.scale.setScalar((1 + e * 1.6) * s); }); g.userData.m.opacity = 1 - e; };
  // a snowball in flight from a to b (k from 0 to 1), with an arc
  S.fly = (i, a, b, k, arc = 2.0) => { const m = S.balls[i % S.balls.length]; if (k < 0 || k > 1) return false; m.visible = true;
    m.position.set(lerp(a[0], b[0], k), lerp(a[1], b[1], k) + Math.sin(k * Math.PI) * arc, lerp(a[2], b[2], k)); return true; };
  // the cast
  const mk = (k, look) => { const c = new Character(look); c.root.visible = false; scene.add(c.root); S.chars[k] = c; return c; };
  for (const k of Object.keys(L)) { S[k] = mk(k, L[k]); S[k].root.rotation.order = 'YXZ'; }   // rotation.x = a fall in the character's own frame
  // Grandma: a shawl and long skirt; Grandpa: an aviator hat with goggles (their captain)
  box(S.grandma.torso, 2.5, 0.5, 1.4, 0xd8c0a0, 0, 1.95, 0, { r: 0.18 });
  { const sk = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.5, 1.5, 16), mat(0x5a3a6a, { roughness: 0.9 })); sk.position.y = 1.75; S.grandma.body.add(sk);
    const sk2 = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.45, 1.3, 16), mat(0x8a3a5a, { roughness: 0.9 })); sk2.position.y = 1.85; S.youngG.body.add(sk2); }
  { const lea = mat(0x6a4426, { roughness: 0.6 }); const cap = new THREE.Mesh(new THREE.SphereGeometry(0.78, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.55), lea); cap.position.y = 0.95; S.grandpa.head.add(cap);
    for (const s of [-1, 1]) { const f = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.6, 0.45), lea); f.position.set(s * 0.68, 0.55, 0); S.grandpa.head.add(f);
      const gg = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.06, 8, 16), mat(0xc8c8d0, { metalness: 0.7, roughness: 0.3 })); gg.position.set(s * 0.26, 1.28, 0.5); gg.rotation.x = -0.5; S.grandpa.head.add(gg); } }
  // a big snow lump Grandpa crawls out of
  S.lump = new THREE.Mesh(new THREE.SphereGeometry(1, 18, 12), snowM); S.lump.scale.set(3.2, 1.6, 2.6); S.lump.visible = false; scene.add(S.lump);
  // a snow shovel, placed in someone's hands each frame
  S.shovelG = new THREE.Group(); scene.add(S.shovelG);
  box(S.shovelG, 0.12, 0.12, 3.0, 0x9a6a3a, 0, 0, 1.5, { r: 0.03 });
  box(S.shovelG, 1.4, 0.08, 1.0, 0xd9303d, 0, -0.15, 3.1, { r: 0.04 });
  S.shovel = (c) => { const h = S.hand(c, true); S.shovelG.visible = true; S.shovelG.position.copy(h); S.shovelG.rotation.set(0.75, c.root.rotation.y, 0); };
  const reset0 = S.reset;
  S.reset = (m = 'day') => { reset0(m); S.clearFx(); S.burstFort(null); S.lump.visible = false; S.catArm.rotation.x = 0; S.shovelG.visible = false; for (const c of Object.values(S.chars)) c.root.rotation.x = 0; };
  S.reset('day');
  return S;
}
