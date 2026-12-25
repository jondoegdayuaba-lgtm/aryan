// Sets for "Can You Beat It? #1: The Sky Obby" (a new gaming series: an original obby in our blocky look).
// The course runs east (+x) at y 0, floating over a soft cloud deck (y CLOUD) that catches every shadow:
// the start pad (x 0, the spawn ring; a mystery shadow on its floor from a secret invisible block, the clue in plain
// sight), Level 1's jumping blocks (x 10..28), Level 3's round platform with the spinning bar (x 40), Level 5's lava floor
// (x 54..70, it turns on every three seconds; a safe pillar at x 62), Level 7's checkpoint (x 84), the gap with the
// INVISIBLE bridge (four tiles that you can't see, but their shadows are on the clouds), the far side (x 115), Level 9's
// ice bridge (x 122..148) and Level 10's platform with one giant red WIN button (x 162) on a trapdoor.
import * as THREE from 'three';
import { box, mat, geo, canvasTex, rng, clamp, lerp, glowSprite } from '/src/lib.js';
import { Character } from '/src/char.js';
import * as K from '/src/kit.js';
import { ME } from '../shelly44/sets.js';

export const CLOUD = -13;
export const L1 = [10, 16, 22, 28];          // Level 1's blocks
export const SPIN = [41, 0], SPIN_R = 7.5;   // Level 3
export const LAVA0 = 54, LAVA1 = 70, PILLAR = [62, 0], PILLAR_H = 1.6;
export const CP7 = [84, 0], INV = [[93, 1.6], [98.5, -1.4], [104, 1.2], [109.5, -0.8]], FAR7 = 116;
export const ICE0 = 122, ICE1 = 148;
export const FIN = [160, 0], BTN = [165, 0], TRAP = [161.2, 0];
export const SECRET = [3.6, 7.5, -0.8];      // the invisible block over the start pad

const PLAYERS = [
  { name: 'Jellybean', shirt: 0xff5c8a, hair: 0x5a3418, hairStyle: 'pigtails', skin: 0xf3c9a2, hat: 'bow', hatColor: 0xffd34d },
  { name: 'ZoomZoom', shirt: 0x3ecf8e, hair: 0x1f1a18, hairStyle: 'spiky', skin: 0xc68a5e, hat: 'cap', hatColor: 0x1d4fb0 },
  { name: 'Captain_K', shirt: 0xffd34d, hair: 0x2a1a12, hairStyle: 'short', skin: 0x9c6a45, hat: 'beanie', hatColor: 0xe0453a },
  { name: 'Mo', shirt: 0xb68cf0, hair: 0x3a2416, hairStyle: 'messy', skin: 0xe8b894 },
  { name: 'PixelPie', shirt: 0xff8a3d, hair: 0x8a4a22, hairStyle: 'long', skin: 0xf0c09a, hat: 'headband', hatColor: 0xffffff },
  { name: 'Noodle', shirt: 0x4aa0ff, hair: 0xf2c75c, hairStyle: 'messy', skin: 0xf3c9a2 },
];
export const NAMES = PLAYERS.map((p) => p.name);

const tagTex = (text, bg = 'rgba(20,20,30,0.7)') => canvasTex(512, 128, (g, w, h) => {
  g.font = '800 64px Montserrat, sans-serif'; const tw = g.measureText(text).width; const bw = tw + 60;
  g.fillStyle = bg; g.beginPath(); g.roundRect((w - bw) / 2, 14, bw, 100, 50); g.fill();
  g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, w / 2, 66);
});
const gridTex = (c1, c2) => canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = c1; g.fillRect(0, 0, w, h);
  g.strokeStyle = c2; g.lineWidth = 6; g.strokeRect(3, 3, w - 6, h - 6);
  g.fillStyle = 'rgba(255,255,255,0.12)'; g.fillRect(10, 10, w - 20, 26);
}, { repeat: [1, 1] });
const cloudDeckTex = () => canvasTex(1024, 1024, (g, w, h) => {
  g.fillStyle = '#f4f8ff'; g.fillRect(0, 0, w, h);
  const r = rng(5);
  for (let i = 0; i < 900; i++) { const x = r() * w, y = r() * h, s = 20 + r() * 70;
    const gr = g.createRadialGradient(x, y, 0, x, y, s); const c = r() < 0.5 ? '255,255,255' : '214,228,248';
    gr.addColorStop(0, `rgba(${c},0.55)`); gr.addColorStop(1, `rgba(${c},0)`); g.fillStyle = gr; g.fillRect(x - s, y - s, s * 2, s * 2); }
}, { repeat: [8, 8] });

export function makeSky() {
  const scene = new THREE.Scene();
  const S = { scene, chars: {} };
  Object.assign(S, K.daylight(scene, { top: 0x2f7fe6, bottom: 0xd6ecff, fog: 0xdcecff, near: 160, far: 1300, sun: 2.9, hemi: 1.35, shadow: 40 }));
  // the sun nearly overhead, so a block's shadow lands just under it (on the course or on the clouds)
  S.light = (x, z = 0, k = 1) => {
    S.sun.position.set(x + 10 * k, 110 * k, z + 16 * k); S.sun.target.position.set(x, 0, z);
    const c = S.sun.shadow.camera; c.left = c.bottom = -40 * k; c.right = c.top = 40 * k; c.far = 400 * k; c.updateProjectionMatrix();
  };
  S.light(0, 0);

  // ---- the cloud deck (soft, catches shadows) and the far sea of clouds ----
  { const deck = new THREE.Mesh(new THREE.PlaneGeometry(1400, 1400), new THREE.MeshStandardMaterial({ map: cloudDeckTex(), color: 0xa9bcd9, roughness: 1 }));
    deck.rotation.x = -Math.PI / 2; deck.position.set(80, CLOUD, 0); deck.receiveShadow = true; scene.add(deck); S.deck = deck;
    const r = rng(21);
    for (let i = 0; i < 160; i++) { const x = -200 + r() * 560, z = -220 + r() * 440;
      if (Math.abs(z) < 26 && x > -20 && x < 180) continue;   // keep the deck under the course clear (the shadows must read)
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: K.cloudTex(), color: 0xffffff, transparent: true, depthWrite: false, opacity: 0.95 }));
      s.position.set(x, CLOUD + 2 + r() * 8, z); const k = 30 + r() * 40; s.scale.set(k, k * 0.45, 1); scene.add(s); }
    for (let i = 0; i < 26; i++) {
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: K.cloudTex(), color: 0xffffff, transparent: true, depthWrite: false, opacity: 0.9 }));
      const a = r() * Math.PI * 2, rr = 150 + r() * 160; s.position.set(80 + Math.cos(a) * rr, 14 + r() * 50, Math.sin(a) * rr); const k = 40 + r() * 40; s.scale.set(k, k * 0.5, 1); scene.add(s); }
    // floating islands far off, with trees
    const isl = (x, y, z, s, seed) => { const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(s); scene.add(g);
      const top = new THREE.Mesh(geo('o1top', () => new THREE.CylinderGeometry(10, 10, 2.4, 7)), mat(0x5cc65a, { roughness: 0.9 })); top.position.y = 0; g.add(top);
      const rock = new THREE.Mesh(geo('o1rock', () => new THREE.ConeGeometry(9.6, 14, 7)), mat(0x9a7a5a, { roughness: 1 })); rock.rotation.x = Math.PI; rock.position.y = -8.2; g.add(rock);
      const rr = rng(seed); for (let k = 0; k < 4; k++) K.leafyTree(g, (rr() - 0.5) * 12, (rr() - 0.5) * 12, 0.35 + rr() * 0.2, seed + k); };
    [[20, -4, -90, 1.6], [130, 6, -110, 2.0], [220, -2, 70, 1.8], [-50, 2, 60, 1.3], [80, 10, 130, 1.6], [250, 12, -50, 2.3]].forEach(([x, y, z, s], i) => isl(x, y, z, s, i + 3));
  }

  // ---- the course ----
  const C = new THREE.Group(); scene.add(C);
  const plat = (w, d, color, x, z, top = 0, h = 1.4) => { const m = box(C, w, h, d, color, x, top - h / 2, z, { r: 0.18 }); return m; };
  const trim = (w, d, x, z, color = 0xffffff) => box(C, w + 0.3, 0.3, d + 0.3, color, x, -1.5, z, { r: 0.12 });
  // the start pad and the spawn ring
  plat(13, 13, 0x8fd6ff, 0, 0); trim(13, 13, 0, 0, 0x2f7fe6);
  { const ring = new THREE.Mesh(new THREE.TorusGeometry(2.2, 0.22, 10, 40), mat(0xffffff, { emissive: 0x7fe0ff, emissiveIntensity: 1.2 })); ring.rotation.x = Math.PI / 2; ring.position.set(0, 0.06, 0); C.add(ring); S.spawnRing = ring; }
  // the gate over the start: SKY OBBY
  { const g = new THREE.Group(); g.position.set(-5.6, 0, 0); C.add(g);
    for (const z of [-5.4, 5.4]) box(g, 0.9, 9, 0.9, 0xffffff, 0, 4.5, z, { r: 0.2 });
    box(g, 0.8, 2.4, 12, 0x2f7fe6, 0, 9.4, 0, { r: 0.3 });
    K.signBoard(g, ['SKY OBBY'], -0.45, 9.4, 0, 11, 2.0, { bg: '#2f7fe6', fg: '#ffffff', size: 150 }, -Math.PI / 2);
    K.signBoard(g, ['SKY OBBY'], 0.45, 9.4, 0, 11, 2.0, { bg: '#2f7fe6', fg: '#ffffff', size: 150 }, Math.PI / 2);
  }
  // Level 1: four jumping blocks
  const RB = [0xff5c8a, 0xffd34d, 0x3ecf8e, 0x4aa0ff];
  L1.forEach((x, i) => plat(3.6, 3.6, RB[i], x, i % 2 ? 0.8 : -0.8, i * 0.0));
  // Level 3: the round platform, the spinning bar
  { const d = new THREE.Mesh(geo('o1disc', () => new THREE.CylinderGeometry(SPIN_R, SPIN_R, 1.4, 40)), mat(0xffb3d6, { roughness: 0.5 }));
    d.position.set(SPIN[0], -0.7, SPIN[1]); d.castShadow = d.receiveShadow = true; C.add(d);
    const p = new THREE.Mesh(geo('o1pole', () => new THREE.CylinderGeometry(0.7, 0.7, 2.2, 16)), mat(0xffffff)); p.position.set(SPIN[0], 1.1, SPIN[1]); p.castShadow = true; C.add(p);
    S.bar = new THREE.Group(); S.bar.position.set(SPIN[0], 1.2, SPIN[1]); C.add(S.bar);
    const b = box(S.bar, SPIN_R * 2 - 0.6, 0.8, 0.8, 0xe0453a, 0, 0, 0, { r: 0.3 });
    for (const s of [-1, 1]) box(S.bar, 0.82, 0.82, 0.82, 0xffffff, s * (SPIN_R - 1.6), 0, 0, { r: 0.3 });
    S.spinAt = (a) => { S.bar.rotation.y = a; };
  }
  plat(4, 6, 0x3ecf8e, 51.5, 0);   // between Level 3 and the lava
  // Level 5: the lava floor (tiles), the safe pillar
  { S.lavaM = new THREE.MeshStandardMaterial({ map: gridTex('#eef2f8', '#c3ccd8'), color: 0xffffff, roughness: 0.5, emissive: new THREE.Color(0xff2a00), emissiveIntensity: 0 });
    S.lavaM.map.repeat.set(1, 1);
    for (let x = LAVA0 + 1; x < LAVA1; x += 2) for (let z = -2; z <= 2; z += 2) { const m = new THREE.Mesh(geo('o1tile', () => K.rbox ? new THREE.BoxGeometry(1.9, 1.0, 1.9) : new THREE.BoxGeometry(1.9, 1.0, 1.9)), S.lavaM); m.position.set(x, -0.5, z); m.receiveShadow = m.castShadow = true; C.add(m); }
    S.lavaGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowSprite(), color: 0xff5a1a, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 }));
    S.lavaGlow.position.set((LAVA0 + LAVA1) / 2, 0.6, 0); S.lavaGlow.scale.set(26, 10, 1); C.add(S.lavaGlow);
    plat(2.6, 2.6, 0xffffff, PILLAR[0], PILLAR[1], PILLAR_H, 3.0);
    S.lava = (k) => { S.lavaM.emissiveIntensity = 0.9 * k; S.lavaM.color.setRGB(1, 1 - 0.88 * k, 1 - 0.98 * k); S.lavaGlow.material.opacity = 0.55 * k; };
  }
  plat(6, 6, 0x4aa0ff, 74, 0);
  // Level 7: the checkpoint, the invisible bridge, the far side
  plat(8, 8, 0xffd34d, CP7[0], CP7[1]); trim(8, 8, CP7[0], CP7[1], 0xe0a020);
  { const inv = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false });
    S.inv = INV.map(([x, z]) => { const m = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.0, 3.4), inv); m.position.set(x, -0.5, z); m.castShadow = true; C.add(m); return m; });
    // a faint shimmer where a foot lands on one
    S.shim = INV.map(([x, z]) => { const s = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 3.4), new THREE.MeshBasicMaterial({ color: 0x5fd0ff, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }));
      s.rotation.x = -Math.PI / 2; s.position.set(x, 0.03, z); C.add(s); return s; });
    // the highlight rings on the shadows (the reveal)
    S.rings = INV.map(() => { const r = new THREE.Mesh(new THREE.RingGeometry(3.0, 3.6, 40), new THREE.MeshBasicMaterial({ color: 0xffe14a, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide })); r.rotation.x = -Math.PI / 2; scene.add(r); return r; });
  }
  plat(8, 8, 0x3ecf8e, FAR7, 0); trim(8, 8, FAR7, 0, 0x2a9a6a);
  // Level 9: the ice bridge
  { const ice = new THREE.MeshStandardMaterial({ color: 0xbfefff, roughness: 0.08, metalness: 0.15, emissive: new THREE.Color(0x4fb8e8), emissiveIntensity: 0.25 });
    const m = new THREE.Mesh(new THREE.BoxGeometry(ICE1 - ICE0, 1.0, 3.4), ice); m.position.set((ICE0 + ICE1) / 2, -0.5, 0); m.receiveShadow = m.castShadow = true; C.add(m);
    for (let x = ICE0 + 2; x < ICE1; x += 4) { const s = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.18), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.7 })); s.rotation.set(-Math.PI / 2, 0, 0.6); s.position.set(x, 0.02, (x % 8 ? 0.6 : -0.7)); C.add(s); }
  }
  plat(4, 6, 0xb68cf0, 119, 0);
  // Level 10: the platform, the trapdoor, the button
  plat(16, 12, 0xffffff, FIN[0], FIN[1]); trim(16, 12, FIN[0], FIN[1], 0xffd34d);
  { const g = new THREE.Group(); g.position.set(TRAP[0] - 2.6, 0, TRAP[1]); C.add(g); S.trap = g;   // hinged on its west edge
    box(g, 5.2, 0.3, 5.2, 0x23262e, 2.6, 0.02, 0, { r: 0.05 });
    const stripes = canvasTex(256, 256, (gg, w, h) => { gg.fillStyle = '#ffd34d'; gg.fillRect(0, 0, w, h); gg.fillStyle = '#23262e'; for (let i = -8; i < 8; i++) { gg.beginPath(); gg.moveTo(i * 40, 0); gg.lineTo(i * 40 + 20, 0); gg.lineTo(i * 40 + 20 + h, h); gg.lineTo(i * 40 + h, h); gg.fill(); } });
    const top = new THREE.Mesh(new THREE.PlaneGeometry(4.8, 4.8), new THREE.MeshStandardMaterial({ map: stripes, roughness: 0.6 })); top.rotation.x = -Math.PI / 2; top.position.set(2.6, 0.18, 0); top.receiveShadow = true; g.add(top);
    const hole = box(C, 5.0, 1.4, 5.0, 0x111118, TRAP[0], -0.69, TRAP[1], { r: 0.02 }); hole.visible = false; S.hole = hole;
    S.trapAt = (k) => { g.rotation.z = -k * 1.9; hole.visible = k > 0.02; };
  }
  { const g = new THREE.Group(); g.position.set(BTN[0], 0, BTN[1]); C.add(g);
    const base = new THREE.Mesh(geo('o1base', () => new THREE.CylinderGeometry(2.6, 3.0, 1.8, 32)), mat(0xdedede)); base.position.y = 0.9; base.castShadow = base.receiveShadow = true; g.add(base);
    S.btnM = new THREE.MeshStandardMaterial({ color: 0xe8202a, roughness: 0.3, emissive: new THREE.Color(0xff2020), emissiveIntensity: 0.25 });
    S.btn = new THREE.Mesh(geo('o1btn', () => new THREE.CylinderGeometry(2.1, 2.2, 0.9, 32)), S.btnM); S.btn.position.y = 2.2; S.btn.castShadow = true; g.add(S.btn);
    S.winSign = K.signBoard(g, ['WIN'], 0, 2.7, 0, 3.4, 1.4, { fg: '#ffffff', size: 210 }, 0); S.winSign.rotation.x = -Math.PI / 2; S.winSign.position.y = 2.67;
    S.btnAt = (k, glow = 0.25) => { S.btn.position.y = 2.2 - 0.55 * k; S.winSign.position.y = 2.67 - 0.55 * k; S.btnM.emissiveIntensity = glow; };
    // the floating banner over it
    S.banner = K.signBoard(g, ['LEVEL 10'], 0, 9.5, 0, 10, 2.4, { bg: '#e0453a', fg: '#ffffff', size: 150 }, -Math.PI / 2);
    S.hardSign = K.signBoard(g, ['HARD MODE'], -0.05, 9.5, 0, 10, 2.4, { bg: '#1e1e2a', fg: '#ff3a3a', size: 140 }, -Math.PI / 2); S.hardSign.visible = false;
  }
  // level signs (floating boards on posts, facing the camera that comes from -x)
  const sign = (text, x, z, bg = '#ffffff', fg = '#2f7fe6') => { const g = new THREE.Group(); g.position.set(x, 0, z); C.add(g);
    box(g, 0.4, 5.2, 0.4, 0xffffff, 0, 2.6, 0, { r: 0.12 });
    K.signBoard(g, [text], -0.25, 5.8, 0, 5.4, 1.7, { bg, fg, size: 140, border: fg }, -Math.PI / 2); return g; };
  sign('LEVEL 1', 4.0, -5.3); sign('LEVEL 3', 34.6, -5.8); sign('LEVEL 5', 51.0, -2.6, '#ffffff', '#e0453a');
  sign('LEVEL 7', 81.5, -3.4, '#1e1e2a', '#ffd34d'); sign('LEVEL 9', 119.6, -2.4, '#ffffff', '#4fb8e8');
  // checkpoint flags
  S.flags = [];
  const flag = (x, z, c = 0x3ecf8e) => { const g = new THREE.Group(); g.position.set(x, 0, z); C.add(g); box(g, 0.25, 4.6, 0.25, 0xffffff, 0, 2.3, 0, { r: 0.08 });
    const f = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.3), new THREE.MeshStandardMaterial({ color: c, side: THREE.DoubleSide, roughness: 0.6 })); f.position.set(1.1, 3.9, 0); g.add(f); S.flags.push(f); return g; };
  flag(CP7[0] + 2.8, 2.8, 0xffd34d); flag(FAR7 + 2.6, -2.8); flag(-4.5, 4.5, 0x4aa0ff);
  // the secret: an invisible block over the start pad (only its shadow shows)
  { const m = new THREE.Mesh(new THREE.BoxGeometry(2.2, 2.2, 2.2), new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false })); m.position.set(...SECRET); m.castShadow = true; C.add(m); }

  // ---- people ----
  const mk = (k, look) => { const c = new Character(look); c.root.visible = false; scene.add(c.root); S.chars[k] = c; return c; };
  S.me = mk('me', { ...ME, sneakers: 0xffffff, sole: 0x2f8fd6 });
  S.players = PLAYERS.map((p, i) => mk('p' + i, { roblox: true, pants: K.shadeHex(p.shirt, 0.45), sneakers: 0xffffff, sole: p.shirt, scale: 0.82, ...p }));
  // name tags over the players' heads (and mine)
  const tag = (c, text, bg) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tagTex(text, bg), transparent: true, depthWrite: false, fog: false })); s.scale.set(3.0, 0.75, 1); s.position.set(0, 7.0, 0); s.userData.tag = true; c.root.add(s); return s; };
  S.players.forEach((c, i) => tag(c, PLAYERS[i].name));
  S.myTag = tag(S.me, 'YOU', 'rgba(47,143,214,0.9)');
  S.put = (c, x, z, ry, pose = {}, face = 'neutral', y = 0) => { c.root.visible = true; c.at(x, y, z, ry); c.root.rotation.x = 0; c.root.rotation.z = 0; c.pose(pose); if (face) c.setFace(face); return c; };

  // ---- effects ----
  S.burst = K.sparkle(scene, 0xfff1b0);
  S.burst2 = K.sparkle(scene, 0x9fe8ff);
  S.puffs = []; for (let i = 0; i < 12; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: K.puffTex(), color: 0xffffff, transparent: true, depthWrite: false })); s.visible = false; scene.add(s); S.puffs.push(s); }
  S.puff = (c, k, size = 1) => S.puffs.forEach((s, i) => { s.visible = k > 0 && k < 1; if (!s.visible) return; const a = i / 12 * Math.PI * 2, r0 = (0.5 + 2.5 * k) * size;
    s.position.set(c[0] + Math.cos(a) * r0, c[1] + 0.4 + k * 0.8, c[2] + Math.sin(a) * r0); s.scale.setScalar((1 + 1.5 * k) * size); s.material.opacity = 0.8 * (1 - k); });
  { const n = 260, r = rng(31); S.conf = [];
    const cols = [0xff5c8a, 0xffd34d, 0x3ecf8e, 0x4aa0ff, 0xb68cf0, 0xff8a3d, 0xffffff];
    const g = geo('o1conf', () => new THREE.PlaneGeometry(0.32, 0.18));
    for (let i = 0; i < n; i++) { const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: cols[i % cols.length], side: THREE.DoubleSide })); m.visible = false; scene.add(m);
      m.userData = { a: r() * Math.PI * 2, v: 6 + r() * 10, up: 8 + r() * 10, sp: r() * 8, ph: r() * 6 }; S.conf.push(m); }
    S.confetti = (c, t) => S.conf.forEach((m) => { const u = m.userData; m.visible = t > 0 && t < 6;
      if (!m.visible) return; const tt = Math.min(t, 6), drag = 1 - Math.exp(-tt * 1.6);
      m.position.set(c[0] + Math.cos(u.a) * u.v * drag * 0.6, c[1] + u.up * drag - 2.2 * tt, c[2] + Math.sin(u.a) * u.v * drag);
      m.rotation.set(tt * u.sp + u.ph, tt * 3 + u.ph, tt * 2); });
  }
  // a speed streak of wind for falls (lines rushing up past the camera)
  { S.streaks = []; const g = new THREE.PlaneGeometry(0.06, 3.2); const r = rng(9);
    for (let i = 0; i < 40; i++) { const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false })); m.userData = { x: (r() - 0.5) * 9, z: (r() - 0.5) * 9, ph: r() }; scene.add(m); S.streaks.push(m); }
    S.streak = (c, T, op, cam) => S.streaks.forEach((m) => { const u = m.userData; m.visible = op > 0.01; if (!m.visible) return;
      m.position.set(c[0] + u.x, c[1] + (((T * 3 + u.ph) % 1) - 0.5) * 14, c[2] + u.z); if (cam) m.lookAt(cam.position.x, m.position.y, cam.position.z); m.material.opacity = op * 0.6; });
  }
  // the sky tint for Hard Mode
  S.hard = (k) => { S.hemi.color.setRGB(lerp(0.86, 1.0, k), lerp(0.94, 0.55, k), lerp(1.0, 0.5, k)); };

  S.reset = () => {
    for (const c of Object.values(S.chars)) { c.root.visible = false; c.root.rotation.set(0, 0, 0); }
    S.burst([0, 0, 0], 1, 0); S.burst2([0, 0, 0], 1, 0); S.puff([0, 0, 0], 0); S.confetti([0, 0, 0], 0); S.streak([0, 0, 0], 0, 0);
    S.spinAt(0.6); S.lava(0); S.btnAt(0); S.trapAt(0); S.hard(0); S.banner.visible = true; S.hardSign.visible = false;
    S.shim.forEach((s) => { s.material.opacity = 0; }); S.rings.forEach((r) => { r.material.opacity = 0; });
    S.myTag.visible = true; S.players.forEach((c) => { c.root.children.forEach((ch) => { if (ch.isSprite) ch.visible = true; }); });
  };
  S.reset();
  return S;
}
