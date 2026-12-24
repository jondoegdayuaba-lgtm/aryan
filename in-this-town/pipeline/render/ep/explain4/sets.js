// Sets for "Explained #4: Why do your fingers get wrinkly in the bath?".
// One scene: a sunny bathroom (a bubble bath, a rubber duck, a bar of soap, a wall clock, a window, a towel rail) with
// Lily and her little brother Max; and far away the "zoom in" dioramas: a giant hand (wrinkles that crinkle up on
// every fingertip, an x-ray mode that shows the nerves and blood vessels and the signals running down them, a raisin
// and a sponge for the comparisons); a fingertip cut open (skin, pink dermis, yellow pulp, a blood vessel with blood
// cells that squeezes narrower, a nerve with pulses, the surface crinkling as the pulp shrinks); a tire rolling on a
// wet road, pushing the water out of its grooves; and a little lab where two kids race to move wet marbles.
import * as THREE from 'three';
import { box, mat, geo, canvasTex, rng, clamp, lerp, glowSprite, rbox } from '/src/lib.js';
import { Character } from '/src/char.js';
import * as K from '/src/kit.js';

export const TUB = [0, -5.4];       // the tub (centre of the water), along the back wall
export const WY = 2.45;             // the water line
export const HAND = [0, -2600];     // the giant hand
export const CUT = [400, -2600];    // the fingertip, cut open
export const ROAD = [800, -2600];   // the tire on the wet road
export const LABR = [1400, -2600];  // the marble lab (a room)

const LOOK = {
  lily: { roblox: true, skin: 0xf3c9a6, hair: 0xd9572b, hairStyle: 'pigtails', shirt: 0x58c8f0, tee: true, pants: 0x6a4ad9,
    sneakers: 0xffffff, sole: 0xff5a8a, scale: 0.74 },
  max: { roblox: true, skin: 0xf3c9a6, hair: 0xd9572b, hairStyle: 'messy', shirt: 0xffd34d, tee: true, pants: 0x3a7a4a,
    sneakers: 0xffffff, sole: 0x2a2a2a, scale: 0.62 },
  sam: { roblox: true, skin: 0x8a5a3a, hair: 0x1f1a18, hairStyle: 'buzz', shirt: 0xe0453a, tee: true, pants: 0x34405e, jeans: true,
    sneakers: 0xffffff, sole: 0x2a2a2a, scale: 0.78 },
  zoe: { roblox: true, skin: 0xc68a5e, hair: 0x2a1a10, hairStyle: 'ponytail', shirt: 0x4fae45, tee: true, pants: 0x2e2e38,
    sneakers: 0xff8a3d, sole: 0xffffff, scale: 0.76 },
  doc: { roblox: true, skin: 0xe8b894, hair: 0xd8d8d8, hairStyle: 'short', shirt: 0x6ac8ff, jacket: 0xffffff, pants: 0x3a3a48,
    sneakers: 0x2a2a2a, sole: 0x1a1a1a, glasses: true, scale: 0.98 },
};

const tileTexB = (base = '#f4fbff', grout = '#a9d4e6', rep = [8, 4], accent = null) => canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = grout; g.fillRect(0, 0, w, h);
  const n = 4, s = w / n;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    g.fillStyle = accent && (i + j) % 2 ? accent : base; g.fillRect(i * s + 3, j * s + 3, s - 6, s - 6);
    g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(i * s + 6, j * s + 6, s * 0.35, 4);
  }
}, { repeat: rep });
const gradTex = (top, bottom) => canvasTex(16, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, top); gr.addColorStop(1, bottom); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
const backdrop = (g, r, top, bottom) => {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 48, 24), new THREE.MeshBasicMaterial({ map: gradTex(top, bottom), side: THREE.BackSide, fog: false }));
  g.add(m); return m;
};
const signTex = (text, bg, fg, w = 512, h = 160, px = 70) => canvasTex(w, h, (g) => {
  g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = fg; g.font = `900 ${px}px Montserrat`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, w / 2, h / 2 + 4);
});
const sprite = (scene, map, color = 0xffffff, additive = true) => {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, color, transparent: true, opacity: 0, depthWrite: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending }));
  scene.add(s); return s;
};
export const easeInOut = (x) => { x = clamp(x); return x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2; };

export function makeHome() {
  const scene = new THREE.Scene();
  const S = { scene, chars: {} };
  Object.assign(S, K.daylight(scene, { top: 0x3f8fe0, bottom: 0xcfe8ff, fog: 0xd6ebfb, near: 200, far: 1200, sun: 1.5, hemi: 1.2, shadow: 30 }));
  S.sun.color.setHex(0xfff0dc);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(1200, 1200), mat(0x6cc04a, { roughness: 0.95 })); ground.rotation.x = -Math.PI / 2; ground.position.y = -0.45; scene.add(ground);
  bathroom(scene, S);

  const mk = (k, look) => { const c = new Character(look); c.root.visible = false; scene.add(c.root); S.chars[k] = c; return c; };
  S.lily = mk('lily', LOOK.lily); S.max = mk('max', LOOK.max); S.sam = mk('sam', LOOK.sam); S.zoe = mk('zoe', LOOK.zoe); S.doc = mk('doc', LOOK.doc);
  // Lily's towel (wrapped round her after the bath)
  S.towel = new THREE.Group(); S.lily.torso.add(S.towel);
  box(S.towel, 2.06, 2.0, 1.5, 0xff9cc0, 0, 0.95, 0, { r: 0.3 });
  box(S.towel, 2.12, 0.3, 1.56, 0xff7aa8, 0, 1.85, 0, { r: 0.12 });
  S.towel.visible = false;
  // Max's swimming goggles
  { const gg = new THREE.Group(); S.max.head.add(gg); S.goggles = gg;
    for (const sx of [-1, 1]) { box(gg, 0.62, 0.48, 0.22, 0xff5a3a, sx * 0.36, 0.78, 0.66, { r: 0.18 });
      const ln = new THREE.Mesh(new THREE.CircleGeometry(0.2, 20), new THREE.MeshStandardMaterial({ color: 0x8fe0ff, roughness: 0.05, metalness: 0.3, emissive: new THREE.Color(0x2a7aa8), emissiveIntensity: 0.4 }));
      ln.position.set(sx * 0.36, 0.78, 0.78); gg.add(ln); }
    box(gg, 1.62, 0.16, 1.5, 0x2a2a2a, 0, 0.78, 0.02, { r: 0.06 }); }
  // the doctor's clipboard
  S.clip = new THREE.Group(); box(S.clip, 1.2, 1.6, 0.08, 0x9a6a43, 0, 0, 0, { r: 0.05 }); box(S.clip, 1.0, 1.3, 0.04, 0xffffff, 0, -0.05, 0.06, { r: 0.02 }); scene.add(S.clip);

  makeHand(scene, S);
  makeCut(scene, S);
  makeRoad(scene, S);
  makeLab(scene, S);

  const SUN0 = S.sun.intensity, HEMI0 = S.hemi.intensity;
  S.inside = (on) => { S.sun.intensity = on ? 0.12 : SUN0; S.hemi.intensity = on ? 0.35 : HEMI0; };
  S.put = (c, x, z, ry, pose = {}, face = 'neutral', y = 0) => { c.root.visible = true; c.at(x, y, z, ry); c.pose(pose); if (face) c.setFace(face); return c; };
  S.hand = (c, right = true, along = 1.85) => { c.root.updateMatrixWorld(true); const v = new THREE.Vector3(0, -along, 0.12); (right ? c.shR : c.shL).localToWorld(v); return v; };
  S.reset = () => {
    for (const c of Object.values(S.chars)) c.root.visible = false;
    S.towel.visible = false; S.goggles.visible = true; S.clip.visible = false;
    S.giant.reset(); S.cut.reset(); S.road.reset(); S.lab.reset();
    S.foam(0); S.duck.position.set(TUB[0] + 2.6, WY + 0.05, TUB[1] + 1.0); S.duck.rotation.set(0, -0.6, 0);
    S.soap.position.set(TUB[0] + 5.2, 2.95, TUB[1] + 2.55); S.soap.rotation.set(0, 0.3, 0);
    S.clockAt(10 / 12);
    S.sunAt(0, 0); S.inside(false);
  };
  S.reset();
  return S;
}

// ---------- the bathroom ----------
function bathroom(scene, S) {
  const W = 26, D = 20, H = 14;
  K.room(scene, 0, 0, { W, D, H, wall: 0xfff0d0, floor: 'wood', window: true, wallpaper: '#fff0d0' });
  // tiles: the floor, and the lower walls round the tub
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.8, D - 0.8), new THREE.MeshStandardMaterial({ map: tileTexB('#ffffff', '#9fb8c8', [10, 8], '#58b8e8'), roughness: 0.45 }));
  fl.rotation.x = -Math.PI / 2; fl.position.y = 0.02; fl.receiveShadow = true; scene.add(fl);
  const wt = new THREE.MeshStandardMaterial({ map: tileTexB('#4cc4d8', '#e8fbff', [10, 3]), roughness: 0.35 });
  const back = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.6, 7), wt); back.position.set(0, 3.5, -D / 2 + 0.32); back.receiveShadow = true; scene.add(back);
  for (const sx of [-1, 1]) { const s = new THREE.Mesh(new THREE.PlaneGeometry(D - 0.6, 7), wt); s.position.set(sx * (W / 2 - 0.32), 3.5, 0); s.rotation.y = -sx * Math.PI / 2; s.receiveShadow = true; scene.add(s); }
  box(scene, W - 0.6, 0.35, 0.3, 0xffd34d, 0, 7.1, -D / 2 + 0.4, { r: 0.06 });
  // the tub: a white rounded tub, water, foam; the taps
  const tg = new THREE.Group(); tg.position.set(TUB[0], 0, TUB[1]); scene.add(tg);
  const L = 13, Wd = 6.2, Ht = 2.9;
  box(tg, L, Ht, 0.7, 0xffffff, 0, Ht / 2, Wd / 2 - 0.35, { r: 0.32 }); box(tg, L, Ht, 0.7, 0xffffff, 0, Ht / 2, -Wd / 2 + 0.35, { r: 0.32 });
  for (const sx of [-1, 1]) box(tg, 0.7, Ht, Wd, 0xffffff, sx * (L / 2 - 0.35), Ht / 2, 0, { r: 0.32 });
  box(tg, L - 0.8, 0.5, Wd - 0.8, 0xf2f8fb, 0, 0.25, 0, { r: 0.2 });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const f = new THREE.Mesh(geo('clawFoot', () => new THREE.SphereGeometry(0.4, 12, 8)), mat(0xffd34d, { metalness: 0.5, roughness: 0.3 })); f.position.set(TUB[0] + sx * 5.8, 0.25, TUB[1] + sz * 2.4); scene.add(f); }
  const water = new THREE.Mesh(new THREE.PlaneGeometry(L - 1.2, Wd - 1.2), new THREE.MeshStandardMaterial({ color: 0x8fd8ff, roughness: 0.06, metalness: 0.1, transparent: true, opacity: 0.82 }));
  water.rotation.x = -Math.PI / 2; water.position.set(0, WY, 0); tg.add(water);
  box(tg, 0.5, 1.6, 0.5, 0xd0d6dc, -L / 2 + 0.9, Ht + 0.8, -Wd / 2 + 0.5, { r: 0.12, matOpts: { metalness: 0.7, roughness: 0.25 } });
  box(tg, 0.45, 0.4, 1.4, 0xd0d6dc, -L / 2 + 0.9, Ht + 1.5, -Wd / 2 + 1.0, { r: 0.12, matOpts: { metalness: 0.7, roughness: 0.25 } });
  for (const sx of [-1, 1]) box(tg, 0.55, 0.3, 0.55, sx < 0 ? 0xe0453a : 0x4ab0ff, -L / 2 + 0.9 + sx * 0.75, Ht + 0.9, -Wd / 2 + 0.5, { r: 0.12 });
  // the foam: a layer of bubbles on the water and a pile round whoever is in the bath (S.foam(k) piles it up)
  const NF = 260, foam = new THREE.InstancedMesh(geo('foamB', () => new THREE.SphereGeometry(0.5, 14, 10)), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.35, emissive: new THREE.Color(0xdaf2ff), emissiveIntensity: 0.15 }), NF);
  foam.castShadow = false; foam.receiveShadow = true; foam.frustumCulled = false; scene.add(foam);
  const r = rng(12), fb = Array.from({ length: NF }, (_, i) => [r(), r(), r(), r(), i < 170]);
  const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), Sc = new THREE.Vector3();
  S.foam = (k = 0, T = 0, cx = TUB[0] - 2.4) => {
    fb.forEach(([a, b, c, d, base], i) => {
      let x, z, y, s;
      if (base) { x = TUB[0] + (a - 0.5) * (L - 1.8); z = TUB[1] + (b - 0.5) * (Wd - 1.8); y = WY + 0.1 + c * 0.3; s = 0.45 + c * 0.6; }
      else { const ang = a * Math.PI * 2, rr = 1.3 + b * 2.2; x = cx + Math.cos(ang) * rr * 1.3; z = TUB[1] + Math.sin(ang) * rr * 0.6; y = WY + 0.25 + c * 0.7 * (0.4 + k); s = (0.45 + d * 0.45) * (0.7 + 0.35 * k); }
      y += Math.sin(T * 1.5 + i) * 0.04;
      V.set(x, y, z); Sc.setScalar(s); M4.compose(V, Q, Sc); foam.setMatrixAt(i, M4);
    });
    foam.instanceMatrix.needsUpdate = true;
  };
  // the rubber duck and the soap
  S.duck = new THREE.Group(); { const dk = new THREE.Mesh(new THREE.SphereGeometry(0.55, 16, 12), mat(0xffd34d, { roughness: 0.35 })); dk.scale.set(1, 0.8, 1.25); S.duck.add(dk);
    const dh = new THREE.Mesh(new THREE.SphereGeometry(0.36, 16, 12), mat(0xffd34d, { roughness: 0.35 })); dh.position.set(0, 0.55, 0.38); S.duck.add(dh);
    const db = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.34, 10), mat(0xff8a3d)); db.rotation.x = Math.PI / 2; db.position.set(0, 0.5, 0.78); S.duck.add(db);
    for (const sx of [-1, 1]) { const e = new THREE.Mesh(geo('duckEye', () => new THREE.SphereGeometry(0.06, 8, 6)), mat(0x1a1a1a)); e.position.set(sx * 0.18, 0.66, 0.66); S.duck.add(e); } }
  scene.add(S.duck);
  S.soap = new THREE.Group(); box(S.soap, 1.3, 0.55, 0.85, 0x7fd6b9, 0, 0.27, 0, { r: 0.22 }); scene.add(S.soap);
  // a shelf of bottles, a towel rail and towels, a bath mat, a plant, the wall clock
  box(scene, 5, 0.3, 1.2, 0xffffff, -8.5, 8.6, -9.4, { r: 0.08 });
  [[0xff5a8a, -10, 1.6], [0xffd34d, -9, 1.2], [0x6a4ad9, -7.9, 1.8], [0x4fae45, -6.9, 1.0]].forEach(([c, x, h]) => box(scene, 0.7, h, 0.7, c, x, 8.75 + h / 2, -9.4, { r: 0.2 }));
  box(scene, 0.25, 0.25, 6, 0xd0d6dc, 12.4, 7.5, 1.5, { r: 0.08, matOpts: { metalness: 0.7 } });
  box(scene, 0.35, 4.8, 2.8, 0xff9cc0, 12.4, 5.2, 0.4, { r: 0.15 }); box(scene, 0.35, 3.6, 2.4, 0x6ac8ff, 12.4, 5.8, 3.2, { r: 0.15 });
  K.rug(scene, TUB[0] + 1, TUB[1] + 5.6, 6, 2.4, 0x6ac8ff);
  { box(scene, 1.6, 1.8, 1.6, 0xd98a4e, -11.2, 0.9, 6, { r: 0.2 }); K.bush(scene, -11.2, 6, 0.5, 0x4fae45, [0x4fae45]); }
  { const cg = new THREE.Group(); cg.position.set(-2.6, 11.2, -9.55); scene.add(cg);
    const face = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.35, 0.2, 40), mat(0xffffff)); face.rotation.x = Math.PI / 2; cg.add(face);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(1.38, 0.14, 10, 40), mat(0xff5a3a)); cg.add(rim);
    for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; box(cg, 0.1, 0.26, 0.05, 0x2a2a2a, Math.sin(a) * 1.08, Math.cos(a) * 1.08, 0.12, { r: 0.02 }).rotation.z = -a; }
    const hp = new THREE.Group(), mp = new THREE.Group(); hp.position.z = 0.16; mp.position.z = 0.2; cg.add(hp); cg.add(mp);
    box(hp, 0.14, 0.7, 0.05, 0x2a2a2a, 0, 0.32, 0, { r: 0.03 }); box(mp, 0.1, 1.0, 0.05, 0x2a2a2a, 0, 0.47, 0, { r: 0.03 });
    S.clockAt = (hours) => { hp.rotation.z = -hours * Math.PI * 2; mp.rotation.z = -hours * 12 * Math.PI * 2; }; }
  // lights: the ceiling lamp and a fill from the door
  const lamp = new THREE.PointLight(0xfff0e0, 95, 50, 1.4); lamp.position.set(0, 12.6, -1); scene.add(lamp);
  const fill = new THREE.PointLight(0xffffff, 40, 60, 1.4); fill.position.set(-5, 8, 10); scene.add(fill);
  { const disc = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, 0.2, 28), new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff1d6, emissiveIntensity: 1.2 })); disc.position.set(0, 13.9, -1); scene.add(disc); }
}

// ---------- the giant hand ----------
// palm toward +z; fingers spread a little; the wrinkles fade in on every fingertip; x-ray shows nerves and vessels
function makeHand(scene, S) {
  const g = new THREE.Group(); g.position.set(HAND[0], 0, HAND[1]); scene.add(g);
  backdrop(g, 70, '#5ab8f5', '#d8f2ff');
  const floor = new THREE.Mesh(new THREE.CircleGeometry(60, 48), new THREE.MeshStandardMaterial({ color: 0xbfe6fa, roughness: 0.6 })); floor.rotation.x = -Math.PI / 2; g.add(floor);
  const key = new THREE.PointLight(0xfff4ea, 120, 120, 1.3); key.position.set(10, 20, 22); g.add(key);
  const rim = new THREE.PointLight(0xbfe0ff, 70, 120, 1.3); rim.position.set(-14, 22, -10); g.add(rim);
  const fillL = new THREE.PointLight(0xffe6d0, 40, 100, 1.3); fillL.position.set(-14, 8, 16); g.add(fillL);
  const skin = new THREE.MeshStandardMaterial({ color: 0xf3c9a6, roughness: 0.55, transparent: true, opacity: 1 });
  const wrinkMat = (op) => new THREE.MeshStandardMaterial({ color: 0xc0866a, roughness: 0.7, transparent: true, opacity: op, depthWrite: false });
  const hg = new THREE.Group(); g.add(hg);
  // forearm and palm
  const arm = new THREE.Mesh(new THREE.CylinderGeometry(2.0, 2.3, 7, 32), skin); arm.position.set(0, 3.5, 0); arm.castShadow = true; hg.add(arm);
  const palm = new THREE.Mesh(rbox(6.4, 6.0, 2.2, 0.9, 4), skin); palm.position.set(0, 9.2, 0); palm.castShadow = true; hg.add(palm);
  // fingers: [x, length, tilt]; the thumb comes out of the side
  const FING = [[-2.35, 3.9, 0.12], [-0.8, 4.7, 0.04], [0.8, 4.5, -0.04], [2.35, 3.6, -0.13]];
  const R = 0.74;
  const fingers = [];
  const mkFinger = (bx, by, len, tilt, rad) => {
    const fg = new THREE.Group(); fg.position.set(bx, by, 0); fg.rotation.z = tilt; hg.add(fg);
    const m = new THREE.Mesh(new THREE.CapsuleGeometry(rad, len, 10, 20), skin); m.position.y = len / 2; m.castShadow = true; fg.add(m);
    // knuckle creases (always there) and the bath wrinkles (fade in)
    for (const h of [len * 0.28, len * 0.62]) { const c = new THREE.Mesh(new THREE.TorusGeometry(rad * 1.0, 0.03, 4, 24, Math.PI * 0.7), wrinkMat(0.55)); c.position.y = h; c.rotation.set(Math.PI / 2, 0, Math.PI * 0.15 + Math.PI); c.rotation.order = 'YXZ'; fg.add(c); }
    const wr = [], wm = wrinkMat(0);
    const rr = rng(Math.round(bx * 10 + 50));
    for (let k = 0; k < 6; k++) {
      const h = len * 0.7 + k * (len * 0.3 + rad * 0.6) / 6;
      const rEff = h > len ? Math.sqrt(Math.max(0.01, rad * rad - (h - len) ** 2)) : rad;
      const pts = [];
      for (let j = 0; j <= 12; j++) { const a = -1.05 + 2.1 * j / 12; const wob = 0.09 * Math.sin(a * 3.4 + k * 1.7) + 0.04 * (rr() - 0.5); pts.push(new THREE.Vector3(Math.sin(a) * (rEff + 0.015), len / 2 + h - len / 2 + wob, Math.cos(a) * (rEff + 0.015))); }
      const t = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.032, 5, false), wm); fg.add(t); wr.push(t);
    }
    const f = { fg, m, len, rad, wm, tilt, bx, by };
    f.tip = () => { fg.updateMatrixWorld(true); return fg.localToWorld(new THREE.Vector3(0, len + rad * 0.4, rad * 0.3)); };
    fingers.push(f); return f;
  };
  FING.forEach(([x, l, t]) => mkFinger(x, 12.0, l, t, R));
  const thumb = mkFinger(-3.0, 7.6, 3.0, 0.95, 0.82);
  // the raisin and the sponge (for the comparisons)
  const raisin = new THREE.Group(); g.add(raisin);
  { const ge = new THREE.SphereGeometry(1, 48, 32); const p = ge.attributes.position, v = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const k = 1 + 0.12 * Math.sin(v.x * 9 + v.y * 4) * Math.cos(v.z * 7 - v.y * 3) + 0.07 * Math.sin(v.y * 15 + v.x * 3); v.multiplyScalar(k); v.y *= 0.8; p.setXYZ(i, v.x, v.y, v.z); }
    ge.computeVertexNormals();
    const m = new THREE.Mesh(ge, new THREE.MeshStandardMaterial({ color: 0x5a2a3a, roughness: 0.45 })); m.scale.set(1.3, 1.0, 1.0); m.castShadow = true; raisin.add(m); }
  raisin.position.set(3.0, 15.4, 3.4);
  const sponge = new THREE.Group(); g.add(sponge);
  { const holes = canvasTex(128, 128, (c, w, h) => { c.fillStyle = '#ffd34d'; c.fillRect(0, 0, w, h); const r = rng(5); for (let i = 0; i < 40; i++) { c.fillStyle = 'rgba(190,130,20,0.75)'; c.beginPath(); c.arc(r() * w, r() * h, 2 + r() * 6, 0, 7); c.fill(); } });
    const m = new THREE.Mesh(rbox(3.4, 2.0, 2.2, 0.3), new THREE.MeshStandardMaterial({ map: holes, roughness: 0.9 })); m.position.y = 1.0; m.castShadow = true; sponge.add(m);
    const dish = new THREE.Mesh(new THREE.CylinderGeometry(3.0, 2.6, 0.7, 32), mat(0x6ac8ff, { roughness: 0.3 })); dish.position.y = -0.25; sponge.add(dish);
    const wt = new THREE.Mesh(new THREE.CircleGeometry(2.8, 32), new THREE.MeshStandardMaterial({ color: 0x9fdcff, roughness: 0.05, transparent: true, opacity: 0.8 })); wt.rotation.x = -Math.PI / 2; wt.position.y = 0.12; sponge.add(wt);
    sponge.userData.m = m; }
  sponge.position.set(-7.2, 0.6, 3.2);
  // drops of water on the skin
  const drops = [];
  { const dm = new THREE.MeshStandardMaterial({ color: 0xdff6ff, roughness: 0.02, metalness: 0.2, transparent: true, opacity: 0.7 });
    const r = rng(9);
    for (let i = 0; i < 26; i++) { const d = new THREE.Mesh(geo('drop', () => new THREE.SphereGeometry(0.13, 10, 8)), dm); const f = fingers[i % 5];
      d.position.set((r() - 0.5) * 0.9, f.len * (0.2 + r() * 0.8), f.rad * 0.95); d.scale.set(1, 1.2, 0.6); f.fg.add(d); drops.push(d); }
    for (let i = 0; i < 10; i++) { const d = new THREE.Mesh(geo('drop', () => new THREE.SphereGeometry(0.13, 10, 8)), dm); d.position.set((r() - 0.5) * 5, 7.5 + r() * 3.4, 1.12); d.scale.set(1.2, 1.4, 0.6); hg.add(d); drops.push(d); } }
  // the x-ray insides: a nerve (yellow) and two vessels (red beads) to every fingertip
  const insides = new THREE.Group(); hg.add(insides);
  const nerveMat = new THREE.MeshStandardMaterial({ color: 0xffd84a, emissive: new THREE.Color(0xffb400), emissiveIntensity: 0.7, roughness: 0.4 });
  const vesMat = new THREE.MeshStandardMaterial({ color: 0xe0303a, emissive: new THREE.Color(0x8a0a14), emissiveIntensity: 0.5, roughness: 0.35 });
  const nerves = [], vessels = [];
  const toHand = (f, y, x = 0) => { f.fg.updateMatrixWorld(true); hg.updateMatrixWorld(true); const v = f.fg.localToWorld(new THREE.Vector3(x, y, 0.1)); return hg.worldToLocal(v); };
  g.updateMatrixWorld(true);
  fingers.forEach((f, i) => {
    const pts = [new THREE.Vector3(f.bx * 0.25, 1.0, 0.2), new THREE.Vector3(f.bx * 0.55, 7.5, 0.2), toHand(f, 0), toHand(f, f.len * 0.5), toHand(f, f.len + f.rad * 0.4)];
    const cv = new THREE.CatmullRomCurve3(pts);
    const parts = i === 1 ? [[0, 0.5], [0.56, 1]] : [[0, 1]];
    const meshes = parts.map(([a, b]) => { const sub = new THREE.CatmullRomCurve3(Array.from({ length: 12 }, (_, k) => cv.getPointAt(a + (b - a) * k / 11)));
      const m = new THREE.Mesh(new THREE.TubeGeometry(sub, 60, 0.13, 8, false), nerveMat); insides.add(m); return m; });
    let bridge = null;
    if (i === 1) { const sub = new THREE.CatmullRomCurve3([cv.getPointAt(0.49), cv.getPointAt(0.53), cv.getPointAt(0.57)]); bridge = new THREE.Mesh(new THREE.TubeGeometry(sub, 8, 0.13, 8, false), nerveMat); insides.add(bridge); }
    nerves.push({ cv, bridge, gap: i === 1 ? 0.53 : null });
    for (const off of [-0.32, 0.32]) {
      const vp = [new THREE.Vector3(f.bx * 0.25 + off, 0.5, -0.1), new THREE.Vector3(f.bx * 0.55 + off, 7.5, -0.1), toHand(f, 0, off), toHand(f, f.len * 0.5, off * 0.8), toHand(f, f.len + f.rad * 0.2, 0)];
      const vc = new THREE.CatmullRomCurve3(vp); const NB = 70;
      const im = new THREE.InstancedMesh(geo('vesB', () => new THREE.SphereGeometry(1, 10, 8)), vesMat, NB); im.frustumCulled = false; insides.add(im);
      vessels.push({ vc, im, NB });
    }
  });
  const pulses = Array.from({ length: 10 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowSprite(), color: 0xfff2a0, transparent: true, opacity: 0, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending })); s.renderOrder = 14; s.scale.setScalar(1.3); insides.add(s); return s; });
  const xMark = new THREE.Sprite(new THREE.SpriteMaterial({ map: canvasTex(128, 128, (c, w, h) => { c.strokeStyle = '#ff2a2a'; c.lineWidth = 22; c.lineCap = 'round'; c.beginPath(); c.moveTo(24, 24); c.lineTo(104, 104); c.moveTo(104, 24); c.lineTo(24, 104); c.stroke(); }), transparent: true, depthTest: false }));
  xMark.renderOrder = 15; xMark.scale.setScalar(1.2); insides.add(xMark);
  const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), Sc = new THREE.Vector3();
  const H = { g, fingers, thumb, raisin, sponge, hg };
  // wrinkle: 0..1 (or per finger [i]: wr(i)); xray 0..1; signal 0..1 (pulses running down the nerves); squeeze 0..1 vessels
  // narrow; cut: the index finger's nerve is cut (it stays smooth, and the signal stops at the X)
  H.set = (T, { wrinkle = 0, xray = 0, signal = 0, squeeze = 0, cut = false, raisin: rs = 0, sponge: sp = 0, swell = 0, drops: dr = 1, wave = 0, turn = 0 } = {}) => {
    g.visible = true; S.inside(true);
    hg.rotation.set(0, turn + Math.sin(T * 0.6) * 0.04, Math.sin(T * 0.8) * 0.015 + wave * Math.sin(T * 7) * 0.08);
    fingers.forEach((f, i) => {
      const w = typeof wrinkle === 'function' ? wrinkle(i) : (cut && i === 1 ? 0 : wrinkle);
      f.wm.opacity = clamp(w) * 0.85;
      f.m.scale.set(1 - 0.05 * w, 1, 1 - 0.05 * w);
    });
    skin.opacity = lerp(1, 0.32, xray); skin.depthWrite = xray < 0.5; skin.needsUpdate = true;
    insides.visible = xray > 0.02;
    nerveMat.emissiveIntensity = 0.7 + 0.3 * signal * (0.5 + 0.5 * Math.sin(T * 9));
    vessels.forEach(({ vc, im, NB }) => {
      for (let k = 0; k < NB; k++) { const u = k / (NB - 1); vc.getPointAt(u, V); const rr = lerp(0.26, 0.14, u) * (1 - 0.5 * squeeze) * (1 + 0.04 * Math.sin(T * 6 - u * 20)); Sc.setScalar(rr); M4.compose(V, Q, Sc); im.setMatrixAt(k, M4); }
      im.instanceMatrix.needsUpdate = true;
    });
    nerves.forEach((n, i) => { if (n.bridge) n.bridge.visible = !cut; });
    pulses.forEach((p, k) => {
      const n = nerves[k % 5]; let u = ((T * 0.55 + k * 0.37) % 1);
      const stop = cut && (k % 5) === 1 && u > n.gap - 0.02;
      p.material.opacity = signal * xray * (stop ? 0 : 1) * Math.sin(Math.PI * u);
      n.cv.getPointAt(Math.min(u, 1), V); p.position.copy(V);
    });
    xMark.visible = cut && xray > 0.1; if (cut) { nerves[1].cv.getPointAt(nerves[1].gap, V); xMark.position.copy(V); xMark.position.z += 0.4; }
    raisin.visible = rs > 0.01; raisin.scale.setScalar(Math.max(0.001, rs) * 1.25); raisin.rotation.set(0.3, T * 0.5, 0.2); raisin.position.y = 15.4 + Math.sin(T * 1.6) * 0.12;
    sponge.visible = sp > 0.01; sponge.scale.setScalar(Math.max(0.001, sp)); sponge.userData.m.scale.set(1 + 0.25 * swell, 1 + 0.45 * swell, 1 + 0.25 * swell); sponge.userData.m.position.y = 1.0 * (1 + 0.45 * swell);
    drops.forEach((d) => { d.visible = dr > 0.5; });
  };
  H.tipWorld = (i) => fingers[i].tip();
  H.reset = () => { g.visible = false; };
  S.giant = H;
}

// ---------- a fingertip cut open ----------
// a block of fingertip seen from the cut face (+z): skin on top, pink dermis, yellow pulp; a blood vessel along it with
// blood cells and little branches up into the dermis; a nerve below with pulses. squeeze narrows the vessel, the pulp
// shrinks, and the skin on top crinkles into grooves that run back along z.
function makeCut(scene, S) {
  const g = new THREE.Group(); g.position.set(CUT[0], 0, CUT[1]); scene.add(g);
  backdrop(g, 60, '#2a4a7a', '#8ac8f0');
  const key = new THREE.PointLight(0xfff4ea, 110, 100, 1.3); key.position.set(6, 18, 20); g.add(key);
  const rim = new THREE.PointLight(0xffc0d0, 60, 100, 1.3); rim.position.set(-16, 14, -8); g.add(rim);
  const fl = new THREE.PointLight(0xffffff, 30, 80, 1.3); fl.position.set(-10, 4, 18); g.add(fl);
  const W = 26, Dz = 10, NX = 208;
  const prof = { shrink: 0, crinkle: 0 };
  const yTop = (x) => 7.0 - 0.7 * prof.shrink + prof.crinkle * (0.34 * Math.sin(x * 2.1 + 0.3 * Math.sin(x * 0.6)) + 0.1 * Math.sin(x * 5.3 + 1)) * (1 - Math.pow(Math.abs(x) / (W / 2), 6));
  const yDerm = (x) => yTop(x) - 1.6 + 0.35 * prof.crinkle * Math.sin(x * 2.1 + 0.3 * Math.sin(x * 0.6));
  // the top surface: grooves run along z
  const topG = new THREE.PlaneGeometry(W, Dz, NX, 6); topG.rotateX(-Math.PI / 2);
  const poreTex = canvasTex(256, 128, (c, w, h) => { c.fillStyle = '#f3c9a6'; c.fillRect(0, 0, w, h); const r = rng(3); for (let i = 0; i < 300; i++) { c.fillStyle = r() < 0.5 ? 'rgba(255,255,255,0.12)' : 'rgba(150,90,60,0.12)'; c.beginPath(); c.arc(r() * w, r() * h, 1 + r() * 3, 0, 7); c.fill(); } }, { repeat: [4, 2] });
  const top = new THREE.Mesh(topG, new THREE.MeshStandardMaterial({ map: poreTex, roughness: 0.5 })); top.castShadow = true; top.receiveShadow = true; g.add(top);
  const tp = topG.attributes.position;
  // the cut face: three bands (epidermis, dermis, pulp), rebuilt from the profile every frame
  const band = (color, tex = null) => { const ge = new THREE.BufferGeometry(); ge.setAttribute('position', new THREE.BufferAttribute(new Float32Array((NX + 1) * 2 * 3), 3));
    const uv = new Float32Array((NX + 1) * 2 * 2); for (let i = 0; i <= NX; i++) { uv[i * 4] = i / NX; uv[i * 4 + 1] = 0; uv[i * 4 + 2] = i / NX; uv[i * 4 + 3] = 1; } ge.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    const idx = []; for (let i = 0; i < NX; i++) { const a = i * 2, b = a + 1, c = a + 2, d = a + 3; idx.push(a, c, b, b, c, d); } ge.setIndex(idx);
    const m = new THREE.Mesh(ge, new THREE.MeshStandardMaterial({ color, map: tex, roughness: 0.55, side: THREE.DoubleSide })); m.position.z = Dz / 2; g.add(m); return ge; };
  const fatTex = canvasTex(512, 128, (c, w, h) => { c.fillStyle = '#f6d38a'; c.fillRect(0, 0, w, h); const r = rng(8); for (let i = 0; i < 140; i++) { c.strokeStyle = 'rgba(210,150,60,0.55)'; c.lineWidth = 2; c.fillStyle = 'rgba(255,236,170,0.8)'; c.beginPath(); c.arc(r() * w, r() * h, 6 + r() * 12, 0, 7); c.fill(); c.stroke(); } });
  const dermTex = canvasTex(512, 64, (c, w, h) => { c.fillStyle = '#f29aa0'; c.fillRect(0, 0, w, h); const r = rng(4); c.strokeStyle = 'rgba(220,90,110,0.5)'; c.lineWidth = 2; for (let i = 0; i < 60; i++) { c.beginPath(); let x = r() * w, y = r() * h; c.moveTo(x, y); for (let k = 0; k < 4; k++) { x += (r() - 0.5) * 30; y += (r() - 0.5) * 16; c.lineTo(x, y); } c.stroke(); } });
  const epi = band(0xf3c9a6), derm = band(0xffffff, dermTex), pulp = band(0xffffff, fatTex);
  const setBand = (ge, f0, f1) => { const a = ge.attributes.position; for (let i = 0; i <= NX; i++) { const x = -W / 2 + W * i / NX; a.setXYZ(i * 2, x, f0(x), 0); a.setXYZ(i * 2 + 1, x, f1(x), 0); } a.needsUpdate = true; ge.computeVertexNormals(); ge.computeBoundingSphere(); };
  // the bottom and the ends of the block
  box(g, W, 0.4, Dz, 0xe8b88a, 0, 0.2, 0, { r: 0.05 });
  // the blood vessel (a half-tube along x on the cut face) with branches up into the dermis, and the blood cells
  const VY = 3.6;
  const vesMat = new THREE.MeshStandardMaterial({ color: 0xff6a74, emissive: new THREE.Color(0x8a1020), emissiveIntensity: 0.35, roughness: 0.2, transparent: true, opacity: 0.5, depthWrite: false, side: THREE.DoubleSide });
  const ves = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, W - 0.4, 40, 1, true), vesMat); ves.rotation.z = Math.PI / 2;
  const vesG = new THREE.Group(); vesG.position.set(0, VY, Dz / 2); g.add(vesG); vesG.add(ves);
  const branches = [];
  for (const bx of [-9, -4.5, 0, 4.5, 9]) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.45, 1, 16, 1, true), vesMat); const bg = new THREE.Group(); bg.position.set(bx, 0, Dz / 2); g.add(bg); bg.add(b); branches.push({ bg, b, bx }); }
  const NC = 46, cells = new THREE.InstancedMesh(geo('rbc', () => { const ge = new THREE.CylinderGeometry(0.42, 0.42, 0.16, 18); ge.rotateX(Math.PI / 2); return ge; }), new THREE.MeshStandardMaterial({ color: 0xff3a3a, emissive: new THREE.Color(0x8a0a10), emissiveIntensity: 0.3, roughness: 0.35 }), NC);
  cells.frustumCulled = false; g.add(cells);
  const r = rng(31), cb = Array.from({ length: NC }, () => [r(), r(), r()]);
  // the nerve (a yellow half-tube lower down) with pulses
  const nerveMat = new THREE.MeshStandardMaterial({ color: 0xffd84a, emissive: new THREE.Color(0xffb400), emissiveIntensity: 0.6, roughness: 0.4 });
  const nerve = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, W - 0.4, 24, 1, false), nerveMat); nerve.rotation.z = Math.PI / 2; nerve.position.set(0, 1.6, Dz / 2); g.add(nerve);
  const pulses = Array.from({ length: 4 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowSprite(), color: 0xfff2a0, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })); s.scale.setScalar(1.8); g.add(s); return s; });
  const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), Sc = new THREE.Vector3(1, 1, 1);
  const C = { g, W, Dz, yTop, VY };
  // squeeze 0..1: vessels narrow; shrink/crinkle follow; signal 0..1: pulses along the nerve; flow: blood speed
  C.set = (T, { squeeze = 0, shrink = null, crinkle = null, signal = 0, flow = 1 } = {}) => {
    g.visible = true; S.inside(true);
    prof.shrink = shrink ?? squeeze; prof.crinkle = crinkle ?? squeeze;
    for (let i = 0; i < tp.count; i++) { tp.setY(i, yTop(tp.getX(i))); } tp.needsUpdate = true; topG.computeVertexNormals();
    setBand(epi, yDerm, yTop); setBand(derm, (x) => yDerm(x) - 1.3 + 0.2 * prof.crinkle * Math.sin(x * 2.1), yDerm);
    setBand(pulp, () => 0.4, (x) => yDerm(x) - 1.3 + 0.2 * prof.crinkle * Math.sin(x * 2.1));
    const s = 1 - 0.5 * squeeze;
    ves.scale.set(1.0 * s, 1, 1.0 * s);
    branches.forEach(({ bg, b, bx }) => { const y0 = VY + 1.0 * s, y1 = yDerm(bx) - 0.9; b.scale.set(s, Math.max(0.1, y1 - y0), s); bg.position.y = (y0 + y1) / 2; });
    cb.forEach(([a, b, c], i) => { const x = -W / 2 + 0.6 + (((a * W + T * (2.6 - 1.4 * squeeze) * flow * (0.8 + c * 0.4)) % (W - 1.2)) + (W - 1.2)) % (W - 1.2);
      V.set(x, VY + (b - 0.5) * 1.1 * s, Dz / 2 + (c - 0.3) * 0.9 * s); Q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), T * 2 + i); Sc.setScalar(0.5 * (0.6 + 0.4 * s)); M4.compose(V, Q, Sc); cells.setMatrixAt(i, M4); });
    cells.instanceMatrix.needsUpdate = true;
    pulses.forEach((p, k) => { const u = (T * 0.5 + k / 4) % 1; p.position.set(-W / 2 + u * W, 1.6, Dz / 2 + 0.5); p.material.opacity = signal * Math.sin(Math.PI * u); });
    nerveMat.emissiveIntensity = 0.6 + 0.4 * signal * (0.5 + 0.5 * Math.sin(T * 10));
  };
  C.reset = () => { g.visible = false; };
  S.cut = C;
}

// ---------- a tire on a wet road ----------
function makeRoad(scene, S) {
  const g = new THREE.Group(); g.position.set(ROAD[0], 0, ROAD[1]); scene.add(g);
  backdrop(g, 90, '#7a8aa8', '#c8d4e4');
  const key = new THREE.PointLight(0xffffff, 220, 140, 1.3); key.position.set(12, 18, 16); g.add(key); const k2 = new THREE.PointLight(0xffffff, 120, 140, 1.3); k2.position.set(14, 8, 30); g.add(k2);
  const rim = new THREE.PointLight(0xbfd8ff, 70, 120, 1.3); rim.position.set(-14, 12, -14); g.add(rim);
  const road = new THREE.Mesh(new THREE.PlaneGeometry(40, 80), new THREE.MeshStandardMaterial({ map: K.asphaltTex(), color: 0x6a7080, roughness: 0.22, metalness: 0.25 })); road.rotation.x = -Math.PI / 2; road.receiveShadow = true; g.add(road);
  const wet = new THREE.Mesh(new THREE.PlaneGeometry(40, 80), new THREE.MeshStandardMaterial({ color: 0x9fc8e8, roughness: 0.03, metalness: 0.4, transparent: true, opacity: 0.35 })); wet.rotation.x = -Math.PI / 2; wet.position.y = 0.04; g.add(wet);
  for (const x of [-8, 8]) box(g, 0.5, 0.05, 80, 0xffffff, x, 0.06, 0, { r: 0.02, cast: false });
  for (let k = -8; k < 8; k++) box(g, 0.4, 0.05, 2.6, 0xffd34d, 0, 0.06, k * 5, { r: 0.02, cast: false });
  // the tire: rubber with tread blocks and zig-zag grooves, a shiny rim
  const tire = new THREE.Group(); g.add(tire);
  const spin = new THREE.Group(); tire.add(spin);
  const RT = 3.2, WT = 2.8;
  const rub = new THREE.Mesh(new THREE.CylinderGeometry(RT - 0.25, RT - 0.25, WT, 64), mat(0x26262a, { roughness: 0.8 })); rub.rotation.z = Math.PI / 2; rub.castShadow = true; spin.add(rub);
  for (const sx of [-1, 1]) { const sw = new THREE.Mesh(new THREE.TorusGeometry(RT - 0.45, 0.32, 12, 64), mat(0x2e2e32, { roughness: 0.8 })); sw.rotation.y = Math.PI / 2; sw.position.x = sx * WT / 2; spin.add(sw); }
  const NT = 36;
  for (let k = 0; k < NT; k++) { const a = k / NT * Math.PI * 2;
    for (const [bx, off] of [[-0.75, 0], [0.75, 0.5]]) { const aa = a + off * Math.PI * 2 / NT; const b = box(spin, 1.05, 0.34, 0.42, 0x303034, bx, Math.cos(aa) * (RT - 0.06), Math.sin(aa) * (RT - 0.06), { r: 0.06 }); b.rotation.set(aa, bx < 0 ? 0.35 : -0.35, 0); } }
  const rimM = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 1.8, WT + 0.1, 40), mat(0xd0d6dc, { metalness: 0.8, roughness: 0.25 })); rimM.rotation.z = Math.PI / 2; spin.add(rimM);
  for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2; const sp = box(spin, WT + 0.2, 0.4, 1.2, 0xa8b0b8, 0, Math.cos(a) * 1.0, Math.sin(a) * 1.0, { r: 0.1, matOpts: { metalness: 0.8, roughness: 0.3 } }); sp.rotation.x = a; }
  // the spray: water squeezed out of the grooves, flying out sideways and back
  const NS = 140, spray = new THREE.InstancedMesh(geo('spray', () => new THREE.SphereGeometry(0.12, 8, 6)), new THREE.MeshStandardMaterial({ color: 0xdff4ff, roughness: 0.05, transparent: true, opacity: 0.8 }), NS);
  spray.frustumCulled = false; g.add(spray);
  const r = rng(17), sb = Array.from({ length: NS }, () => [r(), r(), r(), r()]);
  const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), Sc = new THREE.Vector3();
  const Rd = { g, tire, RT };
  // z: where the tire is (it rolls toward +z); amount: how much spray
  Rd.set = (T, { z = 0, amount = 1, speed = 6 } = {}) => {
    g.visible = true; S.inside(true);
    tire.position.set(0, RT, z); spin.rotation.x = z / RT;
    sb.forEach(([a, b, c, d], i) => { const f = (a + T * (1.4 + d)) % 1; const side = b < 0.5 ? -1 : 1;
      V.set(side * (WT / 2 + f * (2.5 + c * 3)), 0.1 + Math.sin(f * Math.PI) * (0.8 + d * 1.6), z - 0.6 - f * (1.5 + c * 2.5)); Sc.setScalar(amount * (1 - f) * (0.7 + c));
      M4.compose(V, Q, Sc); spray.setMatrixAt(i, M4); });
    spray.instanceMatrix.needsUpdate = true;
  };
  Rd.reset = () => { g.visible = false; };
  S.road = Rd;
}

// ---------- the marble lab ----------
function makeLab(scene, S) {
  const [lx, lz] = LABR;
  K.room(scene, lx, lz, { W: 30, D: 22, H: 15, wall: 0xf2efe4, floor: 'wood', window: true, wallpaper: '#f2efe4' });
  const lamp = new THREE.PointLight(0xfff0e0, 150, 50, 1.4); lamp.position.set(lx, 12.6, lz + 1); scene.add(lamp);
  const fill = new THREE.PointLight(0xffffff, 70, 60, 1.4); fill.position.set(lx - 6, 8, lz + 10); scene.add(fill);
  // the whiteboard
  const wb = new THREE.Mesh(new THREE.PlaneGeometry(11, 4.2), new THREE.MeshStandardMaterial({ map: signTex('THE MARBLE TEST', '#ffffff', '#3a5ad9', 1024, 390, 92), roughness: 0.4 }));
  wb.position.set(lx - 5, 8.6, lz - 10.6); scene.add(wb); box(scene, 11.5, 4.7, 0.2, 0x9aa0a8, lx - 5, 8.6, lz - 10.75, { r: 0.05 });
  // the long table with a cloth, the bowls and the two signs
  const TY = 2.4;
  K.table(scene, lx, lz - 1, { W: 16, D: 5, H: TY - 0.3, color: 0x9a6a43 });
  box(scene, 16.4, 0.12, 5.4, 0xffffff, lx, TY - 0.05, lz - 1, { r: 0.04 });
  const bowls = [];
  const bowl = (x, water) => { const b = new THREE.Group(); b.position.set(lx + x, TY, lz - 2.55); scene.add(b);
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.6, 0.7, 28, 1, true), new THREE.MeshStandardMaterial({ color: 0xdff4ff, roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.45, side: THREE.DoubleSide })); m.position.y = 0.35; b.add(m);
    const bt = new THREE.Mesh(new THREE.CircleGeometry(0.6, 28), mat(0xdff4ff, { transparent: true, opacity: 0.5 })); bt.rotation.x = -Math.PI / 2; bt.position.y = 0.02; b.add(bt);
    if (water) { const w = new THREE.Mesh(new THREE.CircleGeometry(0.78, 28), new THREE.MeshStandardMaterial({ color: 0x8fd8ff, roughness: 0.04, transparent: true, opacity: 0.75 })); w.rotation.x = -Math.PI / 2; w.position.y = 0.5; b.add(w); }
    bowls.push(b); return b; };
  const B = { wA: bowl(-3.65, true), wB: bowl(-1.55, false), sA: bowl(1.55, true), sB: bowl(3.65, false) };
  for (const [x, t, c] of [[-1.55, 'WRINKLY', '#4fae45'], [1.55, 'SMOOTH', '#e0453a']]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.78), new THREE.MeshStandardMaterial({ map: signTex(t, c, '#ffffff', 512, 150, 78), roughness: 0.5 })); p.position.set(lx + x, TY - 0.8, lz + 1.75); scene.add(p); }
  // marbles: 10 per kid; each sits in a bowl or rides in a hand
  const marbleCols = [0xff5a5a, 0x4ab0ff, 0xffd34d, 0x4fae45, 0x9a5aff, 0xff8a3d, 0xff6ea8, 0x2fd0c0, 0xffffff, 0x3a5ad9];
  const marbles = { w: [], s: [] };
  for (const side of ['w', 's']) for (let k = 0; k < 10; k++) { const m = new THREE.Mesh(geo('marble', () => new THREE.SphereGeometry(0.2, 14, 10)), new THREE.MeshStandardMaterial({ color: marbleCols[k], roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.92 })); m.castShadow = true; scene.add(m); marbles[side].push(m); }
  const spot = (b, k) => { const a = k * 2.4, rr = 0.15 + (k % 3) * 0.16; return new THREE.Vector3(b.position.x + Math.cos(a) * rr, b.position.y + 0.22 + Math.floor(k / 5) * 0.18, b.position.z + Math.sin(a) * rr); };
  const Lb = { B, marbles, TY, lx, lz };
  // place: for one side, n marbles moved so far (fractional: the one in flight is in the hand at hand pos)
  Lb.place = (side, n, handPos = null, dropping = 0) => {
    const [A, Bb] = side === 'w' ? [B.wA, B.wB] : [B.sA, B.sB];
    const whole = Math.floor(n), frac = n - whole;
    marbles[side].forEach((m, k) => { m.visible = true;
      if (k < whole) m.position.copy(spot(Bb, k));
      else if (k === whole && frac > 0 && handPos) { m.position.copy(handPos); if (dropping > 0) m.position.y -= dropping * 2.2; }
      else m.position.copy(spot(A, k)); });
  };
  Lb.reset = () => { for (const s of ['w', 's']) marbles[s].forEach((m) => { m.visible = true; }); Lb.place('w', 0); Lb.place('s', 0); };
  Lb.reset();
  S.lab = Lb;
}
