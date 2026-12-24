// Sets for "Town Legends #10: The Lantern Sled" (a New Year's Eve legend: the race down Pine Hill).
// Pine Hill: a long snowy sled run going east (+x) from the start gate at the top (x 4, y 36) to the finish line at the
// bottom (x 160), with snow berms, rope fences on posts strung with fairy lights, the old pine halfway down, the big bump
// near the bottom, a crowd lining both sides, a big LED clock by the finish (11:59:45 to 12:00:00, then HAPPY NEW YEAR),
// the little town beyond it and its fireworks. Ava's red sled; the lantern sled (an old wooden toboggan with a lantern on
// a pole); the rider's scarf (it can be pulled down); wax, worn-out mittens. Moods: a snowy day (training) and the night.
import * as THREE from 'three';
import { box, mat, geo, canvasTex, rng, clamp, lerp, smooth, glowSprite } from '/src/lib.js';
import { Character } from '/src/char.js';
import * as K from '/src/kit.js';

export const H0 = 36, TOP = 4, FIN = 160, BUMP = 129;
// the run's height profile (x along the run) and the ground anywhere (berms either side of the run)
export const prof = (x) => {
  const u = clamp((x - TOP) / (FIN + 6 - TOP));
  const base = H0 * (1 - (u * u * (3 - 2 * u)));
  const bump = 2.3 * smooth(117, BUMP, x) * (1 - smooth(BUMP, BUMP + 2.6, x));
  return base + bump;
};
export const GY = (x, z) => {
  const az = Math.abs(z);
  const berm = az > 7 ? Math.min(2.2, (az - 7) * 0.55) : 0;
  const far = az > 34 ? (az - 34) * 0.35 : 0;
  const top = x < TOP ? H0 + berm : prof(x) + berm;
  return top + far;
};
export const slopeAt = (x) => (prof(x + 0.4) - prof(x - 0.4)) / 0.8;
export const PINE = [62, -12.5];
export const CLOCK = [173, -17];
export const LANE = { ava: 2.2, lan: -2.2 };   // the two lanes (z)

const LOOK = {
  ava: { roblox: true, skin: 0xf0c09a, hair: 0x3a2416, hairStyle: 'pigtails', shirt: 0xff6f91, jacket: 0x3ab0ff, pants: 0x34405e, jeans: true,
    sneakers: 0xffffff, sole: 0x2a2a2a, hat: 'beanie', hatColor: 0xffd34d, scale: 0.76 },
  rose: { roblox: true, skin: 0xf0c8a8, hair: 0xe0e0e6, hairStyle: 'bun', glasses: true, shirt: 0xf4efe2, jacket: 0x2f5d3a, pants: 0x2e2e38,
    shoes: 0x3a2418, hat: 'beanie', hatColor: 0x9a2030, scale: 0.9 },
  kid: { roblox: true, skin: 0x9c6a45, hair: 0x1f1a18, hairStyle: 'short', shirt: 0x3ecf8e, jacket: 0xff8a3d, pants: 0x34405e, sneakers: 0x3a7bd5,
    sole: 0xffffff, hat: 'beanie', hatColor: 0x3a7bd5, scale: 0.64 },
  man: { roblox: true, skin: 0xc68a5e, hair: 0x2a1c14, hairStyle: 'short', shirt: 0xf4efe2, jacket: 0x2f5d8a, pants: 0x2e2e38, hat: 'beanie', hatColor: 0xffd34d, shoes: 0x1e1e22, scale: 1.0 },
  woman: { roblox: true, skin: 0xf3c9a2, hair: 0x7a3e1e, hairStyle: 'long', shirt: 0xf4efe2, jacket: 0xd94a3d, pants: 0x3a2f45, shoes: 0x2a1c14, scale: 0.96 },
  girl: { roblox: true, skin: 0x9c6a45, hair: 0x1f1a18, hairStyle: 'pigtails', shirt: 0xff6f91, jacket: 0xb68cf0, pants: 0x34405e, sneakers: 0xffd34d, scale: 0.7 },
  boy: { roblox: true, skin: 0xe8b894, hair: 0x5a3a24, hairStyle: 'messy', shirt: 0xffd34d, jacket: 0x3ecf8e, pants: 0x34405e, jeans: true, sneakers: 0x3a7bd5, sole: 0xffffff,
    hat: 'beanie', hatColor: 0xd9303d, scale: 0.72 },
};

const snowTex = () => canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#f4f8ff'; g.fillRect(0, 0, w, h);
  const r = rng(5);
  for (let i = 0; i < 900; i++) { g.fillStyle = r() < 0.5 ? 'rgba(170,190,225,0.18)' : 'rgba(255,255,255,0.7)'; g.fillRect(r() * w, r() * h, 1 + r() * 2, 1 + r() * 2); }
}, { repeat: [60, 24] });
const skyTex = (top, mid, bot) => canvasTex(16, 512, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, top); gr.addColorStop(0.55, mid); gr.addColorStop(1, bot);
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
});
const ledTex = (text, color = '#ff4a3a', size = 150) => canvasTex(768, 300, (g, w, h) => {
  g.fillStyle = '#0c0e16'; g.fillRect(0, 0, w, h);
  let px = size * 1.5; g.font = `900 ${px}px "DejaVu Sans Mono", monospace`;
  const tw = g.measureText(text).width; if (tw > w * 0.9) { px = Math.floor(px * w * 0.9 / tw); g.font = `900 ${px}px "DejaVu Sans Mono", monospace`; }
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.shadowColor = color; g.shadowBlur = 24; g.fillStyle = color; g.fillText(text, w / 2, h / 2 + 6);
  g.shadowBlur = 0; g.fillStyle = 'rgba(0,0,0,0.35)'; for (let y = 0; y < h; y += 6) g.fillRect(0, y, w, 2);
});
const bannerTex = (text, bg, fg) => canvasTex(1024, 160, (g, w, h) => {
  g.fillStyle = bg; g.fillRect(0, 0, w, h);
  for (let x = 0; x < w; x += 64) { g.fillStyle = ((x / 64) % 2) ? '#111' : '#f4f4f4'; g.fillRect(x, 0, 64, 18); g.fillStyle = ((x / 64) % 2) ? '#f4f4f4' : '#111'; g.fillRect(x, h - 18, 64, 18); }
  g.font = '900 96px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = fg; g.fillText(text, w / 2, h / 2 + 4);
});
const knitTex = (c1, c2) => canvasTex(128, 128, (g, w, h) => {
  g.fillStyle = c1; g.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y += 16) { g.fillStyle = (y / 16) % 3 === 1 ? c2 : 'rgba(0,0,0,0.08)'; g.fillRect(0, y, w, (y / 16) % 3 === 1 ? 10 : 2); }
  for (let x = 0; x < w; x += 8) { g.fillStyle = 'rgba(255,255,255,0.08)'; g.fillRect(x, 0, 3, h); }
}, { repeat: [2, 1] });

function snowyPine(p, x, z, s = 1) {
  const g = new THREE.Group(); g.position.set(x, GY(x, z), z); g.scale.setScalar(s); p.add(g);
  box(g, 1.1, 4.5, 1.1, 0x5a3a24, 0, 2.25, 0, { r: 0.1 });
  [[7, 5.2, 4], [5.6, 4.4, 7.8], [4.2, 3.4, 11.2], [2.9, 2.4, 14]].forEach(([r0, hh, y], i) => {
    const m = new THREE.Mesh(geo('l10pc' + i, () => new THREE.ConeGeometry(r0 * 0.75, hh * 1.25, 8)), mat([0x2f6b3a, 0x377a43, 0x2c5f35][i % 3], { roughness: 0.9, flatShading: true }));
    m.position.y = y; m.castShadow = true; g.add(m);
    const sn = new THREE.Mesh(geo('l10ps' + i, () => new THREE.ConeGeometry(r0 * 0.62, hh * 0.62, 8)), mat(0xf6f9ff, { roughness: 0.85, flatShading: true }));
    sn.position.y = y + hh * 0.36; g.add(sn);
  });
  return g;
}
// Ava's red plastic sled (front = +x), with a rope
function redSled(p) {
  const g = new THREE.Group(); p.add(g);
  box(g, 3.0, 0.3, 1.5, 0xe02a34, 0, 0.2, 0, { r: 0.12 });
  for (const z of [-0.72, 0.72]) box(g, 2.8, 0.36, 0.14, 0xc01f2a, -0.05, 0.42, z, { r: 0.06 });
  const lip = box(g, 0.5, 0.7, 1.5, 0xe02a34, 1.55, 0.5, 0, { r: 0.15 }); lip.rotation.z = 0.5;
  box(g, 0.1, 0.1, 1.2, 0xffd34d, 1.2, 0.62, 0, { r: 0.04 });
  return g;
}
// the lantern sled: an old wooden toboggan with a curled front and a lantern on a pole at the back
function lanternSled(p) {
  const g = new THREE.Group(); p.add(g);
  const wd = 0x8a5a2a;
  for (let k = 0; k < 7; k++) box(g, 3.6, 0.14, 0.24, wd, 0, 0.2, -0.75 + k * 0.25, { r: 0.04 });
  for (const x of [-1.3, 0, 1.3]) box(g, 0.2, 0.12, 1.9, 0x6b4220, x, 0.32, 0, { r: 0.04 });
  for (let k = 0; k < 4; k++) { const c = box(g, 0.3, 0.16, 1.8, wd, 1.85 + Math.sin(k * 0.5) * 0.35, 0.3 + k * 0.32, 0, { r: 0.06 }); c.rotation.z = 0.5 + k * 0.45; }
  for (const z of [-0.95, 0.95]) box(g, 3.2, 0.12, 0.12, 0x9a7a4a, 0, 0.48, z, { r: 0.04 });
  const pole = box(g, 0.14, 3.4, 0.14, 0x3a2a1a, -1.6, 1.9, 0.7, { r: 0.04 });
  box(g, 0.8, 0.1, 0.1, 0x3a2a1a, -1.25, 3.5, 0.7, { r: 0.03 });
  const L = new THREE.Group(); L.position.set(-0.85, 3.0, 0.7); g.add(L);
  box(L, 0.62, 0.12, 0.62, 0x2a2a30, 0, 0.42, 0, { r: 0.04 }); box(L, 0.66, 0.1, 0.66, 0x2a2a30, 0, -0.42, 0, { r: 0.04 });
  for (const [x, z] of [[-0.27, -0.27], [0.27, -0.27], [-0.27, 0.27], [0.27, 0.27]]) box(L, 0.06, 0.8, 0.06, 0x2a2a30, x, 0, z, { r: 0.02 });
  const glassM = new THREE.MeshStandardMaterial({ color: 0xffd890, emissive: new THREE.Color(0xffb84a), emissiveIntensity: 1.6, transparent: true, opacity: 0.9 });
  const gl = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.7, 0.5), glassM); L.add(gl);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowSprite(), color: 0xffc060, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.9 }));
  halo.scale.set(3.2, 3.2, 1); L.add(halo);
  const light = new THREE.PointLight(0xffb060, 14, 16, 1.8); L.add(light);
  g.userData = { L, glassM, halo, light, pole };
  return g;
}

export function makeHill() {
  const scene = new THREE.Scene();
  const S = { scene, chars: {} };
  Object.assign(S, K.daylight(scene, { top: 0x9fb6d0, bottom: 0xe6eefa, fog: 0xdfe7f2, near: 120, far: 700, sun: 2.0, hemi: 1.3, shadow: 70 }));
  S.sky.visible = false;
  const skyM = new THREE.MeshBasicMaterial({ side: THREE.BackSide, fog: false, depthWrite: false });
  scene.add(new THREE.Mesh(new THREE.SphereGeometry(1500, 32, 16), skyM));
  const SKY = { day: skyTex('#5a8fd8', '#a8c8ee', '#eef4fb'), night: skyTex('#050818', '#0e1838', '#2a3060') };
  const starM = new THREE.PointsMaterial({ color: 0xffffff, size: 2.2, sizeAttenuation: false, transparent: true, opacity: 0, fog: false });
  { const r = rng(8), n = 700, pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { const a = r() * Math.PI * 2, e = 0.1 + r() * 1.2; pos[i * 3] = Math.cos(a) * Math.cos(e) * 1400; pos[i * 3 + 1] = Math.sin(e) * 1400; pos[i * 3 + 2] = Math.sin(a) * Math.cos(e) * 1400; }
    const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); scene.add(new THREE.Points(gg, starM)); }
  const moon = new THREE.Mesh(new THREE.SphereGeometry(30, 24, 16), new THREE.MeshBasicMaterial({ color: 0xfff6dc, fog: false })); moon.position.set(900, 560, -700); scene.add(moon);

  // the hill: one displaced plane
  { const W = 640, D = 260, nx = 320, nz = 130;
    const g = new THREE.PlaneGeometry(W, D, nx, nz); g.rotateX(-Math.PI / 2); g.translate(110, 0, 0);
    const P = g.attributes.position;
    for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i); P.setY(i, GY(x, z) + (Math.abs(z) > 40 ? Math.sin(x * 0.05 + z * 0.08) * 1.5 : 0)); }
    g.computeVertexNormals();
    const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: snowTex(), roughness: 0.9 })); m.receiveShadow = true; scene.add(m); }
  // the run: a packed, slightly bluer groove with sled tracks
  { const g = new THREE.PlaneGeometry(FIN + 4 - TOP, 12, 220, 4); g.rotateX(-Math.PI / 2); g.translate((FIN + 4 + TOP) / 2, 0, 0);
    const P = g.attributes.position; for (let i = 0; i < P.count; i++) P.setY(i, GY(P.getX(i), P.getZ(i)) + 0.04);
    g.computeVertexNormals();
    const t = canvasTex(256, 64, (c, w, h) => { c.fillStyle = '#e4ecf8'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(150,170,205,0.35)';
      for (const y of [12, 20, 42, 50]) c.fillRect(0, y, w, 3); const r = rng(3); for (let i = 0; i < 300; i++) { c.fillStyle = 'rgba(255,255,255,0.6)'; c.fillRect(r() * w, r() * h, 2, 1); } }, { repeat: [40, 1] });
    const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: t, roughness: 0.55, metalness: 0.05 })); m.receiveShadow = true; scene.add(m); }

  // fence posts with a rope and fairy lights along both sides of the run
  const LIGHT_COLS = [0xff4040, 0x40ff70, 0xffd040, 0x4aa0ff, 0xff70e0];
  S.fairyM = LIGHT_COLS.map((c) => new THREE.MeshStandardMaterial({ color: c, emissive: new THREE.Color(c), emissiveIntensity: 0.3 }));
  { const postG = geo('l10post', () => new THREE.CylinderGeometry(0.12, 0.14, 2.2, 6)), postM = mat(0x6b4a2a);
    const bulbG = geo('l10bulb', () => new THREE.SphereGeometry(0.14, 6, 4));
    const ropeM = mat(0xd9303d);
    for (const z of [-7.6, 7.6]) {
      let prev = null;
      for (let x = TOP + 2; x <= FIN + 2; x += 6) {
        const y = GY(x, z);
        const p = new THREE.Mesh(postG, postM); p.position.set(x, y + 1.1, z); p.castShadow = true; scene.add(p);
        const top = new THREE.Vector3(x, y + 2.0, z);
        if (prev) {
          const d = new THREE.Vector3().subVectors(top, prev), r = new THREE.Mesh(geo('l10rope', () => new THREE.CylinderGeometry(0.04, 0.04, 1, 4)), ropeM);
          r.position.copy(prev).addScaledVector(d, 0.5); r.position.y -= 0.25; r.scale.set(1, d.length(), 1); r.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()); scene.add(r);
          for (let k = 1; k < 6; k++) { const u = k / 6, b = new THREE.Mesh(bulbG, S.fairyM[(k + Math.round(x)) % 5]); b.position.copy(prev).addScaledVector(d, u); b.position.y -= 0.5 * 4 * u * (1 - u) + 0.1; scene.add(b); }
        }
        prev = top;
      }
    }
  }
  // lantern posts (warm glow sprites) every 18 along the run, with a few real lights
  S.lampGlow = [];
  const glowT = glowSprite();
  for (let x = TOP + 6; x <= FIN; x += 18) for (const z of [-9.4, 9.4]) {
    const y = GY(x, z);
    box(scene, 0.22, 4.4, 0.22, 0x2a2a30, x, y + 2.2, z, { r: 0.05 });
    const lb = box(scene, 0.6, 0.7, 0.6, 0xffd890, x, y + 4.6, z, { r: 0.08, matOpts: { emissive: 0xffb84a, emissiveIntensity: 1.6 } });
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowT, color: 0xffc070, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 }));
    s.position.set(x, y + 4.6, z); s.scale.set(4.2, 4.2, 1); scene.add(s); S.lampGlow.push(s);
  }
  S.runLights = [[8, 3], [40, 0], [70, 0], [100, 0], [128, 0], [156, 0]].map(([x, z]) => { const l = new THREE.PointLight(0xffc890, 0, 60, 1.3); l.position.set(x, prof(x) + 12, z); scene.add(l); return l; });

  // the start gate at the top
  { const g = new THREE.Group(); g.position.set(TOP, H0, 0); scene.add(g);
    for (const z of [-6.4, 6.4]) box(g, 0.6, 7.5, 0.6, 0x6b4a2a, 0, 3.75, z, { r: 0.1 });
    const b = new THREE.Mesh(new THREE.PlaneGeometry(12.6, 2.0), new THREE.MeshStandardMaterial({ map: bannerTex('★ START ★', '#2f5d8a', '#ffd34d'), emissive: 0xffffff, emissiveIntensity: 0.12 }));
    b.position.set(0.32, 6.8, 0); b.rotation.y = Math.PI / 2; g.add(b);
    const b2 = b.clone(); b2.rotation.y = -Math.PI / 2; b2.position.x = -0.32; g.add(b2);
    for (const z of [-3.6, 3.6]) box(g, 0.2, 0.5, 2.2, 0xd9303d, 1.0, 0.25, z, { r: 0.05 }); }
  // the finish line: posts, a banner, a ribbon (breakable), a red line in the snow
  S.finY = prof(FIN);
  { const g = new THREE.Group(); g.position.set(FIN, S.finY, 0); scene.add(g);
    for (const z of [-7.0, 7.0]) box(g, 0.7, 9, 0.7, 0xf4f4f4, 0, 4.5, z, { r: 0.1 });
    const b = new THREE.Mesh(new THREE.PlaneGeometry(14, 2.4), new THREE.MeshStandardMaterial({ map: bannerTex('FINISH', '#d9303d', '#ffffff'), emissive: 0xffffff, emissiveIntensity: 0.15, side: THREE.DoubleSide }));
    b.position.set(0, 8.2, 0); b.rotation.y = -Math.PI / 2; g.add(b);
    const line = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 13), mat(0xd9303d)); line.rotation.x = -Math.PI / 2; line.position.set(0, 0.08, 0); g.add(line); }
  S.ribbon = [0, 1].map((i) => { const m = box(scene, 0.08, 0.16, 7, 0xffd34d, FIN, S.finY + 1.6, 0, { r: 0.03 }); return m; });
  S.ribbonAt = (snap, T = 0) => S.ribbon.forEach((m, i) => {
    const sd = i ? 1 : -1;
    if (snap <= 0) { m.scale.set(1, 1, 1); m.position.set(FIN, S.finY + 1.6, sd * 3.5); m.rotation.set(0, 0, 0); return; }
    const k = clamp(snap);
    m.position.set(FIN + 0.6 * k + Math.sin(T * 9 + i) * 0.1 * k, S.finY + 1.6 - 1.2 * k, sd * (7 - 3.5 * (1 - 0.3 * k))); m.rotation.set(sd * 0.5 * k, sd * 0.9 * k, 0);
  });
  // the big LED clock by the finish (faces up the hill, -x)
  S.clockTex = {};
  for (let s = 40; s <= 59; s++) S.clockTex[s] = ledTex(`11:59:${s}`);
  S.clockTex[60] = ledTex('12:00:00', '#ffd34d'); S.clockTex.hny = ledTex('HAPPY 2027!', '#7dff8a', 82);
  { const g = new THREE.Group(); g.position.set(CLOCK[0], GY(CLOCK[0], CLOCK[1]), CLOCK[1]); g.rotation.y = -Math.PI / 2 + 0.35; scene.add(g);
    for (const x of [-4.4, 4.4]) box(g, 0.6, 12, 0.6, 0x3a3a48, x, 6, -0.4, { r: 0.08 });
    box(g, 11, 5.2, 0.8, 0x1a1c24, 0, 12, -0.4, { r: 0.12 });
    S.clockM = new THREE.MeshBasicMaterial({ map: S.clockTex[50], toneMapped: false, fog: false });
    const f = new THREE.Mesh(new THREE.PlaneGeometry(10.2, 4.0), S.clockM); f.position.set(0, 12, 0.02); g.add(f);
    S.clockGlow = new THREE.PointLight(0xff5040, 0, 30, 1.4); S.clockGlow.position.set(0, 12, 3); g.add(S.clockGlow);
    S.clockG = g; }
  S.clock = (s) => { const t = s === 'hny' ? S.clockTex.hny : S.clockTex[clamp(Math.floor(s), 40, 60)]; if (S.clockM.map !== t) { S.clockM.map = t; S.clockM.needsUpdate = true; } };

  // trees: the old pine halfway down, woods either side, the town beyond the finish
  S.oldPine = snowyPine(scene, PINE[0], PINE[1], 1.9);
  { const r = rng(23);
    for (let i = 0; i < 90; i++) { const x = -40 + r() * 260, sd = r() < 0.5 ? -1 : 1, z = sd * (26 + r() * 70); if (x > 168 && Math.abs(z) < 60) continue; snowyPine(scene, x, z, 0.7 + r() * 0.8); }
    for (let i = 0; i < 26; i++) { const x = -60 - r() * 60, z = -80 + r() * 160; snowyPine(scene, x, z, 0.8 + r() * 0.8); } }
  // the town below: snowy houses with warm windows, a church spire
  S.winM = []; S.townLights = [];
  { const r = rng(57);
    const roofM = mat(0xf6f9ff, { roughness: 0.85, flatShading: true });
    for (let i = 0; i < 26; i++) {
      const x = 190 + (i % 7) * 18 + r() * 6, z = -70 + Math.floor(i / 7) * 36 + r() * 10, W = 10 + r() * 4, D = 9 + r() * 3, H = 6 + r() * 3;
      const g = new THREE.Group(); g.position.set(x, GY(x, z), z); g.rotation.y = -Math.PI / 2 + (r() - 0.5) * 0.4; scene.add(g);
      box(g, W, H, D, [0xe8c8c8, 0xd9b48a, 0xbfe0f0, 0xf6e0b0, 0xc8e8c8, 0xd8c8f0][i % 6], 0, H / 2, 0, { r: 0.1 });
      const roof = new THREE.Mesh(geo('l10roof', () => { const s = new THREE.Shape(); s.moveTo(-0.5, 0); s.lineTo(0, 0.55); s.lineTo(0.5, 0); s.lineTo(-0.5, 0);
        return new THREE.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false }).translate(0, 0, -0.5); }), roofM);
      roof.scale.set(W + 1.2, W * 0.9, D + 1.2); roof.position.y = H; g.add(roof);
      for (const wx of [-W * 0.25, W * 0.25]) { const m = new THREE.MeshStandardMaterial({ color: 0x3a3040, emissive: new THREE.Color(0xffc070), emissiveIntensity: 0 }); S.winM.push(m);
        const w = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 2.0), m); w.position.set(wx, H * 0.5, D / 2 + 0.03); g.add(w); }
    }
    const ch = new THREE.Group(); ch.position.set(246, GY(246, 4), 4); scene.add(ch);
    box(ch, 12, 14, 16, 0xe8e0d0, 0, 7, 0, { r: 0.1 }); box(ch, 5, 26, 5, 0xe8e0d0, 0, 13, 8, { r: 0.1 });
    const sp = new THREE.Mesh(new THREE.ConeGeometry(3.6, 12, 4), mat(0x6a2a2a)); sp.position.set(0, 32, 8); sp.rotation.y = Math.PI / 4; ch.add(sp);
    for (const [x, z] of [[205, -8], [235, 18], [260, -30]]) { const l = new THREE.PointLight(0xffb060, 0, 60, 1.2); l.position.set(x, GY(x, z) + 8, z); scene.add(l); S.townLights.push(l); }
  }
  K.mountains(scene, { r0: 800, r1: 1050, n: 26 });

  // the crowd: instanced blocky people on both berms (and a big group at the finish), each with a hat; some hold lights
  { const spots = [];
    const r = rng(71);
    for (let x = 12; x < FIN - 2; x += 2.3) for (const sd of [-1, 1]) { if (r() < 0.35) continue; if (sd < 0 && Math.abs(x - PINE[0]) < 8) continue; spots.push([x + r() * 1.2, sd * (10.6 + r() * 3.2), sd]); }
    for (let k = 0; k < 70; k++) { const x = FIN + 6 + r() * 10, z = (r() - 0.5) * 34; if (Math.abs(z) < 5) continue; spots.push([x, z, z < 0 ? -1 : 1]); }
    const N = spots.length;
    const bodyM = new THREE.MeshStandardMaterial({ roughness: 0.8 }), skinM = new THREE.MeshStandardMaterial({ roughness: 0.6 }), hatM = new THREE.MeshStandardMaterial({ roughness: 0.8 });
    const body = new THREE.InstancedMesh(geo('l10cb', () => new THREE.BoxGeometry(1.2, 1.7, 0.8)), bodyM, N);
    const head = new THREE.InstancedMesh(geo('l10ch', () => new THREE.BoxGeometry(1.0, 1.0, 1.0)), skinM, N);
    const hat = new THREE.InstancedMesh(geo('l10ct', () => new THREE.BoxGeometry(1.08, 0.42, 1.08)), hatM, N);
    const arm = new THREE.InstancedMesh(geo('l10ca', () => new THREE.BoxGeometry(0.36, 1.3, 0.36)), bodyM, N * 2);
    const legs = new THREE.InstancedMesh(geo('l10cl', () => new THREE.BoxGeometry(1.1, 1.3, 0.7)), new THREE.MeshStandardMaterial({ color: 0x2e3348, roughness: 0.8 }), N);
    const JK = [0xd94a3d, 0x2f5d8a, 0x3ecf8e, 0xffd34d, 0xb68cf0, 0xff8a3d, 0x3ab0ff, 0x8a1f2a, 0xf4efe2], SK = [0xf3c9a2, 0xe8b894, 0xc68a5e, 0x9c6a45, 0xf0c8a8];
    const C = new THREE.Color();
    spots.forEach((_, i) => { body.setColorAt(i, C.setHex(JK[i % JK.length])); arm.setColorAt(i * 2, C); arm.setColorAt(i * 2 + 1, C); head.setColorAt(i, C.setHex(SK[(i * 7) % SK.length])); hat.setColorAt(i, C.setHex(JK[(i * 3 + 2) % JK.length])); });
    for (const m of [body, head, hat, arm, legs]) { m.frustumCulled = false; m.castShadow = false; scene.add(m); }
    const lightsN = []; spots.forEach((s, i) => { if (i % 3 === 0) lightsN.push(i); });
    const pos = new Float32Array(lightsN.length * 3), pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const glowM = new THREE.PointsMaterial({ map: glowT, color: 0xfff0c0, size: 1.4, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 });
    const glows = new THREE.Points(pg, glowM); glows.frustumCulled = false; scene.add(glows);
    const sc = spots.map(() => 0.78 + r() * 0.35), ph = spots.map(() => r() * 6.28);
    const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), V = new THREE.Vector3(), SC = new THREE.Vector3();
    S.crowd = (T, excite = 0.2, on = true, arms = 0, night = true) => {
      for (const m of [body, head, hat, arm, legs]) m.visible = on; glows.visible = on && night; if (!on) return;
      glowM.opacity = 0.9;
      spots.forEach(([x, z, sd], i) => {
        const s = sc[i], y0 = GY(x, z), hop = Math.max(0, Math.sin(T * (6 + (i % 4)) + ph[i])) * 0.5 * excite;
        const ry = (sd > 0 ? Math.PI : 0) + Math.sin(ph[i]) * 0.3 + (x > FIN + 4 ? (sd > 0 ? 0.6 : -0.6) : 0);
        Q.setFromEuler(E.set(0, ry, 0)); SC.set(s, s, s);
        const put = (mesh, idx, lx, ly, lz, rx = 0, rz = 0) => { V.set(lx * s, ly * s, lz * s).applyQuaternion(Q); V.x += x; V.y += y0 + hop; V.z += z;
          const q = rx || rz ? Q.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, 0, rz))) : Q; M.compose(V, q, SC); mesh.setMatrixAt(idx, M); };
        put(legs, i, 0, 0.65, 0); put(body, i, 0, 2.15, 0); put(head, i, 0, 3.5, 0); put(hat, i, 0, 4.1, 0);
        const up = clamp(arms + (excite > 0.5 ? 0.6 * Math.max(0, Math.sin(T * 5 + ph[i])) : 0));
        put(arm, i * 2, -0.8, 2.3 + up * 0.9, 0, 0, -up * 2.6 - 0.1); put(arm, i * 2 + 1, 0.8, 2.3 + up * 0.9, 0, 0, up * 2.6 + 0.1);
      });
      lightsN.forEach((i, k) => { const [x, z, sd] = spots[i], s = sc[i]; pos[k * 3] = x + 0.4 * sd * 0; pos[k * 3 + 1] = GY(x, z) + 3.6 * s + Math.sin(T * 3 + i) * 0.3; pos[k * 3 + 2] = z - sd * 0.8; });
      pg.attributes.position.needsUpdate = true;
      for (const m of [body, head, hat, arm, legs]) m.instanceMatrix.needsUpdate = true;
    };
  }

  // falling snow, instanced, in a box around a point
  const flakeM = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85 });
  const NF = 1600, flakes = new THREE.InstancedMesh(geo('l10flake', () => new THREE.SphereGeometry(0.07, 6, 4)), flakeM, NF);
  flakes.frustumCulled = false; scene.add(flakes);
  const fr = rng(31), fb = Array.from({ length: NF }, () => [fr(), fr(), fr(), fr()]);
  const M4 = new THREE.Matrix4();
  let SNOW = null;
  S.snowfall = (c, T, size = [40, 22, 40], on = true, wind = 0) => { flakes.visible = !!on; SNOW = on ? { c, T, size, wind } : null; };
  S.snowLayout = (C) => {
    if (!SNOW) return;
    const { c, T, size, wind } = SNOW, cp = C.position;
    fb.forEach(([a, b, d, ph], i) => {
      const y = ((b - T * (0.05 + ph * 0.04)) % 1 + 1) % 1;
      const x = c[0] + ((((a - T * wind / size[0]) % 1) + 1) % 1 - 0.5) * size[0] + Math.sin(T * 0.7 + ph * 9) * 0.6, yy = c[1] + (y - 0.15) * size[1], z = c[2] + (d - 0.5) * size[2];
      const near = (x - cp.x) ** 2 + (yy - cp.y) ** 2 + (z - cp.z) ** 2 < 5.0;
      M4.makeTranslation(x, near ? -200 : yy, z); flakes.setMatrixAt(i, M4);
    });
    flakes.instanceMatrix.needsUpdate = true;
  };
  // snow spray behind a sled (sprites)
  const sprayT = canvasTex(64, 64, (g, w, h) => { const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,0.95)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  S.spray = [0, 1].map(() => Array.from({ length: 14 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: sprayT, transparent: true, depthWrite: false, opacity: 0 })); s.visible = false; scene.add(s); return s; }));
  S.sprayAt = (k, x, z, T, amt = 1, speed = 20) => S.spray[k].forEach((s, i) => {
    const a = ((T * 3 + i / 14) % 1); s.visible = amt > 0.01;
    const sx = x - a * (2 + speed * 0.12), sy = GY(sx, z) + 0.3 + a * 1.6 * amt, sz = z + Math.sin(i * 2.3) * (0.6 + a * 1.8);
    s.position.set(sx, sy, sz); const sc = (0.6 + a * 2.2) * amt; s.scale.set(sc, sc, 1); s.material.opacity = (1 - a) * 0.75 * amt;
  });

  // fireworks over the town (each burst: a time, a place, a colour)
  const NB = 14, NP = 90;
  const spark = new THREE.InstancedMesh(geo('l10spark', () => new THREE.SphereGeometry(0.5, 6, 4)), new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false, toneMapped: false }), NB * NP);
  spark.frustumCulled = false; scene.add(spark);
  const BC = [0xff5060, 0xffd040, 0x50c0ff, 0x70ff90, 0xff80e0, 0xffffff];
  const pr = rng(77); const dirs = Array.from({ length: NP }, () => { const u = pr() * 2 - 1, a = pr() * Math.PI * 2, s = Math.sqrt(1 - u * u); return new THREE.Vector3(Math.cos(a) * s, u, Math.sin(a) * s).multiplyScalar(0.75 + pr() * 0.35); });
  const col = new THREE.Color();
  for (let b = 0; b < NB; b++) for (let k = 0; k < NP; k++) { col.setHex(BC[(b + (k % 7 === 0 ? 2 : 0)) % BC.length]).multiplyScalar(2.2); spark.setColorAt(b * NP + k, col); }
  S.fwLight = new THREE.PointLight(0xffd8a0, 0, 260, 1.1); scene.add(S.fwLight);
  S.fireworks = (T, t0, on = true, c = [230, 60, 0], spread = 30, rate = 0.38) => {
    spark.visible = on; S.fwLight.intensity = 0; if (!on) return;
    let best = 0;
    for (let b = 0; b < NB; b++) {
      const bt = t0 + b * rate + (b % 3) * 0.11, age = T - bt;
      const cx = c[0] + ((b * 5) % 4 - 1.5) * spread * 0.3, cy = c[1] + ((b * 13) % 7) * 3.6, cz = c[2] + ((b * 37) % 11 - 5) * spread * 0.2;
      const R = 9 + (b % 3) * 3;
      for (let k = 0; k < NP; k++) {
        const i = b * NP + k;
        if (age < 0 || age > 2.4) { M4.makeScale(0.0001, 0.0001, 0.0001); spark.setMatrixAt(i, M4); continue; }
        const e = 1 - Math.exp(-age * 3.2), d = dirs[k], s = (1 - age / 2.4) * (k % 5 === 0 ? 1.6 : 1);
        M4.makeScale(s, s, s); M4.setPosition(cx + d.x * R * e, cy + d.y * R * e - age * age * 1.6, cz + d.z * R * e); spark.setMatrixAt(i, M4);
      }
      if (age > 0 && age < 1.2) { const k = (1 - age / 1.2) ** 2; if (k > best) { best = k; S.fwLight.position.set(cx, cy, cz); S.fwLight.color.setHex(BC[b % BC.length]); } }
    }
    S.fwLight.intensity = 140 * best;
    spark.instanceMatrix.needsUpdate = true;
  };

  // characters
  const mk = (k, look) => { const c = new Character(look); c.root.visible = false; scene.add(c.root); S.chars[k] = c; return c; };
  S.ava = mk('ava', LOOK.ava); S.rose = mk('rose', LOOK.rose); S.kid = mk('kid', LOOK.kid);
  S.man = mk('man', LOOK.man); S.woman = mk('woman', LOOK.woman); S.girl = mk('girl', LOOK.girl); S.boy = mk('boy', LOOK.boy);
  // a scarf for a character's head (covers the mouth and nose; pulled down = round the neck)
  const scarfM = new THREE.MeshStandardMaterial({ map: knitTex('#b8232f', '#f4efe2'), roughness: 0.9 });
  S.scarf = (c, down = 0) => { let s = c.head.userData.scarf;
    if (!s) { s = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.62, 1.34), scarfM); c.head.add(s); c.head.userData.scarf = s;
      const tail = new THREE.Mesh(new THREE.BoxGeometry(0.4, 1.3, 0.16), scarfM); tail.position.set(0.42, -0.7, 0.58); s.add(tail); }
    s.visible = down < 1.5; s.position.set(0, lerp(0.36, -0.24, clamp(down)), lerp(0.06, 0.1, clamp(down))); s.scale.set(1, lerp(1, 0.75, clamp(down)), lerp(1, 1.04, clamp(down))); };
  S.noScarf = (c) => { if (c.head.userData.scarf) c.head.userData.scarf.visible = false; };
  S.burst = K.sparkle(scene, 0xfff1b0);
  S.key = new THREE.PointLight(0xffe0c0, 0, 22, 1.5); scene.add(S.key);
  S.keyAt = (x, y, z, i = 12, c = 0xffe0c0) => { S.key.position.set(x, y, z); S.key.intensity = i; S.key.color.setHex(c); };

  // sleds
  S.red = redSled(scene); S.lan = lanternSled(scene);
  S.sledAt = (sl, x, z, yaw = 0, lift = 0, pitchAdd = 0, roll = 0) => {
    sl.visible = true; sl.rotation.order = 'YZX';
    const y = GY(x, z) + lift; sl.position.set(x, y, z);
    sl.rotation.set(roll, yaw, Math.atan(slopeAt(x)) + pitchAdd);
    return sl;
  };
  // put a character on a sled (in its local space; it sits facing the front, +x)
  S.ride = (c, sl, pose = {}, face = 'neutral', at = [-0.2, 0.32, 0]) => { if (c.root.parent !== sl) sl.add(c.root); c.root.visible = true; c.at(at[0], at[1], at[2], Math.PI / 2); c.pose({ sit: true, ...pose }); if (face) c.setFace(face); return c; };
  S.lantern = (on = 1, T = 0) => { const u = S.lan.userData, f = on * (0.85 + 0.15 * Math.sin(T * 13) * Math.sin(T * 7.3));
    u.glassM.emissiveIntensity = 0.1 + 1.5 * f; u.halo.material.opacity = 0.7 * f; u.light.intensity = 14 * f; };
  // props: wax, worn-out mittens (close-up), a stopwatch
  S.wax = box(scene, 0.9, 0.35, 0.5, 0xf4efe2, 0, 0, 0, { r: 0.08 }); S.wax.visible = false;
  S.mitts = new THREE.Group(); scene.add(S.mitts); S.mitts.visible = false;
  { const mm = new THREE.MeshStandardMaterial({ map: knitTex('#e0453a', '#ffd34d'), roughness: 0.95 }), skin = mat(0xf0c09a), hole = mat(0x7a1f1a);
    for (const sd of [-1, 1]) { const g = new THREE.Group(); g.position.set(sd * 1.5, 0, 0); g.rotation.z = sd * -0.15; S.mitts.add(g);
      const m = new THREE.Mesh(new THREE.BoxGeometry(1.6, 2.2, 0.8), mm); g.add(m); const th = new THREE.Mesh(new THREE.BoxGeometry(0.6, 1.0, 0.7), mm); th.position.set(sd * -0.95, -0.25, 0); th.rotation.z = sd * 0.5; g.add(th);
      const cuff = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.6, 0.9), mat(0xffd34d)); cuff.position.y = -1.3; g.add(cuff);
      for (const [x, y] of [[-0.4, 0.9], [0.1, 1.0], [0.45, 0.6]]) { const h = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.1, 10), hole); h.rotation.x = Math.PI / 2; h.position.set(x * sd, y - 0.2, 0.41); g.add(h);
        const f = box(g, 0.28, 0.42, 0.28, 0xf0c09a, x * sd, y + 0.05, 0.42, { r: 0.12, material: skin }); f.userData.base = y + 0.05; f.name = 'finger'; } } }
  S.wiggle = (T) => S.mitts.traverse((o) => { if (o.name === 'finger') o.position.y = o.userData.base + Math.max(0, Math.sin(T * 9 + o.position.x * 4)) * 0.22; });

  S.mode = (m) => {
    skyM.map = SKY[m]; skyM.needsUpdate = true;
    const night = m === 'night';
    scene.fog.color.setHex(night ? 0x141c38 : 0xe4ecf6); scene.fog.near = night ? 80 : 140; scene.fog.far = night ? 420 : 800;
    S.sun.intensity = night ? 0.5 : 2.1; S.sun.color.setHex(night ? 0x8fa4e0 : 0xfff4e6);
    S.hemi.intensity = night ? 0.7 : 1.45; S.hemi.color.setHex(night ? 0x5a6aa8 : 0xe8f0ff); S.hemi.groundColor.setHex(night ? 0x2a3050 : 0xb8c4d8);
    starM.opacity = night ? 0.9 : 0; moon.visible = night;
    flakeM.color.setHex(night ? 0xb8c4dc : 0xffffff);
    S.fairyM.forEach((f) => { f.emissiveIntensity = night ? 1.7 : 0.25; });
    S.lampGlow.forEach((s) => { s.material.opacity = night ? 0.85 : 0; });
    S.runLights.forEach((l) => { l.intensity = night ? 26 : 0; });
    S.townLights.forEach((l) => { l.intensity = night ? 40 : 0; });
    S.winM.forEach((w) => { w.emissiveIntensity = night ? 1.2 : 0; });
    S.clockGlow.intensity = night ? 40 : 0;
  };
  S.put = (c, x, z, ry, pose = {}, face = 'neutral', y = null) => { if (c.root.parent !== scene) scene.add(c.root); c.root.visible = true; c.at(x, y ?? GY(x, z), z, ry); c.pose(pose); if (face) c.setFace(face); return c; };
  S.hand = (c, right = true) => { c.root.updateMatrixWorld(true); const v = new THREE.Vector3(0, -1.85, 0.12); (right ? c.shR : c.shL).localToWorld(v); return v; };
  S.reset = (m = 'night') => {
    for (const c of Object.values(S.chars)) { if (c.root.parent !== scene) scene.add(c.root); c.root.visible = false; S.noScarf(c); }
    S.red.visible = false; S.lan.visible = false; S.lantern(0); S.wax.visible = false; S.mitts.visible = false;
    S.spray.forEach((a) => a.forEach((s) => { s.visible = false; })); S.ribbonAt(0); S.clock(50);
    S.burst([0, 0, 0], 1, 0); S.snowfall(null, 0, null, false); S.fireworks(0, 0, false); S.crowd(0, 0, false); S.key.intensity = 0;
    S.mode(m);
  };
  S.reset('night');
  return S;
}
