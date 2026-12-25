import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import * as SETS from './sets.js';
import { STYLE } from './char.js';
import { buildShots as buildDefaultShots } from './shots.js';

const params = new URLSearchParams(location.search);
const W = +(params.get('w') || 1080), H = +(params.get('h') || 1920);   // ?w=&h= for banners and other non-Shorts sizes
const SCALE = +(params.get('scale') || 1);
const RW = Math.round(W * SCALE), RH = Math.round(H * SCALE);

const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(1);
renderer.setSize(RW, RH);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.outputColorSpace = THREE.SRGBColorSpace;
document.body.appendChild(renderer.domElement);

const camera = new THREE.PerspectiveCamera(45, W / H, 0.1, 2000);
const rt = new THREE.WebGLRenderTarget(RW, RH, { type: THREE.HalfFloatType, samples: 4 });
const composer = new EffectComposer(renderer, rt);
const renderPass = new RenderPass(new THREE.Scene(), camera);
const bloom = new UnrealBloomPass(new THREE.Vector2(RW, RH), 0.5, 0.5, 0.8);
const grade = new ShaderPass({
  uniforms: { tDiffuse: { value: null }, vignette: { value: 0.4 }, sat: { value: 1 }, sepia: { value: 0 }, fade: { value: 0 }, flash: { value: 0 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float vignette, sat, sepia, fade, flash; varying vec2 vUv;
    void main(){
      vec3 c = texture2D(tDiffuse, vUv).rgb;
      float l = dot(c, vec3(0.299, 0.587, 0.114));
      c = mix(vec3(l), c, sat);
      vec3 sp = vec3(dot(c, vec3(0.393,0.769,0.189)), dot(c, vec3(0.349,0.686,0.168)), dot(c, vec3(0.272,0.534,0.131)));
      c = mix(c, sp, sepia);
      vec2 d = (vUv - 0.5) * vec2(1.0, 1.25);
      float v = smoothstep(0.95, 0.3, length(d));
      c *= mix(1.0, v, vignette);
      c = mix(c, vec3(0.0), fade) + flash;
      gl_FragColor = vec4(c, 1.0);
    }`,
});
composer.addPass(renderPass);
composer.addPass(bloom);
composer.addPass(new OutputPass());
composer.addPass(grade);

const out = document.createElement('canvas');
out.width = W; out.height = H;
const octx = out.getContext('2d');

const sets = {};
const EP = params.get('ep');
const makers = {
  streetDay: () => SETS.makeStreet(false), streetNight: () => SETS.makeStreet(true), hall: () => SETS.makeHall(),
  bedroom: () => SETS.makeBedroom(), parents: () => SETS.makeBedroom({ parents: true }), living: () => SETS.makeLiving(),
  kitchen: () => SETS.makeKitchen(), void: () => SETS.makeVoid(),
};
function getSet(name) { if (!sets[name]) sets[name] = makers[name](); return sets[name]; }

let TL, SHOTS, WORDS, OVERLAY = null, UNDERLAY = null;
// caption look; an episode can override it by exporting captionStyle from its shots.js
let GRADE = null;  // optional per-frame grade tweak from an episode's style
let CAP = { size: 118, weight: 900, stroke: 0.17, shadow: 0.45, y: 0.7, color: null };

function activeWord(T) {
  let cur = null, next = null;
  for (let i = 0; i < WORDS.length; i++) {
    if (WORDS[i].s <= T) { cur = WORDS[i]; next = WORDS[i + 1] || null; } else break;
  }
  if (!cur) return null;
  const until = Math.min(next ? next.s : Infinity, cur.e + 0.35);
  return T < until ? cur : null;
}

function captionText(w) {
  if (w.w === 'KNOCK') return 'KNOCK!';
  if (/^I('|$)/.test(w.w)) return w.w;
  return w.w.toLowerCase();
}

function drawCaption(T) {
  const w = activeWord(T);
  if (!w) return;
  const age = T - w.s;
  let sc = 1;
  if (age < 0.07) sc = 0.72 + (1.12 - 0.72) * (age / 0.07);
  else if (age < 0.16) sc = 1.12 - 0.12 * ((age - 0.07) / 0.09);
  const text = captionText(w);
  let size = CAP.size * (w.voice && CAP.voiceScale ? CAP.voiceScale : 1);
  octx.font = `${CAP.weight} ${size}px Montserrat`;
  const tw = octx.measureText(text).width;
  if (tw > 900) { size = Math.floor(size * 900 / tw); octx.font = `${CAP.weight} ${size}px Montserrat`; }
  octx.save();
  octx.translate(W / 2, H * CAP.y);
  octx.scale(sc, sc);
  octx.textAlign = 'center'; octx.textBaseline = 'middle';
  octx.lineJoin = 'round'; octx.miterLimit = 2;
  octx.fillStyle = `rgba(0,0,0,${CAP.shadow})`;
  octx.lineWidth = size * (CAP.stroke + 0.03); octx.strokeStyle = `rgba(0,0,0,${CAP.shadow})`;
  octx.strokeText(text, 0, size * 0.08); octx.fillText(text, 0, size * 0.08);
  octx.lineWidth = size * CAP.stroke; octx.strokeStyle = '#000';
  octx.strokeText(text, 0, 0);
  octx.fillStyle = (w.voice && CAP.voiceColor) || CAP.color || (w.white ? '#ffffff' : '#ffe11f');
  octx.fillText(text, 0, 0);
  const em = CAP.emoji && CAP.emoji[text.replace(/[^a-z0-9']/gi, '').toLowerCase()];
  if (em) {
    octx.font = `${Math.round(size * 0.62)}px 'Noto Color Emoji'`;
    octx.fillText(em, 0, -size * 0.92);
  }
  octx.restore();
}

// Top label chip (a shot's `chip`: 'TEXT' or {text, dot}) and an optional counter (a shot's
// `hud(T)` -> {icon, text, pop}), like the label pills in the reference clips. Episodes can restyle
// them with an exported chipStyle. The chip pops in when its text changes from the previous shot.
let CHIP = { y: 0.155, size: 38, bg: 'rgba(24,24,34,0.84)', dot: '#ff5fa2', color: '#ffffff', hudY: 0.215, hudSize: 74 };
function rrect(x, y, w, h, r) {
  octx.beginPath(); octx.moveTo(x + r, y);
  octx.arcTo(x + w, y, x + w, y + h, r); octx.arcTo(x + w, y + h, x, y + h, r);
  octx.arcTo(x, y + h, x, y, r); octx.arcTo(x, y, x + w, y, r); octx.closePath();
}
function chipOf(sh, T) { let c = sh && sh.chip; if (typeof c === 'function') c = c(T); if (!c) return null; return typeof c === 'string' ? { text: c } : c; }
function popScale(age) {
  if (age < 0) return 0;
  if (age < 0.1) return 0.7 + 0.4 * (age / 0.1);
  if (age < 0.2) return 1.1 - 0.1 * ((age - 0.1) / 0.1);
  return 1;
}
function drawChip(i, T) {
  const c = chipOf(SHOTS[i], T);
  if (!c) return;
  let j = i;
  while (j > 0) { const p = chipOf(SHOTS[j - 1], SHOTS[j].start - 0.001); if (!p || p.text !== c.text) break; j--; }
  const age = T - (c.at ?? SHOTS[j].start);
  const sc = popScale(age);
  if (sc <= 0) return;
  const size = c.size || CHIP.size;
  octx.font = `800 ${size}px Montserrat, 'Noto Color Emoji'`;
  const text = c.text.toUpperCase();
  const tw = octx.measureText(text).width;
  const dot = c.dot === false ? 0 : size * 0.55;
  const padX = size * 0.62, h = size * 1.75;
  const w = tw + padX * 2 + (dot ? dot + size * 0.4 : 0);
  octx.save();
  octx.translate(W / 2, H * (c.y ?? CHIP.y));
  octx.scale(sc, sc);
  octx.globalAlpha = Math.min(1, age / 0.08);
  octx.shadowColor = 'rgba(0,0,0,0.35)'; octx.shadowBlur = 18; octx.shadowOffsetY = 4;
  octx.fillStyle = c.bg || CHIP.bg; rrect(-w / 2, -h / 2, w, h, h / 2); octx.fill();
  octx.shadowColor = 'transparent';
  let x = -w / 2 + padX;
  if (dot) {
    octx.fillStyle = c.dot || CHIP.dot;
    octx.beginPath(); octx.arc(x + dot / 2, 0, dot / 2, 0, Math.PI * 2); octx.fill();
    x += dot + size * 0.4;
  }
  octx.fillStyle = c.color || CHIP.color; octx.textAlign = 'left'; octx.textBaseline = 'middle';
  octx.fillText(text, x, size * 0.04);
  octx.restore();
}
function drawHud(i, T) {
  const hf = SHOTS[i].hud; if (!hf) return;
  const d = hf(T); if (!d) return;
  const size = d.size || CHIP.hudSize;
  const sc = d.pop != null ? popScale(d.pop) || 1 : 1;
  octx.font = `900 ${size}px Montserrat, 'Noto Color Emoji'`;
  const text = String(d.text);
  const iw = d.icon ? octx.measureText(d.icon).width + size * 0.3 : 0;
  const tw = octx.measureText(text).width;
  const padX = size * 0.45, h = size * 1.45, w = iw + tw + padX * 2;
  octx.save();
  octx.translate(W / 2, H * (d.y ?? CHIP.hudY));
  octx.scale(sc, sc);
  octx.shadowColor = 'rgba(0,0,0,0.35)'; octx.shadowBlur = 20; octx.shadowOffsetY = 5;
  octx.fillStyle = d.bg || 'rgba(20,20,28,0.88)'; rrect(-w / 2, -h / 2, w, h, size * 0.38); octx.fill();
  octx.shadowColor = 'transparent';
  octx.lineWidth = size * 0.07; octx.strokeStyle = d.border || '#ffd23f'; rrect(-w / 2, -h / 2, w, h, size * 0.38); octx.stroke();
  octx.textAlign = 'left'; octx.textBaseline = 'middle';
  let x = -w / 2 + padX;
  if (d.icon) { octx.fillText(d.icon, x, size * 0.05); x += iw; }
  octx.fillStyle = d.color || '#ffffff'; octx.fillText(text, x, size * 0.05);
  octx.restore();
}

window.init = async () => {
  const f = new FontFace('Montserrat', 'url(/assets/Montserrat.ttf)', { weight: '100 900' });
  await f.load(); document.fonts.add(f);
  let buildShots = buildDefaultShots, base = '';
  if (EP) {
    // an episode folder brings its own shot list and (optionally) extra sets
    const mod = await import(`/ep/${EP}/shots.js`);
    buildShots = mod.buildShots; base = `/ep/${EP}`;
    if (mod.makers) Object.assign(makers, mod.makers);
    if (mod.captionStyle) Object.assign(CAP, mod.captionStyle);
    if (mod.chipStyle) Object.assign(CHIP, mod.chipStyle);
    if (mod.overlay) OVERLAY = mod.overlay;   // optional 2D graphics drawn over every frame: overlay(ctx, T, W, H, shotIndex)
    if (mod.underlay) UNDERLAY = mod.underlay; // optional 2D graphics drawn under the captions and labels (same arguments)
    if (mod.style) { Object.assign(STYLE, mod.style); GRADE = mod.style.grade || null; }
  }
  if (W > H) {   // a landscape render (the movie): the captions low and a bit smaller, the labels near the top
    CAP.y = +(params.get('capy') || 0.86); CAP.size = Math.round(CAP.size * 0.8);
    CHIP.y = 0.07; CHIP.hudY = 0.16;
  }
  TL = await (await fetch(`${base}/build/timeline.json`)).json();
  WORDS = TL.lines.flatMap((l) => l.words.map((w) => (l.voice ? { ...w, voice: l.voice } : w))).sort((a, b) => a.s - b.s);
  SHOTS = buildShots(TL).shots;
  for (const n of new Set(SHOTS.flatMap((s) => [s.set, ...(s.split || []).map((h) => h.set)]))) getSet(n);
  return { duration: TL.duration, fps: TL.fps, shots: SHOTS.map((s) => +s.start.toFixed(3)) };
};

window.renderFrame = (T, quality = 0.9) => {
  let i = 0;
  while (i + 1 < SHOTS.length && SHOTS[i + 1].start <= T) i++;
  const shot = SHOTS[i];
  const end = i + 1 < SHOTS.length ? SHOTS[i + 1].start : TL.duration;
  const t = T - shot.start, u = Math.min(1, Math.max(0, t / (end - shot.start)));
  const S = getSet(shot.set);
  const draw = (S, run, fx0) => {
    for (const c of Object.values(S.chars)) { c.root.visible = false; c.root.scale.setScalar(c.o.scale); c.root.rotation.set(0, 0, 0); if (c._ghosted) c.ghost(0); }
    const fx = { ...fx0, fade: 0, flash: 0 };
    run(T, t, u, S, camera, fx);
    if (GRADE) GRADE(fx, shot, T);
    S.scene.traverse((o) => { if (o.userData.update) o.userData.update(T); });
    renderer.toneMappingExposure = fx.exposure ?? 1;
    [bloom.strength, bloom.radius, bloom.threshold] = fx.bloom || [0.4, 0.5, 0.8];
    grade.uniforms.vignette.value = fx.vignette ?? 0.4;
    grade.uniforms.sat.value = fx.sat ?? 1;
    grade.uniforms.sepia.value = fx.sepia ?? 0;
    grade.uniforms.fade.value = fx.fade ?? 0;
    grade.uniforms.flash.value = fx.flash ?? 0;
    renderPass.scene = S.scene;
    composer.render();
  };
  if (shot.split) {
    // split screen: each half is its own scene; the middle band of a full-height render fills each half
    const only = params.get('half');   // debug: ?half=0|1 shows one half as a full frame
    shot.split.forEach((h, k) => {
      if (only !== null && +only !== k) return;
      draw(getSet(h.set), h.run, h.fx || shot.fx);
      const c = renderer.domElement, cy = h.cy ?? 0.5;   // cy: where the band is centred
      // zoom: a slow push-in on the band, h.zoom = [t0, t1, from, to] (keeps a held frame alive)
      const z = h.zoom ? h.zoom[2] + (h.zoom[3] - h.zoom[2]) * Math.min(1, Math.max(0, (T - h.zoom[0]) / (h.zoom[1] - h.zoom[0]))) : 1;
      const sw = c.width / z, sh = c.height / 2 / z;
      if (only !== null) octx.drawImage(c, 0, 0, W, H);
      else octx.drawImage(c, (c.width - sw) / 2, c.height * cy - sh / 2, sw, sh, 0, k * H / 2, W, H / 2);
    });
  } else {
    draw(S, shot.run, shot.fx);
    octx.drawImage(renderer.domElement, 0, 0, W, H);
  }
  if (params.get('clean') !== '1') {   // ?clean=1: the picture only (for thumbnails)
    if (UNDERLAY) UNDERLAY(octx, T, W, H, i);
    drawChip(i, T);
    drawHud(i, T);
    drawCaption(T);
    if (OVERLAY) OVERLAY(octx, T, W, H, i);
  }
  return out.toDataURL('image/jpeg', quality);
};
window.ready = true;
