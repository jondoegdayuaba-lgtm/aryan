// Sets for "In This Town - The Snow Ghost" (Part 47). The same town as Parts 43-46 (built from Part 44's set), under
// the first snow of the year: snow on the ground, the roofs, the trees and the sidewalks, the duck pond frozen, packed
// snow on Main Street, falling snow, warm windows and lamp pools at night. Moods: day, dusk, night, late (4 AM), sunrise.
// New for Part 47: snowmen (Humphrey: Grandma's classic snowman with a red-and-white striped scarf; Mr. Ortiz's,
// chained to a lamppost with a huge padlock; the police station's, in a police cap; a whole instanced army of them for
// Brad's yard and the giant pile in the square), the Golden Carrot on its pedestal in the square (a plaque with forty
// little ghost marks), the note ("Better luck next year. - The Snow Ghost(s)") and Grandma's notepad in the same
// handwriting, Grandma's big old wooden sled, the Snow Bandits' blue sled, blue bandit masks, the police station,
// Brad's house and yard with a snow fort, a porch rail, boot prints and sled tracks, a squeaky rubber duck, zzz's,
// flashlights, snow puffs. A second set: the bank vault (a huge round door, gold bars, Lady Snowington in a tiara and
// pearls). The loop clue: Grandma's black beanie, her sled, the notepad in her apron pocket.
import * as THREE from 'three';
import { box, mat, geo, canvasTex, rng, clamp, lerp, glowSprite, rbox } from '/src/lib.js';
import { Character } from '/src/char.js';
import { Crowd } from '/src/crowd.js';
import * as K from '/src/kit.js';
import { makeTown as baseTown, ME, GRANDMA, RUTHIE, SQ, CTREE, STAGE, HALL, BELL, HOME, ROCK, ROCK_SEAT, POND, POND_R, PATH_Z, BAKERY, LIB, PHOTO_T } from '../shelly44/sets.js';
export { SQ, STAGE, HALL, BELL, HOME, ROCK, ROCK_SEAT, POND, PATH_Z };

// ---------- looks ----------
export const BLACK = 0x1d1d24;
const ME47 = { ...ME };
const ME_HAT = { ...ME, hat: 'beanie', hatColor: BLACK };
const GMA47 = { ...GRANDMA, hat: 'beanie', hatColor: BLACK };
const BRAD = { roblox: true, tee: true, skin: 0xf3c9a2, hair: 0xf2c75c, hairStyle: 'spiky', shirt: 0xff7a1f, pants: 0x23262e, sneakers: 0xf2c14e,
  sole: 0xffffff, scale: 0.9 };
const BANDIT1 = { roblox: true, skin: 0x9c6a45, hair: 0x1f1a18, hairStyle: 'afro', shirt: 0xffffff, jacket: 0x34489a, pants: 0x23262e, sneakers: 0xffffff, sole: 0x2f5d8a, scale: 0.98 };
const BANDIT2 = { roblox: true, skin: 0xf6d2b0, hair: 0xd8692a, hairStyle: 'ponytail', shirt: 0xffffff, jacket: 0x2f7fc8, pants: 0x34405e, sneakers: 0xffffff, sole: 0x58c4f0, scale: 0.95 };
const KIDS47 = [
  { roblox: true, skin: 0x7a4f33, hair: 0x15110e, hairStyle: 'short', hat: 'beanie', hatColor: 0xe0453a, shirt: 0xffffff, jacket: 0x3ecf8e, pants: 0x23262e, sneakers: 0xff6f91, sole: 0xffffff, scale: 0.98 },
  { roblox: true, skin: 0xf6d2b0, hair: 0xf2c75c, hairStyle: 'pigtails', shirt: 0xffffff, jacket: 0xff6f91, pants: 0x34405e, sneakers: 0xffffff, sole: 0xff6f91, scale: 0.94 },
  { roblox: true, skin: 0xe8b48a, hair: 0x2b1d14, hairStyle: 'spiky', hat: 'beanie', hatColor: 0xffd34d, shirt: 0xffffff, jacket: 0xb68cf0, pants: 0x2a2a35, sneakers: 0x3ecf8e, sole: 0xffffff, scale: 1.0 },
  { roblox: true, skin: 0xf3cfb0, hair: 0x8a5a3a, hairStyle: 'short', shirt: 0xffffff, jacket: 0xe0453a, pants: 0x2f4f86, sneakers: 0xffffff, sole: 0xe0453a, scale: 0.96 },
  { roblox: true, skin: 0x9c6a45, hair: 0x1f1a18, hairStyle: 'bun', shirt: 0xffffff, jacket: 0xffd34d, pants: 0x2f3550, sneakers: 0xffffff, sole: 0xffd34d, scale: 1.02 },
  { roblox: true, skin: 0xf0c8a0, hair: 0x3a2a1e, hairStyle: 'bob', hat: 'beanie', hatColor: 0x58c4f0, shirt: 0xffffff, jacket: 0xf28c28, pants: 0x34405e, sneakers: 0xffffff, sole: 0xf28c28, scale: 0.97 },
];
// Grandma at seven, forty years ago: her own black beanie and Grandma's purple
const YOUNG_GMA = { ...RUTHIE, jacket: 0xff8fb8, hat: 'beanie', hatColor: BLACK };

// ---------- layout ----------
export const HUMPH = [6.8, -14.6];        // Humphrey, in Grandma's front yard (faces the street, +z)
export const TOY = [2.8, -14.6];          // the squeaky rubber duck in the snow by the path
export const DECK = 1.25;                 // the porch deck top
export const ROCK47 = [-1.2, -18.9];      // Grandma's rocking chair this winter (a little nearer the steps than in summer)
export const SLED_AT = [-4.6, -16.75];     // Grandma's sled, standing up behind the porch rail, left of her chair
export const SLED_SIT = [0.4, -19.3];     // ...and at the end lying on the porch beside her chair, under fresh snow
export const PICK = [1.9, -18.1];         // Pickles asleep on his mat by the door
export const ORTIZ_LP = [-40, -8.8];      // Mr. Ortiz's lamppost (north sidewalk)
export const ORTIZ_SM = [-37.4, -9.7];    // ...and his snowman chained to it
export const WALK_Y = 0.5;                // the sidewalk top
export const PLAZA_Y = 0.3;               // the square's top
export const CARROT = [-150, -30];        // the Golden Carrot's pedestal (front faces +z, down the walk to Main Street)
export const PILE = [-150, -45];          // the giant pile of snowmen at sunrise
export const STATION = [200, -13];        // the police station (front at z -13, faces +z)
export const ST_SM = [194.2, -10.2];      // the station's snowman on the sidewalk
export const SNIFF_AT = [197.6, -10.2];   // Sergeant Sniffles, sitting stiffly beside it
export const BRADH = [98, 36];            // Brad's house (faces -z, the street); the yard runs from z 12.4 to 36
export const FORT = [106, 30.5];          // the Snow Bandits' snow fort in Brad's yard
export const TEAMS = [133, -34];          // where the kids pick teams in the park (south of the frozen pond)

// ---------- textures ----------
const TXC = new Map();
const TX = (k, f) => { if (!TXC.has(k)) TXC.set(k, f()); return TXC.get(k); };
const snowTex = (rep = 300) => TX('snow' + rep, () => canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#f2f6fc'; g.fillRect(0, 0, w, h);
  const r = rng(5);
  for (let i = 0; i < 1400; i++) { g.fillStyle = r() < 0.55 ? 'rgba(160,180,220,0.16)' : 'rgba(255,255,255,0.8)'; g.fillRect(r() * w, r() * h, 1 + r() * 2.5, 1 + r() * 2); }
  for (let i = 0; i < 40; i++) { g.fillStyle = 'rgba(190,205,235,0.18)'; g.beginPath(); g.ellipse(r() * w, r() * h, 6 + r() * 14, 3 + r() * 6, r() * 3, 0, 6.3); g.fill(); }
}, { repeat: [rep, rep] }));
// packed snow on the road, with two pairs of tyre tracks along x
const roadSnowTex = () => TX('roadsnow', () => canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#e4eaf4'; g.fillRect(0, 0, w, h);
  const r = rng(8);
  for (let i = 0; i < 1600; i++) { g.fillStyle = r() < 0.6 ? 'rgba(140,160,200,0.14)' : 'rgba(255,255,255,0.6)'; g.fillRect(r() * w, r() * h, 1 + r() * 3, 1 + r() * 2); }
  for (const v of [0.2, 0.33, 0.67, 0.8]) { g.fillStyle = 'rgba(150,165,195,0.45)'; g.fillRect(0, v * h - 7, w, 14); for (let x = 0; x < w; x += 6) { g.fillStyle = 'rgba(120,135,170,0.35)'; g.fillRect(x, v * h - 6, 3, 12); } }
}, { repeat: [40, 1] }));
// the handwriting: one function draws the note in the square and the page in Grandma's notepad, so they match
function handwrite(g, lines, x0, y0, size, lh, seed = 3, color = '#24306e') {
  const r = rng(seed);
  g.fillStyle = color; g.textBaseline = 'alphabetic'; g.textAlign = 'left';
  lines.forEach((ln, li) => {
    let x = x0 + (ln.indent || 0), y = y0 + li * lh;
    const sz = size * (ln.scale || 1);
    for (const ch of ln.text) {
      g.save(); g.translate(x, y + (r() - 0.5) * sz * 0.06); g.rotate(-0.12 + (r() - 0.5) * 0.08);
      g.font = `italic 700 ${sz}px "Bitstream Charter", "DejaVu Serif", serif`;
      g.fillText(ch, 0, 0);
      const wch = g.measureText(ch).width; g.restore();
      x += wch * 0.96;
    }
    if (ln.under) { g.strokeStyle = color; g.lineWidth = sz * 0.06; g.lineCap = 'round'; g.beginPath(); g.moveTo(x0 + (ln.indent || 0), y + sz * 0.18); g.quadraticCurveTo((x0 + x) / 2, y + sz * 0.3, x, y + sz * 0.12); g.stroke(); }
  });
}
const NOTE_LINES = (s) => [{ text: 'Better luck' }, { text: 'next year.', indent: 40 }, { text: '- The Snow', indent: 10, scale: 0.78 }, { text: s ? 'Ghosts' : 'Ghost', indent: 150, scale: 0.78, under: true }];
const noteTex = (plural) => TX('note' + plural, () => canvasTex(640, 768, (g, w, h) => {
  g.fillStyle = '#fbf7ea'; g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(120,150,210,0.35)'; g.lineWidth = 3; for (let y = 150; y < h; y += 130) { g.beginPath(); g.moveTo(20, y + 22); g.lineTo(w - 20, y + 22); g.stroke(); }
  g.fillStyle = 'rgba(220,80,90,0.35)'; g.fillRect(56, 0, 3, h);
  handwrite(g, NOTE_LINES(plural), 58, 172, 90, 128, 3);
  g.fillStyle = '#c8c0ae'; g.beginPath(); g.arc(w / 2, 30, 12, 0, 6.3); g.fill();
}));
// Grandma's notepad page: the same words, the same hand (a smaller sheet)
const padTex = () => TX('pad', () => canvasTex(512, 640, (g, w, h) => {
  g.fillStyle = '#fbf7ea'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#c8c0ae'; for (let x = 30; x < w; x += 44) { g.beginPath(); g.arc(x, 22, 10, 0, 6.3); g.fill(); }
  g.strokeStyle = 'rgba(120,150,210,0.35)'; g.lineWidth = 3; for (let y = 150; y < h; y += 86) { g.beginPath(); g.moveTo(14, y + 14); g.lineTo(w - 14, y + 14); g.stroke(); }
  handwrite(g, [{ text: 'Better luck' }, { text: 'next year.', indent: 40 }], 34, 160, 82, 100, 3);
  g.save(); g.globalAlpha = 0.85; handwrite(g, [{ text: '1987 1988 1989 ...', scale: 0.5 }, { text: 'x 40', scale: 0.62, indent: 230 }], 40, 420, 82, 70, 11, '#5a5a72'); g.restore();
}));
// the plaque on the pedestal: THE GOLDEN CARROT and forty little ghost marks
const plaqueTex = () => TX('plaque', () => canvasTex(512, 384, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#f6d77a'); gr.addColorStop(1, '#c8962e'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#8a5a1a'; g.lineWidth = 10; g.strokeRect(10, 10, w - 20, h - 20);
  g.fillStyle = '#5a3410'; g.font = '900 44px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('THE GOLDEN CARROT', w / 2, 52);
  g.font = '700 22px Montserrat'; g.fillText('WINNERS', w / 2, 92);
  for (let k = 0; k < 40; k++) {
    const cx = 56 + (k % 10) * 44, cy = 140 + Math.floor(k / 10) * 56;
    g.fillStyle = '#ffffff'; g.beginPath(); g.arc(cx, cy - 4, 15, Math.PI, 0); g.lineTo(cx + 15, cy + 16);
    for (let q = 0; q < 3; q++) { g.lineTo(cx + 15 - (q + 0.5) * 10, cy + 10); g.lineTo(cx + 15 - (q + 1) * 10, cy + 16); }
    g.closePath(); g.fill(); g.strokeStyle = '#5a3410'; g.lineWidth = 2.5; g.stroke();
    g.fillStyle = '#2a1a0a'; g.beginPath(); g.arc(cx - 5, cy - 3, 2.8, 0, 6.3); g.arc(cx + 5, cy - 3, 2.8, 0, 6.3); g.fill();
  }
}));
const stripeTex = (a, b, n = 8) => TX('stripe' + a + b + n, () => canvasTex(64, 256, (g, w, h) => { for (let k = 0; k < n; k++) { g.fillStyle = k % 2 ? b : a; g.fillRect(0, k * h / n, w, h / n); } }));
const zTex = () => TX('z', () => canvasTex(128, 128, (g, w, h) => { g.font = '900 104px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 16; g.strokeStyle = '#2f5d8a'; g.strokeText('Z', 64, 68); g.fillStyle = '#ffffff'; g.fillText('Z', 64, 68); }));
const flakeTex = () => TX('flake', () => canvasTex(64, 64, (g, w, h) => { const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.45, 'rgba(255,255,255,0.85)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }));
const maskTex = () => TX('mask', () => canvasTex(512, 256, (g, w, h) => {
  g.clearRect(0, 0, w, h);
  g.fillStyle = '#2f6fe0'; g.beginPath(); g.moveTo(10, 70); g.quadraticCurveTo(256, 40, 502, 70); g.lineTo(502, 186); g.quadraticCurveTo(256, 214, 10, 186); g.closePath(); g.fill();
  g.globalCompositeOperation = 'destination-out';
  for (const x of [190, 322]) { g.beginPath(); g.ellipse(x, 126, 54, 52, 0, 0, 6.3); g.fill(); }
  g.globalCompositeOperation = 'source-over';
  g.strokeStyle = '#1c3f8a'; g.lineWidth = 8; for (const x of [190, 322]) { g.beginPath(); g.ellipse(x, 126, 56, 54, 0, 0, 6.3); g.stroke(); }
}));

// ---------- props ----------
const snowM = () => mat(0xf3f7fd, { roughness: 0.82 });
const coalM = () => mat(0x1a1a20, { roughness: 0.5 });
const carrotM = () => mat(0xf2852a, { roughness: 0.55 });
// a classic snowman (faces +z). o: { s, scarf: [colA, colB] | color, hat: null|'tophat'|'police'|'beanie', tiara, pearls, arms }
export function snowman(o = {}) {
  const g = new THREE.Group(); const S = o.s ?? 1; g.scale.setScalar(S);
  const sm = snowM();
  const B = [[1.7, 1.45], [1.25, 3.75], [0.92, 5.55]];
  g.userData.balls = B.map(([r, y], i) => { const b = new THREE.Mesh(geo('smb' + r, () => new THREE.SphereGeometry(r, 26, 18)), sm); b.position.set(0, y, 0); b.scale.set(1, i === 0 ? 0.92 : 0.96, 1); b.castShadow = true; b.receiveShadow = true; g.add(b); return b; });
  const hy = B[2][1], hr = B[2][0];
  const head = new THREE.Group(); head.position.y = hy; g.add(head); g.userData.head = head;
  const nose = new THREE.Mesh(geo('smnose', () => new THREE.ConeGeometry(0.15, 0.95, 10)), carrotM()); nose.rotation.x = Math.PI / 2; nose.position.set(0, -0.02, hr + 0.4); head.add(nose);
  g.userData.eyes = [-0.3, 0.3].map((sx) => { const e = new THREE.Mesh(geo('smeye', () => new THREE.SphereGeometry(0.12, 10, 8)), coalM()); e.position.set(sx, 0.24, hr * 0.92); e.scale.set(1, 1.15, 0.6); head.add(e); return e; });
  for (let k = 0; k < 5; k++) { const a = -0.62 + k * 0.31; const c = new THREE.Mesh(geo('smsmile', () => new THREE.SphereGeometry(0.075, 8, 6)), coalM()); c.position.set(Math.sin(a) * 0.46, -0.3 - Math.cos(a) * 0.12, hr * 0.88); head.add(c); }
  for (let k = 0; k < 3; k++) { const b = new THREE.Mesh(geo('smbtn', () => new THREE.SphereGeometry(0.13, 10, 8)), coalM()); b.position.set(0, B[1][1] + 0.55 - k * 0.55, B[1][0] * 0.97 - Math.abs(k - 1) * 0.06); g.add(b); }
  // stick arms
  const stick = mat(0x5a3a24, { roughness: 0.9 });
  g.userData.arms = [-1, 1].map((side) => {
    const pv = new THREE.Group(); pv.position.set(side * B[1][0] * 0.88, B[1][1] + 0.25, 0); g.add(pv);
    const st = new THREE.Mesh(geo('smstick', () => { const c = new THREE.CylinderGeometry(0.06, 0.08, 2.1, 6); c.translate(0, 1.05, 0); return c; }), stick); st.rotation.z = -side * 1.05; pv.add(st);
    const tw = new THREE.Mesh(geo('smtwig', () => { const c = new THREE.CylinderGeometry(0.04, 0.05, 0.55, 5); c.translate(0, 0.27, 0); return c; }), stick); tw.position.set(side * 1.3, 1.45, 0); tw.rotation.z = -side * 0.25; pv.add(tw);
    return pv;
  });
  if (o.scarf) {
    const sc = Array.isArray(o.scarf) ? new THREE.MeshStandardMaterial({ map: stripeTex(o.scarf[0], o.scarf[1], 10), roughness: 0.95 }) : mat(o.scarf, { roughness: 0.95 });
    const ring = new THREE.Mesh(geo('smscarf', () => new THREE.CylinderGeometry(1.02, 1.12, 0.5, 20, 1, true)), sc); ring.position.y = B[1][1] + B[1][0] * 0.78; ring.material.side = THREE.DoubleSide; g.add(ring);
    const tail = box(g, 0.48, 1.5, 0.14, 0, 0.55, B[1][1] + 0.2, B[1][0] * 0.86, { r: 0.05, material: Array.isArray(o.scarf) ? new THREE.MeshStandardMaterial({ map: stripeTex(o.scarf[1], o.scarf[0], 6), roughness: 0.95 }) : sc }); tail.rotation.set(0.12, 0, 0.12);
    g.userData.scarf = [ring, tail];
  }
  if (o.hat === 'tophat') { box(head, 1.35, 0.12, 1.35, 0x1a1a1e, 0, hr * 0.82, 0, { r: 0.03 }); box(head, 0.88, 0.95, 0.88, 0x1a1a1e, 0, hr * 0.82 + 0.5, 0, { r: 0.04 }); box(head, 0.9, 0.18, 0.9, 0xc0303a, 0, hr * 0.82 + 0.15, 0, { r: 0.03 }); }
  if (o.hat === 'police') g.userData.hat = policeHat(head, hr);
  // a tiny black beanie (Humphrey at the end) - hidden until asked for
  { const bn = new THREE.Group(); head.add(bn); bn.position.y = hr * 0.5; bn.rotation.z = 0.12;
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.8, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.55), mat(BLACK, { roughness: 0.95 })); cap.scale.set(1, 0.95, 1); bn.add(cap);
    const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.83, 0.86, 0.3, 18), mat(0x2a2a32, { roughness: 0.95 })); cuff.position.y = 0.04; bn.add(cuff);
    const pom = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), mat(0x2a2a32, { roughness: 1 })); pom.position.y = 0.8; bn.add(pom);
    bn.visible = false; g.userData.beanie = bn; }
  if (o.tiara) {
    const gold = mat(0xf5c542, { metalness: 0.8, roughness: 0.22 });
    const t = new THREE.Group(); t.position.set(0, hr * 0.78, 0.05); t.rotation.x = -0.25; head.add(t);
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.05, 6, 24, Math.PI), gold); band.rotation.x = Math.PI / 2; band.rotation.z = Math.PI; t.add(band);
    for (let k = 0; k < 5; k++) { const a = Math.PI * (0.15 + k * 0.175); const sp = new THREE.Mesh(new THREE.ConeGeometry(0.07, k === 2 ? 0.5 : 0.32, 4), gold); sp.position.set(Math.cos(a) * 0.58, k === 2 ? 0.25 : 0.16, Math.sin(a) * 0.58); t.add(sp); }
    const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.11), mat(0xff4a8a, { roughness: 0.15, metalness: 0.2, emissive: 0xff2a6a, emissiveIntensity: 0.25 })); gem.position.set(0, 0.2, 0.6); t.add(gem);
    g.userData.tiara = t;
  }
  if (o.pearls) {
    const pm = mat(0xfaf6ee, { roughness: 0.2, metalness: 0.15 });
    for (let k = 0; k < 22; k++) { const a = Math.PI * (0.1 + k / 21 * 0.8); const p = new THREE.Mesh(geo('pearl', () => new THREE.SphereGeometry(0.1, 10, 8)), pm); p.position.set(Math.cos(a) * 1.0, B[1][1] + 0.95 - Math.sin(a) * 0.45, Math.sin(a) * 0.98 * 0.98); g.add(p); }
    for (let k = 0; k < 16; k++) { const a = Math.PI * (0.15 + k / 15 * 0.7); const p = new THREE.Mesh(geo('pearl', () => new THREE.SphereGeometry(0.1, 10, 8)), pm); p.position.set(Math.cos(a) * 1.05, B[1][1] + 0.6 - Math.sin(a) * 0.7, Math.sin(a) * 1.0); g.add(p); }
  }
  g.traverse((m) => { if (m.isMesh) { m.castShadow = true; } });
  return g;
}
function policeHat(parent, hr) {
  const g = new THREE.Group(); g.position.y = hr * 0.78; parent.add(g);
  const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.62, 0.42, 20), mat(0x1f3166, { roughness: 0.6 })); crown.position.y = 0.2; g.add(crown);
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.64, 0.64, 0.14, 20), mat(0x0f1a3a)); band.position.y = 0.05; g.add(band);
  box(g, 1.0, 0.07, 0.48, 0x0f1a3a, 0, 0.0, 0.62, { r: 0.03 });
  const badge = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.05, 6), mat(0xf2c14e, { metalness: 0.7, roughness: 0.25 })); badge.rotation.x = Math.PI / 2; badge.position.set(0, 0.24, 0.66); g.add(badge);
  return g;
}
// The army: up to N simple snowmen for a handful of draw calls (instanced balls, noses, eyes, scarves, hats, arms)
function snowArmy(p, N) {
  const mk = (geom, material, n) => { const m = new THREE.InstancedMesh(geom, material, n); m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; m.count = 0; p.add(m); return m; };
  const A = {
    ball: mk(new THREE.SphereGeometry(1, 20, 14), mat(0xf3f7fd, { roughness: 0.82 }), N * 3),
    nose: mk(new THREE.ConeGeometry(0.15, 0.9, 8), mat(0xf2852a, { roughness: 0.55 }), N),
    coal: mk(new THREE.SphereGeometry(0.12, 8, 6), mat(0x1a1a20, { roughness: 0.5 }), N * 5),
    scarf: mk(new THREE.CylinderGeometry(1.02, 1.12, 0.5, 14), new THREE.MeshStandardMaterial({ roughness: 0.95 }), N),
    hat: mk(new THREE.BoxGeometry(0.88, 0.9, 0.88), mat(0x1a1a1e, { roughness: 0.6 }), N),
    brim: mk(new THREE.BoxGeometry(1.35, 0.12, 1.35), mat(0x1a1a1e, { roughness: 0.6 }), N),
    arm: mk(new THREE.CylinderGeometry(0.06, 0.08, 2.0, 5), mat(0x5a3a24, { roughness: 0.9 }), N * 2),
  };
  const SC = [0xe0453a, 0x2f8fd6, 0x3ecf8e, 0xffd34d, 0xff6f91, 0xb68cf0, 0xf28c28, 0x58c4f0, 0xffffff, 0x2a9d8f];
  const r = rng(47);
  const info = Array.from({ length: N }, () => ({ sc: SC[Math.floor(r() * SC.length)], hat: r() < 0.45, s: 0.82 + r() * 0.3, lean: (r() - 0.5) * 0.12 }));
  const col = new THREE.Color();
  info.forEach((d, i) => A.scarf.setColorAt(i, col.setHex(d.sc))); A.scarf.instanceColor.needsUpdate = true;
  const M = new THREE.Matrix4(), P = new THREE.Matrix4(), L = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), sc = new THREE.Vector3();
  const put = (mesh, idx, x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => { L.compose(v.set(x, y, z), q.setFromEuler(e.set(rx, ry, rz)), sc.set(sx, sy, sz)); M.multiplyMatrices(P, L); mesh.setMatrixAt(idx, M); };
  // spots: [{x, y, z, ry, rx, rz, s}] (one per snowman)
  A.layout = (spots) => {
    const n = Math.min(N, spots.length); let nh = 0;
    spots.slice(0, n).forEach((sp, i) => {
      const d = info[i], s = (sp.s ?? 1) * d.s;
      P.compose(v.set(sp.x, sp.y ?? 0, sp.z), q.setFromEuler(e.set(sp.rx ?? d.lean, sp.ry ?? 0, sp.rz ?? 0, 'YXZ')), sc.set(s, s, s));
      put(A.ball, i * 3, 0, 1.45, 0, 0, 0, 0, 1.7, 1.56, 1.7); put(A.ball, i * 3 + 1, 0, 3.75, 0, 0, 0, 0, 1.25, 1.2, 1.25); put(A.ball, i * 3 + 2, 0, 5.55, 0, 0, 0, 0, 0.92, 0.9, 0.92);
      put(A.nose, i, 0, 5.53, 1.3, Math.PI / 2);
      put(A.coal, i * 5, -0.3, 5.8, 0.84, 0, 0, 0, 1, 1.15, 0.6); put(A.coal, i * 5 + 1, 0.3, 5.8, 0.84, 0, 0, 0, 1, 1.15, 0.6);
      for (let k = 0; k < 3; k++) put(A.coal, i * 5 + 2 + k, 0, 4.3 - k * 0.55, 1.2 - Math.abs(k - 1) * 0.06);
      put(A.scarf, i, 0, 4.72, 0);
      put(A.arm, i * 2, -1.95, 4.4, 0, 0, 0, 1.0); put(A.arm, i * 2 + 1, 1.95, 4.4, 0, 0, 0, -1.0);
      if (d.hat) { put(A.hat, nh, 0, 6.8, 0); put(A.brim, nh, 0, 6.32, 0); nh++; }
    });
    A.ball.count = n * 3; A.nose.count = n; A.coal.count = n * 5; A.scarf.count = n; A.arm.count = n * 2; A.hat.count = nh; A.brim.count = nh;
    for (const m of [A.ball, A.nose, A.coal, A.scarf, A.hat, A.brim, A.arm]) m.instanceMatrix.needsUpdate = true;
  };
  A.hide = () => { for (const m of [A.ball, A.nose, A.coal, A.scarf, A.hat, A.brim, A.arm]) m.count = 0; };
  return A;
}
// Grandma's big old wooden sled (length along x, front curl at +x, top at y ~1.1); snowCover: a lumpy layer of fresh snow
function bigSled() {
  const g = new THREE.Group();
  const wood = new THREE.MeshStandardMaterial({ map: K.woodTex(), color: 0xb87a46, roughness: 0.75 });
  const dark = mat(0x6a4226, { roughness: 0.8 }), iron = mat(0x4a4e58, { roughness: 0.45, metalness: 0.5 });
  for (const sz of [-1.15, 1.15]) {
    box(g, 5.0, 0.2, 0.22, 0, -0.3, 0.12, sz, { r: 0.08, material: iron });
    const curl = new THREE.Mesh(new THREE.TorusGeometry(0.6, 0.11, 6, 14, Math.PI * 1.1), iron); curl.position.set(2.2, 0.72, sz); curl.rotation.z = -Math.PI * 0.55; g.add(curl);
    for (const x of [-2.2, -0.6, 1.0]) box(g, 0.24, 0.75, 0.24, 0, x, 0.5, sz, { r: 0.05, material: dark });
  }
  for (let k = 0; k < 7; k++) box(g, 0.62, 0.16, 2.9, 0, -2.4 + k * 0.72, 0.95, 0, { r: 0.05, material: wood });
  for (const sz of [-1.3, 1.3]) box(g, 5.1, 0.22, 0.2, 0, -0.3, 1.12, sz, { r: 0.06, material: wood });
  box(g, 0.28, 0.6, 2.9, 0, 2.15, 1.2, 0, { r: 0.06, material: wood });
  // the pull rope
  const rope = new THREE.Mesh(new THREE.TorusGeometry(0.9, 0.06, 6, 18, Math.PI), mat(0xc8a060, { roughness: 0.9 })); rope.position.set(2.5, 1.0, 0); rope.rotation.y = Math.PI / 2; rope.rotation.x = 0; g.add(rope); g.userData.rope = rope;
  // fresh snow on it (the reveal)
  const cover = new THREE.Group(); g.add(cover); cover.visible = false; g.userData.cover = cover;
  const r = rng(12);
  for (let k = 0; k < 9; k++) { const m = new THREE.Mesh(geo('lumpS', () => new THREE.SphereGeometry(1, 14, 10)), snowM()); m.position.set(-2.1 + k * 0.52, 1.14, (r() - 0.5) * 1.1); m.scale.set(0.6 + r() * 0.2, 0.16 + r() * 0.08, 1.0 + r() * 0.3); cover.add(m); }
  g.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
  return g;
}
// a plastic toboggan (the Snow Bandits' sled and the kids' sleds): length along x, front curl at +x
function toboggan(color = 0x2f6fe0) {
  const g = new THREE.Group();
  const m = mat(color, { roughness: 0.35 });
  box(g, 4.4, 0.22, 2.4, 0, -0.2, 0.18, 0, { r: 0.1, material: m });
  for (const sz of [-1.12, 1.12]) box(g, 4.4, 0.45, 0.16, 0, -0.2, 0.4, sz, { r: 0.07, material: m });
  const front = box(g, 1.0, 0.22, 2.4, 0, 2.2, 0.55, 0, { r: 0.1, material: m }); front.rotation.z = 0.75;
  const rope = new THREE.Mesh(new THREE.TorusGeometry(0.7, 0.05, 6, 16, Math.PI), mat(0xffd34d)); rope.position.set(2.5, 0.85, 0); rope.rotation.y = Math.PI / 2; g.add(rope);
  g.traverse((q) => { if (q.isMesh) { q.castShadow = true; q.receiveShadow = true; } });
  return g;
}
// the Golden Carrot on its pedestal (front faces +z); returns { g, carrot, glow }
function goldenCarrot(p, x, y, z) {
  const g = new THREE.Group(); g.position.set(x, y, z); p.add(g);
  const marble = mat(0xf4f0e8, { roughness: 0.4 }), gold = mat(0xf5c542, { metalness: 0.85, roughness: 0.2, emissive: 0x6a4a08, emissiveIntensity: 0.35 });
  box(g, 3.6, 0.6, 3.6, 0, 0, 0.3, 0, { r: 0.08, material: marble });
  box(g, 2.6, 3.6, 2.6, 0, 0, 2.4, 0, { r: 0.08, material: marble });
  box(g, 3.2, 0.45, 3.2, 0, 0, 4.42, 0, { r: 0.08, material: marble });
  const pl = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 1.72), new THREE.MeshStandardMaterial({ map: plaqueTex(), roughness: 0.35, metalness: 0.3 })); pl.position.set(0, 2.55, 1.31); g.add(pl);
  box(g, 2.2, 0.35, 2.2, 0xb0203a, 0, 4.8, 0, { r: 0.15, matOpts: { roughness: 0.9 } });   // a velvet cushion
  const c = new THREE.Group(); c.position.set(0, 5.75, 0); g.add(c);
  const body = new THREE.Mesh(new THREE.ConeGeometry(0.62, 3.2, 18), gold); body.rotation.z = Math.PI / 2 + 0.25; c.add(body);
  for (let k = 0; k < 6; k++) { const r0 = body.position.clone(); void r0; const rr = new THREE.Mesh(new THREE.TorusGeometry(0.3 + k * 0.035, 0.03, 4, 18), gold); rr.position.set(1.0 - k * 0.4, 0.25 - k * 0.1, 0); rr.rotation.y = Math.PI / 2; rr.rotation.x = 0.25; c.add(rr); }
  for (let k = 0; k < 5; k++) { const lf = new THREE.Mesh(new THREE.ConeGeometry(0.16, 1.4, 6), gold); lf.position.set(-1.75 - Math.cos(k * 0.6 - 1.2) * 0.4, 0.7 + Math.sin(k * 0.6) * 0.15, (k - 2) * 0.18); lf.rotation.z = 0.9 - (k - 2) * 0.25; lf.rotation.x = (k - 2) * 0.3; c.add(lf); }
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowSprite(), color: 0xffd86a, transparent: true, opacity: 0.6, depthWrite: false, blending: THREE.AdditiveBlending }));
  glow.position.set(0, 5.9, 0.2); glow.scale.set(7.5, 6, 1); g.add(glow);
  const light = new THREE.PointLight(0xffd070, 0, 18, 1.6); light.position.set(0, 7.5, 2.5); g.add(light);
  g.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
  return { g, carrot: c, glow, light, plaque: pl };
}
// a chain of links along a closed loop through points (x, z) at height y, and a huge padlock at the front
function chainLoop(p, pts, y, sag = 0.3) {
  const g = new THREE.Group(); p.add(g);
  const steel = mat(0xb8bec8, { metalness: 0.75, roughness: 0.3 });
  const curve = new THREE.CatmullRomCurve3(pts.map(([x, z], i) => new THREE.Vector3(x, y - Math.sin(i * 1.3) * sag, z)), true);
  const L = curve.getLength(), n = Math.floor(L / 0.38);
  for (let k = 0; k < n; k++) {
    const t = k / n, pt = curve.getPointAt(t), tg = curve.getTangentAt(t);
    const ln = new THREE.Mesh(geo('link', () => new THREE.TorusGeometry(0.2, 0.06, 6, 12)), steel);
    ln.position.copy(pt); ln.quaternion.setFromUnitVectors(new THREE.Vector3(1, 0, 0), tg); ln.rotateX(k % 2 ? Math.PI / 2 : 0); ln.scale.set(1.25, 0.8, 1); ln.castShadow = true; g.add(ln);
  }
  return g;
}
function padlock(s = 1) {
  const g = new THREE.Group(); g.scale.setScalar(s);
  const brass = mat(0xe2b33c, { metalness: 0.8, roughness: 0.25 }), steel = mat(0xc8ced8, { metalness: 0.8, roughness: 0.25 });
  box(g, 1.5, 1.3, 0.55, 0, 0, 0, 0, { r: 0.18, material: brass });
  const sh = new THREE.Mesh(new THREE.TorusGeometry(0.48, 0.13, 8, 20, Math.PI), steel); sh.position.y = 0.62; g.add(sh);
  for (const sx of [-0.48, 0.48]) box(g, 0.26, 0.35, 0.26, 0, sx, 0.7, 0, { r: 0.08, material: steel });
  box(g, 0.16, 0.42, 0.06, 0x2a1a0a, 0, -0.12, 0.29, { r: 0.04 });
  const kh = new THREE.Mesh(new THREE.CircleGeometry(0.13, 12), mat(0x2a1a0a)); kh.position.set(0, 0.08, 0.29); g.add(kh);
  g.traverse((m) => { if (m.isMesh) m.castShadow = true; });
  return g;
}
// a flashlight that points along its local +z; with a soft cone and a spotlight
function flashlight(len = 12) {
  const g = new THREE.Group();
  box(g, 0.24, 0.24, 0.75, 0x2a2a30, 0, 0, 0, { r: 0.06 });
  box(g, 0.36, 0.36, 0.22, 0xffd34d, 0, 0, 0.45, { r: 0.06 });
  const lens = new THREE.Mesh(new THREE.CircleGeometry(0.15, 14), new THREE.MeshBasicMaterial({ color: 0xfff6d0, toneMapped: false })); lens.position.z = 0.57; g.add(lens);
  const cm = new THREE.MeshBasicMaterial({ map: canvasTex(64, 256, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,246,210,0)'); gr.addColorStop(0.2, 'rgba(255,246,210,0.3)'); gr.addColorStop(1, 'rgba(255,246,210,0.0)'); c.fillStyle = gr; c.fillRect(0, 0, w, h); }),
    transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false });
  const cone = new THREE.Mesh(new THREE.ConeGeometry(2.2, len, 24, 1, true), cm); cone.rotation.x = -Math.PI / 2; cone.position.z = 0.6 + len / 2; g.add(cone);
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowSprite(), color: 0xfff0c0, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.85 })); glow.position.z = 0.62; glow.scale.set(1.2, 1.2, 1); g.add(glow);
  const sp = new THREE.SpotLight(0xfff0d0, 0, 40, 0.42, 0.55, 1.3); sp.position.z = 0.6; g.add(sp); const tg = new THREE.Object3D(); tg.position.z = 10; g.add(tg); sp.target = tg;
  g.userData = { sp, cone };
  return g;
}
// a yellow rubber duck (the squeaky toy); userData.squash(k) flattens it
function rubberDuck() {
  const g = new THREE.Group(); const y = mat(0xffd21f, { roughness: 0.35 });
  const inner = new THREE.Group(); g.add(inner);
  const b = new THREE.Mesh(new THREE.SphereGeometry(0.42, 14, 10), y); b.scale.set(1.15, 0.75, 0.9); b.position.y = 0.3; inner.add(b);
  const h = new THREE.Mesh(new THREE.SphereGeometry(0.27, 14, 10), y); h.position.set(0.28, 0.72, 0); inner.add(h);
  const bk = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.26, 8), mat(0xff7a1f)); bk.rotation.z = -Math.PI / 2; bk.position.set(0.58, 0.68, 0); inner.add(bk);
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.045, 6, 5), mat(0x111111)); e.position.set(0.44, 0.8, s * 0.15); inner.add(e); }
  g.traverse((m) => { if (m.isMesh) m.castShadow = true; });
  g.userData.squash = (k) => { inner.scale.set(1 + k * 0.25, 1 - k * 0.5, 1 + k * 0.25); };
  return g;
}
// the Snow Bandits' blue mask, a domino mask round the head at eye level
function banditMask(c) {
  const g = new THREE.Group(); c.head.add(g);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1.36, 0.68), new THREE.MeshStandardMaterial({ map: maskTex(), transparent: true, alphaTest: 0.4, roughness: 0.6, side: THREE.DoubleSide }));
  m.position.set(0, 0.6, 0.64); g.add(m);
  const band = mat(0x2f6fe0, { roughness: 0.6 });
  for (const s of [-1, 1]) box(g, 0.06, 0.26, 1.28, 0, s * 0.67, 0.6, 0, { r: 0.02, material: band });
  box(g, 1.38, 0.26, 0.06, 0, 0, 0.6, -0.64, { r: 0.02, material: band });
  for (const s of [-1, 1]) { const t = box(g, 0.14, 0.5, 0.05, 0, s * 0.14, 0.38, -0.68, { r: 0.02, material: band }); t.rotation.z = s * 0.4; }
  g.traverse((q) => { q.userData.keep = true; });
  return g;
}
// a knitted scarf round a character's neck (on the torso) with a tail
function charScarf(c, colA, colB) {
  const g = new THREE.Group(); c.torso.add(g);
  const sm = new THREE.MeshStandardMaterial({ map: stripeTex(colA, colB, 8), roughness: 0.95 });
  box(g, 2.12, 0.42, 1.18, 0, 0, 1.98, 0, { r: 0.16, material: sm });
  const t = box(g, 0.42, 1.2, 0.12, 0, 0.42, 1.35, 0.6, { r: 0.05, material: sm }); t.rotation.z = 0.1;
  return g;
}
// Grandma's apron, its pocket and the notepad sticking out of it (on the torso, front)
function apronPad(c) {
  const g = new THREE.Group(); c.torso.add(g);
  const ap = new THREE.MeshStandardMaterial({ map: canvasTex(128, 128, (q, w, h) => { q.fillStyle = '#f7f1e3'; q.fillRect(0, 0, w, h); q.fillStyle = 'rgba(214,74,96,0.55)'; for (let k = 0; k < 8; k++) { q.fillRect(k * 16, 0, 7, h); q.fillRect(0, k * 16, w, 7); } }), roughness: 0.9 });
  box(g, 1.78, 1.22, 0.06, 0, 0, 0.62, 0.6, { r: 0.03, material: ap });
  box(g, 1.1, 0.62, 0.06, 0, 0, 1.52, 0.6, { r: 0.03, material: ap });
  box(g, 1.84, 0.12, 0.08, 0xd64a60, 0, 1.24, 0.61, { r: 0.02 });
  // the pocket (open at the top) on her right side (screen left when she faces us)
  const pk = new THREE.Group(); pk.position.set(-0.42, 0.52, 0.66); g.add(pk);
  box(pk, 0.78, 0.6, 0.05, 0xf7f1e3, 0, 0, 0.06, { r: 0.02, material: ap });
  box(pk, 0.8, 0.07, 0.07, 0xd64a60, 0, 0.3, 0.08, { r: 0.02 });
  // the notepad: a small spiral-top pad, its page (the handwriting) facing out
  const pad = new THREE.Group(); pad.position.set(0.04, 0.34, 0.01); pad.rotation.z = 0.14; pk.add(pad);
  box(pad, 0.6, 0.76, 0.06, 0x2f5d8a, 0, 0, -0.01, { r: 0.02 });
  const page = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.7), new THREE.MeshStandardMaterial({ map: padTex(), roughness: 0.8 })); page.position.set(0, 0, 0.026); pad.add(page);
  for (let k = 0; k < 6; k++) { const sp = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.012, 4, 10), mat(0x9aa0aa, { metalness: 0.6, roughness: 0.3 })); sp.position.set(-0.24 + k * 0.096, 0.37, 0.0); sp.rotation.y = Math.PI / 2; pad.add(sp); }
  g.traverse((q) => { if (q.isMesh) { q.castShadow = true; q.userData.keep = true; } });
  g.userData.pad = pad;
  return g;
}

// ---------- snow on the town ----------
function snowify(S) {
  const { scene } = S;
  const snowMat = new THREE.MeshStandardMaterial({ map: snowTex(300), color: 0xeef3fb, roughness: 0.9 });
  const walkMat = new THREE.MeshStandardMaterial({ map: snowTex(40), color: 0xf2f6fc, roughness: 0.9 });
  const plazaMat = new THREE.MeshStandardMaterial({ map: snowTex(16), color: 0xf0f4fb, roughness: 0.9 });
  const roadMat = new THREE.MeshStandardMaterial({ map: roadSnowTex(), color: 0xffffff, roughness: 0.8 });
  const lawnMat = new THREE.MeshStandardMaterial({ map: snowTex(14), color: 0xeef3fb, roughness: 0.9 });
  const leafA = mat(0xf2f6fc, { roughness: 0.85, flatShading: true }), leafB = mat(0xdde6f3, { roughness: 0.85, flatShading: true }), leafC = mat(0x86a892, { roughness: 0.9, flatShading: true });
  const grass = K.grassTex(), asphalt = K.asphaltTex().source, tiles = [1, 6, 8, 10].map((k) => K.tileTex(k).source), shingle = K.shingleTex();
  const FLOWER = geo('flower', () => new THREE.SphereGeometry(0.2, 6, 5)), LILY = geo('lily', () => new THREE.CircleGeometry(0.9, 14, 0.3, 5.9)), LILYF = geo('lilyF', () => new THREE.SphereGeometry(0.3, 8, 6));
  const isGreen = (c) => c.g > c.r * 1.12 && c.g > c.b * 1.05;
  const roofs = [];
  let li = 0;
  scene.traverse((o) => {
    if (o.isInstancedMesh && !o.instanceColor && o.geometry.type === 'CylinderGeometry' && o.count > 100) {   // forest trunks: clear Brad's back yard
      const M4 = new THREE.Matrix4(), v = new THREE.Vector3();
      for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, M4); v.setFromMatrixPosition(M4); if (v.x > 62 && v.x < 136 && v.z > 30 && v.z < 70) { M4.makeTranslation(0, -200, 0); o.setMatrixAt(i, M4); S.clearClumps = (S.clearClumps || []).concat(i); } }
      o.instanceMatrix.needsUpdate = true; return;
    }
    if (o.isInstancedMesh && o.instanceColor && o.geometry.type === 'IcosahedronGeometry') {   // the forest's leaf clumps
      const c = new THREE.Color(); const r = rng(3);
      for (let i = 0; i < o.count; i++) o.setColorAt(i, c.setHex(r() < 0.7 ? 0xf0f4fb : r() < 0.6 ? 0xd8e2f0 : 0x5f8a6a));
      const M4 = new THREE.Matrix4().makeTranslation(0, -200, 0);
      for (const i of S.clearClumps || []) for (let k = 0; k < 5; k++) o.setMatrixAt(i * 5 + k, M4);
      o.instanceColor.needsUpdate = true; o.instanceMatrix.needsUpdate = true; return;
    }
    if (!o.isMesh || !o.material || Array.isArray(o.material)) return;
    const m = o.material;
    if (m.map === grass) { o.material = snowMat; return; }
    if (m.map && m.map.source === asphalt) { o.material = roadMat; return; }
    if (m.map && tiles.includes(m.map.source)) { o.material = o.geometry.type === 'CylinderGeometry' ? plazaMat : walkMat; return; }
    if (m.map === shingle) { roofs.push(o); return; }
    if (o.geometry === FLOWER) { o.material = leafA; return; }
    if (o.geometry === LILY || o.geometry === LILYF) { o.visible = false; return; }
    if (!m.color) return;
    const hex = m.color.getHex();
    if (hex === 0xf8f3d8) { o.visible = false; return; }               // road dashes (under the snow)
    if (hex === 0x5a9a3a) { o.material = mat(0x9a8a62); return; }      // reeds round the pond: dry
    if (m.flatShading && isGreen(m.color) && o.geometry.type !== 'ConeGeometry') { o.material = (li++ % 3) ? leafA : leafB; return; }
    if (m.flatShading && isGreen(m.color)) { o.material = mat(0xdfe8f4, { roughness: 1, flatShading: true }); return; }   // the far mountains
    if (m.flatShading && (hex === 0xffb3d1 || hex === 0xff9ac4 || hex === 0xffc7de || hex === 0xf7a1c8)) { o.material = leafA; return; }   // the blossom tree
    if (!m.flatShading && isGreen(m.color) && m.roughness >= 0.9) { o.material = lawnMat; return; }   // the park lawn
  });
  // snow on every shingle roof: a white slab riding on each roof slab
  for (const o of roofs) {
    o.geometry.computeBoundingBox(); const bb = o.geometry.boundingBox;
    const w = bb.max.x - bb.min.x, d = bb.max.z - bb.min.z;
    const sn = new THREE.Mesh(rbox(+(w - 0.5).toFixed(2), 0.5, +(d + 0.2).toFixed(2), 0.22), snowM());
    sn.position.copy(o.position).add(new THREE.Vector3(0, 0.5, 0).applyEuler(o.rotation)); sn.rotation.copy(o.rotation);
    sn.castShadow = true; sn.receiveShadow = true; o.parent.add(sn);
  }
  // flat roofs: the bakery, the library, the town hall
  for (const [x, z, W, D, H] of [[BAKERY[0], BAKERY[1], 22, 16, 16], [LIB[0], LIB[1], 24, 16, 17]]) box(scene, W + 0.6, 0.6, D + 0.6, 0, x, H + 1.0, z - D / 2, { r: 0.25, material: snowM() });
  box(scene, 47, 0.7, 19, 0, HALL[0], 19.3, HALL[1] - 9, { r: 0.3, material: snowM() });
  // the frozen pond
  S.waterMat.color.setHex(0xcfe6f4); S.waterMat.roughness = 0.18; S.waterMat.metalness = 0.12;
  // snowbanks along both curbs (gaps at the paths we walk through)
  const gaps = [[-6, 6], [-46, -30], [84, 114], [190, 210], [-160, -140]];
  const mounds = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 14, 10), snowM(), 220); mounds.receiveShadow = true; mounds.castShadow = true;
  const M4 = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), sc = new THREE.Vector3(); const r = rng(17); let n = 0;
  for (let x = -236; x < 236 && n < 220; x += 4.4) for (const s of [-1, 1]) {
    if (gaps.some(([a, b]) => x > a && x < b) || n >= 220) continue;
    M4.compose(v.set(x + (r() - 0.5) * 1.5, 0.15, s * (6.75 + r() * 0.25)), q.identity(), sc.set(1.4 + r() * 1.2, 0.55 + r() * 0.35, 0.55 + r() * 0.3)); mounds.setMatrixAt(n++, M4);
  }
  mounds.count = n; scene.add(mounds);
}

// ---------- the town ----------
export function makeTown() {
  const S = baseTown();
  const { scene } = S;
  const mk = (k, look) => { const c = new Character(look); c.root.visible = false; scene.add(c.root); S.chars[k] = c; return c; };
  const findGroup = (x, y, z, pred = () => true) => scene.children.find((o) => o.isGroup && Math.abs(o.position.x - x) < 0.01 && Math.abs(o.position.y - y) < 0.01 && Math.abs(o.position.z - z) < 0.01 && pred(o));
  // things this winter doesn't need: Brad's lot is rebuilt with a big yard; the oak in the square gives way to the Golden Carrot
  for (const [x, z] of [[98, 22], [82, 12.6], [114, 12.6]]) { const o = findGroup(x, 0, z); if (o) o.visible = false; }
  S.oak.visible = false;
  scene.traverse((o) => { if (o.isMesh && Math.abs(o.position.x - CTREE[0]) < 0.01 && Math.abs(o.position.z - CTREE[1]) < 0.01 && (Math.abs(o.position.y - 1.7) < 0.01 || Math.abs(o.position.y - 1.9) < 0.01)) o.visible = false; });
  { const tb = findGroup(PHOTO_T[0], DECK, PHOTO_T[1]); if (tb) tb.visible = false; }
  S.hemi.groundColor.setHex(0xc8d2e8);
  S.chair.position.set(ROCK47[0], DECK, ROCK47[1]);
  snowify(S);

  // ---------- characters ----------
  S.me47 = mk('me47', ME47); S.meHat = mk('meHat', ME_HAT);
  S.gm = mk('gm47', GMA47); S.gm.apron = apronPad(S.gm);
  S.young = mk('young', YOUNG_GMA);
  S.brad = mk('brad', BRAD); S.b1 = mk('bandit1', BANDIT1); S.b2 = mk('bandit2', BANDIT2);
  S.bandits = [S.brad, S.b1, S.b2];
  S.masks = S.bandits.map((c) => banditMask(c));
  S.bandits.forEach((c) => charScarf(c, '#2f6fe0', '#9fc4ff'));
  S.kids = KIDS47.map((l, i) => mk('kid' + i, l));
  charScarf(S.me47, '#e0453a', '#ffffff'); charScarf(S.meHat, '#e0453a', '#ffffff'); charScarf(S.ortiz, '#3a7a5a', '#f2e6c8');
  for (const c of [...S.bandits, S.me47, S.meHat, S.gm, S.young, ...S.kids]) c.root.rotation.order = 'YXZ';

  // ---------- Grandma's house, porch and yard ----------
  const [hx, hz] = HOME;
  // a porch rail either side of the steps
  { const rail = new THREE.Group(); scene.add(rail); const wm = mat(0xf7f5ef, { roughness: 0.6 });
    for (const [a, b] of [[-5.8, -2.9], [2.9, 5.8]]) { box(rail, b - a, 0.22, 0.24, 0, (a + b) / 2, DECK + 2.25, -17.15, { r: 0.04, material: wm }); box(rail, b - a, 0.16, 0.18, 0, (a + b) / 2, DECK + 0.45, -17.15, { r: 0.03, material: wm });
      for (let x = a + 0.35; x < b - 0.1; x += 0.58) box(rail, 0.16, 1.8, 0.16, 0, x, DECK + 1.35, -17.15, { r: 0.03, material: wm });
      box(rail, b - a + 0.1, 0.18, 0.36, 0, (a + b) / 2, DECK + 2.42, -17.15, { r: 0.08, material: snowM() }); }
    S.rail = rail; }
  // icicles along the porch roof
  for (let k = 0; k < 18; k++) { const ic = new THREE.Mesh(geo('icicle', () => new THREE.ConeGeometry(0.12, 1, 6)), mat(0xdff2ff, { roughness: 0.1, metalness: 0.1, transparent: true, opacity: 0.85 })); const L = 0.5 + ((k * 7) % 5) * 0.22; ic.scale.set(1, L, 1); ic.rotation.x = Math.PI; ic.position.set(-6.0 + k * 0.7, 8.25 - L / 2, -16.75); scene.add(ic); }
  box(scene, 12.8, 0.45, 5.8, 0, hx, 9.0, hz + 2.6, { r: 0.2, material: snowM() });   // snow on the porch roof
  // Grandma's sled (leaning on the rail), Pickles' mat, the squeaky duck, Humphrey
  S.gSled = bigSled(); scene.add(S.gSled);
  // standing on its tail behind the rail, its slats to the street, leaning forward onto the rail by a
  // the sled leans on the front of the porch rail, left of the steps, at a slant (slats to the street)
  S.sledLean = (a = 0.96) => { const s = S.gSled; s.visible = true; const c = Math.cos(a), sn = Math.sin(a);
    s.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(c, sn, 0), new THREE.Vector3(0, 0, 1), new THREE.Vector3(sn, -c, 0)));
    s.position.set(SLED_AT[0], 0.15 + 2.8 * sn + 1.15 * c, SLED_AT[1]); };
  S.sledAt = (x, z, ry = 0, y = 0) => { const s = S.gSled; s.visible = true; s.position.set(x, y, z); s.quaternion.identity(); s.rotation.set(0, ry, 0); };
  box(scene, 2.6, 0.06, 1.8, 0xc0303a, PICK[0], DECK + 0.03, PICK[1], { r: 0.02, cast: false });
  S.duck = rubberDuck(); scene.add(S.duck); S.duck.position.set(TOY[0], 0.02, TOY[1]); S.duck.rotation.y = -2.2;
  S.humph = snowman({ s: 0.86, scarf: ['#d8283a', '#ffffff'] }); scene.add(S.humph);
  S.humphHome = () => { const h = S.humph; h.visible = true; h.position.set(HUMPH[0], 0, HUMPH[1]); h.rotation.set(0, -0.2, 0); };
  // boot prints and sled tracks from the porch steps, out through the gate and away west along the sidewalk
  { const pts = [[-1.0, -16.1], [-1.1, -14.8], [-1.2, -13.4], [-1.3, -12.3], [-1.8, -11.2], [-3.4, -10.2], [-6.5, -9.7], [-11, -9.5], [-16, -9.5], [-22, -9.6]];
    const curve = new THREE.CatmullRomCurve3(pts.map(([x, z]) => new THREE.Vector3(x, 0, z)));
    const yAt = (z) => (z < -12.05 ? 0.13 : WALK_Y + 0.01);
    const pm = new THREE.MeshStandardMaterial({ color: 0xaab8d4, roughness: 1, transparent: true, opacity: 0.85, depthWrite: false });
    const fp = new THREE.InstancedMesh(new THREE.CircleGeometry(0.3, 12), pm, 80), tr = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 0.16), pm, 160);
    const M4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), sc = new THREE.Vector3();
    const L = curve.getLength(); let nf = 0, nt = 0;
    for (let d = 0.3; d < L && nf < 80; d += 0.62) {
      const t = d / L, p = curve.getPointAt(t), tg = curve.getTangentAt(t), side = nf % 2 ? 1 : -1, nx = -tg.z, nz = tg.x, a = Math.atan2(tg.x, tg.z);
      const fz = p.z + nz * side * 0.32 + 1.4 * nz;
      M4.compose(v.set(p.x + nx * side * 0.32 + 1.4 * nx, yAt(fz) + 0.02, fz), q.setFromEuler(e.set(-Math.PI / 2, 0, a, 'YXZ')), sc.set(0.75, 1.25, 1)); fp.setMatrixAt(nf++, M4);
    }
    for (let d = 0; d < L - 0.5 && nt < 160; d += 0.5) for (const sd of [-1.15, 1.15]) {
      const t = (d + 0.25) / L, p = curve.getPointAt(t), tg = curve.getTangentAt(t), nx = -tg.z, nz = tg.x, a = Math.atan2(tg.z, tg.x);
      const tz = p.z + nz * sd - nz * 0.2;
      M4.compose(v.set(p.x + nx * sd - nx * 0.2, yAt(tz) + 0.015, tz), q.setFromEuler(e.set(-Math.PI / 2, 0, -a, 'YXZ')), sc.set(0.56, 1, 1)); tr.setMatrixAt(nt++, M4);
    }
    fp.count = nf; tr.count = nt; fp.renderOrder = 2; tr.renderOrder = 2; scene.add(fp); scene.add(tr); S.prints = [fp, tr]; }

  // ---------- Main Street ----------
  // Mr. Ortiz's snowman, chained to the lamppost with a huge padlock
  S.ortizSM = snowman({ s: 0.78, scarf: 0x8a5a3a, hat: 'tophat' }); scene.add(S.ortizSM); S.ortizSM.position.set(ORTIZ_SM[0], WALK_Y, ORTIZ_SM[1]); S.ortizSM.rotation.y = -0.15;
  S.chain = chainLoop(scene, [[ORTIZ_LP[0] - 0.35, ORTIZ_LP[1]], [ORTIZ_LP[0], ORTIZ_LP[1] - 0.4], [ORTIZ_SM[0] - 0.2, ORTIZ_SM[1] - 1.1], [ORTIZ_SM[0] + 1.05, ORTIZ_SM[1] - 0.3], [ORTIZ_SM[0] + 0.5, ORTIZ_SM[1] + 1.0], [ORTIZ_SM[0] - 0.8, ORTIZ_SM[1] + 0.95], [ORTIZ_LP[0], ORTIZ_LP[1] + 0.4]], WALK_Y + 3.15, 0.12);
  S.lock = padlock(0.75); scene.add(S.lock); S.lock.position.set(ORTIZ_SM[0] - 0.55, WALK_Y + 2.3, ORTIZ_SM[1] + 1.12); S.lock.rotation.y = -0.2;
  // the police station, its snowman and Sergeant Sniffles' spot
  { const [sx, sz] = STATION;
    K.shop(scene, { x: sx, z: sz, W: 20, H: 14, D: 14, wall: 0xdfe6f0, awning: null, sign: 'POLICE', signBg: '#1f3166', signFg: '#ffffff' });
    box(scene, 20.8, 0.6, 14.8, 0, sx, 14.95, sz - 7, { r: 0.25, material: snowM() });
    S.copLamps = [-1, 1].map((s) => box(scene, 0.8, 0.8, 0.8, 0, sx + 7.8 + s * 2.2, 8.2, sz + 0.6, { r: 0.1, material: new THREE.MeshStandardMaterial({ color: 0x8ab8ff, emissive: new THREE.Color(0x3a7aff), emissiveIntensity: 1.4 }) }));
    S.copGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowSprite(), color: 0x5a9aff, transparent: true, opacity: 0.7, depthWrite: false, blending: THREE.AdditiveBlending })); S.copGlow.position.set(sx + 7.8, 8.2, sz + 1.2); S.copGlow.scale.set(9, 5, 1); scene.add(S.copGlow);
    S.stSM = snowman({ s: 0.8, scarf: 0x1f3166, hat: 'police' }); scene.add(S.stSM); S.stSM.position.set(ST_SM[0], WALK_Y, ST_SM[1]); S.stSM.rotation.y = 0.15; }
  // ---------- Brad's house and yard ----------
  { const [bx, bz] = BRADH;
    S.bradHouse = K.cottage(scene, { x: bx, z: bz, ry: Math.PI, siding: 0xf6e0b0, roof: 0x3d6b8f, door: 0x2f8fd6, shutter: 0x2f5d8a, seed: 9, fence: false });
    S.winMats.push(S.bradHouse.winMat); S.lampMats.push(S.bradHouse.lampMat);
    // a low picket fence along the street with a gate gap
    const fm = mat(0xfbfbf8, { roughness: 0.6 });
    for (let x = bx - 16; x <= bx + 16; x += 1.05) { if (Math.abs(x - bx) < 2.4) continue; box(scene, 0.42, 2.2, 0.22, 0, x, 1.1, 12.6, { r: 0.04, material: fm }); }
    for (const s of [-1, 1]) for (const y of [0.6, 1.6]) box(scene, 13.6, 0.2, 0.16, 0, bx + s * 9.3, y, 12.75, { r: 0.03, material: fm });
    box(scene, 33, 0.2, 0.36, 0, bx, 2.28, 12.6, { r: 0.08, material: snowM() });
    // the snow fort: a ring of snow blocks, open toward the street, a flag
    S.fort = new THREE.Group(); scene.add(S.fort); S.fort.position.set(FORT[0], 0, FORT[1]);
    const fr = rng(21);
    for (let row = 0; row < 3; row++) for (let k = 0; k < 13; k++) {
      const a = Math.PI * 0.18 + (k / 12) * Math.PI * 1.64 + (row % 2) * 0.07; if (row === 2 && k % 3 === 1) continue;
      const b = box(S.fort, 1.5, 1.0, 1.0, 0, Math.sin(a) * 4.6, 0.5 + row * 0.98, Math.cos(a) * 4.6, { r: 0.12, material: snowM() }); b.rotation.y = a; b.scale.x = 0.95 + fr() * 0.1;
    }
    box(S.fort, 0.12, 4.6, 0.12, 0x5a4a3a, 0, 2.3, 4.2, { r: 0.03 }); box(S.fort, 0.06, 1.1, 1.8, 0x2f6fe0, 0, 4.0, 3.3, { r: 0.02 });
    K.signBoard(S.fort, 'SNOW BANDITS', 0, 3.4, -4.9, 4.6, 0.9, { bg: '#2f6fe0', fg: '#ffffff', border: '#ffffff' }, Math.PI);
    // three sleeping bags inside the fort
    // three sleeping bags (feet toward the street, -z), each with a pillow at the head end
    S.bags = [0, 1, 2].map((k) => { const g = new THREE.Group(); S.fort.add(g); g.position.set(-2.2 + k * 2.2, 0, -3.2); box(g, 1.95, 1.12, 3.7, [0x2f6fe0, 0x34489a, 0x58c4f0][k], 0, 0.56, 1.65, { r: 0.4 }); box(g, 1.5, 0.42, 1.1, 0xffffff, 0, 0.21, 4.55, { r: 0.18 }); return g; });
  }

  // ---------- the square ----------
  S.gc = goldenCarrot(scene, CARROT[0], PLAZA_Y, CARROT[1]);
  S.banCarrot = K.signBoard(scene, 'GOLDEN CARROT NIGHT', STAGE[0], 2.4 + 13.6, STAGE[1] - 5 - 5 + 1.16, 22 * 0.8, 3.6, { bg: '#ffd34d', fg: '#c0303a', border: '#ffffff' });
  // the note on the pile: a sheet on a stick
  S.note = new THREE.Group(); scene.add(S.note);
  box(S.note, 0.16, 3.6, 0.16, 0x7a5236, 0, -2.2, -0.08, { r: 0.04 });
  S.noteMat = new THREE.MeshStandardMaterial({ map: noteTex(false), roughness: 0.85, side: THREE.DoubleSide });
  { const pm = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 3.12), S.noteMat); pm.castShadow = true; S.note.add(pm); }
  S.notePlural = (on) => { S.noteMat.map = noteTex(!!on); S.noteMat.needsUpdate = true; };

  // ---------- snowmen, sleds, crowds ----------
  S.army = snowArmy(scene, 50);
  // the sunrise pile: 46 snowmen heaped in a mound around PILE (faces mostly toward +z)
  { const r = rng(5), spots = [];
    const ring = (n, rad, y, s, tilt) => { for (let k = 0; k < n; k++) { const a = (k / n) * Math.PI * 2 + r() * 0.2; const x = PILE[0] + Math.sin(a) * rad, z = PILE[1] + Math.cos(a) * rad * 0.8;
      spots.push({ x, y: PLAZA_Y + y, z, ry: a * 0.35 + (r() - 0.5) * 0.6, rx: -tilt * Math.cos(a) * 0.5 + (r() - 0.5) * tilt, rz: tilt * Math.sin(a) * 0.6 + (r() - 0.5) * tilt, s }); } };
    ring(16, 8.6, 0, 0.95, 0.2); ring(12, 5.8, 3.2, 0.9, 0.5); ring(9, 3.2, 6.0, 0.85, 0.6); ring(6, 1.4, 8.6, 0.8, 0.55); ring(3, 0.5, 11.0, 0.78, 0.35);
    S.pileSpots = spots.slice(0, 45); }
  // Brad's yard: rows of snowmen (Humphrey stands at the front, near the gate)
  { const r = rng(9), spots = [];
    for (let row = 0; row < 5; row++) for (let k = 0; k < 10; k++) { if (spots.length >= 45) break; const x = BRADH[0] - 13 + k * 2.75 + (row % 2) * 1.3 + (r() - 0.5) * 0.5, z = 16.5 + row * 2.7 + (r() - 0.5) * 0.5;
      if (Math.hypot(x - FORT[0], z - FORT[1]) < 6.2) continue; if (Math.abs(x - BRADH[0]) < 1.6 && row === 0) continue; spots.push({ x, z, ry: Math.PI + (r() - 0.5) * 0.5, s: 0.62 }); }
    S.yardSpots = spots; }
  S.sleds = [0x2f6fe0, 0xe0453a, 0x3ecf8e, 0xff6f91].map((c) => { const t = toboggan(c); t.visible = false; scene.add(t); return t; });
  S.sms = [0, 1, 2].map((k) => { const s = snowman({ s: 0.6, scarf: [0xe0453a, 0xffd34d, 0x58c4f0][k], hat: k === 1 ? 'tophat' : null }); s.visible = false; scene.add(s); return s; });
  // the townsfolk at sunrise round the pile (an arc, open at the front)
  { const spots = []; const r = rng(31);
    for (let k = 0; k < 34; k++) { const a = 1.05 + (k / 33) * (Math.PI * 2 - 2.1), rr = 15 + (k % 3) * 2.6 + r(); spots.push({ x: PILE[0] + Math.sin(a) * rr, z: PILE[1] + Math.cos(a) * rr * 0.9, y: PLAZA_Y }); }
    S.townies = new Crowd(scene, spots, { seed: 47, faces: ['shock', 'gasp', 'worried', 'annoyed', 'stare', 'nervous'] }); S.crowds.push(S.townies); }
  // street lamps glow at night
  S.lampSpots = [];
  for (const x of [-210, -176, -130, -76, -40, 14, 48, 84]) S.lampSpots.push([x, 12.2, -8.8]);
  for (const x of [-200, -160, -110, -70, -20, 20, 60, 100, 140]) S.lampSpots.push([x, 12.2, 8.8]);
  for (const a of [0.4, 1.1, 2.0, 2.7, 3.5, 5.9]) S.lampSpots.push([SQ[0] + Math.cos(a) * 31, 12.2, SQ[1] + Math.sin(a) * 31]);
  for (const [x, y, z] of S.lampSpots) { const s = new THREE.Sprite(S.glowMat); s.position.set(x, y, z); s.scale.set(6, 6, 1); scene.add(s); }
  // warm pools of light (a few, switched on where the shot needs them)
  S.pools = {};
  for (const [k, x, y, z, c, d] of [['porch', 0, 7.0, -15.5, 0xffc27a, 26], ['grandmaLamp', 14, 11, -8.0, 0xffc890, 34], ['brad', 100, 11, 10.5, 0xffc890, 40], ['bradPorch', 98, 7.5, 33.0, 0xffc27a, 26], ['square', -150, 14, -24, 0xffd8a0, 44], ['street', -20, 11, 8.0, 0xffc890, 34], ['station', 200, 9, -6, 0x9ab8ff, 30]]) {
    const l = new THREE.PointLight(c, 0, d, 1.5); l.position.set(x, y, z); scene.add(l); S.pools[k] = l; }
  const PK = { porch: 9, grandmaLamp: 40, brad: 45, bradPorch: 12, square: 55, street: 50, station: 35 };
  S.poolsOn = (list, k = 1) => { for (const [n, l] of Object.entries(S.pools)) { const on = list.includes(n); l.visible = true; l.intensity = on ? PK[n] * k : 0; } };

  // ---------- effects ----------
  // falling snow: soft points in a box in front of the camera
  { const NF = 2600, base = new Float32Array(NF * 4); const fr = rng(77);
    for (let i = 0; i < NF; i++) { base[i * 4] = fr(); base[i * 4 + 1] = fr(); base[i * 4 + 2] = fr(); base[i * 4 + 3] = fr(); }
    const pos = new Float32Array(NF * 3), gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const fm = new THREE.PointsMaterial({ color: 0xffffff, size: 0.22, map: flakeTex(), transparent: true, depthWrite: false, sizeAttenuation: true, opacity: 0.95 });
    fm.onBeforeCompile = (sh) => { sh.vertexShader = sh.vertexShader.replace('#include <fog_vertex>', 'gl_PointSize = clamp(gl_PointSize, 1.5, 26.0);\n#include <fog_vertex>'); };
    const pts = new THREE.Points(gg, fm); pts.frustumCulled = false; pts.visible = false; scene.add(pts); S.flakes = pts; S.flakeMat = fm;
    const f = new THREE.Vector3(), rt = new THREE.Vector3(), up = new THREE.Vector3();
    // density 0..1 (how many fall), size: the flake size, depth: how far the box reaches, speed: fall speed, wind: sideways drift
    S.snowfall = (C, T, { density = 1, size = 0.22, near = 1.2, depth = 40, speed = 1.6, wind = 0.3, color = 0xffffff, opacity = 0.95 } = {}) => {
      pts.visible = density > 0; if (!pts.visible) return;
      C.updateMatrixWorld(true); C.getWorldDirection(f); rt.crossVectors(f, C.up).normalize(); up.crossVectors(rt, f).normalize();
      const n = Math.floor(NF * clamp(density)); const tanH = Math.tan(THREE.MathUtils.degToRad(C.fov / 2));
      for (let i = 0; i < NF; i++) {
        if (i >= n) { pos[i * 3 + 1] = -999; continue; }
        const a = base[i * 4], b = base[i * 4 + 1], c = base[i * 4 + 2], ph = base[i * 4 + 3];
        const d = near + Math.pow(c, 0.8) * depth;
        const hh = d * tanH * 1.25, ww = hh * C.aspect * 1.25;
        const fall = ((b - T * speed * (0.7 + ph * 0.6) / (2 * hh)) % 1 + 1) % 1;
        const sx = (a - 0.5) * 2 * ww + Math.sin(T * 0.9 + ph * 20) * 0.35 + T * wind * (0.6 + ph) % (2 * ww), sy = (fall - 0.5) * 2 * hh;
        const xx = ((sx + ww) % (2 * ww) + 2 * ww) % (2 * ww) - ww;
        pos[i * 3] = C.position.x + f.x * d + rt.x * xx + up.x * sy;
        pos[i * 3 + 1] = C.position.y + f.y * d + rt.y * xx + up.y * sy;
        pos[i * 3 + 2] = C.position.z + f.z * d + rt.z * xx + up.z * sy;
      }
      gg.attributes.position.needsUpdate = true; fm.size = size; fm.color.setHex(color); fm.opacity = opacity;
    };
  }
  // snow puffs (sled spray, footsteps) - k seconds old, fading by 0.7 s
  S.puffs = Array.from({ length: 14 }, () => { const g = new THREE.Group(); const m = new THREE.MeshStandardMaterial({ color: 0xf6f9ff, roughness: 1, transparent: true, opacity: 1, depthWrite: false });
    for (let i = 0; i < 7; i++) { const s = new THREE.Mesh(geo('puffS', () => new THREE.SphereGeometry(0.32, 10, 8)), m); s.userData.d = new THREE.Vector3(Math.cos(i * 0.9) * (1 + (i % 3) * 0.3), 0.5 + (i % 2) * 0.6, Math.sin(i * 0.9) * (1 + (i % 2) * 0.4)); g.add(s); }
    g.userData.m = m; g.visible = false; scene.add(g); return g; });
  S.puff = (i, p, k, s = 1) => { const g = S.puffs[i % S.puffs.length]; if (k < 0 || k > 0.7) return; g.visible = true; g.position.set(...p);
    const e = k / 0.7; g.children.forEach((c) => { c.position.copy(c.userData.d).multiplyScalar(e * 1.3 * s); c.scale.setScalar((1 + e * 1.8) * s); }); g.userData.m.opacity = 0.95 * (1 - e); };
  // Z's rising from p
  S.zs = Array.from({ length: 9 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: zTex(), transparent: true, depthWrite: false, opacity: 0 })); s.visible = false; scene.add(s); return s; });
  S.zzz = (j, p, T, size = 1) => { for (let i = 0; i < 3; i++) { const s = S.zs[j * 3 + i]; const k = ((T * 0.55 + i / 3 + j * 0.21) % 1); s.visible = true; s.position.set(p[0] + k * 1.1 * size, p[1] + k * 2.0 * size, p[2]); const sz = (0.45 + k * 0.55) * size; s.scale.set(sz, sz, 1); s.material.opacity = Math.sin(k * Math.PI); } };
  // flashlights
  S.torches = [0, 1].map(() => { const f = flashlight(14); f.visible = false; scene.add(f); return f; });
  S.torch = (i, c, pitch = 0.3, yaw = 0, inten = 30) => { const t = S.torches[i]; c.root.updateMatrixWorld(true); const v = new THREE.Vector3(0, -1.85, 0.25); c.shR.localToWorld(v); t.visible = true; t.position.copy(v); t.rotation.set(pitch, c.root.rotation.y + yaw, 0, 'YXZ'); t.userData.sp.intensity = inten; };
  S.hand = (c, right = true, d = 1.9) => { c.root.updateMatrixWorld(true); const v = new THREE.Vector3(0, -d, 0.15); (right ? c.shR : c.shL).localToWorld(v); return v; };
  // the tiny beanie Grandma holds out (gm3), in someone's hand
  S.tinyHat = new THREE.Group(); scene.add(S.tinyHat); S.tinyHat.visible = false;
  { const cap = new THREE.Mesh(new THREE.SphereGeometry(0.6, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), mat(BLACK, { roughness: 0.95 })); cap.scale.set(1, 0.85, 1); S.tinyHat.add(cap);
    const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.64, 0.26, 16), mat(0x2a2a32, { roughness: 0.95 })); S.tinyHat.add(cuff); }

  // ---------- light moods ----------
  const MOODS = {
    day: { sun: 0xfff6ea, si: 2.3, hemi: 0xe4eeff, hg: 0xc8d2e6, hi: 1.25, top: 0x4f8fe0, bot: 0xdfeefb, fog: 0xe2ebf6, near: 220, far: 1500, el: 0.95, az: 0.5, win: 0, lamp: 0, stars: 0, glow: 0 },
    dusk: { sun: 0xff9c86, si: 1.6, hemi: 0xb0b0ec, hg: 0xe8cadb, hi: 1.05, top: 0x2b3480, bot: 0xff9fa6, fog: 0xc6a2c2, near: 170, far: 1150, el: 0.3, az: -0.9, win: 0.95, lamp: 1.8, stars: 0.25, glow: 0.55 },
    night: { sun: 0xa4b6ff, si: 0.85, hemi: 0x6a7ad4, hg: 0x8c9acc, hi: 0.85, top: 0x070d32, bot: 0x23326e, fog: 0x1a2452, near: 130, far: 850, el: 0.85, az: 0.35, win: 1.0, lamp: 2.4, stars: 0.9, glow: 0.9 },
    late: { sun: 0x8e9ef2, si: 0.7, hemi: 0x5a66ba, hg: 0x7684bc, hi: 0.72, top: 0x040820, bot: 0x161e4c, fog: 0x121a42, near: 110, far: 720, el: 0.8, az: 0.2, win: 0.25, lamp: 2.2, stars: 1.0, glow: 0.9 },
    sunrise: { sun: 0xffbe8a, si: 2.5, hemi: 0xffe2d6, hg: 0xeadaea, hi: 1.12, top: 0x5a8ce0, bot: 0xffb896, fog: 0xf2cfc4, near: 190, far: 1350, el: 0.28, az: 1.1, win: 0.15, lamp: 0.2, stars: 0, glow: 0.1 },
  };
  const cA = new THREE.Color(), cB = new THREE.Color();
  const mixC = (a, b, k) => cA.setHex(a).lerp(cB.setHex(b), k).getHex();
  S.mood47 = MOODS.day;
  // the light: mood a (blended toward b by f), the shadow box at (x, z) with size k
  S.sky47 = (a, b = null, f = 0) => {
    const A = MOODS[a], B = MOODS[b || a], g = (key) => lerp(A[key], B[key], f), c = (key) => mixC(A[key], B[key], f);
    S.mood47 = { el: g('el'), az: g('az') };
    S.sun.color.setHex(c('sun')); S.sun.intensity = g('si');
    S.hemi.color.setHex(c('hemi')); S.hemi.groundColor.setHex(c('hg')); S.hemi.intensity = g('hi');
    S.sky.material.uniforms.top.value.setHex(c('top')); S.sky.material.uniforms.bottom.value.setHex(c('bot'));
    scene.fog.color.setHex(c('fog')); scene.fog.near = g('near'); scene.fog.far = g('far');
    S.stars.material.opacity = g('stars');
    for (const m of S.lampMats) m.emissiveIntensity = g('lamp');
    for (const m of S.winMats) m.emissiveIntensity = g('win');
    S.glowMat.opacity = g('glow');
    S.lampLight.intensity = 0;
    S.flakeMat.color.setHex(a === 'night' || a === 'late' ? 0xd8e2ff : 0xffffff);
  };
  S.at = (x, z, k = 1) => {
    S.sunAt(x, z, k);
    const { el, az } = S.mood47;
    S.sun.position.set(x + Math.sin(az) * Math.cos(el) * 130, Math.sin(el) * 130 + 8, z + Math.cos(az) * Math.cos(el) * 130);
  };

  // ---------- reset ----------
  const base = S.reset;
  S.reset = () => {
    base();
    S.banNow.visible = false; S.banFair.visible = false; S.board.visible = false; S.bed.visible = false; S.bowl.visible = false; S.photoFrame.visible = false;
    for (const m of S.posters) m.visible = false;
    S.chair.rotation.set(0, 0.2, 0);
    S.humphHome(); S.humph.userData.beanie.visible = false; S.humph.rotation.set(0, -0.2, 0);
    S.sledLean(); S.gSled.userData.cover.visible = false;
    S.duck.visible = true; S.duck.position.set(TOY[0], 0.02, TOY[1]); S.duck.userData.squash(0);
    S.prints.forEach((m) => { m.visible = false; });
    S.army.hide(); S.note.visible = false; S.notePlural(false);
    S.sleds.forEach((s) => { s.visible = false; }); S.sms.forEach((s) => { s.visible = false; s.position.set(0, -50, 0); s.scale.setScalar(0.6); s.rotation.set(0, 0, 0); });
    S.flakes.visible = false; S.puffs.forEach((p) => { p.visible = false; }); S.zs.forEach((z) => { z.visible = false; });
    S.torches.forEach((t) => { t.visible = false; t.userData.sp.intensity = 0; });
    S.tinyHat.visible = false; S.poolsOn([]); S.gc.light.intensity = 0; S.gc.glow.material.opacity = 0.6;
    S.masks.forEach((m) => { m.visible = true; });
    for (const c of Object.values(S.chars)) c.root.rotation.x = 0;
    S.sky47('day'); S.at(0, 0, 1);
  };
  S.reset();
  return S;
}

// ---------- the bank vault ----------
export const VAULT = { door: [0, 0, 9], plinth: [0, 0, -4] };
export function makeVault() {
  const scene = new THREE.Scene();
  const S = { scene, chars: {} };
  scene.fog = new THREE.Fog(0x1a2030, 60, 160);
  S.hemi = new THREE.HemisphereLight(0xdfe8ff, 0x5a5a6a, 0.9); scene.add(S.hemi);
  S.sun = new THREE.DirectionalLight(0xfff2dc, 1.2); S.sun.position.set(8, 30, 20); S.sun.castShadow = true; S.sun.shadow.mapSize.set(1024, 1024);
  Object.assign(S.sun.shadow.camera, { left: -25, right: 25, top: 25, bottom: -25, near: 1, far: 120 }); scene.add(S.sun);
  const steelTex = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#9aa4b4'; g.fillRect(0, 0, w, h); const r = rng(4); for (let i = 0; i < 600; i++) { g.fillStyle = r() < 0.5 ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,30,0.08)'; g.fillRect(r() * w, r() * h, 12 + r() * 30, 1); } for (let y = 0; y < h; y += 64) { g.fillStyle = 'rgba(40,50,70,0.35)'; g.fillRect(0, y, w, 3); } }, { repeat: [4, 2] });
  const steel = new THREE.MeshStandardMaterial({ map: steelTex, color: 0xc8d0dc, metalness: 0.55, roughness: 0.42 });
  const W = 26, D = 26, H = 16;
  box(scene, W, 0.4, D, 0, 0, -0.2, 0, { r: 0.02, material: new THREE.MeshStandardMaterial({ map: K.tileTex(6), color: 0xd8d4cc, roughness: 0.6 }) });
  box(scene, W, 0.4, D, 0, 0, H, 0, { material: steel });
  box(scene, W, H, 0.5, 0, 0, H / 2, -D / 2, { material: steel });
  for (const s of [-1, 1]) box(scene, 0.5, H, D, 0, s * W / 2, H / 2, 0, { material: steel });
  // the front wall with the round doorway, and the huge round door swung open
  const fw = new THREE.Shape(); fw.moveTo(-W / 2, 0); fw.lineTo(W / 2, 0); fw.lineTo(W / 2, H); fw.lineTo(-W / 2, H); fw.lineTo(-W / 2, 0);
  const hole = new THREE.Path(); hole.absarc(0, 6.5, 5.2, 0, Math.PI * 2, true); fw.holes.push(hole);
  const front = new THREE.Mesh(new THREE.ExtrudeGeometry(fw, { depth: 1.6, bevelEnabled: false }), steel); front.position.set(0, 0, D / 2 - 1.6); front.receiveShadow = true; scene.add(front);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(5.3, 0.4, 10, 48), mat(0xd8dde6, { metalness: 0.8, roughness: 0.25 })); rim.position.set(0, 6.5, D / 2 - 1.6); scene.add(rim);
  S.door = new THREE.Group(); S.door.position.set(5.6, 6.5, D / 2 + 0.4); scene.add(S.door);   // hinge at the right edge of the doorway
  { const dg = new THREE.Group(); dg.position.set(-5.6, 0, 1.3); S.door.add(dg);
    const disk = new THREE.Mesh(new THREE.CylinderGeometry(5.1, 5.1, 2.0, 48), mat(0xc0c8d4, { metalness: 0.75, roughness: 0.28 })); disk.rotation.x = Math.PI / 2; dg.add(disk);
    for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2; const b = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 2.3, 10), mat(0xe8ecf2, { metalness: 0.8, roughness: 0.2 })); b.rotation.x = Math.PI / 2; b.position.set(Math.cos(a) * 4.5, Math.sin(a) * 4.5, 0); dg.add(b); }
    const ring2 = new THREE.Mesh(new THREE.TorusGeometry(3.4, 0.16, 8, 40), mat(0x9aa4b4, { metalness: 0.8, roughness: 0.3 })); ring2.position.z = 1.05; dg.add(ring2);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 0.6, 20), mat(0xf2c14e, { metalness: 0.8, roughness: 0.25 })); hub.rotation.x = Math.PI / 2; hub.position.z = 1.2; dg.add(hub);
    S.wheel = new THREE.Group(); S.wheel.position.z = 1.45; dg.add(S.wheel);
    for (let k = 0; k < 3; k++) { const sp = box(S.wheel, 4.2, 0.22, 0.22, 0xe8ecf2, 0, 0, 0, { r: 0.08, matOpts: { metalness: 0.8, roughness: 0.2 } }); sp.rotation.z = k * Math.PI / 3; }
    dg.traverse((m) => { if (m.isMesh) m.castShadow = true; }); }
  // safety deposit boxes on the side walls; stacks of gold bars; a velvet rope
  const dep = canvasTex(512, 256, (g, w, h) => { g.fillStyle = '#b8c0cc'; g.fillRect(0, 0, w, h); for (let y = 0; y < 4; y++) for (let x = 0; x < 8; x++) { g.fillStyle = '#d4dae2'; g.fillRect(x * 64 + 4, y * 64 + 4, 56, 56); g.fillStyle = '#7a8494'; g.beginPath(); g.arc(x * 64 + 32, y * 64 + 32, 6, 0, 6.3); g.fill(); g.fillStyle = '#e2b33c'; g.fillRect(x * 64 + 22, y * 64 + 46, 20, 6); } });
  for (const s of [-1, 1]) { const pl = new THREE.Mesh(new THREE.PlaneGeometry(D - 4, 10), new THREE.MeshStandardMaterial({ map: dep, metalness: 0.5, roughness: 0.35 })); pl.position.set(s * (W / 2 - 0.3), 7, -1); pl.rotation.y = -s * Math.PI / 2; scene.add(pl); }
  const gold = mat(0xf2c14e, { metalness: 0.85, roughness: 0.22, emissive: 0x5a3a08, emissiveIntensity: 0.25 });
  for (const [x, z] of [[-8.5, -8], [8.5, -8], [-9, 2], [9, 2]]) for (let row = 0; row < 4; row++) for (let k = 0; k < 4 - row; k++) for (let j = 0; j < 2; j++) { const b = box(scene, 1.4, 0.55, 0.7, 0, x - 1.6 + k * 1.1 + row * 0.55, 0.28 + row * 0.56, z + j * 0.8, { r: 0.08, material: gold }); b.castShadow = true; }
  // Lady Snowington on a velvet plinth under a spotlight
  box(scene, 5.6, 1.2, 5.6, 0x8a1f3a, 0, 0.6, VAULT.plinth[2], { r: 0.12, matOpts: { roughness: 0.9 } });
  box(scene, 6.0, 0.25, 6.0, 0xf2c14e, 0, 1.3, VAULT.plinth[2], { r: 0.08, matOpts: { metalness: 0.8, roughness: 0.25 } });
  S.lady = snowman({ s: 0.95, scarf: ['#ff8fb8', '#ffffff'], tiara: true, pearls: true }); S.lady.position.set(0, 1.42, VAULT.plinth[2]); scene.add(S.lady);
  K.signBoard(scene, 'LADY SNOWINGTON', 0, 1.0, VAULT.plinth[2] + 2.85, 4.4, 0.7, { bg: '#8a1f3a', fg: '#ffd34d', border: '#f2c14e' });
  for (const s of [-1, 1]) { box(scene, 0.25, 3.0, 0.25, 0xf2c14e, s * 4.2, 1.5, 1.6, { r: 0.08, matOpts: { metalness: 0.8, roughness: 0.25 } }); }
  { const rope = new THREE.Mesh(new THREE.TorusGeometry(4.2, 0.14, 8, 24, Math.PI), mat(0xc0203a, { roughness: 0.8 })); rope.position.set(0, 2.9, 1.6); rope.rotation.z = Math.PI; rope.scale.y = 0.25; scene.add(rope); }
  S.spot = new THREE.SpotLight(0xfff0d8, 120, 40, 0.42, 0.45, 1.4); S.spot.position.set(0, 15.5, VAULT.plinth[2] + 3); S.spot.target.position.set(0, 2, VAULT.plinth[2]); scene.add(S.spot); scene.add(S.spot.target);
  S.spotCone = new THREE.Mesh(new THREE.ConeGeometry(4.6, 14, 24, 1, true), new THREE.MeshBasicMaterial({ color: 0xfff0d0, transparent: true, opacity: 0.06, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }));
  S.spotCone.position.set(0, 8.6, VAULT.plinth[2] + 1.5); scene.add(S.spotCone);
  const outside = new THREE.PointLight(0xffe8c8, 30, 30, 1.5); outside.position.set(0, 9, D / 2 + 8); scene.add(outside);
  box(scene, 60, 0.4, 30, 0xe8e2d4, 0, -0.2, D / 2 + 15, { r: 0.02 });   // the bank floor outside the vault
  box(scene, 60, 30, 0.5, 0xf0e6d0, 0, 15, D / 2 + 30, {});
  S.burst = K.sparkle(scene, 0xfff1b0);
  scene.traverse((m) => { if (m.isMesh) m.receiveShadow = true; });
  // the mayor
  const MAYOR = { roblox: true, skin: 0xf0c8a0, hair: 0x9a9a9a, hairStyle: 'short', mustache: 0x8a8a8a, shirt: 0xffffff, jacket: 0x2b3a67, tie: 0xd9303d,
    sash: 0xe0b030, pants: 0x2b3a67, shoes: 0x1a1a1e, sole: 0x1a1a1e, belly: true, hat: 'tophat', scale: 1.1 };
  S.mayor = new Character(MAYOR); scene.add(S.mayor.root); S.chars.mayor = S.mayor; S.mayor.root.visible = false;
  S.put = (c, x, z, ry, pose = {}, face = 'neutral', y = 0) => { c.root.visible = true; c.at(x, y, z, ry); c.pose(pose); if (face) c.setFace(face); return c; };
  S.reset = () => { S.door.rotation.set(0, 0, 0); S.wheel.rotation.set(0, 0, 0); S.burst([0, 0, 0], 1, 0); };
  return S;
}
