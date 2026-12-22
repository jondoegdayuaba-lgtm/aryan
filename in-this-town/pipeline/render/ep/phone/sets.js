// Sets for "The 3 AM Call": the bedroom (with a door, a cell phone, a blanket tent) and the
// downstairs hall (with a red landline), both reused from episode one and dressed for 3 AM.
import * as THREE from 'three';
import { box, mat, rbox, geo, canvasTex } from '/src/lib.js';
import * as SETS from '/src/sets.js';

const FONT = 'Montserrat, Arial Black, sans-serif';

function screenTex(kind) {
  return canvasTex(256, 512, (g, W, H) => {
    const gr = g.createLinearGradient(0, 0, 0, H);
    if (kind === 'ring') { gr.addColorStop(0, '#2f7a4f'); gr.addColorStop(1, '#0d2418'); }
    else if (kind === 'ended') { gr.addColorStop(0, '#3a1218'); gr.addColorStop(1, '#0c0608'); }
    else { gr.addColorStop(0, '#24315e'); gr.addColorStop(1, '#090c1c'); }
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#ffffff';
    if (kind === 'lock') {
      g.font = `900 92px ${FONT}`; g.fillText('3:00', W / 2, 150);
      g.font = `700 24px ${FONT}`; g.fillStyle = 'rgba(255,255,255,0.8)'; g.fillText('AM', W / 2, 214);
      g.fillStyle = 'rgba(255,255,255,0.16)'; g.fillRect(24, 300, W - 48, 70);
      g.fillStyle = '#fff'; g.font = `800 22px ${FONT}`; g.fillText('Incoming call: Home', W / 2, 335);
    } else if (kind === 'ring') {
      g.font = `700 22px ${FONT}`; g.fillStyle = 'rgba(255,255,255,0.75)'; g.fillText('incoming call', W / 2, 90);
      g.fillStyle = '#fff'; g.font = `900 64px ${FONT}`; g.fillText('Home', W / 2, 150);
      g.font = `700 22px ${FONT}`; g.fillStyle = 'rgba(255,255,255,0.75)'; g.fillText('3:00 AM', W / 2, 200);
      g.fillStyle = '#ffffff'; g.beginPath(); g.arc(W / 2, 290, 34, 0, 7); g.fill();
      g.fillStyle = '#2f7a4f'; g.font = `900 34px ${FONT}`; g.fillText('H', W / 2, 291);
      g.fillStyle = '#e0453a'; g.beginPath(); g.arc(70, 430, 36, 0, 7); g.fill();
      g.fillStyle = '#36c46a'; g.beginPath(); g.arc(W - 70, 430, 36, 0, 7); g.fill();
    } else if (kind === 'call') {
      g.font = `900 60px ${FONT}`; g.fillText('Home', W / 2, 130);
      g.font = `700 26px ${FONT}`; g.fillStyle = 'rgba(255,255,255,0.8)'; g.fillText('00:07', W / 2, 185);
      g.fillStyle = '#e0453a'; g.beginPath(); g.arc(W / 2, 430, 36, 0, 7); g.fill();
    } else if (kind === 'ended') {
      g.font = `900 46px ${FONT}`; g.fillStyle = '#ff5a4e'; g.fillText('Call Ended', W / 2, 170);
      g.font = `800 30px ${FONT}`; g.fillStyle = 'rgba(255,255,255,0.8)'; g.fillText('Home', W / 2, 230);
    }
  });
}

export function makePhone() {
  const ph = new THREE.Group();
  box(ph, 0.8, 1.6, 0.12, 0x1c1c22, 0, 0, 0, { r: 0.08 });
  const tex = { lock: screenTex('lock'), ring: screenTex('ring'), call: screenTex('call'), ended: screenTex('ended') };
  const sm = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xffffff, emissiveMap: tex.lock, emissiveIntensity: 1.0, roughness: 0.3 });
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 1.4), sm); scr.position.z = 0.065; ph.add(scr);
  const glow = new THREE.PointLight(0x9fc4ff, 0, 7, 1.6); glow.position.set(0, 0, 0.6); ph.add(glow);
  ph.userData = { tex, sm, glow, kind: 'lock' };
  ph.setScreen = (k, on = 1) => {
    if (ph.userData.kind !== k) { sm.emissiveMap = tex[k]; sm.needsUpdate = true; ph.userData.kind = k; }
    sm.emissiveIntensity = 1.0 * on;
    glow.color.setHex(k === 'ring' ? 0x8fffc0 : k === 'ended' ? 0xff8a8a : 0x9fc4ff);
  };
  return ph;
}

function landline() {
  const g = new THREE.Group();
  box(g, 1.6, 0.55, 1.2, 0xc8302c, 0, 0.28, 0, { r: 0.16 });
  box(g, 0.9, 0.12, 0.5, 0x1d1d22, 0, 0.58, 0.25, { r: 0.04 });   // keypad
  const disp = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.16), new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0x8dff9e, emissiveIntensity: 0.9 }));
  disp.rotation.x = -Math.PI / 2 + 0.3; disp.position.set(0, 0.6, -0.15); g.add(disp);
  const hs = new THREE.Group(); g.add(hs);
  box(hs, 1.7, 0.26, 0.34, 0xc8302c, 0, 0, 0, { r: 0.1 });
  box(hs, 0.42, 0.34, 0.46, 0xc8302c, -0.72, -0.12, 0, { r: 0.12 });
  box(hs, 0.42, 0.34, 0.46, 0xc8302c, 0.72, -0.12, 0, { r: 0.12 });
  hs.position.set(0, 0.86, -0.1);
  g.userData = { hs, disp };
  return g;
}

export function makeBedroom4() {
  const S = SETS.makeBedroom();
  const scene = S.scene;
  // a door on the right wall, with a gap of hallway light under it
  const D = new THREE.Group(); D.position.set(12.85, 0, 16); scene.add(D);
  box(D, 0.3, 6.5, 3.7, 0xf6f3ec, 0, 3.4, 0, { r: 0.05 });
  box(D, 0.2, 7.0, 0.35, 0xe8e2d6, -0.12, 3.5, -2.0, { r: 0.05 }); box(D, 0.2, 7.0, 0.35, 0xe8e2d6, -0.12, 3.5, 2.0, { r: 0.05 });
  box(D, 0.2, 0.35, 4.3, 0xe8e2d6, -0.12, 7.0, 0, { r: 0.05 });
  for (const y of [1.8, 5.0]) box(D, 0.08, 2.2, 2.7, 0xece6da, -0.18, y, 0, { r: 0.05 });
  const knob = new THREE.Group(); knob.position.set(-0.3, 3.3, -1.35); D.add(knob);
  box(knob, 0.3, 0.16, 0.16, 0xd6b25a, 0.05, 0, 0, { r: 0.05, matOpts: { metalness: 0.2, roughness: 0.35 } });
  box(knob, 0.16, 0.5, 0.2, 0xd6b25a, -0.08, 0, 0, { r: 0.07, matOpts: { metalness: 0.2, roughness: 0.35 } });
  S.knob = knob;
  S.gapMat = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xffc27a, emissiveIntensity: 1.1 });
  const gap = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 0.16), S.gapMat); gap.rotation.y = -Math.PI / 2; gap.position.set(12.84, 0.08, 16); scene.add(gap);
  S.feet = [];
  for (const z of [15.45, 16.55]) {
    const f = new THREE.Mesh(new THREE.PlaneGeometry(0.85, 0.17), new THREE.MeshBasicMaterial({ color: 0x050505 }));
    f.rotation.y = -Math.PI / 2; f.position.set(12.82, 0.085, z); f.visible = false; scene.add(f); S.feet.push(f);
  }
  S.gapLight = new THREE.PointLight(0xffc27a, 3, 6, 1.6); S.gapLight.position.set(12.3, 0.3, 16); scene.add(S.gapLight);
  // the phone
  S.phone = makePhone(); scene.add(S.phone);
  // blanket tent for hiding
  const tentTex = canvasTex(128, 128, (g, w, h) => { g.fillStyle = '#2f5fb0'; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(255,255,255,0.16)'; for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) if ((i + j) % 2 === 0) g.fillRect(i * 16, j * 16, 16, 16); }, { repeat: [4, 2] });
  const tent = new THREE.Mesh(new THREE.CylinderGeometry(2.0, 2.0, 6.5, 28, 1, true), new THREE.MeshStandardMaterial({ map: tentTex, side: THREE.DoubleSide, roughness: 0.95 }));
  tent.rotation.x = Math.PI / 2; tent.position.set(S.bx, 3.3, 4.6); tent.visible = false; scene.add(tent); S.tent = tent;
  S.fill = new THREE.PointLight(0x9fb4ff, 0, 14, 1.5); scene.add(S.fill);
  return S;
}

export function makeHall4() {
  const S = SETS.makeHall();
  const scene = S.scene;
  // 3 AM: lights off
  S.ceil.intensity = 0; S.lamp.light.intensity = 0; S.lamp.shade.material.emissiveIntensity = 0;
  S.amb.intensity = 0.55; S.moon.intensity = 0.8;
  // side table + red landline by the stairs
  box(scene, 2.6, 2.9, 1.8, 0x7a4f32, -7.6, 1.45, 2.2, { r: 0.08 });
  for (const x of [-8.6, -6.6]) box(scene, 0.25, 2.6, 0.25, 0x5a3a22, x, 1.3, 2.9, { r: 0.04 });
  S.land = landline(); S.land.position.set(-7.6, 2.9, 2.2); scene.add(S.land);
  S.landGlow = new THREE.PointLight(0x8dff9e, 1.5, 6, 1.6); S.landGlow.position.set(-7.6, 3.8, 3.0); scene.add(S.landGlow);
  // the handset as a separate object we can put in the copy's hand
  S.fill.intensity = 0;
  return S;
}
