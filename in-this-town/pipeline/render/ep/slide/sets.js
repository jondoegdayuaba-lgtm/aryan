// Sets for "The Tube Slide": a small fenced park at dusk (tube slide tower, swings, sandbox, bench,
// lamp posts that flicker on), houses across the street, and the "other" park: same place, lights out,
// houses dark, cold fog. Plus a long striped tunnel (far away) for the endless slide.
import * as THREE from 'three';
import { box, mat, rbox, geo, canvasTex, glowSprite, noise1, clamp, lerp, skyDome } from '/src/lib.js';
import { Character, LOOKS } from '/src/char.js';
import * as SETS from '/src/sets.js';

const FONT = 'Montserrat, Arial Black, sans-serif';
export const TOWER = [6, 0, -5];          // slide tower centre (platform 5x5 at y 8)
export const PLAT_Y = 8;
export const GATE = [0, 0, 28];

function addChar(S, name, look) {
  const c = new Character(look); c.root.visible = false; S.scene.add(c.root); S.chars[name] = c; return c;
}

function ringTex() {
  return canvasTex(256, 64, (g, W, H) => {
    g.fillStyle = '#f2c230'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#e0a91a'; g.fillRect(W * 0.5, 0, W * 0.5, H);
    g.fillStyle = '#7a5208'; g.fillRect(W * 0.49, 0, W * 0.03, H); g.fillRect(0, 0, W * 0.015, H);
    g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(0, H * 0.18, W, H * 0.06);
  }, { repeat: [1, 1] });
}

// helix from the platform edge, one full clockwise turn down, then out toward +z
export function slideCurve() {
  const pts = [new THREE.Vector3(TOWER[0] + 1.0, PLAT_Y + 1.25, TOWER[2] - 0.4), new THREE.Vector3(TOWER[0] + 2.6, PLAT_Y + 1.0, TOWER[2])];
  for (let i = 0; i <= 16; i++) {
    const t = i / 16, a = Math.PI - t * 2 * Math.PI;
    pts.push(new THREE.Vector3(TOWER[0] + 6 + 3 * Math.cos(a), PLAT_Y + 0.6 - 6.6 * t, TOWER[2] + 1 + 3 * Math.sin(a)));
  }
  pts.push(new THREE.Vector3(TOWER[0] + 3, 1.5, TOWER[2] + 3.6));
  pts.push(new THREE.Vector3(TOWER[0] + 3, 1.25, TOWER[2] + 5.6));
  return new THREE.CatmullRomCurve3(pts);
}

function lamp(p, x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z); p.add(g);
  const pole = new THREE.Mesh(geo('pole2', () => new THREE.CylinderGeometry(0.24, 0.32, 11, 12)), mat(0x262a35, { roughness: 0.4 }));
  pole.position.y = 5.5; pole.castShadow = true; g.add(pole);
  box(g, 1.4, 0.35, 1.4, 0x262a35, 0, 11.3, 0, { r: 0.1 });
  const lm = new THREE.MeshStandardMaterial({ color: 0xfff1c2, emissive: new THREE.Color(0xffc56b), emissiveIntensity: 0, roughness: 0.25 });
  const head = new THREE.Mesh(rbox(1.05, 1.3, 1.05, 0.12), lm); head.position.y = 10.4; g.add(head);
  box(g, 1.3, 0.28, 1.3, 0x262a35, 0, 9.65, 0, { r: 0.08 });
  const light = new THREE.PointLight(0xffc27a, 0, 34, 1.5); light.position.set(0, 9.6, 0); g.add(light);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowSprite(), color: 0xffc56b, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, opacity: 0 }));
  halo.scale.set(5, 5, 1); halo.position.y = 10.4; g.add(halo);
  return { g, lm, light, halo, set(k) { lm.emissiveIntensity = 3.0 * k; light.intensity = 90 * k; halo.material.opacity = 0.5 * k; } };
}

function signTex(lines, bg = '#f4f1e6', fg = '#b3261e') {
  return canvasTex(512, 384, (g, W, H) => {
    g.fillStyle = bg; g.fillRect(0, 0, W, H);
    g.strokeStyle = fg; g.lineWidth = 18; g.strokeRect(14, 14, W - 28, H - 28);
    g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
    lines.forEach((l, i) => { g.font = `900 ${i === 0 ? 86 : 70}px ${FONT}`; g.fillText(l, W / 2, H / 2 + (i - (lines.length - 1) / 2) * 96); });
  });
}

export function makePark() {
  const scene = new THREE.Scene();
  const S = { scene, chars: {} };
  S.skyDusk = skyDome(scene, 0x2d3577, 0xf3a06a);
  S.skyOther = skyDome(scene, 0x0a0f20, 0x2a3552); S.skyOther.visible = false;
  scene.fog = new THREE.Fog(0x8a6f8e, 70, 260);
  S.hemi = new THREE.HemisphereLight(0xffc8a0, 0x3a4a3a, 0.9); scene.add(S.hemi);
  S.sun = new THREE.DirectionalLight(0xffa070, 1.6); S.sun.position.set(-90, 34, 30); S.sun.target.position.set(0, 0, 0);
  S.sun.castShadow = true; S.sun.shadow.mapSize.set(2048, 2048);
  Object.assign(S.sun.shadow.camera, { left: -45, right: 45, top: 45, bottom: -45, near: 1, far: 300 });
  S.sun.shadow.bias = -0.0004; S.sun.shadow.normalBias = 0.03;
  scene.add(S.sun); scene.add(S.sun.target);

  // ground, path, street
  const grass = new THREE.Mesh(new THREE.PlaneGeometry(700, 700), mat(0x4f9a46, { roughness: 0.95 }));
  grass.rotation.x = -Math.PI / 2; grass.receiveShadow = true; scene.add(grass); S.grassMat = grass.material;
  const path = new THREE.Mesh(new THREE.PlaneGeometry(5, 30), mat(0xcdb894, { roughness: 0.95 }));
  path.rotation.x = -Math.PI / 2; path.position.set(0, 0.03, 14); path.receiveShadow = true; scene.add(path);
  const mulch = new THREE.Mesh(new THREE.CircleGeometry(15, 40), mat(0x9a6a44, { roughness: 1 }));
  mulch.rotation.x = -Math.PI / 2; mulch.position.set(2, 0.04, -4); mulch.receiveShadow = true; scene.add(mulch);
  const road = new THREE.Mesh(new THREE.PlaneGeometry(700, 18), mat(0x3a4a70, { roughness: 0.8 }));
  road.rotation.x = -Math.PI / 2; road.position.set(0, 0.03, 42); road.receiveShadow = true; scene.add(road);
  for (const z of [31.6, 52.4]) box(scene, 700, 0.4, 4.6, 0xc9c6bd, 0, 0.2, z, { r: 0.05, cast: false });
  for (let i = 0; i < 60; i++) box(scene, 4, 0.06, 0.45, 0xf5f1dc, -240 + i * 8, 0.06, 42, { r: 0.02, cast: false });

  // fence with the gate (gap x -3..3 at z 28)
  const fm = 0x23262e;
  const fenceRun = (x0, z0, x1, z1, gapA = null, gapB = null) => {
    const len = Math.hypot(x1 - x0, z1 - z0), n = Math.round(len / 2);
    for (let i = 0; i <= n; i++) {
      const x = lerp(x0, x1, i / n), z = lerp(z0, z1, i / n);
      if (gapA !== null && x > gapA && x < gapB) continue;
      box(scene, 0.22, 3.6, 0.22, fm, x, 1.8, z, { r: 0.04, cast: false });
    }
    const segs = gapA === null ? [[x0, x1]] : [[x0, gapA], [gapB, x1]];
    for (const [a, b] of segs) {
      const cx = (a + b) / 2, cz = (z0 + z1) / 2, sl = Math.max(Math.abs(b - a), Math.abs(z1 - z0));
      const along = Math.abs(x1 - x0) > Math.abs(z1 - z0);
      for (const y of [1.0, 3.2]) box(scene, along ? sl : 0.16, 0.16, along ? 0.16 : sl, fm, cx, y, cz, { r: 0.03, cast: false });
    }
  };
  fenceRun(-26, 28, 26, 28, -3.2, 3.2); fenceRun(-26, -28, 26, -28); fenceRun(-26, -28, -26, 28); fenceRun(26, -28, 26, 28);
  for (const gx of [-3.4, 3.4]) box(scene, 0.6, 6.4, 0.6, fm, gx, 3.2, 28, { r: 0.08 });
  box(scene, 7.4, 0.35, 0.35, fm, 0, 6.2, 28, { r: 0.05 });
  const gsign = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 1.3), new THREE.MeshStandardMaterial({ map: canvasTex(512, 144, (g, W, H) => {
    g.fillStyle = '#2f5d3a'; g.fillRect(0, 0, W, H); g.strokeStyle = '#f4f1e6'; g.lineWidth = 8; g.strokeRect(8, 8, W - 16, H - 16);
    g.fillStyle = '#f4f1e6'; g.font = `900 78px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('MAPLE PARK', W / 2, H / 2 + 4);
  }), roughness: 0.7 }));
  gsign.position.set(0, 7.1, 28.2); scene.add(gsign);
  const gsign2 = gsign.clone(); gsign2.rotation.y = Math.PI; gsign2.position.z = 27.8; scene.add(gsign2);
  box(scene, 4.8, 1.5, 0.15, 0x23262e, 0, 7.1, 28, { r: 0.03 });

  // slide tower
  const T = new THREE.Group(); T.position.set(TOWER[0], 0, TOWER[2]); scene.add(T);
  for (const [px, pz] of [[-2.3, -2.3], [2.3, -2.3], [-2.3, 2.3], [2.3, 2.3]]) box(T, 0.55, 12.6, 0.55, 0xd8483f, px, 6.3, pz, { r: 0.1 });
  box(T, 5.4, 0.5, 5.4, 0x3b6fd1, 0, PLAT_Y - 0.25, 0, { r: 0.1 });
  for (const [rx, rz, rw, rd] of [[0, -2.5, 5, 0.2], [-2.5, 0, 0.2, 5]]) {
    box(T, rw, 0.25, rd, 0x3b6fd1, rx, PLAT_Y + 2.4, rz, { r: 0.05 });
    for (let i = -2; i <= 2; i++) box(T, 0.16, 2.4, 0.16, 0x3b6fd1, rx + (rw > 1 ? i : 0), PLAT_Y + 1.2, rz + (rd > 1 ? i : 0), { r: 0.04, cast: false });
  }
  // roof (pyramid)
  const roof = new THREE.Mesh(geo('troof', () => new THREE.ConeGeometry(4.4, 2.8, 4)), mat(0xf2c230, { roughness: 0.6 }));
  roof.rotation.y = Math.PI / 4; roof.position.y = 12.6 + 1.4; roof.castShadow = true; T.add(roof);
  // ladder on the gate side (+z)
  for (const lx of [-1.0, 1.0]) { const rail = box(T, 0.22, 9.6, 0.22, 0x3b6fd1, lx, 4.6, 3.6, { r: 0.05 }); rail.rotation.x = -0.22; }
  for (let i = 0; i < 9; i++) { const y = 0.8 + i * 0.95; box(T, 2.0, 0.18, 0.3, 0xf4f4f4, 0, y, 3.6 + 1.05 - y * 0.224, { r: 0.04 }); }
  // the sign
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.95), new THREE.MeshStandardMaterial({ map: signTex(['NO SLIDING', 'AFTER DARK']), roughness: 0.7 }));
  sign.position.set(-2.3, 4.8, 2.6); sign.rotation.y = 0; T.add(sign); S.sign = sign;
  box(T, 2.75, 2.1, 0.08, 0x262a35, -2.3, 4.8, 2.55, { r: 0.02 });
  // the tube
  S.curve = slideCurve();
  const tubeTex = ringTex(); tubeTex.wrapS = tubeTex.wrapT = THREE.RepeatWrapping; tubeTex.repeat.set(22, 1);
  S.tubeMat = new THREE.MeshStandardMaterial({ map: tubeTex, roughness: 0.45, side: THREE.DoubleSide });
  const tube = new THREE.Mesh(new THREE.TubeGeometry(S.curve, 160, 1.25, 24, false), S.tubeMat);
  tube.castShadow = true; tube.receiveShadow = true; scene.add(tube);
  const lip = new THREE.Mesh(geo('lip', () => new THREE.TorusGeometry(1.25, 0.16, 10, 28)), mat(0xe0a91a, { roughness: 0.5 }));
  const pEnd = S.curve.getPointAt(1), tEnd = S.curve.getTangentAt(1);
  lip.position.copy(pEnd); lip.lookAt(pEnd.clone().add(tEnd)); scene.add(lip);
  const lip2 = lip.clone(); const p0 = S.curve.getPointAt(0), t0 = S.curve.getTangentAt(0); lip2.position.copy(p0); lip2.lookAt(p0.clone().add(t0)); scene.add(lip2);
  // a warm glow deep inside the top of the tube (for the ending)
  S.topGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowSprite(), color: 0xffb35a, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, depthTest: false, opacity: 0 }));
  S.topGlow.scale.set(3.6, 3.6, 1); S.topGlow.position.copy(S.curve.getPointAt(0.04)); S.topGlow.renderOrder = 4; scene.add(S.topGlow);
  S.gateFill = new THREE.PointLight(0x9fb4ff, 0, 20, 1.4); S.gateFill.position.set(0, 7.5, 24.5); scene.add(S.gateFill);
  S.topLight = new THREE.PointLight(0xffb35a, 0, 14, 1.5); S.topLight.position.copy(S.curve.getPointAt(0.02)); scene.add(S.topLight);

  // swings
  const SW = new THREE.Group(); SW.position.set(-13, 0, -2); scene.add(SW);
  for (const sx of [-4.5, 4.5]) for (const sz of [-1.8, 1.8]) { const leg = box(SW, 0.35, 10, 0.35, 0x3b6fd1, sx, 4.8, sz * 0.6, { r: 0.06 }); leg.rotation.x = sz > 0 ? -0.2 : 0.2; }
  box(SW, 9.6, 0.4, 0.4, 0x3b6fd1, 0, 9.7, 0, { r: 0.08 });
  S.swings = [];
  for (const sx of [-2.0, 2.0]) {
    const piv = new THREE.Group(); piv.position.set(sx, 9.5, 0); SW.add(piv);
    for (const cx of [-0.7, 0.7]) box(piv, 0.06, 6.6, 0.06, 0x8a8f99, cx, -3.3, 0, { r: 0.01, cast: false });
    box(piv, 1.8, 0.2, 0.8, 0xd8483f, 0, -6.6, 0, { r: 0.06 });
    S.swings.push(piv);
  }
  S.swingWorld = (i) => [-13 + (i ? 2 : -2), 9.5, -2];
  // sandbox, bench, bin
  box(scene, 7, 0.7, 7, 0x9a6a3a, -7, 0.35, -16, { r: 0.08 });
  const sand = new THREE.Mesh(new THREE.PlaneGeometry(6.2, 6.2), mat(0xeed9a6, { roughness: 1 })); sand.rotation.x = -Math.PI / 2; sand.position.set(-7, 0.6, -16); scene.add(sand);
  box(scene, 1.4, 0.8, 1.4, 0xd8483f, -6, 0.95, -15, { r: 0.2 });
  box(scene, 6, 0.4, 1.6, 0x8a5a3a, -9, 2.2, 20, { r: 0.06 }); box(scene, 6, 1.6, 0.3, 0x8a5a3a, -9, 3.4, 20.8, { r: 0.06 });
  for (const bx of [-11.5, -6.5]) box(scene, 0.3, 2.0, 1.4, 0x262a35, bx, 1.0, 20.2, { r: 0.04 });
  const bin = new THREE.Mesh(geo('bin', () => new THREE.CylinderGeometry(0.9, 0.8, 2.4, 16)), mat(0x2e6b48, { roughness: 0.5 })); bin.position.set(-4.8, 1.2, 21.5); bin.castShadow = true; scene.add(bin);
  // trees + bushes
  [[-20, -22, 1.1], [19, -23, 1.2], [-22, 14, 1.0], [21, 16, 1.15], [-36, -8, 1.3], [38, 4, 1.25], [-14, 36, 0.9], [16, 36, 1.0]].forEach(([x, z, s], i) => SETS.tree(scene, x, z, s, 70 + i));
  [[-17, 24], [17, 24], [-24, -2], [24, -6], [10, -24]].forEach(([x, z]) => SETS.bush(scene, x, z, 1.2));
  // lamps (flicker on one by one)
  S.lamps = [[-6.5, 24.5], [6.5, 24.5], [-22, 4], [22, 4], [-20, -20], [21, -19]].map(([x, z]) => lamp(scene, x, z));
  S.setLamps = (k, T = 0, order = true) => S.lamps.forEach((l, i) => {
    let v = k;
    if (order) { const ki = clamp(k * 6 - i); v = ki <= 0 ? 0 : ki >= 1 ? 1 : (Math.sin(ki * 40 + i) > 0.1 ? ki : 0.05); }
    l.set(v);
  });
  // houses across the street (+z) and behind the park (-z): lit and dark copies
  const H = [];
  const mk = (x, z, ry, i, lit) => SETS.house(scene, { x, z, ry, siding: [0xf3dcae, 0xf5b9c6, 0xb9e2b2, 0xa9d3ef, 0xf7e384, 0xe7e1f4][i % 6],
    roof: [0xb5473a, 0x4a4e69, 0x7a4b3a, 0x3d6b8f][i % 4], door: [0xd94a3d, 0x2a9d8f, 0x3b6fd1, 0xf28c28][i % 4],
    shutter: [0x2f5d8a, 0x9b2f2f, null][i % 3], night: true, lit: lit ? [['gl', 'um'], ['ur', 'gr'], ['ul', 'gl', 'attic'], ['um']][i % 4] : [], seed: 30 + i });
  S.housesLit = []; S.housesDark = [];
  [[-35, 62, Math.PI], [0, 62, Math.PI], [35, 62, Math.PI], [-35, -50, 0], [0, -52, 0], [35, -50, 0]].forEach(([x, z, ry], i) => {
    S.housesLit.push(mk(x, z, ry, i, true).g); const d = mk(x, z, ry, i, false); d.lampMat.emissiveIntensity = 0; d.g.visible = false; S.housesDark.push(d.g);
  });
  S.porchLights = [[-35, 56], [0, 56], [35, 56]].map(([x, z]) => { const p = new THREE.PointLight(0xffb066, 30, 18, 1.6); p.position.set(x, 6.4, z); scene.add(p); return p; });

  // the long tunnel (far away), for the slide that keeps going
  const tp = [];
  for (let i = 0; i <= 40; i++) tp.push(new THREE.Vector3(600 + Math.sin(i * 0.7) * 6, -i * 6, i * 9 + Math.cos(i * 0.5) * 6));
  S.tunnel = new THREE.CatmullRomCurve3(tp);
  const ttex = ringTex(); ttex.wrapS = ttex.wrapT = THREE.RepeatWrapping; ttex.repeat.set(160, 1);
  S.tunnelMat = new THREE.MeshStandardMaterial({ map: ttex, roughness: 0.5, side: THREE.DoubleSide });
  scene.add(new THREE.Mesh(new THREE.TubeGeometry(S.tunnel, 600, 1.25, 20, false), S.tunnelMat));
  S.camLight = new THREE.PointLight(0xfff0d0, 0, 18, 1.4); scene.add(S.camLight);

  // people
  S.girl = addChar(S, 'girl', LOOKS.girl);
  S.mom = addChar(S, 'mom', LOOKS.mom);
  S.fake = addChar(S, 'fake', LOOKS.mom); S.fake.faceMat.emissive = new THREE.Color(0xfff2d0);
  S.kidA = addChar(S, 'kidA', { ...LOOKS.neighborA, scale: 0.86 });
  S.kidB = addChar(S, 'kidB', { ...LOOKS.leo, scale: 0.86 });
  S.dadB = addChar(S, 'dadB', LOOKS.dad);

  S.setWorld = (w) => {
    const other = w === 'other';
    S.skyDusk.visible = !other; S.skyOther.visible = other;
    S.housesLit.forEach((g) => { g.visible = !other; }); S.housesDark.forEach((g) => { g.visible = other; });
    S.porchLights.forEach((p) => { p.intensity = other ? 0 : 30; });
    if (other) {
      scene.fog.color.set(0x1a2131); scene.fog.near = 18; scene.fog.far = 120;
      S.hemi.color.set(0x5a6a9a); S.hemi.groundColor.set(0x101418); S.hemi.intensity = 0.75;
      S.sun.color.set(0x9db4ff); S.sun.intensity = 0.55; S.sun.position.set(40, 60, -40);
      S.grassMat.color.set(0x3a6a44);
    } else {
      scene.fog.color.set(0x8a6f8e); scene.fog.near = 70; scene.fog.far = 260;
      S.hemi.color.set(0xffc8a0); S.hemi.groundColor.set(0x3a4a3a); S.hemi.intensity = 0.9;
      S.sun.color.set(0xffa070); S.sun.intensity = 1.6; S.sun.position.set(-90, 34, 30);
      S.grassMat.color.set(0x4f9a46);
    }
    S.world = w;
  };
  S.reset = (w, T) => {
    for (const c of Object.values(S.chars)) { c.root.visible = false; c.root.rotation.set(0, 0, 0); c.setFace('neutral'); }
    S.setWorld(w); S.setLamps(0); S.topGlow.material.opacity = 0; S.topLight.intensity = 0; S.camLight.intensity = 0; S.gateFill.intensity = 0;
    S.scene.add(S.girl.root); S.tunnelMat.color.set(0xffffff); S.gateFill.position.set(0, 7.5, 24.5); S.topGlow.scale.set(3.6, 3.6, 1); S.topGlow.position.copy(S.curve.getPointAt(0.04));
    S.swings.forEach((s, i) => { s.rotation.x = Math.sin(T * 1.3 + i * 2) * 0.04; });
  };
  S.setWorld('dusk');
  return S;
}
