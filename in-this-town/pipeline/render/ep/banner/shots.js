// Channel banner (2560x1440): the One Word town street, the cast lined up on both sides, room in the middle for the logo.
// Render: node render.js --ep banner --size 2560x1440 stills 0.5   (the logo is added on top afterwards)
import { makeTown } from '../oneword/sets.js';

export const makers = { town: () => makeTown() };
export const style = { roblox: true };
export const captionStyle = { size: 1 };

const P = new URLSearchParams(location.search);
const num = (k, d) => (P.get(k) !== null ? +P.get(k) : d);

export function buildShots() {
  const DAY = { exposure: 1.02, bloom: [0.3, 0.45, 0.9], vignette: 0.12, sat: 1.18 };
  const shots = [{ start: 0, set: 'town', fx: DAY, run(T, t, u, S, C) {
    const X = num('x', -60), Z = -9.8, Y = 0.5;
    S.reset(0); S.sunAt(X + 10, -30, 3.0);
    const L = (c, dx, ry, pose, face, dz = 0) => S.put(c, X + dx, Z + dz, ry, pose, face, Y);
    // left: the mayor and his dog, grandma, Mia
    L(S.mayor, -13.0, 0.35, { armR: [-2.6, 0, -0.35], head: [0.05, 0.15, 0] }, 'happy', 0.3);
    S.mayorDog.root.visible = true; S.mayorDog.at(X - 11.5, Y, Z + 1.6, 0.4); S.mayorDog.pose({ sit: true, wag: 2.0 }); S.mayorDog.setFace('happy');
    L(S.grandma, -10.5, 0.25, { armL: [-2.4, 0, 0.45], head: [0, 0.1, 0.05] }, 'happy', -0.9);
    L(S.kids[1], -8.2, 0.15, { armR: [-2.9, 0, -0.25], armL: [-2.9, 0, 0.25] }, 'happy', 1.0);
    // right: me and Pickles (closest to the middle), a neighbour kid, the cat
    L(S.me, 8.4, -0.22, { armR: [-2.7, 0, -0.5], head: [0, -0.1, -0.05] }, 'grin', 0.8);
    S.pickles.root.visible = true; S.pickles.at(X + 9.9, Y, Z + 2.0, -0.35); S.pickles.pose({ sit: true, wag: 3.0, head: [-0.1, 0, 0] }); S.pickles.setFace('happy');
    L(S.kids[0], 11.4, -0.3, { armR: [-1.0, 0, -0.2] }, 'happy', 0.2);
    S.catA.root.visible = true; S.catA.at(X + 12.9, Y, Z + 1.4, -0.5); S.catA.pose({ sit: true }); S.catA.setFace('smug');
    // the cast is shrunk a little so everyone fits YouTube's always-visible strip (the middle 423 px of 1440)
    const K = num('k', 0.72);
    for (const c of [S.mayor, S.mayorDog, S.grandma, S.kids[1], S.me, S.pickles, S.kids[0], S.catA]) c.root.scale.multiplyScalar(K);
    const d = num('d', 25.5), cy = num('cy', 3.0), fov = num('fov', 36);
    C.position.set(X, cy, Z + d); C.up.set(0, 1, 0); C.lookAt(X, cy + num('tilt', 0.6), Z);
    C.fov = fov; C.near = 0.25; C.far = 5000; C.updateProjectionMatrix();
  } }];
  return { shots };
}
