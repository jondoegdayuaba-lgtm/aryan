// Sets for "Explained #17: Why do you see stars when you stand up too fast?".
// The family's house from #9 to #16 (imported from #16's sets: the kitchen, Max, Lily, Pepper, #9's giant see-through
// head with #14's brain faces, the dizzy stars), plus:
//  - a handheld game console for Max, a pizza box (lid, eight slices) for Lily and, later, for Pepper;
//  - a ketchup bottle on the kitchen table, with a little face on its cap end ("head") and "legs" at the bottom: it is
//    stood up, and the ketchup slides down;
//  - in the giant head: two blood vessels up the neck with red cells (flow, thinning out, draining down), two pressure
//    sensors on the neck that flash, and a cartoon heart beside the neck that beats;
//  - twinkling stars round the giant head's eyes.
import * as THREE from 'three';
import { box, mat, canvasTex, clamp, lerp, glowSprite } from '/src/lib.js';
import { makeHome as makeHome16, TABLE, TTOP, SEATS, DADP, DOGP, HEAD, CUP } from '../explain16/sets.js';
export { TABLE, TTOP, SEATS, DADP, DOGP, HEAD };
export const BOT = CUP;                       // the ketchup bottle on the table
export const GS = [3.4, 7.4];                 // Max's gaming pouf on the floor in front of the table (top at y 1.6)

const GLOW = glowSprite();
const sprite = (parent, map, color = 0xffffff, additive = false, opacity = 0) => {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, color, transparent: true, opacity, depthWrite: false, fog: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending }));
  parent.add(s); return s;
};
const tagTex = (text, color = '#ffffff') => canvasTex(512, 128, (g, w, h) => {
  g.clearRect(0, 0, w, h); let px = 60; g.font = `900 ${px}px Montserrat, 'Noto Color Emoji'`; g.textAlign = 'center'; g.textBaseline = 'middle';
  while (g.measureText(text).width > w - 76 && px > 24) { px -= 2; g.font = `900 ${px}px Montserrat, 'Noto Color Emoji'`; }
  const tw = Math.min(w - 12, g.measureText(text).width + 56);
  g.fillStyle = 'rgba(10,14,30,0.82)'; g.beginPath(); g.roundRect((w - tw) / 2, 18, tw, h - 36, (h - 36) / 2); g.fill();
  g.lineWidth = 6; g.strokeStyle = color; g.stroke(); g.fillStyle = color; g.fillText(text, w / 2, h / 2 + 3);
});
const twinkTex = canvasTex(128, 128, (g, w, h) => {
  g.clearRect(0, 0, w, h); g.translate(w / 2, h / 2); g.fillStyle = '#ffffff';
  g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = i % 2 ? 9 : 58; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill();
  const gr = g.createRadialGradient(0, 0, 0, 0, 0, 30); gr.addColorStop(0, 'rgba(255,255,255,0.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, 30, 0, 7); g.fill();
});
const easeBack = (k) => { const c = 1.9; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
const glass = (color = 0xdff4ff, op = 0.28) => new THREE.MeshPhysicalMaterial({ color, transparent: true, opacity: op, roughness: 0.05, metalness: 0, clearcoat: 1, depthWrite: false, side: THREE.DoubleSide });

export function makeHome() {
  const S = makeHome16();
  const scene = S.scene;
  const HX = S.head.X;
  const V = (x, y, z) => new THREE.Vector3(x, y, z);

  // ---- Max's gaming pouf ----
  { const pf = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.4, 1.5, 28), mat(0x8a4ad8, { roughness: 0.8 })); pf.position.set(GS[0], 0.75, GS[1]); pf.castShadow = true; pf.receiveShadow = true; scene.add(pf);
    const top = new THREE.Mesh(new THREE.SphereGeometry(1.25, 28, 12, 0, Math.PI * 2, 0, Math.PI / 2), mat(0x9a5ae8, { roughness: 0.8 })); top.scale.y = 0.16; top.position.set(GS[0], 1.5, GS[1]); scene.add(top); }

  // ---- the handheld game console ----
  const GC = new THREE.Group(); scene.add(GC);
  box(GC, 1.25, 0.62, 0.16, 0x3a4ad8, 0, 0, 0, { r: 0.12 });
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.42), new THREE.MeshBasicMaterial({ color: 0x7af0ff, toneMapped: false })); scr.position.set(0, 0.02, 0.085); GC.add(scr);
  for (const [x, c] of [[-0.45, 0xff4a4a], [0.45, 0x4aff7a]]) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.06, 12), mat(c)); b.rotation.x = Math.PI / 2; b.position.set(x, 0, 0.09); GC.add(b); }
  const gcGlow = sprite(GC, GLOW, 0x7af0ff, true, 0.35); gcGlow.position.z = 0.2; gcGlow.scale.set(1.6, 1.2, 1);
  // held between the hands; falls/flies if 'at' is given
  S.game = (c, on = true, at = null, rx = -0.5) => {
    GC.visible = on; if (!on) return;
    if (at) { GC.position.copy(at); GC.rotation.set(rx, 0, 0); return; }
    const a = S.hand(c, true), b = S.hand(c, false); GC.position.copy(a).add(b).multiplyScalar(0.5); GC.position.y += 0.05;
    c.root.updateMatrixWorld(true); GC.rotation.set(rx, c.root.rotation.y, 0);
  };

  // ---- the pizza box: lid on a hinge at the back, eight slices ----
  const PZ = new THREE.Group(); scene.add(PZ);
  box(PZ, 2.4, 0.12, 2.4, 0xd9b07a, 0, 0.06, 0, { r: 0.04 });
  for (const [w, d, x, z] of [[2.4, 0.08, 0, 1.16], [2.4, 0.08, 0, -1.16], [0.08, 2.4, 1.16, 0], [0.08, 2.4, -1.16, 0]]) box(PZ, w, 0.28, d, 0xd9b07a, x, 0.2, z);
  const lid = new THREE.Group(); lid.position.set(0, 0.34, -1.2); PZ.add(lid);
  box(lid, 2.44, 0.08, 2.44, 0xe8c08a, 0, 0, 1.22, { r: 0.03 });
  const lidTop = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.0), new THREE.MeshBasicMaterial({ map: canvasTex(256, 160, (g, w, h) => { g.fillStyle = '#e8c08a'; g.fillRect(0, 0, w, h); g.fillStyle = '#d0302a'; g.font = '900 54px Montserrat'; g.textAlign = 'center'; g.fillText('PIZZA', w / 2, 70); g.font = "70px 'Noto Color Emoji'"; g.fillText('🍕', w / 2, 140); }), transparent: true }));
  lidTop.rotation.x = -Math.PI / 2; lidTop.position.set(0, 0.05, 1.22); lid.add(lidTop);
  const slices = [];
  const sliceShape = new THREE.Shape(); sliceShape.moveTo(0, 0); for (let i = 0; i <= 8; i++) { const a = -Math.PI / 8 + i * Math.PI / 32; sliceShape.lineTo(Math.cos(a) * 1.0, Math.sin(a) * 1.0); } sliceShape.lineTo(0, 0);
  const sliceGeo = new THREE.ExtrudeGeometry(sliceShape, { depth: 0.08, bevelEnabled: false });
  const cheese = mat(0xffc93a, { roughness: 0.6 }), crustM = mat(0xd08a3a, { roughness: 0.7 }), pep = mat(0xc8282a, { roughness: 0.5 });
  for (let k = 0; k < 8; k++) {
    const sg = new THREE.Group(); sg.rotation.y = k * Math.PI / 4; sg.position.y = 0.14; PZ.add(sg);
    const m = new THREE.Mesh(sliceGeo, cheese); m.rotation.x = -Math.PI / 2; m.position.x = 0.04; sg.add(m);
    const cr = new THREE.Mesh(new THREE.TorusGeometry(1.02, 0.07, 6, 12, Math.PI / 4), crustM); cr.rotation.x = -Math.PI / 2; cr.rotation.z = -Math.PI / 8; cr.position.set(0.04, 0.05, 0); sg.add(cr);
    const pp = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.03, 12), pep); pp.position.set(0.6, 0.1, 0.06); sg.add(pp);
    slices.push(sg);
  }
  // a loose slice (for Pepper's mouth)
  const SL = new THREE.Group(); scene.add(SL);
  { const m = new THREE.Mesh(sliceGeo, cheese); m.rotation.x = -Math.PI / 2; SL.add(m); const cr = new THREE.Mesh(new THREE.TorusGeometry(1.02, 0.07, 6, 12, Math.PI / 4), crustM); cr.rotation.x = -Math.PI / 2; cr.rotation.z = -Math.PI / 8; cr.position.y = 0.05; SL.add(cr);
    const pp = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.03, 12), pep); pp.position.set(0.6, 0.1, 0.06); SL.add(pp); }
  S.pizza = (on, pos = null, { ry = 0, open = 0, n = 8, tilt = 0, scale = 1 } = {}) => {
    PZ.visible = on; if (!on) return; PZ.position.copy(pos); PZ.rotation.set(tilt, ry, 0); PZ.scale.setScalar(scale);
    lid.rotation.x = -open * 1.9; slices.forEach((s, k) => { s.visible = k < n; });
  };
  S.slice = (on, pos = null, rot = [0, 0, 0], sc = 0.55) => { SL.visible = on; if (!on) return; SL.position.copy(pos); SL.rotation.set(...rot); SL.scale.setScalar(sc); };
  // the slice in a pet's mouth
  S.sliceInMouth = (pet, on = true) => {
    if (!on) { SL.visible = false; return; }
    pet.root.updateMatrixWorld(true); const p = V(0, -0.05, 0.25); pet.mouth.localToWorld(p);
    const q = new THREE.Quaternion(); pet.mouth.getWorldQuaternion(q);
    SL.visible = true; SL.position.copy(p); SL.quaternion.copy(q); SL.rotateY(Math.PI / 2); SL.rotateX(0.1); SL.scale.setScalar(0.85 * pet.root.scale.x / 0.52);
  };

  // ---- the ketchup bottle (lying -> upright; the ketchup slides down) ----
  const BG = new THREE.Group(); scene.add(BG);       // pivot at the bottle's centre
  const BR = 0.5, BL = 2.0;
  const bot = new THREE.Mesh(new THREE.CylinderGeometry(BR, BR, BL, 32, 1, true), glass(0xffeeee, 0.26)); BG.add(bot);
  const botB = new THREE.Mesh(new THREE.CircleGeometry(BR, 32), glass(0xffeeee, 0.4)); botB.rotation.x = Math.PI / 2; botB.position.y = -BL / 2; BG.add(botB);
  const shoulder = new THREE.Mesh(new THREE.CylinderGeometry(0.28, BR, 0.36, 32, 1, true), glass(0xffeeee, 0.26)); shoulder.position.y = BL / 2 + 0.18; BG.add(shoulder);
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.34, 24), mat(0xffffff, { roughness: 0.4 })); cap.position.y = BL / 2 + 0.52; BG.add(cap);
  const nozzle = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.24, 16), mat(0xd02020, { roughness: 0.4 })); nozzle.position.y = BL / 2 + 0.81; BG.add(nozzle);
  // a label band (with a gap at the front so the ketchup shows)
  const lbl = new THREE.Mesh(new THREE.CylinderGeometry(BR + 0.012, BR + 0.012, 0.55, 32, 1, true, Math.PI * 0.35, Math.PI * 1.3), new THREE.MeshStandardMaterial({ color: 0xffffff, side: THREE.DoubleSide, roughness: 0.6 }));
  lbl.position.y = 0.1; BG.add(lbl);
  const KET = new THREE.MeshStandardMaterial({ color: 0xd8141e, roughness: 0.25, emissive: new THREE.Color(0x500000), emissiveIntensity: 0.3 });
  const fill = new THREE.Mesh(new THREE.CylinderGeometry(BR * 0.9, BR * 0.9, 1, 28), KET); BG.add(fill);
  const smear = new THREE.Mesh(new THREE.CylinderGeometry(BR * 0.91, BR * 0.91, 1, 28, 1, true), new THREE.MeshStandardMaterial({ color: 0xd8141e, transparent: true, opacity: 0.0, roughness: 0.3, depthWrite: false, side: THREE.DoubleSide })); BG.add(smear);
  // face stickers: a little face on the shoulder ("head"), shoes at the bottom ("legs")
  const faceTex = (kind) => canvasTex(128, 128, (g, w, h) => {
    g.clearRect(0, 0, w, h); g.fillStyle = '#ffe11f'; g.beginPath(); g.arc(64, 64, 58, 0, 7); g.fill(); g.lineWidth = 6; g.strokeStyle = '#1a1a1a'; g.stroke();
    g.fillStyle = '#1a1a1a'; g.lineWidth = 7; g.lineCap = 'round';
    if (kind === 'dizzy') { for (const x of [42, 86]) { g.beginPath(); g.arc(x, 52, 12, 0, 5.5); g.stroke(); } g.beginPath(); g.moveTo(44, 92); g.quadraticCurveTo(64, 80, 84, 94); g.stroke(); }
    else { for (const x of [44, 84]) { g.beginPath(); g.arc(x, 52, 8, 0, 7); g.fill(); } g.beginPath(); g.arc(64, 74, 22, 0.2, Math.PI - 0.2); g.stroke(); }
  });
  const FACE = { happy: faceTex('happy'), dizzy: faceTex('dizzy') };
  const fStk = new THREE.Mesh(new THREE.PlaneGeometry(0.52, 0.52), new THREE.MeshBasicMaterial({ map: FACE.happy, transparent: true })); fStk.position.set(0, BL / 2 - 0.25, BR + 0.03); BG.add(fStk);
  for (const s of [-1, 1]) { const sh = box(BG, 0.32, 0.18, 0.5, 0x2f8fd6, s * 0.2, -BL / 2 - 0.02, 0.12, { r: 0.08 }); sh.userData.shoe = true; }
  const btags = [sprite(scene, null), sprite(scene, null)]; btags.forEach((s) => { s.renderOrder = 10; s.material.depthTest = false; s.visible = false; });
  const bTagTex = [tagTex('🧠 HEAD', '#ff8ad8'), tagTex('🦵 LEGS', '#7ad8ff')];
  const tmpQ = new THREE.Quaternion();
  // up: 0 lying (cap toward +x... the head end to the right) .. 1 upright; set: 0..1 how far the ketchup has settled
  // to the bottom (lags behind 'up'); tags: 0..1
  S.ketchup = (on, { up = 0, set = 0, tags = 0, faceK = 'happy', x = BOT[0], z = BOT[1], ry = 0 } = {}) => {
    BG.visible = on; btags.forEach((s) => { s.visible = false; }); if (!on) return;
    const a = (1 - up) * -Math.PI / 2;                       // rotation about z: -90deg = lying with the cap to +x
    BG.rotation.set(0, ry, a, 'YXZ');
    BG.position.set(x, TTOP + 0.06 + Math.abs(Math.cos(a)) * (BL / 2 + 0.03) + Math.abs(Math.sin(a)) * BR, z);
    // lying: the ketchup lies along the bottle's low side (local +x when the cap points to +x), full length
    // upright & settled: a column at the bottom, 45% of the length
    const s = clamp(set);
    const lyH = BL * 0.92, upH = BL * 0.45;
    const h = lerp(lyH, upH, s), cy = lerp(0, -BL / 2 + upH / 2 + 0.01, s);
    const sx = lerp(0.5, 1, s), cx = lerp(BR * 0.42, 0, s);
    fill.scale.set(sx, h, 1); fill.position.set(cx, cy, 0);
    smear.visible = s > 0.05 && s < 0.98; smear.scale.set(1, BL * 0.9, 1); smear.position.set(0, 0, 0); smear.material.opacity = 0.35 * Math.sin(s * Math.PI);
    fStk.material.map = FACE[faceK] || FACE.happy;
    if (tags > 0) {
      BG.updateMatrixWorld(true);
      const hp = V(0, BL / 2 + 1.35, 0); BG.localToWorld(hp); const lp = V(0, -BL / 2 - 0.85, 0); BG.localToWorld(lp);
      [[hp, 0], [lp, 1]].forEach(([p, i]) => { const sp = btags[i]; sp.material.map = bTagTex[i]; sp.material.needsUpdate = true; sp.visible = true; sp.position.copy(p); sp.position.z += 0.6;
        const sc = 2.3 * easeBack(clamp(tags)); sp.scale.set(sc, sc / 4, 1); sp.material.opacity = clamp(tags * 3); });
    }
  };

  // ---- the giant head: blood up the neck, pressure sensors, the heart ----
  const Hp = (x, y, z) => V(x, y, z);
  const VES = [-1, 1].map((s) => new THREE.CatmullRomCurve3([Hp(s * 2.0, 1.0, 1.0), Hp(s * 2.0, 3.0, 1.0), Hp(s * 2.2, 9, 1.4), Hp(s * 2.6, 14, 1.4), Hp(s * 4.6, 17.5, 0.6), Hp(s * 4.2, 20.0, -0.4), Hp(s * 2.6, 21.0, -1.0)]));
  const vM = new THREE.MeshStandardMaterial({ color: 0xd0203a, transparent: true, opacity: 0.8, roughness: 0.4, emissive: new THREE.Color(0x600010), emissiveIntensity: 0.4 });
  const vMesh = VES.map((c) => { const m = new THREE.Mesh(new THREE.TubeGeometry(c, 50, 0.5, 10, false), vM); HX.add(m); return m; });
  const cellTex = canvasTex(64, 64, (g) => { g.fillStyle = '#ff3a4a'; g.beginPath(); g.ellipse(32, 32, 26, 18, 0, 0, 6.3); g.fill(); g.fillStyle = '#c01828'; g.beginPath(); g.ellipse(32, 32, 11, 7, 0, 0, 6.3); g.fill(); });
  const CELLS = Array.from({ length: 36 }, (_, i) => { const s = sprite(HX, cellTex, 0xffffff, false, 0); s.renderOrder = 9; s.material.depthTest = false; return [s, i % 2, (i * 0.618) % 1, ((i * 0.377) % 1)]; });
  // the heart, beside the neck (left of the collar), joined to the left vessel
  const HRT = new THREE.Group(); HRT.position.set(-6.0, 4.6, 3.6); HX.add(HRT);
  const hM = new THREE.MeshStandardMaterial({ color: 0xe0203a, roughness: 0.35, emissive: new THREE.Color(0x800010), emissiveIntensity: 0.4 });
  for (const s of [-1, 1]) { const b = new THREE.Mesh(new THREE.SphereGeometry(1.25, 24, 18), hM); b.position.set(s * 0.95, 0.5, 0); HRT.add(b); }
  { const c = new THREE.Mesh(new THREE.ConeGeometry(1.9, 2.6, 24), hM); c.rotation.z = Math.PI; c.position.y = -1.0; c.scale.z = 0.62; HRT.add(c); }
  { const hl = new THREE.Mesh(new THREE.SphereGeometry(0.35, 12, 10), new THREE.MeshBasicMaterial({ color: 0xffd0d8, transparent: true, opacity: 0.8 })); hl.position.set(-1.2, 1.1, 1.0); HRT.add(hl); }
  const hGlow = sprite(HX, GLOW, 0xff4a6a, true, 0); hGlow.position.set(-6.0, 4.4, 4.2); hGlow.renderOrder = 7; hGlow.material.depthTest = false;
  const link = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([Hp(-5.0, 5.6, 3.2), Hp(-3.6, 3.6, 2.0), Hp(-2.0, 1.2, 1.0)]), 20, 0.45, 8, false), vM); HX.add(link);
  // the pressure sensors: two yellow bulbs on the vessels, high on the neck
  const SEN = [-1, 1].map((s) => { const g = new THREE.Group(); g.position.set(s * 2.45, 12.4, 2.0); HX.add(g);
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.62, 18, 14), new THREE.MeshStandardMaterial({ color: 0xffe11f, emissive: new THREE.Color(0xffb000), emissiveIntensity: 0.4, roughness: 0.3 })); g.add(b);
    const gl = sprite(HX, GLOW, 0xffe11f, true, 0); gl.position.set(s * 2.45, 12.4, 2.6); gl.renderOrder = 8; gl.material.depthTest = false;
    return { g, b, gl }; });
  const htags = Array.from({ length: 3 }, () => { const s = sprite(HX, null, 0xffffff, false, 0); s.renderOrder = 11; s.material.depthTest = false; s.visible = false; return s; });
  const tagCache = {};
  S.btag = (i, text, pos, k, color = '#ffffff', size = 5) => {
    const s = htags[i]; if (k <= 0) { s.visible = false; return; }
    const key = text + color; if (!tagCache[key]) tagCache[key] = tagTex(text, color);
    s.material.map = tagCache[key]; s.material.needsUpdate = true; s.visible = true; s.position.set(...pos);
    const sc = size * easeBack(clamp(k)); s.scale.set(sc, sc / 4, 1); s.material.opacity = clamp(k * 3);
  };
  const TMP = V(0, 0, 0);
  // T; flow: how fast the cells move up (negative = they drain down); amount: 0..1 how many cells are there (the brain
  // end empties first: low amount = cells only low on the neck); squeeze: 0..1 the vessels squeeze (thinner, brighter);
  // beat: 0..1 the heart beats (rate in beats/s); alert: 0..1 the sensors flash
  S.blood = (T, { on = true, flow = 0.25, amount = 1, squeeze = 0, beat = 0, rate = 1.2, alert = 0, phase = 0 } = {}) => {
    vMesh.forEach((m) => { m.visible = on; m.scale.set(1, 1, 1); }); link.visible = on; HRT.visible = on; SEN.forEach((s) => { s.g.visible = on; });
    if (!on) { CELLS.forEach(([s]) => { s.visible = false; }); hGlow.visible = false; SEN.forEach((s) => { s.gl.visible = false; }); return; }
    vM.emissiveIntensity = 0.4 + 0.7 * squeeze;
    vMesh.forEach((m, i) => { const sq = 1 - 0.28 * squeeze * (0.8 + 0.2 * Math.sin(T * 12 + i)); m.scale.set(sq, 1, sq); m.position.set(VES[i].points[2].x * (1 - sq), 0, VES[i].points[2].z * (1 - sq)); });
    CELLS.forEach(([s, side, ph, r]) => {
      const u = (((ph + phase + T * flow) % 1) + 1) % 1;
      // with a low amount the top of the path (the brain end) is empty
      const keep = u < 0.15 + 0.85 * amount && r < 0.35 + 0.65 * amount;
      s.visible = keep; if (!keep) return;
      VES[side].getPointAt(u, TMP); s.position.copy(TMP); s.position.z += 0.6; s.position.x += (r - 0.5) * 0.4;
      const sc = 0.85; s.scale.set(sc, sc * 0.8, 1); s.material.opacity = 0.95;
    });
    const bt = beat > 0 ? Math.pow(Math.max(0, Math.sin(T * rate * Math.PI * 2)), 6) : 0;
    HRT.scale.setScalar(1 + 0.16 * bt * beat);
    hM.emissiveIntensity = 0.4 + 0.9 * bt * beat;
    hGlow.visible = beat > 0.01; hGlow.scale.set(7 * beat * (0.7 + 0.5 * bt), 7 * beat * (0.7 + 0.5 * bt), 1); hGlow.material.opacity = 0.4 * beat;
    SEN.forEach((s, i) => { const f = alert * (0.55 + 0.45 * Math.sign(Math.sin(T * 14 + i))); s.b.material.emissiveIntensity = 0.4 + 1.6 * f; s.b.scale.setScalar(1 + 0.25 * f);
      s.gl.visible = alert > 0.01; s.gl.scale.set(4 * f + 0.01, 4 * f + 0.01, 1); s.gl.material.opacity = 0.7 * f; });
  };
  // twinkles round the giant head's eyes (and spread over its face)
  const TW = Array.from({ length: 10 }, (_, i) => { const s = sprite(HX, twinkTex, 0xffffff, true, 0); s.renderOrder = 12; s.material.depthTest = false; return [s, i]; });
  S.eyeStars = (T, k = 0) => TW.forEach(([s, i]) => {
    s.visible = k > 0.01; if (!s.visible) return;
    const a = i * 2.39, r = 2.2 + (i % 3) * 1.3;
    s.position.set(Math.cos(a) * r * 1.4, 19.0 + Math.sin(a) * r * 0.7, 8.2);
    const tw = Math.max(0, Math.sin(T * (5 + i % 4) + i * 1.7)); const sc = (0.9 + 1.4 * tw) * k; s.scale.set(sc, sc, 1); s.material.opacity = k * (0.35 + 0.65 * tw);
  });

  const reset0 = S.reset;
  S.reset = () => {
    reset0(); S.game(null, false); S.pizza(false); S.slice(false); S.ketchup(false); S.blood(0, { on: false }); S.eyeStars(0, 0);
    htags.forEach((s) => { s.visible = false; });
  };
  S.reset();
  return S;
}
