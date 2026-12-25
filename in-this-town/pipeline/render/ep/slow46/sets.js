// Sets for "In This Town - The Slowest Kid in Town" (Part 46). The same town as Parts 43-45 (built from Part 44's set):
// Main Street (the bakery with the giant donut on its roof, Mrs. Lee's house and her big mailbox, Grandpa's house), the
// town square with the bell tower, the park. New for Part 46: the Town Dash. The race runs west down Main Street, from the
// start line by the park end to the finish arch in front of the square (the winner rings the town bell). Brad, the
// five-time champion, in gold sneakers with one lace always untied (the clue); race bibs; the town bus; the mailman; a
// little kid and his red balloon; Mrs. Lee's bag of apples; the giant donut, free to roll; speed streaks and the
// "whoosh" ring for every good deed; Mr. Ortiz the starter with a megaphone; crowds along the finish.
import * as THREE from 'three';
import { box, mat, geo, canvasTex, rng, clamp, lerp, glowSprite } from '/src/lib.js';
import { Character } from '/src/char.js';
import { Crowd } from '/src/crowd.js';
import * as K from '/src/kit.js';
import { makeTown as baseTown, ME, GRANDMA, SQ, BELL, HALL, STAGE, BAKERY, DONUT, LEE_H, MAILBOX, HOME } from '../shelly44/sets.js';
export { SQ, BELL, HALL, STAGE, BAKERY, DONUT, LEE_H, MAILBOX, HOME };

// ---------- looks ----------
const ME46 = { ...ME, sneakers: 0xf4f4f4, sole: 0x2f8fd6 };
const BRAD = { roblox: true, tee: true, skin: 0xf3c9a2, hair: 0xf2c75c, hairStyle: 'spiky', shirt: 0xff7a1f, pants: 0x23262e, sneakers: 0xf2c14e,
  sole: 0xffffff, scale: 0.9 };
const GMA_RUN = { ...GRANDMA, jacket: null, shirt: 0xff8fb8, slippers: null, sneakers: 0xffffff, sole: 0xff6f91, hat: 'headband', hatColor: 0xff6f91 };
const MAILMAN = { roblox: true, skin: 0xe3b48b, hair: 0x6b4630, hairStyle: 'short', mustache: 0x6b4630, hat: 'cap', hatColor: 0x2b3a67, shirt: 0x8fc0ea,
  pants: 0x2b3a67, sneakers: 0xffffff, sole: 0x2b3a67 };
const KID = { roblox: true, tee: true, skin: 0x9c6a45, hair: 0x1f1a18, hairStyle: 'short', hat: 'cap', hatColor: 0x3ecf8e, shirt: 0xffd34d, pants: 0x2f4f86,
  sneakers: 0xffffff, scale: 0.6 };
const DRIVER = { roblox: true, skin: 0xf0c8a0, hair: 0x3a2a1e, hairStyle: 'short', mustache: 0x3a2a1e, hat: 'cap', hatColor: 0x2f5d8a, shirt: 0xffffff,
  jacket: 0x2f5d8a, pants: 0x2b3a67, shoes: 0x1a1a1e, sole: 0x1a1a1e };
const RUNNERS = [
  { roblox: true, tee: true, skin: 0x7a4f33, hair: 0x15110e, hairStyle: 'short', hat: 'headband', hatColor: 0xe0453a, shirt: 0x3ecf8e, pants: 0x23262e, sneakers: 0xff6f91, sole: 0xffffff },
  { roblox: true, tee: true, skin: 0xf6d2b0, hair: 0xd8692a, hairStyle: 'ponytail', shirt: 0x58c4f0, pants: 0x34405e, sneakers: 0xffffff, sole: 0x58c4f0 },
  { roblox: true, tee: true, skin: 0xe8b48a, hair: 0x2b1d14, hairStyle: 'spiky', shirt: 0xb68cf0, pants: 0x2a2a35, sneakers: 0x3ecf8e, sole: 0xffffff, scale: 0.84 },
  { roblox: true, tee: true, skin: 0xf3cfb0, hair: 0x8a5a3a, hairStyle: 'short', shirt: 0xe0453a, pants: 0x2f4f86, sneakers: 0xffffff, sole: 0xe0453a },
  { roblox: true, tee: true, skin: 0x9c6a45, hair: 0x1f1a18, hairStyle: 'afro', shirt: 0xffffff, pants: 0x2f3550, sneakers: 0xffd34d, sole: 0xffffff, scale: 0.86 },
  { roblox: true, tee: true, skin: 0xf0c8a0, hair: 0xf2c75c, hairStyle: 'pigtails', shirt: 0xff6f91, pants: 0x34405e, sneakers: 0xffffff, sole: 0xff6f91, scale: 0.82 },
];

// ---------- layout ----------
export const START_X = 50;           // the start line across Main Street (runners face west, -x)
export const FINISH_X = -138;        // the finish arch over Main Street, in front of the square
export const LANE = [-4.6, -1.6, 1.4, 4.4];
export const BALLOON = [12, 9.6];    // the little kid on the south sidewalk
export const APPLES = [-50, -9.6];   // Mrs. Lee and her bag of apples (north sidewalk, by her mailbox)
export const DSTOP = -78;            // where I stop the giant donut (it rolls east along z = DZ)
export const DZ = -3.4;
export const DR = 7.5;               // the donut's outer radius (its centre rides this high when it rolls)
export const TRIP_X = -129;          // where Brad trips
export const BUS_Z = 4.2;
export const BELL_FLOOR = 41.4;      // the belfry floor (world y); the tower stands at z = HALL[1] - 9

// ---------- textures ----------
const bibTex = (n) => canvasTex(256, 220, (g) => {
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, 256, 220);
  g.fillStyle = '#e0453a'; g.fillRect(0, 0, 256, 44);
  g.fillStyle = '#ffffff'; g.font = '900 30px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('TOWN DASH', 128, 23);
  g.fillStyle = '#1c1a24'; g.font = '900 128px Montserrat'; g.fillText(String(n), 128, 138);
  for (const [x, y] of [[16, 60], [240, 60], [16, 204], [240, 204]]) { g.fillStyle = '#c8c8d0'; g.beginPath(); g.arc(x, y, 7, 0, 6.3); g.fill(); }
});
const finishTex = (word = 'FINISH') => canvasTex(1024, 220, (g) => {
  const s = 36;
  for (let y = 0; y < 220; y += s) for (let x = 0; x < 1024; x += s) { g.fillStyle = ((x + y) / s) % 2 ? '#ffffff' : '#1c1a24'; g.fillRect(x, y, s, s); }
  g.fillStyle = '#ffd34d'; g.fillRect(230, 26, 564, 168);
  g.fillStyle = '#e0453a'; g.font = '900 124px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(word, 512, 114);
});
const busTex = () => canvasTex(1024, 256, (g) => {
  g.fillStyle = '#2f8fd6'; g.fillRect(0, 0, 1024, 256);
  g.fillStyle = '#ffffff'; g.fillRect(0, 180, 1024, 30);
  g.fillStyle = '#1e2a3a'; for (let k = 0; k < 6; k++) g.fillRect(150 + k * 136, 34, 112, 110);
  g.fillStyle = 'rgba(180,230,255,0.45)'; for (let k = 0; k < 6; k++) g.fillRect(156 + k * 136, 40, 40, 98);
  g.fillStyle = '#ffd34d'; g.font = '900 34px Montserrat'; g.textAlign = 'left'; g.fillText('TOWN BUS', 40, 230);
});

// ---------- props ----------
function holdIn(c, obj, side = 'R', off = [0, -2.1, 0.25], rot = [0, 0, 0]) {
  const sh = side === 'R' ? c.shR : c.shL;
  obj.position.set(...off); obj.rotation.set(...rot); sh.add(obj); return obj;
}
const BIBS = [];
function addBib(c, n, z = 0.6) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 1.0), new THREE.MeshStandardMaterial({ map: bibTex(n), roughness: 0.8 }));
  m.position.set(0, 1.25, z); c.torso.add(m); BIBS.push(m); return m;
}
function megaphone() {
  const g = new THREE.Group();
  const cone = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.25, 1.8, 18, 1, true), mat(0xffffff, { roughness: 0.4, side: THREE.DoubleSide })); cone.rotation.x = Math.PI / 2; cone.position.z = 0.9; g.add(cone);
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.78, 0.78, 0.25, 18, 1, true), mat(0xe0453a, { side: THREE.DoubleSide })); band.rotation.x = Math.PI / 2; band.position.z = 1.75; g.add(band);
  box(g, 0.25, 0.7, 0.3, 0x2a2a30, 0, -0.4, 0.2, { r: 0.05 });
  return g;
}
// the untied lace on Brad's left sneaker (two loose ends flopping on the ground), and the double-knot bow that replaces it
function laces(c) {
  const hip = c.hipL, lace = mat(0xffffff, { roughness: 0.6 });
  const loose = new THREE.Group(); hip.add(loose);
  const a = box(loose, 0.14, 0.08, 1.5, 0, 0.25, -1.62, 1.25, { r: 0.03, material: lace }); a.rotation.set(0.5, 0.35, 0);
  const b = box(loose, 0.14, 0.08, 1.7, 0, -0.18, -1.68, 1.35, { r: 0.03, material: lace }); b.rotation.set(0.45, -0.3, 0);
  const a2 = box(loose, 0.14, 0.08, 0.9, 0, 0.62, -1.95, 2.05, { r: 0.03, material: lace }); a2.rotation.set(0.05, 0.6, 0);
  const b2 = box(loose, 0.14, 0.08, 1.1, 0, -0.55, -1.98, 2.25, { r: 0.03, material: lace }); b2.rotation.set(0.05, -0.55, 0);
  const bow = new THREE.Group(); hip.add(bow); bow.position.set(0, -1.5, 0.45);
  for (const s of [-1, 1]) { const l = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.06, 6, 12), lace); l.position.set(s * 0.22, 0.05, 0); l.rotation.set(0.3, 0, s * 0.5); bow.add(l);
    const l2 = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.05, 6, 12), lace); l2.position.set(s * 0.18, 0.12, 0.05); l2.rotation.set(0.3, 0, s * 0.9); bow.add(l2); }
  box(bow, 0.16, 0.14, 0.14, 0, 0, 0.05, 0, { r: 0.04, material: lace });
  bow.visible = false;
  return { loose, bow, ends: [a2, b2] };
}
function bus(p, S) {
  const g = new THREE.Group(); p.add(g);
  const side = new THREE.MeshStandardMaterial({ map: busTex(), roughness: 0.45 });
  const blue = mat(0x2f8fd6, { roughness: 0.45 }), white = mat(0xffffff, { roughness: 0.5 });
  const body = new THREE.Mesh(new THREE.BoxGeometry(26, 8.2, 6.6), [white, white, white, blue, side, side]);   // +x front, -x back, sides along z
  body.position.y = 5.3; body.castShadow = true; g.add(body);
  const glass = mat(0x1e2a3a, { roughness: 0.1, metalness: 0.2 });
  box(g, 0.2, 4.2, 5.6, 0, 13.02, 6.6, 0, { r: 0.05, material: glass });
  box(g, 0.25, 1.1, 4.6, 0x1c1a24, 13.0, 9.9, 0, { r: 0.05 });
  K.signBoard(g, 'TOWN DASH TODAY!', 13.16, 9.9, 0, 4.4, 1.0, { bg: '#1c1a24', fg: '#ffd34d' }, Math.PI / 2);
  for (const sz of [-1, 1]) for (const sx of [-1, 1]) { box(g, 0.4, 0.9, 1.0, sx > 0 ? 0xfff3b0 : 0xe0453a, sx * 13.05, 2.6, sz * 2.4, { r: 0.1 }); }
  S.busWheels = [];
  for (const wx of [-8.5, 8.0]) for (const s of [-1, 1]) { const w = new THREE.Mesh(geo('busW', () => new THREE.CylinderGeometry(1.6, 1.6, 1.0, 18)), mat(0x1c1a24, { roughness: 0.8 })); w.rotation.x = Math.PI / 2; w.position.set(wx, 1.6, s * 3.1); g.add(w); S.busWheels.push(w); }
  g.traverse((m) => { if (m.isMesh) m.castShadow = true; });
  g.visible = false;
  return g;
}
function appleBag() {
  const g = new THREE.Group();
  const bag = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.65, 1.5, 12, 1, true), mat(0xc89a6a, { roughness: 0.9, side: THREE.DoubleSide })); bag.position.y = 0.75; g.add(bag);
  const bot = new THREE.Mesh(new THREE.CircleGeometry(0.65, 12), mat(0xb8885a)); bot.rotation.x = -Math.PI / 2; bot.position.y = 0.02; g.add(bot);
  for (let k = 0; k < 4; k++) { const a = new THREE.Mesh(geo('apple', () => new THREE.SphereGeometry(0.32, 12, 10)), mat(0xd9303d, { roughness: 0.35 })); a.position.set(Math.cos(k * 1.6) * 0.35, 1.4 + (k % 2) * 0.12, Math.sin(k * 1.6) * 0.35); g.add(a); }
  return g;
}
function redBalloon() {
  const g = new THREE.Group();
  const b = new THREE.Mesh(geo('balloon46', () => new THREE.SphereGeometry(1, 18, 14)), mat(0xe0303a, { roughness: 0.2 })); b.scale.set(0.95, 1.15, 0.95); g.add(b);
  const knot = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.25, 8), mat(0xe0303a)); knot.position.y = -1.2; knot.rotation.x = Math.PI; g.add(knot);
  const hi = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.55 })); hi.position.set(-0.4, 0.45, 0.72); g.add(hi);
  return g;
}

export function makeTown() {
  const S = baseTown();
  const { scene } = S;
  const mk = (k, look) => { const c = new Character(look); c.root.visible = false; scene.add(c.root); S.chars[k] = c; return c; };

  // the roof donut (built by Part 44's set as a plain group): find it so it can roll
  scene.traverse((o) => { if (!S.donut && o.isGroup && Math.abs(o.position.x - DONUT[0]) < 0.01 && Math.abs(o.position.y - DONUT[1]) < 0.01 && Math.abs(o.position.z - DONUT[2]) < 0.01) S.donut = o; });
  S.donutHome = () => { const d = S.donut; d.position.set(...DONUT); d.rotation.set(0, 0, 0); };
  if (S.truck) S.truck.visible = false;

  // ---------- characters ----------
  S.me = mk('me46', ME46); S.myBib = addBib(S.me, 46);
  S.brad = mk('brad', BRAD); S.bradBib = addBib(S.brad, 1, 0.58); S.brad.root.rotation.order = 'YXZ';
  S.lace = laces(S.brad);
  S.gmRun = mk('gmRun', GMA_RUN); addBib(S.gmRun, 80);
  S.bibs = (on) => BIBS.forEach((m) => { m.visible = on; });
  S.mailman = mk('mailman', MAILMAN); addBib(S.mailman, 7);
  S.kid = mk('kid', KID);
  S.driver = mk('driver', DRIVER);
  S.runners = RUNNERS.map((l, i) => { const c = mk('run' + i, l); addBib(c, [12, 33, 5, 21, 9, 64][i]); c.root.rotation.order = 'YXZ'; return c; });
  S.meggy46 = holdIn(S.ortiz, megaphone(), 'R', [0, -2.2, 0.5], [0, 0, 0]);
  S.letter = holdIn(S.mailman, (() => { const g = new THREE.Group(); box(g, 1.2, 0.8, 0.06, 0xffffff, 0, 0, 0, { r: 0.02 }); box(g, 0.3, 0.3, 0.08, 0xe0453a, 0.38, 0.18, 0.01, { r: 0.02 }); return g; })(), 'R', [0, -2.15, 0.45], [0.2, 0, 0]);
  S.mailBag = new THREE.Group(); S.mailman.torso.add(S.mailBag); S.mailBag.position.set(0.95, 0.6, 0.2);
  box(S.mailBag, 0.5, 1.3, 1.4, 0x8a5a3a, 0, 0, 0, { r: 0.12 });
  S.bag = appleBag(); scene.add(S.bag); S.bag.visible = false;
  S.leeBag = holdIn(S.lee, appleBag(), 'L', [0, -2.4, 0.4], [0, 0, 0]); S.leeBag.scale.setScalar(0.8);

  // the balloon and its string (a line from its knot down to whoever holds it)
  S.balloon = redBalloon(); scene.add(S.balloon); S.balloon.visible = false;
  S.bString = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1, 4), mat(0xffffff)); scene.add(S.bString); S.bString.visible = false;
  const up = new THREE.Vector3(0, 1, 0), dv = new THREE.Vector3(), qq = new THREE.Quaternion();
  S.balloonAt = (b, hand) => {   // b: balloon centre; hand: where the string ends (or null for a free string hanging down)
    S.balloon.visible = true; S.balloon.position.set(...b);
    const k = [b[0], b[1] - 1.3, b[2]], e = hand || [b[0] + 0.2, b[1] - 4.2, b[2]];
    dv.set(e[0] - k[0], e[1] - k[1], e[2] - k[2]); const L = dv.length();
    S.bString.visible = true; S.bString.scale.set(1, L, 1); S.bString.position.set((k[0] + e[0]) / 2, (k[1] + e[1]) / 2, (k[2] + e[2]) / 2);
    qq.setFromUnitVectors(up, dv.normalize()); S.bString.quaternion.copy(qq);
  };
  // the apples: twelve, spilled across the road (pos per apple set by the shot)
  S.apples = Array.from({ length: 12 }, () => { const a = new THREE.Mesh(geo('apple', () => new THREE.SphereGeometry(0.32, 12, 10)), mat(0xd9303d, { roughness: 0.35 })); a.castShadow = true;
    const st = box(a, 0.05, 0.22, 0.05, 0x5a3a24, 0, 0.36, 0, { r: 0.01 }); void st; a.visible = false; scene.add(a); return a; });

  // the bus
  S.bus = bus(scene, S);
  S.busAt = (x, T = 0) => { S.bus.visible = true; S.bus.position.set(x, Math.sin(T * 9) * 0.03, BUS_Z); S.bus.rotation.set(0, Math.PI, 0); S.busWheels.forEach((w) => { w.rotation.y = x / 1.6; });
    S.driver.root.visible = true; S.driver.at(x - 10.6, 2.2, BUS_Z - 1.4, -Math.PI / 2); S.driver.pose({ sit: true, armL: [-1.2, 0, 0.1], armR: [-1.2, 0, -0.1] }); };

  // ---------- the race course ----------
  // the start line and the finish arch
  const paint = mat(0xffffff, { roughness: 0.7 });
  box(scene, 1.0, 0.06, 14, 0, START_X, 0.08, 0, { r: 0.01, material: paint, cast: false });
  const chk = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 14), new THREE.MeshStandardMaterial({ map: canvasTex(64, 256, (g) => { for (let y = 0; y < 256; y += 32) for (let x = 0; x < 64; x += 32) { g.fillStyle = ((x + y) / 32) % 2 ? '#ffffff' : '#1c1a24'; g.fillRect(x, y, 32, 32); } }), roughness: 0.8 }));
  chk.rotation.x = -Math.PI / 2; chk.position.set(FINISH_X, 0.09, 0); chk.receiveShadow = true; scene.add(chk);
  S.arch = new THREE.Group(); scene.add(S.arch); S.arch.position.set(FINISH_X, 0, 0);
  for (const s of [-1, 1]) { box(S.arch, 1.2, 15, 1.2, 0xe0453a, 0, 7.5, s * 8.6, { r: 0.1 }); box(S.arch, 2.2, 0.6, 2.2, 0xffffff, 0, 0.3, s * 8.6, { r: 0.08 }); }
  const fb = new THREE.Mesh(new THREE.BoxGeometry(0.4, 3.2, 18.4), [mat(0xe0453a), new THREE.MeshStandardMaterial({ map: finishTex(), roughness: 0.6 }), mat(0xe0453a), mat(0xe0453a), mat(0xe0453a), mat(0xe0453a)]);
  fb.position.set(0, 14.2, 0); fb.rotation.y = Math.PI; fb.castShadow = true; S.arch.add(fb);   // the FINISH face looks east, at the runners
  K.bunting(scene, [FINISH_X, 12.5, -8.6], [FINISH_X + 30, 9.5, -9.5]); K.bunting(scene, [FINISH_X, 12.5, 8.6], [FINISH_X + 30, 9.5, 9.5]);
  K.bunting(scene, [START_X, 9.5, -9.5], [START_X - 36, 9.5, -9.5]); K.bunting(scene, [START_X, 9.5, 9.5], [START_X - 36, 9.5, 9.5]);
  // the finish tape (two halves that swing apart when it breaks)
  S.tape = [-1, 1].map((s) => { const g = new THREE.Group(); g.position.set(FINISH_X, 3.4, s * 8.3); S.arch.parent.add(g); const t = box(g, 0.12, 0.35, 8.3, 0xff3b5c, 0, 0, -s * 4.15, { r: 0.02 }); void t; return g; });
  S.tapeBreak = (k) => { S.tape.forEach((g, i) => { const s = i ? 1 : -1; g.rotation.set(0, 0, 0); g.rotation.y = s * k * 1.25; g.rotation.x = -k * 0.4 * s; }); };
  // a TOWN DASH banner over the stage, and one at the start
  S.banDash = K.signBoard(scene, 'THE TOWN DASH', STAGE[0], 2.4 + 13.6, STAGE[1] - 5 - 5 + 1.14, 22 * 0.74, 3.6, { bg: '#ffd34d', fg: '#c0303a', border: '#ffffff' });
  { const g = new THREE.Group(); scene.add(g); g.position.set(START_X + 1.5, 0, 0);
    for (const s of [-1, 1]) box(g, 0.9, 12, 0.9, 0x2f8fd6, 0, 6, s * 8.6, { r: 0.08 });
    const sb = new THREE.Mesh(new THREE.BoxGeometry(0.4, 2.6, 18.2), [mat(0x2f8fd6), new THREE.MeshStandardMaterial({ map: finishTex('START'), roughness: 0.6 }), mat(0x2f8fd6), mat(0x2f8fd6), mat(0x2f8fd6), mat(0x2f8fd6)]);
    sb.position.set(0, 11.5, 0); sb.rotation.y = Math.PI; g.add(sb); S.startArch = g; }
  // Mr. Ortiz's starter's box on the south sidewalk
  S.ortizBox = box(scene, 2.6, 1.6, 2.6, 0xffd34d, START_X - 3, 0.8, 9.6, { r: 0.1 });

  // ---------- crowds ----------
  // the finish: both sidewalks, facing the road
  const fin = []; for (let k = 0; k < 22; k++) { const sd = k % 2 ? 1 : -1, x = FINISH_X - 18 + Math.floor(k / 2) * 3.4 + (k % 4 === 1 ? 1.2 : 0); fin.push({ x, z: sd * (10.4 + (k % 3) * 0.7) }); }
  S.finCrowd = new Crowd(scene, fin, { seed: 23, faces: ['happy', 'smile', 'grin', 'laugh', 'proud', 'gasp', 'shock', 'determined'] });
  // the start: the other runners in a pack behind the line, and the sidewalk folks
  const st = []; for (let k = 0; k < 14; k++) st.push({ x: START_X + 3 + Math.floor(k / 4) * 2.4 + (k % 2) * 0.8, z: -5.4 + (k % 4) * 3.5 });
  S.pack = new Crowd(scene, st, { seed: 37, faces: ['determined', 'happy', 'grin', 'smirk', 'proud'] });
  S.crowds.push(S.finCrowd, S.pack);

  // ---------- effects ----------
  // speed streaks: thin white bars that trail behind a runner
  const smat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.7, depthWrite: false });
  S.streakM = Array.from({ length: 14 }, () => { const m = new THREE.Mesh(geo('streak', () => new THREE.BoxGeometry(1, 0.07, 0.07)), smat.clone()); m.visible = false; scene.add(m); return m; });
  const sr = rng(77), sbase = S.streakM.map(() => [sr(), sr(), sr(), sr()]);
  // p: the runner's middle; dir: +1 if the streaks trail toward +x; k: 0..1 strength; T: time
  S.streaks = (p, dir, k, T, len = 6, spread = 1.6) => {
    S.streakM.forEach((m, i) => {
      const [a, b, c, d] = sbase[i]; const on = k > 0.02 && i < Math.round(4 + k * 10);
      m.visible = on; if (!on) return;
      const f = (a + T * (1.6 + d)) % 1, L = len * (0.5 + c) * k;
      m.scale.set(L, 1, 1);
      m.position.set(p[0] + dir * (1.2 + f * len * 1.4 + L / 2), p[1] + (b - 0.5) * spread * 2.2, p[2] + (c - 0.5) * spread * 1.6);
      m.material.opacity = 0.75 * k * Math.sin(Math.PI * f);
    });
  };
  // the whoosh: a ring that shoots out round my feet, and a flash of sparkles
  S.ring = new THREE.Mesh(new THREE.RingGeometry(0.8, 1.15, 40), new THREE.MeshBasicMaterial({ color: 0xfff3a0, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending }));
  S.ring.rotation.x = -Math.PI / 2; S.ring.visible = false; scene.add(S.ring);
  S.ring2 = S.ring.clone(); S.ring2.material = S.ring.material.clone(); scene.add(S.ring2);
  S.whoosh = (x, z, t, big = 1) => {   // t: seconds since the good deed
    [S.ring, S.ring2].forEach((r, i) => { const u = clamp((t - i * 0.12) / (0.55 * big)); r.visible = t >= 0 && u < 1; if (!r.visible) return;
      r.position.set(x, 0.2 + i * 0.05, z); r.scale.setScalar(1 + u * 7 * big); r.material.opacity = 0.9 * (1 - u); });
    if (t >= 0 && t < 0.6) S.burst([x, 1.6, z], 6 * big * (0.6 + t), 1 - t / 0.6, t * 3);
  };
  // my sneakers glow, brighter with every good deed
  const gmS = new THREE.SpriteMaterial({ map: glowSprite(), color: 0xfff0a0, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
  S.shoeGlow = [S.me.hipL, S.me.hipR].map((h) => { const s = new THREE.Sprite(gmS); s.position.set(0, -1.8, 0.1); s.scale.set(2.2, 1.6, 1); h.add(s); return s; });
  S.glowShoes = (k) => { gmS.opacity = clamp(k) * 0.95; S.shoeGlow.forEach((s) => s.scale.set(1.6 + k * 1.6, 1.2 + k * 1.0, 1)); };
  // a dust puff where the pack took off
  S.dust = Array.from({ length: 10 }, () => { const m = new THREE.Mesh(geo('dust', () => new THREE.IcosahedronGeometry(1, 1)), new THREE.MeshStandardMaterial({ color: 0xe8dcc8, roughness: 1, transparent: true, opacity: 0.8, flatShading: true })); m.visible = false; scene.add(m); return m; });
  const dr = rng(88), dbase = S.dust.map(() => [dr(), dr(), dr()]);
  S.dustAt = (x, z, t, s = 1) => { S.dust.forEach((m, i) => { const [a, b, c] = dbase[i], u = clamp(t / 2.2); m.visible = t > 0 && u < 1; if (!m.visible) return;
    m.position.set(x + ((a - 0.5) * 8 + u * 3) * s, (0.8 + b * 2 + u * 1.5) * s, z + (c - 0.5) * 10 * s); m.scale.setScalar((1.2 + u * 2.4 + b) * s); m.material.opacity = 0.8 * (1 - u); }); };

  // two bell ropes (from the ends of the bell's yoke to the bell ringers' hands)
  S.ropes = [0, 1].map(() => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 1, 6), mat(0xd8b070, { roughness: 0.9 })); m.visible = false; m.castShadow = true; scene.add(m); return m; });
  S.rope = (i, a, b) => { const m = S.ropes[i]; dv.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); const L = dv.length(); m.visible = true; m.scale.set(1, L, 1);
    m.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); qq.setFromUnitVectors(up, dv.normalize()); m.quaternion.copy(qq); };

  // ---------- reset ----------
  const base = S.reset;
  S.reset = () => {
    base();
    S.banNow.visible = false; S.banFair.visible = false; S.banDash.visible = true;
    S.donutHome(); S.bus.visible = false; S.balloon.visible = false; S.bString.visible = false; S.bag.visible = false;
    S.apples.forEach((a) => { a.visible = false; });
    S.leeBag.visible = false; S.letter.visible = false; S.meggy46.visible = false; S.mailBag.visible = true;
    S.lace.loose.visible = true; S.lace.bow.visible = false;
    S.streakM.forEach((m) => { m.visible = false; }); S.ring.visible = false; S.ring2.visible = false; S.glowShoes(0);
    S.dust.forEach((m) => { m.visible = false; });
    S.tapeBreak(0); S.tape.forEach((g) => { g.visible = true; });
    for (const m of S.posters) m.visible = false;
    if (S.board) S.board.visible = false;
    S.ropes.forEach((m) => { m.visible = false; }); S.bibs(false);
    S.shelly.root.visible = false;
  };
  S.reset();
  return S;
}
