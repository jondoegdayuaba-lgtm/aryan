// Sets for "The Snowman": the street under snow (day + night) with the snowman, round footprints
// and Dad's car; the girl's bedroom with a snowy window; the kitchen.
import * as THREE from 'three';
import { box, mat, rbox, geo, canvasTex, glowSprite } from '/src/lib.js';
import { Character, LOOKS } from '/src/char.js';
import * as SETS from '/src/sets.js';
import { makeStreet5, makeKitchen5 } from '/ep/wave/sets.js';

const SNOW = 0xf1f5fb;
const near = (m, x, y, z, e = 0.05) => Math.abs(m.position.x - x) < e && Math.abs(m.position.y - y) < e && Math.abs(m.position.z - z) < e;
function addChar(S, name, look) { const c = new Character(look); c.root.visible = false; S.scene.add(c.root); S.chars[name] = c; return c; }

// ---------- the snowman ----------
export function makeSnowman({ glasses = false, scarf = null } = {}) {
  const g = new THREE.Group();
  const sm = new THREE.MeshStandardMaterial({ color: 0xf6f9ff, roughness: 0.92 });
  const sg = geo('snowSphere', () => new THREE.SphereGeometry(1, 32, 24));
  const ball = (r, y, parent = g) => { const m = new THREE.Mesh(sg, sm); m.scale.setScalar(r); m.position.y = y; m.castShadow = m.receiveShadow = true; parent.add(m); return m; };
  const base = new THREE.Group(); g.add(base); ball(1.75, 1.45, base);
  const mid = new THREE.Group(); mid.position.y = 3.9; g.add(mid); ball(1.25, 0, mid);
  const head = new THREE.Group(); head.position.y = 5.75; g.add(head); ball(0.92, 0, head);
  const coal = new THREE.MeshStandardMaterial({ color: 0x111114, roughness: 0.4, emissive: new THREE.Color(0xff3b2a), emissiveIntensity: 0 });
  const cg = geo('coal', () => new THREE.IcosahedronGeometry(1, 1));
  const lump = (parent, x, y, z, r) => { const m = new THREE.Mesh(cg, coal); m.position.set(x, y, z); m.scale.setScalar(r); parent.add(m); return m; };
  lump(head, -0.32, 0.22, 0.82, 0.13); lump(head, 0.32, 0.22, 0.82, 0.13);
  const carrot = new THREE.Mesh(geo('carrot', () => { const c = new THREE.ConeGeometry(0.15, 1.0, 14); c.rotateX(Math.PI / 2); return c; }),
    mat(0xf27a1d, { roughness: 0.6 }));
  carrot.position.set(0, 0.0, 1.35); head.add(carrot);
  const stones = [];
  for (let i = 0; i < 7; i++) stones.push(lump(head, 0, 0, 0, 0.075));
  const setGrin = (k) => {   // 0 = small smile, 1 = huge grin
    const n = stones.length;
    for (let i = 0; i < n; i++) {
      const a = (i / (n - 1) - 0.5) * (1.6 + 1.1 * k);
      const r = 0.42 + 0.12 * k;
      const x = Math.sin(a) * r, y = -0.25 - Math.cos(a) * 0.22 * (1 + 0.8 * k) + 0.1 * k;
      const z = Math.sqrt(Math.max(0.05, 0.92 * 0.92 - x * x - y * y));
      stones[i].position.set(x, y, z);
    }
  };
  setGrin(0);
  for (let i = 0; i < 3; i++) lump(mid, 0, 0.55 - i * 0.48, Math.sqrt(1.25 * 1.25 - (0.55 - i * 0.48) ** 2) - 0.02, 0.1);
  // stick arms
  const stick = mat(0x5a3a22, { roughness: 0.9 });
  const sgeo = geo('stick', () => new THREE.CylinderGeometry(0.06, 0.08, 1, 8));
  const arms = [];
  for (const s of [-1, 1]) {
    const arm = new THREE.Group(); arm.position.set(s * 1.05, 0.25, 0); mid.add(arm);
    const a = new THREE.Mesh(sgeo, stick); a.scale.y = 2.0; a.position.set(s * 0.95, 0.35, 0); a.rotation.z = -s * 1.2; arm.add(a);
    for (const [dx, dy, rz] of [[0.3, 0.2, 0.4], [0.35, -0.1, -0.5]]) {
      const f = new THREE.Mesh(sgeo, stick); f.scale.y = 0.55; f.position.set(s * (1.75 + dx * 0.6), 0.72 + dy, 0); f.rotation.z = -s * (1.2 + rz); arm.add(f);
    }
    arm.userData.s = s; arms.push(arm);
  }
  if (scarf) {
    const sc = mat(scarf, { roughness: 0.9 });
    const ring = new THREE.Mesh(geo('scarf', () => new THREE.TorusGeometry(0.92, 0.2, 10, 24)), sc); ring.rotation.x = Math.PI / 2; ring.position.y = 4.95; g.add(ring);
    box(g, 0.45, 1.2, 0.16, scarf, 0.45, 4.35, 0.95, { r: 0.06 });
  }
  if (glasses) {
    const gm = { r: 0.02 };
    for (const x of [-0.32, 0.32]) {
      box(head, 0.48, 0.06, 0.05, 0x151515, x, 0.45, 0.88, gm); box(head, 0.48, 0.06, 0.05, 0x151515, x, 0.0, 0.88, gm);
      box(head, 0.06, 0.48, 0.05, 0x151515, x - 0.21, 0.22, 0.88, gm); box(head, 0.06, 0.48, 0.05, 0x151515, x + 0.21, 0.22, 0.88, gm);
    }
    box(head, 0.18, 0.05, 0.05, 0x151515, 0, 0.3, 0.9, gm);
    for (const s of [-1, 1]) box(head, 0.05, 0.05, 0.7, 0x151515, s * 0.55, 0.42, 0.55, gm);
  }
  g.traverse((m) => { if (m.isMesh) { m.castShadow = true; } });
  return { g, base, mid, head, arms, coal, setGrin, stones, carrot,
    reset() { base.position.set(0, 0, 0); base.scale.set(1, 1, 1); base.rotation.set(0, 0, 0);
      mid.position.set(0, 3.9, 0); mid.rotation.set(0, 0, 0); head.position.set(0, 5.75, 0); head.rotation.set(0, 0, 0);
      arms.forEach((a) => a.rotation.set(0, 0, 0)); coal.emissiveIntensity = 0; setGrin(0); } };
}

// ---------- falling snow ----------
function snowfall(scene, n = 2200, size = [44, 30, 44], seed = 7) {
  let s = seed; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const base = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) { base[i * 4] = (r() - 0.5) * size[0]; base[i * 4 + 1] = r() * size[1]; base[i * 4 + 2] = (r() - 0.5) * size[2]; base[i * 4 + 3] = r() * 6.28; }
  const pos = new Float32Array(n * 3);
  const geom = new THREE.BufferGeometry(); geom.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const pts = new THREE.Points(geom, new THREE.PointsMaterial({ map: glowSprite(), size: 0.42, transparent: true, depthWrite: false, color: 0xffffff, opacity: 0.95 }));
  pts.frustumCulled = false; scene.add(pts);
  return {
    pts,
    at(T, c, speed = 1.6) {
      for (let i = 0; i < n; i++) {
        const y = ((base[i * 4 + 1] - T * speed) % size[1] + size[1]) % size[1];
        pos[i * 3] = c[0] + base[i * 4] + 0.6 * Math.sin(T * 0.8 + base[i * 4 + 3]);
        pos[i * 3 + 1] = c[1] - size[1] / 2 + y;
        pos[i * 3 + 2] = c[2] + base[i * 4 + 2] + 0.4 * Math.cos(T * 0.6 + base[i * 4 + 3]);
      }
      geom.attributes.position.needsUpdate = true;
    },
  };
}

function snowify(scene) {
  const clones = new Map();
  const c = new THREE.Color(), hsl = {};
  scene.traverse((m) => {
    if (!m.isMesh || !m.material || !m.material.color || m.material.map) return;
    m.material.color.getHSL(hsl);
    if (hsl.h > 0.2 && hsl.h < 0.45 && hsl.s > 0.25) {
      if (!clones.has(m.material.uuid)) { const k = m.material.clone(); k.color.setHex(SNOW); k.roughness = 0.95; clones.set(m.material.uuid, k); }
      m.material = clones.get(m.material.uuid);
    }
  });
}

// ---------- the street under snow ----------
export function makeSnowStreet(night) {
  const S = makeStreet5(night);
  const scene = S.scene;
  snowify(scene);
  if (!night) { scene.fog = new THREE.Fog(0xdfe9f5, 60, 300); }
  scene.traverse((m) => { if (m.isHemisphereLight && !night) m.groundColor.setHex(0xd6deec); });
  // snow on the roofs
  const snowMat = new THREE.MeshStandardMaterial({ color: SNOW, roughness: 0.95 });
  for (const h of S.houses) {
    h.g.children.filter((m) => m.isMesh && Math.abs(m.rotation.z) > 0.3 && m.position.y > 14).forEach((m) => {
      const k = new THREE.Mesh(m.geometry, snowMat); k.position.copy(m.position); k.position.y += 0.32; k.rotation.copy(m.rotation); k.scale.set(0.97, 0.7, 0.98); h.g.add(k);
    });
    box(h.g, 14.4, 0.35, 5.8, SNOW, 0, 9.35, 2.3, { r: 0.12 });   // porch roof snow
  }
  // snow banks along the curbs, sidewalks dusted
  for (const s of [-1, 1]) box(scene, 900, 0.7, 1.3, SNOW, 0, 0.3, s * 9.3, { r: 0.3, cast: false });
  scene.traverse((m) => { if (m.isMesh && m.material && m.material.map && m.position.y === 0.2 && Math.abs(Math.abs(m.position.z) - 13) < 0.01) { m.material = m.material.clone(); m.material.color.setHex(0xdfe6f2); } });
  // Dad's car in the driveway, under snow
  const car = S.cars[0]; car.position.set(23.5, 0, -22); car.rotation.y = Math.PI / 2; S.dadCar = car;
  box(car, 4.6, 0.35, 3.8, SNOW, -0.4, 4.85, 0, { r: 0.15 }); box(car, 2.9, 0.3, 4.0, SNOW, 3.1, 2.95, 0, { r: 0.12 });
  const drive = new THREE.Mesh(new THREE.PlaneGeometry(7, 22), mat(0xc9d2e2, { roughness: 0.95 })); drive.rotation.x = -Math.PI / 2; drive.position.set(23.5, 0.03, -21); scene.add(drive);
  // the snowmen
  S.sm = makeSnowman(); scene.add(S.sm.g);
  S.sm2 = makeSnowman({ glasses: true, scarf: 0x4f9a5a }); scene.add(S.sm2.g);
  S.sm.g.visible = S.sm2.g.visible = false;
  // a round dent where the snowman used to stand
  S.dent = new THREE.Mesh(new THREE.CircleGeometry(1.6, 28), mat(0x8e9cba, { roughness: 1 })); S.dent.rotation.x = -Math.PI / 2; S.dent.visible = false; scene.add(S.dent);
  // snow puff for the kick
  S.puff = []; for (let i = 0; i < 14; i++) { const p = new THREE.Mesh(geo('snowSphere', () => new THREE.SphereGeometry(1, 32, 24)), snowMat); p.visible = false; scene.add(p); S.puff.push(p); }
  // round footprints circling the house
  const pm = new THREE.MeshStandardMaterial({ color: 0x2f3a5c, roughness: 1 });
  const pg = new THREE.CircleGeometry(0.62, 18);
  S.prints = [];
  const N = 96;
  for (let i = 0; i < N; i++) {
    const a = Math.PI * 0.62 + (i / N) * Math.PI * 2;
    const x = Math.cos(a) * 17.5, z = -38 + Math.sin(a) * 15.5;
    const tx = -Math.sin(a), tz = Math.cos(a);
    const side = i % 2 ? 0.45 : -0.45;
    const m = new THREE.Mesh(pg, pm); m.rotation.x = -Math.PI / 2; m.position.set(x + tz * side, 0.035, z - tx * side); m.visible = false; scene.add(m); S.prints.push(m);
  }
  S.setPrints = (k) => S.prints.forEach((m, i) => { m.visible = i < Math.floor(k * N); });
  S.snow = snowfall(scene);
  S.dad = addChar(S, 'dad', { ...LOOKS.dad }); S.mom = addChar(S, 'momS', LOOKS.mom); S.girlS = addChar(S, 'girlS', LOOKS.girl);
  return S;
}

// ---------- the girl's bedroom, winter ----------
const viewCache = new Map();
function drawSnowView(state) {
  return canvasTex(512, 512, (c, W, H) => {
    const day = state === 'day' || state === 'smDay';
    const sky = c.createLinearGradient(0, 0, 0, H);
    if (day) { sky.addColorStop(0, '#9cc6ee'); sky.addColorStop(1, '#e4eef8'); } else { sky.addColorStop(0, '#050a22'); sky.addColorStop(1, '#1c2c62'); }
    c.fillStyle = sky; c.fillRect(0, 0, W, H);
    // houses with snowy roofs
    const hc = day ? '#c9b8d8' : '#2c2a48', rc = day ? '#f4f7fc' : '#b8c4e0';
    for (const [x, y, w, h] of [[-30, 250, 170, 160], [170, 230, 190, 180], [380, 260, 170, 150]]) {
      c.fillStyle = hc; c.fillRect(x, y, w, h);
      c.fillStyle = rc; c.beginPath(); c.moveTo(x - 14, y + 4); c.lineTo(x + w / 2, y - 60); c.lineTo(x + w + 14, y + 4); c.fill();
      c.fillStyle = day ? '#8fb8de' : '#ffcf7a'; c.fillRect(x + 24, y + 40, 32, 32); c.fillStyle = day ? '#8fb8de' : '#1a2040'; c.fillRect(x + w - 56, y + 40, 32, 32);
    }
    // snowy ground
    c.fillStyle = day ? '#f4f7fc' : '#7f8fbf'; c.fillRect(0, 400, W, 112);
    c.fillStyle = day ? 'rgba(255,255,255,0.9)' : 'rgba(255,255,255,0.75)';
    for (let i = 0; i < 160; i++) { const x = (i * 97 + 13) % W, y = (i * 61 + 7) % H; c.beginPath(); c.arc(x, y, 1.5 + (i % 3), 0, 7); c.fill(); }
    if (state.startsWith('twig')) {
      const up = state.endsWith('1');
      c.strokeStyle = '#1b1208'; c.lineCap = 'round';
      const bx = 220, by = up ? 250 : 285;
      c.lineWidth = 18; c.beginPath(); c.moveTo(540, 470); c.lineTo(bx, by); c.stroke();
      c.lineWidth = 10; c.beginPath(); c.moveTo(bx + 40, by + 18); c.lineTo(bx - 40, by - 60); c.moveTo(bx + 20, by + 8); c.lineTo(bx - 70, by + 10); c.moveTo(bx + 60, by + 26); c.lineTo(bx + 10, by - 80); c.stroke();
      c.lineWidth = 6; c.beginPath(); c.moveTo(bx - 40, by - 60); c.lineTo(bx - 70, by - 70); c.moveTo(bx - 70, by + 10); c.lineTo(bx - 95, by - 5); c.stroke();
    }
    if (state === 'smDay') {
      c.fillStyle = 'rgba(150,170,205,0.55)'; c.beginPath(); c.ellipse(256, 500, 110, 22, 0, 0, 7); c.fill();
      c.fillStyle = '#f7faff'; c.beginPath(); c.arc(256, 455, 66, 0, 7); c.fill(); c.beginPath(); c.arc(256, 372, 46, 0, 7); c.fill();
      c.fillStyle = '#4f9a5a'; c.fillRect(214, 404, 84, 14);
      c.strokeStyle = '#141418'; c.lineWidth = 5; c.strokeRect(226, 350, 24, 18); c.strokeRect(262, 350, 24, 18); c.beginPath(); c.moveTo(250, 358); c.lineTo(262, 358); c.stroke();
      c.fillStyle = '#141418'; for (const x of [238, 274]) { c.beginPath(); c.arc(x, 359, 5, 0, 7); c.fill(); }
      c.fillStyle = '#f27a1d'; c.beginPath(); c.moveTo(252, 372); c.lineTo(260, 372); c.lineTo(256, 386); c.fill();
      c.fillStyle = '#141418'; for (let i = 0; i < 7; i++) { const a = (i / 6 - 0.5) * 2.2; c.beginPath(); c.arc(256 + Math.sin(a) * 22, 388 + Math.cos(a) * 6, 3, 0, 7); c.fill(); }
    }
    if (state === 'face') {
      const g = c.createRadialGradient(256, 470, 30, 256, 470, 260); g.addColorStop(0, '#eef3ff'); g.addColorStop(1, '#9aa8d0');
      c.fillStyle = g; c.beginPath(); c.arc(256, 470, 230, 0, 7); c.fill();
      c.fillStyle = '#ff5a3a'; for (const x of [176, 336]) { c.beginPath(); c.arc(x, 390, 24, 0, 7); c.fill(); }
      c.fillStyle = '#ffd6c8'; for (const x of [176, 336]) { c.beginPath(); c.arc(x, 390, 9, 0, 7); c.fill(); }
      c.fillStyle = '#f27a1d'; c.beginPath(); c.moveTo(240, 430); c.lineTo(272, 430); c.lineTo(256, 470); c.fill();
      c.fillStyle = '#141418'; for (let i = 0; i < 9; i++) { const a = (i / 8 - 0.5) * 2.6; c.beginPath(); c.arc(256 + Math.sin(a) * 120, 470 + Math.cos(a) * 40, 11, 0, 7); c.fill(); }
    }
  });
}
function snowViewTex(state) { if (!viewCache.has(state)) viewCache.set(state, drawSnowView(state)); return viewCache.get(state); }

export function makeRoom6() {
  const S = SETS.makeBedroom();
  const scene = S.scene;
  scene.traverse((m) => {
    if (!m.isMesh) return;
    if (m.geometry.type === 'PlaneGeometry' && m.parent !== scene && Math.abs(m.parent.position.x - 7.5) < 0.01 && Math.abs(m.parent.position.y - 8) < 0.01) S.winGlass = m;
    if (m.geometry.type === 'CircleGeometry' && near(m, 8.6, 9.3, 0.45)) m.visible = false;
    if (m.position.y > 4 && m.position.y < 5 && m.position.x > 6.5 && m.position.x < 12.5 && m.position.z < 1.5) m.visible = false;
  });
  box(scene, 5.2, 2.6, 2.8, 0xf6f3ec, 7.5, 1.3, 1.4, { r: 0.08 });
  box(scene, 5.0, 0.4, 2.6, 0x7cc6ea, 7.5, 2.8, 1.45, { r: 0.15 });
  S.viewMat = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: new THREE.Color(0xffffff), emissiveMap: snowViewTex('night'), emissiveIntensity: 0.9 });
  S.winGlass.material = S.viewMat;
  S.setView = (state, k = 0.9) => { const t = snowViewTex(state); if (S.viewMat.emissiveMap !== t) { S.viewMat.emissiveMap = t; S.viewMat.needsUpdate = true; } S.viewMat.emissiveIntensity = k; };
  S.winLight = new THREE.PointLight(0x9fb4ff, 6, 16, 1.5); S.winLight.position.set(7.5, 7.5, 3.0); scene.add(S.winLight);
  S.fill = new THREE.PointLight(0xc8d4ff, 0, 14, 1.5); scene.add(S.fill);
  S.dayLight = new THREE.HemisphereLight(0xe8f2ff, 0x8a7a9a, 0); scene.add(S.dayLight);
  return S;
}

export function makeKitchen6() {
  const S = makeKitchen5();
  addChar(S, 'dad', LOOKS.dad);
  return S;
}
