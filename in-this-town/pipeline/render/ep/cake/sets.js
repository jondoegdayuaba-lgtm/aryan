// Sets for "The Extra Candle": the dining room on my birthday. A long table with a cloth, the cake
// (ring of candles + one black candle in the middle), HAPPY BIRTHDAY bunting, balloons, a chandelier,
// a window to the night garden, a doorway to the dark hall. Light states: lit / candle / dark / day.
import * as THREE from 'three';
import { box, mat, rbox, geo, canvasTex, glowSprite, noise1, clamp, lerp } from '/src/lib.js';
import { Character, LOOKS } from '/src/char.js';
import * as SETS from '/src/sets.js';
import { LADY } from '/ep/wave/sets.js';

const FONT = 'Montserrat, Arial Black, sans-serif';
export const GRANDMA = { ...LADY };
export const TYLER = { ...LOOKS.neighborB, scale: 0.92 };
export const SHADE = { skin: 0x111016, hair: 0x0b0a0e, hairStyle: 'short', shirt: 0x0f0e13, pants: 0x0f0e13,
  shoes: 0x0b0a0e, sole: 0x0b0a0e, scale: 1.22 };

export const TABLE_Y = 4.36;
export const CAKE = [0, TABLE_Y, 13.9];
export const SEATS = {
  girl: [0, 17.8, Math.PI], grandma: [-4.6, 17.8, Math.PI], dad: [4.6, 17.8, Math.PI],
  tyler: [-2.6, 8.2, 0], mom: [3.4, 8.2, 0], extra: [10.6, 13, -Math.PI / 2],
};

function addChar(S, name, look) {
  const c = new Character(look); c.root.visible = false; S.scene.add(c.root); S.chars[name] = c; return c;
}

function hatTex(a, b) {
  return canvasTex(128, 128, (g, W, H) => {
    g.fillStyle = a; g.fillRect(0, 0, W, H);
    g.fillStyle = b;
    for (let i = -6; i < 10; i++) { g.beginPath(); g.moveTo(i * 26, 0); g.lineTo(i * 26 + 13, 0); g.lineTo(i * 26 + 13 - 70, H); g.lineTo(i * 26 - 70, H); g.fill(); }
    g.fillStyle = '#ffffff';
    for (let i = 0; i < 16; i++) { g.beginPath(); g.arc((i * 37) % W, (i * 53) % H, 5, 0, 7); g.fill(); }
  });
}
export function partyHat(a, b) {
  const grp = new THREE.Group();
  const cone = new THREE.Mesh(geo('hatCone', () => new THREE.CylinderGeometry(0.03, 0.42, 1.0, 24, 1, true)),
    new THREE.MeshStandardMaterial({ map: hatTex(a, b), roughness: 0.6, side: THREE.DoubleSide }));
  cone.position.y = 0.5; cone.castShadow = true; grp.add(cone);
  const pom = new THREE.Mesh(geo('pom', () => new THREE.SphereGeometry(0.13, 12, 10)), mat(0xffffff, { roughness: 0.9 }));
  pom.position.y = 1.02; grp.add(pom);
  return grp;
}
function wearHat(c, a, b, tilt = 0.12, y = 1.3) {
  const h = partyHat(a, b); h.position.set(0, y, 0.02); h.rotation.z = tilt; c.head.add(h); c.hat = h; return h;
}

function chair(p, x, z, ry, { color = 0x8a5a3a, back = 4.2, w = 3.0 } = {}) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; p.add(g);
  box(g, w, 0.4, 2.8, color, 0, 2.6, 0, { r: 0.08 });
  box(g, w, back, 0.4, color, 0, 2.8 + back / 2, -1.3, { r: 0.08 });
  for (const [lx, lz] of [[-w / 2 + 0.25, -1.15], [w / 2 - 0.25, -1.15], [-w / 2 + 0.25, 1.15], [w / 2 - 0.25, 1.15]])
    box(g, 0.32, 2.5, 0.32, color, lx, 1.25, lz, { r: 0.05 });
  return g;
}

function viewTex(night) {
  return canvasTex(512, 420, (g, W, H) => {
    const gr = g.createLinearGradient(0, 0, 0, H);
    if (night) { gr.addColorStop(0, '#0b1230'); gr.addColorStop(1, '#2a3a6a'); }
    else { gr.addColorStop(0, '#7cc4f2'); gr.addColorStop(1, '#cfeeff'); }
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    if (night) {
      g.fillStyle = '#ffffff';
      for (let i = 0; i < 40; i++) { g.globalAlpha = 0.5 + (i % 3) * 0.2; g.fillRect((i * 97) % W, (i * 61) % (H * 0.6), 3, 3); }
      g.globalAlpha = 1; g.fillStyle = '#f4f0d8'; g.beginPath(); g.arc(W * 0.72, H * 0.24, 34, 0, 7); g.fill();
    } else {
      g.fillStyle = '#ffffff'; g.globalAlpha = 0.9;
      for (const [x, y, r] of [[90, 80, 30], [125, 70, 38], [165, 84, 28], [360, 120, 26], [395, 108, 34]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
      g.globalAlpha = 1;
    }
    // trees + hedge + fence
    const tree = night ? '#05070f' : '#3f9a4a', trunk = night ? '#05070f' : '#7a5232';
    g.fillStyle = trunk; g.fillRect(90, 200, 26, 150); g.fillRect(400, 230, 22, 120);
    g.fillStyle = tree;
    for (const [x, y, r] of [[103, 190, 70], [70, 220, 50], [140, 215, 55], [411, 215, 55], [380, 240, 40], [440, 240, 44]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
    g.fillStyle = night ? '#070a14' : '#4fae55'; g.fillRect(0, H * 0.78, W, H * 0.22);
    g.fillStyle = night ? '#0d1222' : '#ffffff';
    for (let x = 6; x < W; x += 40) g.fillRect(x, H * 0.7, 18, H * 0.2);
    g.fillRect(0, H * 0.74, W, 10);
  });
}

function bannerTex() {
  const word = 'HAPPY BIRTHDAY';
  return canvasTex(2048, 380, (g, W, H) => {
    g.clearRect(0, 0, W, H);
    const n = word.length, pw = W / n, sag = (u) => 34 + Math.sin(u * Math.PI) * 46;
    g.strokeStyle = '#5a4030'; g.lineWidth = 7; g.beginPath();
    for (let i = 0; i <= 40; i++) { const u = i / 40; const x = u * W, y = sag(u); i ? g.lineTo(x, y) : g.moveTo(x, y); }
    g.stroke();
    const cols = ['#f26d9c', '#5aa9f0', '#f7c948', '#9b6fe0', '#5fd3b0', '#f08a3c'];
    let k = 0;
    for (let i = 0; i < n; i++) {
      if (word[i] === ' ') continue;
      const x0 = i * pw + 10, x1 = (i + 1) * pw - 10, y0 = sag((i + 0.5) / n);
      g.fillStyle = cols[k++ % cols.length];
      g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y0); g.lineTo((x0 + x1) / 2, y0 + 270); g.closePath(); g.fill();
      g.fillStyle = '#ffffff'; g.font = `900 104px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.lineWidth = 10; g.strokeStyle = 'rgba(0,0,0,0.25)'; g.strokeText(word[i], (x0 + x1) / 2, y0 + 92);
      g.fillText(word[i], (x0 + x1) / 2, y0 + 92);
    }
  });
}

function numTex(n, red = false) {
  return canvasTex(128, 128, (g, W, H) => {
    g.font = `900 92px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.lineWidth = 16; g.strokeStyle = '#000'; g.strokeText(String(n), W / 2, H / 2 + 4);
    g.fillStyle = red ? '#ff4a3d' : '#ffd23a'; g.fillText(String(n), W / 2, H / 2 + 4);
  });
}

// The cake: plate, frosting, drips, sprinkles, 11 ring candles (10 or 11 shown) + a black candle in the middle.
function makeCake(parent) {
  const C = { g: new THREE.Group() }; parent.add(C.g);
  const g = C.g;
  const plate = new THREE.Mesh(geo('cplate', () => new THREE.CylinderGeometry(2.25, 2.0, 0.14, 36)), mat(0xffffff, { roughness: 0.3 }));
  plate.position.y = 0.07; plate.receiveShadow = true; g.add(plate);
  const warmM = (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.5, emissive: new THREE.Color(0xff9a5a), emissiveIntensity: 0 });
  const bodyM = warmM(0xfdf3ea), dripM = warmM(0xf27fa6), topM = warmM(0xf7a9c4);
  C.glowMats = [bodyM, dripM, topM];
  const body = new THREE.Mesh(geo('cbody', () => new THREE.CylinderGeometry(1.7, 1.75, 1.4, 36)), bodyM);
  body.position.y = 0.14 + 0.7; body.castShadow = true; body.receiveShadow = true; g.add(body);
  const drip = new THREE.Mesh(geo('cdrip', () => new THREE.CylinderGeometry(1.73, 1.73, 0.34, 36)), dripM);
  drip.position.y = 0.14 + 1.4 - 0.15; g.add(drip);
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2, len = 0.25 + ((i * 7) % 5) * 0.08;
    const d = new THREE.Mesh(geo('cdrop' + len.toFixed(2), () => new THREE.CapsuleGeometry(0.11, len, 4, 8)), dripM);
    d.position.set(Math.cos(a) * 1.72, 0.14 + 1.25 - len / 2, Math.sin(a) * 1.72); g.add(d);
  }
  const top = new THREE.Mesh(geo('ctop', () => new THREE.CylinderGeometry(1.72, 1.72, 0.06, 36)), topM);
  top.position.y = 0.14 + 1.42; g.add(top);
  const spr = [0xffd23a, 0x5aa9f0, 0x5fd3b0, 0xffffff, 0x9b6fe0];
  for (let i = 0; i < 46; i++) {
    const a = i * 2.39996, r = 0.35 + Math.sqrt((i + 0.5) / 46) * 1.25;
    box(g, 0.16, 0.05, 0.06, spr[i % spr.length], Math.cos(a) * r, 0.14 + 1.46, Math.sin(a) * r, { r: 0.02, cast: false }).rotation.y = a * 3;
  }
  // rosettes on the rim
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2;
    const s = new THREE.Mesh(geo('ros', () => new THREE.SphereGeometry(0.17, 10, 8)), mat(0xffffff, { roughness: 0.5 }));
    s.position.set(Math.cos(a) * 1.5, 0.14 + 1.5, Math.sin(a) * 1.5); g.add(s);
  }
  C.topY = 0.14 + 1.45;
  const glow = glowSprite();
  const cols = [0xf26d9c, 0x5aa9f0, 0xf7c948, 0x5fd3b0, 0x9b6fe0];
  C.candles = []; C.flames = []; C.smoke = []; C.nums = [];
  const mkCandle = (i, black) => {
    const cg = new THREE.Group(); g.add(cg);
    const h = black ? 0.95 : 0.75;
    const stick = new THREE.Mesh(geo('cand' + h, () => new THREE.CylinderGeometry(0.075, 0.075, h, 12)),
      black ? mat(0x17161b, { roughness: 0.35 }) : mat(cols[i % cols.length], { roughness: 0.45 }));
    stick.position.y = h / 2; stick.castShadow = true; cg.add(stick);
    if (!black) for (let s = 0; s < 3; s++) {
      const band = new THREE.Mesh(geo('band', () => new THREE.CylinderGeometry(0.079, 0.079, 0.06, 12)), mat(0xffffff, { roughness: 0.5 }));
      band.position.y = 0.15 + s * 0.22; cg.add(band);
    } else {
      const drip2 = new THREE.Mesh(geo('bdrip', () => new THREE.CapsuleGeometry(0.035, 0.22, 4, 6)), mat(0x17161b, { roughness: 0.35 }));
      drip2.position.set(0.07, h - 0.2, 0.02); cg.add(drip2);
    }
    const wick = new THREE.Mesh(geo('wick', () => new THREE.CylinderGeometry(0.015, 0.015, 0.12, 6)), mat(0x222222));
    wick.position.y = h + 0.05; cg.add(wick);
    const outer = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color: black ? 0x9fb8e8 : 0xff8a2a, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
    const inner = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color: black ? 0xdfe8ff : 0xffd890, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
    outer.position.y = h + 0.26; inner.position.y = h + 0.2; cg.add(outer); cg.add(inner);
    const smoke = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color: 0x9a9aa4, depthWrite: false, transparent: true, opacity: 0 }));
    smoke.position.y = h + 0.4; cg.add(smoke);
    const num = new THREE.Sprite(new THREE.SpriteMaterial({ map: numTex(i + 1), depthWrite: false, depthTest: false, transparent: true }));
    num.scale.set(0.62, 0.62, 1); num.position.y = h + 0.85; num.visible = false; num.renderOrder = 5; cg.add(num);
    C.candles.push(cg); C.flames.push({ outer, inner, h, black, k: 1 }); C.smoke.push(smoke); C.nums.push(num);
    return cg;
  };
  for (let i = 0; i < 11; i++) mkCandle(i, false);
  C.black = mkCandle(10, true); C.flames[11].black = true;
  C.n11 = numTex(11, true); C.n12 = numTex(12, true); C.nums[11].material.map = C.n11;
  C.light = new THREE.PointLight(0xffa458, 0, 26, 1.3); C.light.position.set(0, 4.2, 0); g.add(C.light);
  C.setCount = (n) => {
    for (let i = 0; i < 11; i++) {
      const vis = i < n; C.candles[i].visible = vis;
      const a = (i / n) * Math.PI * 2 + Math.PI / 2;
      C.candles[i].position.set(Math.cos(a) * 1.12, C.topY, Math.sin(a) * 1.12);
    }
    C.candles[11].position.set(0, C.topY, 0);
    C.n = n; C.nums[11].material.map = n === 10 ? C.n11 : C.n12;
  };
  C.setCount(10);
  // k: 0..1 per flame (array or number); T: time for flicker
  C.burn = (T, ks = 1, lightMax = 14) => {
    let sum = 0, cnt = 0;
    C.flames.forEach((f, i) => {
      if (i < 11 && i >= C.n) return;
      const k = Array.isArray(ks) ? (ks[i] ?? 0) : ks; cnt++;
      const fl = 1 + 0.16 * noise1(T * 9 + i * 3.1, i) + 0.06 * Math.sin(T * 31 + i);
      const sway = noise1(T * 3 + i, i + 9) * 0.03;
      f.outer.scale.set(0.3 * k * fl, 0.55 * k * fl, 1); f.inner.scale.set(0.11 * k, 0.24 * k * fl, 1);
      f.outer.position.x = sway; f.inner.position.x = sway * 0.6;
      f.outer.visible = f.inner.visible = k > 0.02;
      f.outer.material.opacity = clamp(k * 0.75); f.inner.material.opacity = clamp(k * 0.9);
      sum += k * fl;
    });
    C.light.intensity = cnt ? (sum / cnt) * lightMax : 0;
    const gk = lightMax > 0 && cnt ? (sum / cnt) * 0.22 : 0; C.glowMats.forEach((m) => { m.emissiveIntensity = gk; });
  };
  C.smokeAt = (i, s) => { // s: seconds since blown (<0 hidden)
    const sm = C.smoke[i];
    if (s < 0 || s > 2.4) { sm.material.opacity = 0; return; }
    const k = s / 2.4;
    sm.material.opacity = 0.4 * (1 - k) * Math.min(1, s * 6);
    sm.position.y = C.flames[i].h + 0.3 + k * 2.2; sm.position.x = Math.sin(s * 3 + i) * 0.15 * k;
    sm.scale.set(0.12 + k * 0.45, 0.25 + k * 0.8, 1);
  };
  C.showNums = (m) => { C.nums.forEach((n) => { n.visible = false; }); for (let i = 0; i < Math.min(m, C.n); i++) C.nums[i].visible = true; if (m > C.n) C.nums[11].visible = true; };
  return C;
}

export function makeParty() {
  const scene = new THREE.Scene();
  const S = { scene, chars: {} };
  scene.background = new THREE.Color(0x050507);
  SETS.room(scene, { w: 30, d: 26, h: 14, wall: 0xf0cdb8, wainscot: 0x8a5a3a, frontHoleX: 9 });
  // dark hall behind the doorway
  const hallF = new THREE.Mesh(new THREE.PlaneGeometry(8, 10), mat(0x4a3628)); hallF.rotation.x = -Math.PI / 2; hallF.position.set(9, 0.01, -5); scene.add(hallF);
  box(scene, 8, 14, 0.4, 0x2a2420, 9, 7, -10, { r: 0.02 });
  box(scene, 0.4, 14, 10, 0x2a2420, 5, 7, -5, { r: 0.02 }); box(scene, 0.4, 14, 10, 0x2a2420, 13, 7, -5, { r: 0.02 });
  // door frame
  box(scene, 0.35, 6.9, 0.8, 0xf6f3ec, 9 - 2.0, 3.45, 0.05, { r: 0.05 }); box(scene, 0.35, 6.9, 0.8, 0xf6f3ec, 9 + 2.0, 3.45, 0.05, { r: 0.05 });
  box(scene, 4.35, 0.35, 0.8, 0xf6f3ec, 9, 6.72, 0.05, { r: 0.05 });

  // lights
  S.hemi = new THREE.HemisphereLight(0xfff1dc, 0x7a5a44, 1.25); scene.add(S.hemi);
  S.key = new THREE.DirectionalLight(0xfff0d8, 1.7); S.key.position.set(8, 26, 6); S.key.target.position.set(0, 0, 13);
  S.key.castShadow = true; S.key.shadow.mapSize.set(1024, 1024); Object.assign(S.key.shadow.camera, { left: -20, right: 20, top: 20, bottom: -20 });
  S.key.shadow.bias = -0.0005; scene.add(S.key); scene.add(S.key.target);
  S.moon = new THREE.DirectionalLight(0x86a2e0, 0); S.moon.position.set(-34, 14, 8); S.moon.target.position.set(4, 3, 15); scene.add(S.moon); scene.add(S.moon.target);
  S.ceilL = new THREE.PointLight(0xffd9a0, 0, 40, 1.3); S.ceilL.position.set(0, 10.6, 13); scene.add(S.ceilL);
  S.fill = new THREE.PointLight(0xffc890, 0, 20, 1.6); scene.add(S.fill);

  // window (left wall, x=-15) with curtains
  S.nightTex = viewTex(true); S.dayTex = viewTex(false);
  const win = SETS.windowWall(scene, -14.85, 7.6, 13, 7, 5.6, Math.PI / 2,
    { map: S.nightTex, emissiveMap: S.nightTex, emissive: new THREE.Color(0xffffff), emissiveIntensity: 0.85, roughness: 0.3 });
  S.winMat = win.children.find((m) => m.material && m.material.emissiveMap).material;
  for (const dz of [-4.6, 4.6]) box(scene, 0.4, 9.2, 1.8, 0xb04a5a, -14.6, 7.0, 13 + dz, { r: 0.2 });
  box(scene, 0.3, 0.3, 12, 0x5a3a22, -14.5, 11.7, 13, { r: 0.1 });

  // chandelier
  box(scene, 0.15, 2.6, 0.15, 0x3a2a20, 0, 12.7, 13, { r: 0.04 });
  const ring = new THREE.Mesh(geo('chring', () => new THREE.TorusGeometry(1.6, 0.1, 8, 32)), mat(0x8a6a3a, { roughness: 0.4, metalness: 0.5 }));
  ring.rotation.x = Math.PI / 2; ring.position.set(0, 11.4, 13); scene.add(ring);
  S.bulbMat = new THREE.MeshStandardMaterial({ color: 0xfff4dc, emissive: new THREE.Color(0xffd9a0), emissiveIntensity: 1.8, roughness: 0.3 });
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    box(scene, 0.08, 0.5, 0.08, 0x8a6a3a, Math.cos(a) * 1.6, 11.6, 13 + Math.sin(a) * 1.6, { r: 0.02, cast: false });
    const b = new THREE.Mesh(geo('bulb', () => new THREE.SphereGeometry(0.3, 14, 10)), S.bulbMat);
    b.position.set(Math.cos(a) * 1.6, 12.0, 13 + Math.sin(a) * 1.6); scene.add(b);
  }

  // table + cloth + legs
  box(scene, 16.6, 1.0, 6.0, 0xf6f2ea, 0, TABLE_Y - 0.5, 13, { r: 0.12 });
  for (const [lx, lz] of [[-7.4, 10.7], [7.4, 10.7], [-7.4, 15.3], [7.4, 15.3]]) box(scene, 0.5, 3.4, 0.5, 0x7a4f32, lx, 1.7, lz, { r: 0.08 });
  // confetti
  const conf = [0xf26d9c, 0x5aa9f0, 0xf7c948, 0x5fd3b0, 0x9b6fe0];
  for (let i = 0; i < 70; i++) {
    const x = -7.8 + ((i * 37) % 156) / 10, z = 10.2 + ((i * 53) % 56) / 10;
    if (Math.abs(x) < 2.4 && Math.abs(z - CAKE[2]) < 2.4) continue;
    const m = box(scene, 0.2, 0.02, 0.2, conf[i % 5], x, TABLE_Y + 0.01, z, { r: 0.0, cast: false }); m.rotation.y = i;
  }
  const plate = (x, z) => { const m = new THREE.Mesh(geo('pl', () => new THREE.CylinderGeometry(1.0, 0.85, 0.12, 24)), mat(0xffffff, { roughness: 0.3 })); m.position.set(x, TABLE_Y + 0.06, z); scene.add(m); };
  const cup = (x, z, c) => { const m = new THREE.Mesh(geo('cup', () => new THREE.CylinderGeometry(0.34, 0.28, 0.9, 16)), mat(c, { roughness: 0.4 })); m.position.set(x, TABLE_Y + 0.45, z); m.castShadow = true; scene.add(m); };
  plate(-4.6, 15.0); plate(4.6, 15.0); plate(-2.6, 11.0); plate(3.4, 11.0);
  cup(-3.0, 15.3, 0x5aa9f0); cup(6.1, 15.2, 0xf26d9c); cup(-4.1, 10.8, 0xf7c948); cup(1.9, 10.7, 0x5fd3b0); cup(2.1, 15.5, 0x9b6fe0);

  // chairs
  S.chairs = {};
  for (const [n, [x, z, ry]] of Object.entries(SEATS)) {
    if (n === 'extra') continue;
    S.chairs[n] = chair(scene, x, z, ry);
  }
  // the extra chair: old dark wood, tall open back with finials, red cushion
  {
    const [x, z, ry] = SEATS.extra, cw = 0x3a2418;
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g); S.chairs.extra = g;
    box(g, 3.2, 0.4, 2.9, cw, 0, 2.6, 0, { r: 0.08 });
    box(g, 2.9, 0.3, 2.6, 0x7a1f2a, 0, 2.95, 0.05, { r: 0.12 });
    for (const lx of [-1.4, 1.4]) { box(g, 0.36, 6.6, 0.36, cw, lx, 2.8 + 3.3 - 1.3, -1.3, { r: 0.06 });
      const f = new THREE.Mesh(geo('fin', () => new THREE.SphereGeometry(0.3, 12, 10)), mat(cw, { roughness: 0.4 })); f.position.set(lx, 2.8 + 6.6 - 1.3 + 0.25, -1.3); g.add(f); }
    box(g, 3.2, 0.7, 0.36, cw, 0, 7.9, -1.3, { r: 0.12 }); box(g, 2.6, 0.3, 0.3, cw, 0, 4.6, -1.3, { r: 0.06 });
    for (const sx of [-0.6, 0, 0.6]) box(g, 0.24, 3.1, 0.24, cw, sx, 6.2, -1.3, { r: 0.05 });
    for (const [lx, lz] of [[-1.35, -1.2], [1.35, -1.2], [-1.35, 1.2], [1.35, 1.2]]) box(g, 0.34, 2.5, 0.34, cw, lx, 1.25, lz, { r: 0.05 });
  }
  // a balloon tied to Tyler's chair + a hat left on his seat
  S.tylerHatSeat = partyHat('#5aa9f0', '#ffffff'); S.tylerHatSeat.rotation.z = Math.PI / 2 - 0.25; S.tylerHatSeat.position.set(0.3, 3.15, 0.2);
  S.chairs.tyler.add(S.tylerHatSeat);

  // banner on the back wall
  const ban = new THREE.Mesh(new THREE.PlaneGeometry(18, 18 * 380 / 2048), new THREE.MeshStandardMaterial({ map: bannerTex(), transparent: true, roughness: 0.8 }));
  ban.rotation.y = Math.PI; ban.position.set(0, 10.8, 25.9); scene.add(ban);

  // balloons
  S.balloons = [];
  const bcol = [0xf26d9c, 0x5aa9f0, 0xf7c948, 0x9b6fe0, 0x5fd3b0, 0xf08a3c];
  const balloon = (x, y, z, c, anchorY = 0.2, parent = scene) => {
    const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g);
    const b = new THREE.Mesh(geo('bal', () => new THREE.SphereGeometry(0.9, 20, 16)), mat(c, { roughness: 0.25 }));
    b.scale.set(1, 1.18, 1); b.castShadow = true; g.add(b);
    box(g, 0.18, 0.2, 0.18, c, 0, -1.08, 0, { r: 0.05, cast: false });
    const len = y - anchorY - 1.1;
    const s = new THREE.Mesh(geo('str' + len.toFixed(1), () => new THREE.BoxGeometry(0.03, len, 0.03)), mat(0xeeeeee));
    s.position.y = -1.1 - len / 2; g.add(s);
    S.balloons.push({ g, x, y, z, seed: S.balloons.length });
    return g;
  };
  balloon(-12.2, 9.6, 23.4, bcol[0]); balloon(-11.0, 8.9, 24.2, bcol[1]); balloon(-13.0, 8.4, 24.4, bcol[2]);
  balloon(12.0, 9.4, 23.6, bcol[3]); balloon(13.0, 8.7, 22.4, bcol[4]); balloon(11.2, 8.2, 24.5, bcol[5]);
  balloon(12.4, 9.4, 2.6, bcol[2]); balloon(13.3, 8.6, 1.8, bcol[0]);
  S.tylerBalloon = balloon(-2.6 - 1.4, 9.4, 8.2 - 1.5, 0x5aa9f0, 6.8);
  S.bob = (T) => S.balloons.forEach((b) => {
    b.g.position.set(b.x + noise1(T * 0.4, b.seed) * 0.12, b.y + noise1(T * 0.5, b.seed + 3) * 0.15, b.z);
    b.g.rotation.z = noise1(T * 0.45, b.seed + 7) * 0.06;
  });

  // presents on a side table (right wall)
  box(scene, 3.4, 3.6, 6, 0x7a4f32, 13.0, 1.8, 6.5, { r: 0.1 });
  const gift = (x, z, w, h, c, rib) => { box(scene, w, h, w, c, x, 3.6 + h / 2, z, { r: 0.06 }); box(scene, w + 0.04, h + 0.04, 0.22, rib, x, 3.6 + h / 2, z, { r: 0.02 }); box(scene, 0.22, h + 0.04, w + 0.04, rib, x, 3.6 + h / 2, z, { r: 0.02 }); };
  gift(13.0, 4.8, 1.6, 1.4, 0x5aa9f0, 0xf7c948); gift(12.9, 6.9, 1.9, 1.1, 0xf26d9c, 0xffffff); gift(13.1, 8.6, 1.3, 1.7, 0x5fd3b0, 0xf26d9c);
  // light switch by the door
  box(scene, 0.7, 1.1, 0.12, 0xf6f3ec, 6.0, 5.2, 0.06, { r: 0.04 });
  S.switchK = box(scene, 0.22, 0.4, 0.14, 0xe6e0d4, 6.0, 5.3, 0.14, { r: 0.03 });

  // the cake
  S.cake = makeCake(scene);
  S.cake.g.position.set(...CAKE);
  // breath puffs (Tyler blowing)
  S.puffs = [];
  const pg = glowSprite();
  for (let i = 0; i < 8; i++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: pg, color: 0xdfe8ff, transparent: true, opacity: 0, depthWrite: false })); scene.add(sp); S.puffs.push(sp); }
  S.blow = (from, to, k) => {
    S.puffs.forEach((sp, i) => {
      const ph = k * 2.0 - i * 0.12;
      if (k < 0 || ph < 0 || ph > 1) { sp.material.opacity = 0; return; }
      sp.position.set(lerp(from[0], to[0], ph) + Math.sin(i * 2.1) * 0.3 * ph, lerp(from[1], to[1], ph), lerp(from[2], to[2], ph));
      sp.scale.setScalar(0.2 + ph * 0.5); sp.material.opacity = 0.22 * Math.sin(ph * Math.PI);
    });
  };

  // people
  S.girl = addChar(S, 'girl', LOOKS.girl); wearHat(S.girl, '#f7c948', '#f26d9c');
  S.mom = addChar(S, 'mom', LOOKS.mom); wearHat(S.mom, '#9b6fe0', '#ffffff', -0.1);
  S.dad = addChar(S, 'dad', LOOKS.dad); wearHat(S.dad, '#5fd3b0', '#ffffff', 0.15);
  S.grandma = addChar(S, 'grandma', GRANDMA); wearHat(S.grandma, '#f26d9c', '#ffffff', -0.18, 1.36);
  S.tyler = addChar(S, 'tyler', TYLER); wearHat(S.tyler, '#5aa9f0', '#ffffff', 0.2);
  S.shade = addChar(S, 'shade', SHADE); S.shadeHat = wearHat(S.shade, '#f26d9c', '#ffffff', 0.1);
  S.shade.faceMat.emissive = new THREE.Color(0xfff2d0);

  S.sit = (c, seat, p = {}) => {
    const [x, z, ry] = SEATS[seat]; const sc = c.o.scale || 1;
    c.root.visible = true; c.at(x, 2.8 - 1.85 * sc, z, ry);
    c.pose({ sit: true, armL: [-1.2, 0, 0.12], armR: [-1.2, 0, -0.12], ...p });
    return c;
  };

  // light states
  const set = (o) => {
    S.hemi.color.set(o.sky); S.hemi.groundColor.set(o.gnd); S.hemi.intensity = o.hemi;
    S.key.intensity = o.key; S.key.color.set(o.keyC ?? 0xfff0d8);
    S.ceilL.intensity = o.ceil; S.bulbMat.emissiveIntensity = o.bulbs;
    S.moon.intensity = o.moon;
    S.winMat.map = S.winMat.emissiveMap = o.day ? S.dayTex : S.nightTex; S.winMat.emissiveIntensity = o.win;
  };
  S.MODES = {
    lit: { sky: 0xfff1dc, gnd: 0x7a5a44, hemi: 1.15, key: 1.2, ceil: 50, bulbs: 1.8, moon: 0, win: 0.85 },
    candle: { sky: 0x404c80, gnd: 0x1a1210, hemi: 0.32, key: 0, ceil: 0, bulbs: 0.02, moon: 0.28, win: 0.75 },
    dark: { sky: 0x3a4a80, gnd: 0x141018, hemi: 0.65, key: 0, ceil: 0, bulbs: 0.02, moon: 1.3, win: 0.85 },
    day: { sky: 0xf4f8ff, gnd: 0x8a7a64, hemi: 1.4, key: 2.0, keyC: 0xfff6e8, ceil: 0, bulbs: 0.1, moon: 0, win: 1.0, day: true },
  };
  S.setMode = (m) => {
    set(S.MODES[m]); S.mode = m; S.fill.intensity = 0;
    S.chairs.extra.visible = true; S.chairs.tyler.visible = true; S.tylerHatSeat.visible = false; S.tylerBalloon.visible = true;
    S.shadeHat.visible = false; S.cake.g.visible = true; S.cake.g.position.set(...CAKE); S.cake.g.scale.setScalar(0.85); S.cake.setCount(10);
    S.cake.showNums(0); S.cake.smoke.forEach((s) => { s.material.opacity = 0; }); S.blow(null, null, -1);
  };
  S.reset = (m, T) => {
    for (const c of Object.values(S.chars)) { c.root.visible = false; c.root.rotation.set(0, 0, 0); c.setFace('neutral'); }
    S.setMode(m); S.bob(T); S.switchK.position.y = 5.3;
  };
  S.setMode('lit');
  return S;
}
