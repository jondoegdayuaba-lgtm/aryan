// Sets for "Explained #15: Why does your voice sound weird in recordings?".
// The family's house from #9 to #14 (imported from #14's sets: the kitchen, Max, Lily, Dad, Pepper, and #9's giant
// see-through head with #14's brain faces), plus:
//  - Max's phone on a little tripod on the table (its screen toward him, a red REC light on the back);
//  - in the giant head: the AIR route (pale-blue sound rings out of the mouth, round through the air and into the ear),
//    the BONE route (orange pulses through the skull from the jaw straight to the inner ear), the inner ear (a pink
//    snail-shell spiral), the skull glowing as it shakes, and a big microphone that only catches the rings in the air.
import * as THREE from 'three';
import { box, mat, canvasTex, clamp, lerp, glowSprite } from '/src/lib.js';
import { makeHome as makeHome14, TABLE, TTOP, SEATS, DADP, DOGP, HEAD } from '../explain14/sets.js';
export { TABLE, TTOP, SEATS, DADP, DOGP, HEAD };

export const PHONE = [4.4, 2.6];     // the phone on the table, at Max's front-left corner (its screen turned to him)

const GLOW = glowSprite();
const sprite = (parent, map, color = 0xffffff, additive = false, opacity = 0) => {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, color, transparent: true, opacity, depthWrite: false, fog: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending }));
  parent.add(s); return s;
};
const ringTex = canvasTex(128, 128, (g, w, h) => { g.clearRect(0, 0, w, h); g.strokeStyle = '#ffffff'; g.lineWidth = 12; g.beginPath(); g.arc(w / 2, h / 2, w / 2 - 10, 0, Math.PI * 2); g.stroke(); });
const tagTex = (text, color = '#ffffff') => { const t = canvasTex(512, 128, (g, w, h) => {
  g.clearRect(0, 0, w, h); let px = 60; g.font = `900 ${px}px Montserrat, 'Noto Color Emoji'`; g.textAlign = 'center'; g.textBaseline = 'middle';
  while (g.measureText(text).width > w - 76 && px > 24) { px -= 2; g.font = `900 ${px}px Montserrat, 'Noto Color Emoji'`; }
  const tw = Math.min(w - 12, g.measureText(text).width + 56);
  g.fillStyle = 'rgba(10,14,30,0.82)'; g.beginPath(); g.roundRect((w - tw) / 2, 18, tw, h - 36, (h - 36) / 2); g.fill();
  g.lineWidth = 6; g.strokeStyle = color; g.stroke(); g.fillStyle = color; g.fillText(text, w / 2, h / 2 + 3);
}); return t; };
const easeBack = (k) => { const c = 1.9; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };

export function makeHome() {
  const S = makeHome14();
  const scene = S.scene;

  // ---- the phone on its tripod ----
  const P = new THREE.Group(); P.position.set(PHONE[0], TTOP, PHONE[1]); P.rotation.y = -Math.PI / 4; P.scale.setScalar(0.85); scene.add(P);
  for (let k = 0; k < 3; k++) { const a = k * Math.PI * 2 / 3; const l = box(P, 0.06, 0.6, 0.06, 0x2a2a3a, Math.sin(a) * 0.22, 0.27, Math.cos(a) * 0.22, { r: 0.02 }); l.rotation.set(Math.cos(a) * 0.35, 0, -Math.sin(a) * 0.35); }
  box(P, 0.12, 0.4, 0.12, 0x2a2a3a, 0, 0.7, 0, { r: 0.03 });
  const ph = new THREE.Group(); ph.position.set(0, 1.45, 0); P.add(ph);
  box(ph, 0.75, 1.35, 0.1, 0x1a1a24, 0, 0, 0, { r: 0.08 });
  const scv = document.createElement('canvas'); scv.width = 160; scv.height = 288; const sx = scv.getContext('2d'); const stex = new THREE.CanvasTexture(scv); stex.colorSpace = THREE.SRGBColorSpace;
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.66, 1.2), new THREE.MeshBasicMaterial({ map: stex, toneMapped: false })); scr.position.z = -0.056; scr.rotation.y = Math.PI; ph.add(scr);
  const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.03, 16), mat(0x0a0a10, { roughness: 0.2, metalness: 0.5 })); lens.rotation.x = Math.PI / 2; lens.position.set(-0.2, 0.5, 0.06); ph.add(lens);
  const rec = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 8), new THREE.MeshStandardMaterial({ color: 0xff2a2a, emissive: new THREE.Color(0xff2a2a), emissiveIntensity: 0 })); rec.position.set(0.22, 0.52, 0.06); ph.add(rec);
  let lastS = null;
  S.phone = (on, T = 0, { recording = false, playing = false } = {}) => {
    P.visible = on; if (!on) return;
    rec.material.emissiveIntensity = recording ? (Math.sin(T * 6) > 0 ? 2.5 : 0.3) : 0;
    const key = recording ? 'rec' : playing ? 'play' : 'idle'; if (key === lastS) return; lastS = key;
    sx.fillStyle = '#0d1d3a'; sx.fillRect(0, 0, 160, 288); sx.textAlign = 'center'; sx.textBaseline = 'middle';
    if (recording) { sx.fillStyle = '#ff3a3a'; sx.beginPath(); sx.arc(80, 144, 34, 0, 7); sx.fill(); sx.fillStyle = '#ffffff'; sx.font = '900 30px Montserrat'; sx.fillText('REC', 80, 210); }
    else if (playing) { sx.fillStyle = '#ffffff'; sx.beginPath(); sx.moveTo(62, 110); sx.lineTo(62, 178); sx.lineTo(116, 144); sx.closePath(); sx.fill(); }
    else { sx.fillStyle = '#7ad8ff'; sx.font = '900 40px Montserrat'; sx.fillText('📱', 80, 144); }
    stex.needsUpdate = true;
  };

  // ---- the giant head: the air route, the bone route, the inner ear, the microphone ----
  const HX = S.head.X;
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const EAR = V(8.6, 19.5, 0.4), INNER = V(6.0, 19.6, 0.4), MOUTH = V(0, 15.8, 7.4);
  const AIR = new THREE.CatmullRomCurve3([MOUTH.clone(), V(1.5, 16.0, 11.5), V(7.0, 17.0, 11.0), V(11.5, 18.6, 5.5), V(10.2, 19.4, 1.4), EAR.clone()]);
  const MIC_AT = V(8.5, 15.0, 13.0);
  const AIR2 = new THREE.CatmullRomCurve3([MOUTH.clone(), V(1.5, 15.8, 10.5), V(5.0, 16.4, 13.2), V(MIC_AT.x - 0.3, MIC_AT.y + 2.8, MIC_AT.z - 0.4)]);
  const BONE = new THREE.CatmullRomCurve3([V(0, 15.6, 4.8), V(2.2, 16.2, 3.4), V(4.2, 17.8, 1.8), INNER.clone()]);
  const boneTube = new THREE.Mesh(new THREE.TubeGeometry(BONE, 60, 0.32, 10, false), new THREE.MeshBasicMaterial({ color: 0xff9a3a, transparent: true, opacity: 0, depthWrite: false, fog: false, toneMapped: false }));
  boneTube.renderOrder = 7; boneTube.material.depthTest = false; HX.add(boneTube);
  const RINGS = Array.from({ length: 9 }, (_, i) => { const s = sprite(HX, ringTex, 0x9fe8ff, false, 0); s.renderOrder = 8; s.material.depthTest = false; return [s, i / 9]; });
  const PULSE = Array.from({ length: 6 }, (_, i) => { const s = sprite(HX, GLOW, 0xff9a3a, true, 0); s.renderOrder = 8; s.material.depthTest = false; return [s, i / 6]; });
  // the inner ear: a snail-shell spiral
  const spiral = []; for (let k = 0; k <= 60; k++) { const a = k / 60 * Math.PI * 5, r = 0.9 * (1 - k / 75); spiral.push(V(0, Math.cos(a) * r, Math.sin(a) * r)); }
  const coch = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(spiral), 120, 0.16, 8, false), new THREE.MeshStandardMaterial({ color: 0xff8ac0, roughness: 0.4, emissive: new THREE.Color(0xff4a9a), emissiveIntensity: 0.3 }));
  coch.position.copy(INNER); HX.add(coch);
  const ieGlow = sprite(HX, GLOW, 0xff70c0, true, 0); ieGlow.position.copy(INNER); ieGlow.renderOrder = 7; ieGlow.material.depthTest = false;
  // the skull shaking: an orange glow over the jaw and the side of the head
  const skGlow = sprite(HX, GLOW, 0xffa040, true, 0); skGlow.position.set(2.2, 17.4, 2.6); skGlow.renderOrder = 7; skGlow.material.depthTest = false;
  // the microphone (on a stand, in front of the head, to the right)
  const MIC = new THREE.Group(); MIC.position.copy(MIC_AT); HX.add(MIC);
  { const st = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 14, 12), mat(0x2a2a3a, { metalness: 0.6, roughness: 0.3 })); st.position.y = -7; MIC.add(st);
    const bs = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 2.0, 0.4, 24), mat(0x2a2a3a, { metalness: 0.6, roughness: 0.3 })); bs.position.y = -14; MIC.add(bs);
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.42, 2.2, 20), mat(0x3a3a48, { metalness: 0.5, roughness: 0.3 })); body.position.y = 0.4; body.rotation.x = -0.35; MIC.add(body);
    const grille = new THREE.Mesh(new THREE.SphereGeometry(0.95, 24, 16), new THREE.MeshStandardMaterial({ color: 0xc8ccd6, metalness: 0.8, roughness: 0.35, wireframe: false })); grille.position.set(0, 1.75, -0.45); MIC.add(grille);
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.92, 0.08, 8, 24), mat(0x2a2a3a)); band.position.copy(grille.position); band.rotation.x = Math.PI / 2 - 0.35; MIC.add(band); }
  const micGlow = sprite(HX, GLOW, 0x9fe8ff, true, 0); micGlow.position.set(MIC_AT.x, MIC_AT.y + 2.8, MIC_AT.z - 0.7); micGlow.renderOrder = 7; micGlow.material.depthTest = false;
  const tags = Array.from({ length: 3 }, () => { const s = sprite(HX, null, 0xffffff, false, 0); s.renderOrder = 10; s.material.depthTest = false; s.visible = false; return s; });
  const tagCache = {};
  S.vtag = (i, text, pos, k, color = '#ffffff', size = 4.6) => {
    const s = tags[i]; if (k <= 0) { s.visible = false; return; }
    const key = text + color; if (!tagCache[key]) tagCache[key] = tagTex(text, color);
    s.material.map = tagCache[key]; s.material.needsUpdate = true; s.visible = true; s.position.set(...pos);
    const sc = size * easeBack(clamp(k)); s.scale.set(sc, sc / 4, 1); s.material.opacity = clamp(k * 3);
  };
  const TMP = new THREE.Vector3();
  // T; air: 0..1 rings to the ear; bone: 0..1 pulses to the inner ear; mic: 0..1 the microphone shown; toMic: 0..1 the
  // rings go to the microphone instead; talk: 0..1 the jaw flaps; face: the brain's face; shake
  S.voice = (T, { air = 0, bone = 0, mic = 0, toMic = 0, talk = 0, face = 'calm', ie = 0, shake = 0 } = {}) => {
    const jaw = talk * (0.25 + 0.25 * Math.sin(T * 17)) * (Math.sin(T * 3.1) > -0.6 ? 1 : 0.2);
    S.brain(T, { face, jaw, shake });
    RINGS.forEach(([s, ph]) => { const u = (ph + T * 0.42) % 1; s.visible = air > 0.01; if (!s.visible) return;
      (toMic > 0.5 ? AIR2 : AIR).getPointAt(u, TMP); s.position.copy(TMP); const sc = 1.0 + 1.6 * Math.sin(Math.min(1, u * 1.4) * Math.PI * 0.5) * (1 - 0.5 * u);
      s.scale.set(sc, sc, 1); s.material.opacity = air * 0.95 * clamp(u / 0.06) * clamp((1 - u) / 0.1); });
    PULSE.forEach(([s, ph]) => { const u = (ph + T * 0.32) % 1; s.visible = bone > 0.01; if (!s.visible) return;
      BONE.getPointAt(u, TMP); s.position.copy(TMP); s.position.z += 0.3; const sc = 4.4 * (0.85 + 0.15 * Math.sin(T * 9 + ph * 7));
      s.scale.set(sc, sc, 1); s.material.opacity = bone * 1.0 * clamp(u / 0.08) * clamp((1 - u) / 0.12); });
    boneTube.visible = bone > 0.01; boneTube.material.opacity = 0.55 * bone;
    coch.visible = ie > 0.01 || bone > 0.01; coch.scale.setScalar(Math.max(0.01, Math.max(ie, bone)));
    coch.rotation.x = 0.06 * Math.sin(T * 30) * bone;
    ieGlow.visible = bone > 0.01; ieGlow.scale.set(4.2 * bone, 4.2 * bone, 1); ieGlow.material.opacity = 0.45 * bone * (0.8 + 0.2 * Math.sin(T * 11));
    skGlow.visible = bone > 0.01; skGlow.scale.set(13 * bone, 10 * bone, 1); skGlow.material.opacity = 0.22 * bone * (0.7 + 0.3 * Math.sin(T * 23));
    MIC.visible = mic > 0.01; MIC.scale.setScalar(Math.max(0.01, 1.6 * mic));
    micGlow.visible = mic > 0.01 && toMic > 0.5 && air > 0.01; micGlow.scale.set(4.5, 4.5, 1); micGlow.material.opacity = 0.35 * (0.7 + 0.3 * Math.sin(T * 13));
  };
  S.voiceOff = () => { boneTube.visible = false; RINGS.forEach(([s]) => { s.visible = false; }); PULSE.forEach(([s]) => { s.visible = false; }); coch.visible = false; ieGlow.visible = false; skGlow.visible = false; MIC.visible = false; micGlow.visible = false; tags.forEach((s) => { s.visible = false; }); };

  const reset0 = S.reset;
  S.reset = () => { reset0(); S.voiceOff(); S.phone(false); };
  S.reset();
  return S;
}
