// Shot list for "Town Legends #1: The Umbrella Man": a storyteller's mystery in a rainy old town, warm and filmic
// (sepia-tinted grade, film grain, vignette), with paper inserts (the newspaper, the notebook), a TV frame for the
// weather studio, and an end card.
import * as THREE from 'three';
import { lerp, lerpV, ease, easeOut, easeIn, smooth, clamp, noise1, rng } from '/src/lib.js';
import { makeTown, makeShop, makeStudio, BENCHES, BZ, POSTBOX, SHOP, TOWER } from './sets.js';

export const makers = { town: () => makeTown(), shop: () => makeShop(), studio: () => makeStudio() };
export const captionStyle = { size: 88, weight: 900, stroke: 0.16, shadow: 0.55, y: 0.73, color: '#ffffff', voiceColor: '#ffd780', voiceScale: 1.15 };
export const style = { roblox: true };

const EXTRA = [];
let END = 0, D_ = 0;

export function buildShots(TL) {
  const line = (id) => TL.lines.find((l) => l.id === id);
  const ls = (id) => line(id).s, le = (id) => line(id).e, w = (id, i) => line(id).words[i].s;
  const D = TL.duration; D_ = D;
  const shots = [];
  const add = (start, set, fx, run, x2 = null) => { EXTRA[shots.length] = x2; shots.push({ start, set, fx, run }); };
  const cam = (C, T, u, a, b, la, lb, fov = 42, shake = 0.02, e = ease) => {
    const k = e(clamp(u)); const p = lerpV(a, b ?? a, k), l = lerpV(la, lb ?? la, k);
    C.position.set(p[0] + noise1(T * 0.9, 1) * shake, p[1] + noise1(T * 0.8, 2) * shake, p[2] + noise1(T * 0.7, 3) * shake);
    C.up.set(0, 1, 0); C.lookAt(l[0] + noise1(T * 0.6, 4) * shake * 0.6, l[1] + noise1(T * 0.5, 5) * shake * 0.6, l[2]);
    C.fov = fov; C.near = 0.1; C.far = 5000; C.updateProjectionMatrix();
  };
  const face = (from, to) => Math.atan2(to[0] - from[0], to[1] - from[1]);
  const headOf = (c) => { c.root.updateMatrixWorld(true); const m = new THREE.Vector3(); c.head.getWorldPosition(m); m.y += 0.62 * c.root.scale.y; return m; };
  const handOf = (c, right = true) => { c.root.updateMatrixWorld(true); const v = new THREE.Vector3(0, -1.85, 0.1); (right ? c.shR : c.shL).localToWorld(v); return v; };
  // the look: warm, a little faded, vignetted
  const DAY = { exposure: 1.08, bloom: [0.3, 0.5, 0.86], vignette: 0.5, sat: 0.84, sepia: 0.12 };
  const NIGHT = { exposure: 1.1, bloom: [0.35, 0.4, 0.9], vignette: 0.55, sat: 0.85, sepia: 0.08 };
  const MORN = { exposure: 1.0, bloom: [0.35, 0.5, 0.84], vignette: 0.42, sat: 0.95, sepia: 0.08 };
  const STUDIO = { exposure: 1.0, bloom: [0.4, 0.5, 0.8], vignette: 0.35, sat: 0.95, sepia: 0.06 };
  const lightning = (S, fx, T, times) => {
    let k = 0;
    for (const t0 of times) { const d = T - t0; if (d >= 0 && d < 0.45) k = Math.max(k, (d < 0.06 ? 1 : d < 0.12 ? 0.3 : d < 0.18 ? 0.85 : 0) * (1 - d / 0.45)); }
    S.bolt.intensity = k * 5; fx.flash = Math.max(fx.flash || 0, k * 0.5);
  };
  const town = (S, T, m, c, heavy = 1) => { S.reset(m); S.sunAt(c[0], c[2], 0.6); S.rain(c, T, [36, 24, 36], m !== 'morning', heavy); };

  // ----- the cart's run down the street (night): x of the cart centre over time; the man walks behind it -----
  const tCart0 = w('n08', 5) - 0.1, tCart1 = ls('n09') + 0.2;
  const cartX = (T) => lerp(-42, -8, easeOut(clamp((T - tCart0) / (tCart1 - tCart0))));
  const MAN = (T) => cartX(T) - 6.3;
  const putCart = (S, T, moving = true) => {
    const x = cartX(T); S.cart.visible = true; S.cart.position.set(x, 0, 0.4); S.cart.rotation.set(0, 0, 0);
    for (const wh of S.cart.userData.wheels) wh.rotation.z = -x / 1.45;
    S.put(S.weather, x - 6.3, 0.4, Math.PI / 2, moving && T < tCart1 ? { walk: T * 6, walkAmp: 0.4, lean: 0.25, armL: [-1.3, 0, 0.1], armR: [-1.3, 0, -0.1] } : { lean: 0.1, armL: [-1.2, 0, 0.1], armR: [-1.2, 0, -0.1] }, 'tired');
    return x;
  };
  const XS = -8;   // where the cart stops (centre x)
  const MANX = XS - 6.3;
  const BR = [-1.6, -1.0];   // where Bramble lands and confronts him
  const MAN2 = [-6.0, 2.4];  // where the man steps out beside the cart (from "sighed" on)
  const HIDE = [POSTBOX[0] + 0.3, POSTBOX[1] - 1.3];
  const manAt2 = (S, pose, fc) => { S.put(S.weather, MAN2[0], MAN2[1], face(MAN2, BR), pose, fc); };

  // ===== THE LEGEND =====
  // 1. "Every time it rained in this town, somebody left a red umbrella on every single bench": crane along the rainy street
  add(0, 'town', DAY, (T, t, u, S, C, fx) => {
    town(S, T, 'rain', [-14, 0, -2]);
    S.put(S.lady, lerp(-30, -18, t / 5), 2.6, Math.PI / 2, { walk: T * 6.5, walkAmp: 0.45, armL: [-0.3, 0, 0.2], armR: [-0.3, 0, -0.2] }, 'worried');
    cam(C, T, u, [-38, 10, 15], [-16, 6.5, 11], [-26, 4, -8], [-8, 3.2, -8], 44, 0.03);
  }, { chip: true });
  // 2. "...on every single bench": a bench, its red umbrella, the rain
  add(w('n01', 13) - 0.1, 'town', DAY, (T, t, u, S, C) => {
    town(S, T, 'rain', [10, 0, BZ + 4]);
    cam(C, T, u, [14.5, 3.4, BZ + 7.5], [13.2, 3.3, BZ + 6.0], [10.2, 2.6, BZ], null, 40, 0.012);
  });
  // 3. "Nobody ever saw who.": low along the empty street, the umbrellas receding
  add(ls('n02') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    town(S, T, 'rain', [-30, 0, -4]);
    cam(C, T, u, [-48, 2.0, -2.4], [-45, 2.2, -2.6], [-10, 3.4, -7.2], null, 38, 0.015);
  });
  // 4. "The newspaper called him the Umbrella Phantom": the paper (2D insert over the street)
  add(ls('n03') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    town(S, T, 'rain', [0, 0, 0]);
    cam(C, T, u, [0, 6, 14], null, [0, 5, -8], null, 42, 0.01);
  }, { paper: { t0: ls('n03') - 0.1, hit: w('n03', 5) } });
  // 5. "People stopped buying umbrellas.": townsfolk hurry past Bramble's shop in the rain
  add(ls('n04') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    town(S, T, 'rain', [0, 0, 0]);
    S.put(S.gent, lerp(-9, 1, t / 2.4), 1.4, Math.PI / 2, { walk: T * 7.5, walkAmp: 0.5, lean: 0.12, armL: [-0.4, 0, 0.2], armR: [-0.4, 0, -0.2] }, 'annoyed');
    S.put(S.lady, lerp(-14, -4, t / 2.4), 2.6, Math.PI / 2, { walk: T * 7, walkAmp: 0.5, lean: 0.1 }, 'worried');
    S.put(S.boy, lerp(-12, -1, t / 2.4), -1.6, Math.PI / 2, { walk: T * 9, walkAmp: 0.6 }, 'smile');
    cam(C, T, u, [1.5, 5.5, 15], [0.5, 5.8, 13], [0, 6, -9], null, 44, 0.015);
  });
  // 6. "Why would you? You just walked to the nearest bench.": she walks to a bench, takes its umbrella, opens it, happy
  const B = BENCHES[2], tGrab = w('n04', 12);
  add(w('n04', 4) - 0.1, 'town', DAY, (T, t, u, S, C) => {
    town(S, T, 'rain', [B, 0, BZ + 4]);
    const arrive = smooth(0, 1.4, t);
    const lx = lerp(B - 6, B + 0.2, arrive);
    const grab = smooth(tGrab - 0.15, tGrab + 0.35, T);
    S.put(S.lady, lx, BZ + 2.4, lerp(Math.PI / 2, Math.PI * 0.9, arrive), arrive < 1 ? { walk: T * 7, walkAmp: 0.5 * (1 - arrive) + 0.05 } : { armR: [-1.3 - 0.3 * grab, 0, -0.1], lean: 0.2 * (1 - grab) }, grab > 0.6 ? 'happy' : 'worried');
    if (grab > 0) {
      S.benchUmb[2].visible = false; S.carry.visible = true;
      const h = handOf(S.lady), b0 = new THREE.Vector3(B + 0.6, 1.8, BZ - 0.1);
      S.carry.position.lerpVectors(b0, h.clone().add(new THREE.Vector3(0, -0.4, 0)), grab);
      S.carry.rotation.set(lerp(-0.55, 0.05, grab), 0.3, lerp(0.12, 0, grab));
    }
    cam(C, T, u, [B + 6.0, 5.4, BZ + 13], [B + 5.0, 5.2, BZ + 11.6], [B, 3.6, BZ + 1.2], null, 42, 0.015);
  });
  // 7. "Mr. Bramble, who ran the umbrella shop,": push in on BRAMBLE'S UMBRELLAS; he stands in the doorway
  add(ls('n05') - 0.1, 'town', DAY, (T, t, u, S, C) => {
    town(S, T, 'rain', [0, 0, -4]);
    S.put(S.bramble, 4.8, -8.9, 0, { armL: [-1.25, 0, 0.95], armR: [-1.25, 0, -0.95] }, 'serious');
    cam(C, T, u, [-3, 6.5, 17], [-1.5, 7.5, 11.5], [0.5, 9.5, -10], [1.5, 8.5, -10], 44, 0.015);
  });
  // 8. "...did not think this was funny.": close on him, arms crossed, scowling
  add(w('n05', 7) - 0.1, 'town', DAY, (T, t, u, S, C) => {
    town(S, T, 'rain', [4.8, 0, -4]);
    S.put(S.bramble, 4.8, -8.9, 0, { armL: [-1.25, 0, 0.95], armR: [-1.25, 0, -0.95], head: [0, Math.sin(T * 1.5) * 0.08, 0] }, 'annoyed');
    const m = headOf(S.bramble);
    cam(C, T, u, [m.x + 2.2, m.y + 0.3, m.z + 8.6], [m.x + 1.7, m.y + 0.25, m.z + 7.6], [m.x, m.y - 0.4, m.z], null, 40, 0.01);
  });
  // 9. "He hadn't sold a single umbrella...": inside, at the empty counter, chin in hand
  add(ls('n06') - 0.1, 'shop', { ...DAY, vignette: 0.6 }, (T, t, u, S, C) => {
    S.reset();
    S.put(S.bramble, 1.8, -6.6, 0, { armR: [-2.1, 0, 0.35], armL: [-1.3, 0, 0.3], lean: 0.18, head: [0.1, 0, -0.12] }, 'tired');
    cam(C, T, u, [-1.5, 6.6, 14], [-0.5, 6.2, 11.5], [2.2, 5.2, -5], null, 42, 0.012);
  });
  // 10. "...in six months.": the chalkboard, SOLD THIS YEAR: 0, and the till with its cobweb
  add(w('n06', 4) - 0.1, 'shop', { ...DAY, vignette: 0.6 }, (T, t, u, S, C) => {
    S.reset();
    cam(C, T, u, [8.0, 8.0, 9.0], [8.6, 8.4, 7.4], [8.4, 7.6, -9.6], null, 40, 0.008);
  });
  // 11. "So one stormy night": the street at night, lightning, the clock tower
  const tBolt1 = w('n07', 2);
  add(ls('n07') - 0.1, 'town', NIGHT, (T, t, u, S, C, fx) => {
    town(S, T, 'storm', [-6, 0, -4]);
    lightning(S, fx, T, [tBolt1, tBolt1 + 0.9]);
    cam(C, T, u, [-26, 7, 16], [-20, 6.5, 13], [-6, 9, -12], [-4, 8, -12], 46, 0.02);
  });
  // 12. "...he hid behind the post box and waited.": peeking from behind the red post box
  add(w('n07', 4) - 0.1, 'town', NIGHT, (T, t, u, S, C) => {
    town(S, T, 'storm', [POSTBOX[0], 0, POSTBOX[1] + 4]);
    const peek = smooth(0.2, 0.9, t);
    S.put(S.bramble, HIDE[0], HIDE[1], -0.45, { lean: 0.12, head: [0, -0.35 + 0.5 * Math.sin(T * 0.9) * 0.4, 0], armL: [-1.6, 0, 0.3], armR: [-1.6, 0, -0.3] }, t > 2.2 ? 'tired' : 'serious', lerp(-0.6, -0.15, peek));
    cam(C, T, u, [POSTBOX[0] - 1.8, 4.6, POSTBOX[1] + 8.4], [POSTBOX[0] - 1.5, 4.55, POSTBOX[1] + 7.2], [POSTBOX[0] + 0.3, 4.3, POSTBOX[1] - 0.6], null, 40, 0.012);
  });
  // 13. "At three in the morning": the clock tower at 3:00, a flash
  add(ls('n08') - 0.1, 'town', NIGHT, (T, t, u, S, C, fx) => {
    town(S, T, 'storm', [TOWER[0], 30, TOWER[1] + 14]);
    lightning(S, fx, T, [ls('n08') + 0.5]);
    cam(C, T, u, [TOWER[0] + 3, 33, TOWER[1] + 30], [TOWER[0] + 2, 35, TOWER[1] + 24], [TOWER[0], 38, TOWER[1]], null, 32, 0.01);
  });
  // 14. "...a man in a long grey coat came down the street...": low in the street, the man and his cart in the lamp light
  add(w('n08', 5) - 0.1, 'town', NIGHT, (T, t, u, S, C, fx) => {
    town(S, T, 'storm', [-14, 0, 0]);
    putCart(S, T);
    lightning(S, fx, T, [w('n08', 10)]);
    const cx = cartX(T);
    cam(C, T, u, [cx + 6.5, 5.4, 11.5], [cx + 5.5, 5.0, 10.5], [cx - 3.6, 3.8, 0.4], null, 42, 0.015);
  });
  // 15. "...pushing a cart full of red umbrellas.": tracking beside the cart
  add(w('n08', 16) - 0.1, 'town', NIGHT, (T, t, u, S, C) => {
    const x = cartX(T);
    town(S, T, 'storm', [x, 0, 0]);
    putCart(S, T);
    cam(C, T, u, [x + 4.6, 6.6, 8.8], [x + 3.6, 6.2, 8.0], [x - 1.8, 3.6, 0.4], null, 40, 0.012);
  });
  // 16. "Mr. Bramble jumped out!": he leaps from behind the post box, lightning
  const tJump = w('n09', 2);
  add(ls('n09') - 0.1, 'town', NIGHT, (T, t, u, S, C, fx) => {
    town(S, T, 'storm', [0, 0, -2]);
    putCart(S, T, true);
    const j = clamp((T - tJump) / 0.55);
    const bx = lerp(HIDE[0], BR[0], easeOut(j)), bz = lerp(HIDE[1], BR[1], easeOut(j));
    S.put(S.bramble, bx, bz, lerp(-0.45, face(BR, [MANX, 0.4]), j), j > 0 && j < 1 ? { armL: [-2.6, 0, 0.5], armR: [-2.6, 0, -0.5], legL: [-0.6, 0, 0], legR: [0.4, 0, 0] } : { armL: [-0.5, 0, 0.4], armR: [-0.5, 0, -0.4] },
      j > 0 ? 'yell' : 'serious', Math.sin(Math.PI * j) * 1.4);
    lightning(S, fx, T, [tJump + 0.05]);
    cam(C, T, u, [7.0, 5.0, 9.6], [6.2, 4.9, 8.8], [-3.6, 3.6, -3.0], null, 44, 0.02);
  });
  // 17. "Who are you?!": close on Bramble, pointing, furious
  add(ls('b1') - 0.1, 'town', NIGHT, (T, t, u, S, C) => {
    town(S, T, 'storm', [BR[0], 0, BR[1]]);
    putCart(S, T, false);
    S.put(S.bramble, BR[0], BR[1], face(BR, [MANX, 0.4]) + 0.25, { armR: [-1.55, 0, -0.1], lean: 0.12 }, 'yell');
    const m = headOf(S.bramble);
    cam(C, T, u, [-5.0, 5.1, 5.6], [-4.4, 5.0, 4.9], [m.x, m.y - 0.4, m.z], null, 40, 0.015);
  });
  // 18. "The man sighed and took off his hat.": he lifts the hat off
  const tHat = w('n10', 4);
  add(ls('n10') - 0.1, 'town', NIGHT, (T, t, u, S, C) => {
    town(S, T, 'storm', [MANX, 0, 0]);
    putCart(S, T, false);
    const a = smooth(tHat - 0.2, tHat + 0.3, T), b = smooth(tHat + 0.3, tHat + 0.9, T);
    manAt2(S, { armR: [lerp(-0.1, -2.9, a) * (1 - b) + -1.1 * b, 0, -0.25], head: [0.12 * (1 - a), 0, 0] }, T < tHat ? 'tired' : 'sadTalk');
    if (b > 0.01) { S.fedora.visible = false; S.hatInHand.visible = true; }
    else S.fedora.position.y = 1.2 + a * 0.5;
    const m = headOf(S.weather);
    cam(C, T, u, [m.x + 6.2, m.y + 0.4, m.z + 1.6], [m.x + 5.2, m.y + 0.3, m.z + 1.2], [m.x, m.y - 0.8, m.z], null, 40, 0.012);
  });
  // 19. "It was the weatherman.": his face, a sheepish smile
  add(ls('n11') - 0.1, 'town', NIGHT, (T, t, u, S, C) => {
    town(S, T, 'storm', [MANX, 0, 0]);
    putCart(S, T, false);
    manAt2(S, { armR: [-1.1, 0, -0.25] }, 'nervousGrin');
    S.fedora.visible = false; S.hatInHand.visible = true;
    const m = headOf(S.weather);
    cam(C, T, u, [m.x + 5.8, m.y + 0.2, m.z + 1.3], [m.x + 5.0, m.y + 0.15, m.z + 1.1], [m.x, m.y - 0.15, m.z], null, 38, 0.008);
  });
  // 20. "For thirty years, every time he said sunny...": on TV, beaming at the big sun
  add(w('n11', 3) - 0.05, 'studio', STUDIO, (T, t, u, S, C) => {
    S.reset(false);
    S.put(S.weather, -4.2, -3, 0.35, { armR: [-0.3, 0, -1.35 + Math.sin(T * 3) * 0.05], armL: [0, 0, 0.08] }, w('n12', 7) < T ? 'hugeGrin' : 'smile');
    cam(C, T, u, [0.3, 5.5, 28], [0.3, 5.5, 26], [0.3, 5.6, -6], null, 40, 0.01);
  }, { tv: true });
  // 21. "...and it rained,": a downpour on the town; everyone drenched, looking up
  add(w('n12', 8) - 0.1, 'town', DAY, (T, t, u, S, C) => {
    town(S, T, 'rain', [-18, 0, 0], 1);
    S.put(S.gent, -20, 1.4, 0.4, { head: [-0.5, 0, 0], armL: [-0.2, 0, 0.5], armR: [-0.2, 0, -0.5] }, 'annoyed');
    S.put(S.lady, -16.5, 2.6, -0.3, { head: [-0.45, 0, 0], armL: [-2.6, 0, 0.4], armR: [-2.6, 0, -0.4] }, 'shock');
    S.put(S.boy, -18.2, 3.6, 0.1, { head: [-0.4, 0, 0] }, 'gasp');
    cam(C, T, u, [-17.5, 5.6, 13.5], [-17.8, 5.2, 12.0], [-18, 4.2, 1.5], null, 40, 0.02);
  });
  // 22. "...he bought one umbrella for every person he got wet.": night, the Phantom himself sets an umbrella on a bench
  const B2 = BENCHES[1];
  add(w('n12', 11) - 0.1, 'town', NIGHT, (T, t, u, S, C) => {
    town(S, T, 'storm', [B2, 0, BZ + 4]);
    const put = smooth(0.4, 1.6, t);
    S.put(S.weather, B2 - 0.9, BZ + 2.6, Math.PI * 0.82, { armR: [-1.4 + put * 0.5, 0, -0.1], armL: [-1.4 + put * 0.5, 0, 0.1], lean: 0.3 * put }, 'smile');
    S.benchUmb[1].visible = put >= 1;
    if (put < 1) {
      S.carry.visible = true;
      const h = handOf(S.weather), b0 = new THREE.Vector3(B2 + 0.6, 1.8, BZ - 0.1);
      S.carry.position.lerpVectors(h.clone().add(new THREE.Vector3(0, -0.4, 0)), b0, put);
      S.carry.rotation.set(lerp(0, -0.55, put), 0.3, lerp(0, 0.12, put));
    }
    cam(C, T, u, [B2 + 10.0, 5.2, BZ + 3.6], [B2 + 9.0, 5.0, BZ + 3.3], [B2 - 0.2, 3.0, BZ + 0.8], null, 42, 0.012);
  });
  // 23. "That's twelve thousand umbrellas.": his notebook (2D insert)
  add(ls('w1') - 0.1, 'town', NIGHT, (T, t, u, S, C) => {
    town(S, T, 'storm', [0, 0, 0]);
    cam(C, T, u, [0, 6, 14], null, [0, 5, -8], null, 42, 0.01);
  }, { notebook: { t0: ls('w1') - 0.1, hit: w('w1', 1) } });
  // 24. "I'm wrong a lot.": a sheepish shrug; Bramble's jaw drops
  add(w('w1', 4) - 0.1, 'town', NIGHT, (T, t, u, S, C) => {
    town(S, T, 'storm', [-3, 0, 0]);
    putCart(S, T, false);
    const sh = smooth(0.1, 0.5, t);
    manAt2(S, { armL: [-0.5 * sh, 0, 0.9 * sh], armR: [-0.5 * sh, 0, -0.9 * sh], head: [0, 0, 0.15 * sh] }, 'nervousGrin');
    S.fedora.visible = false; S.hatInHand.visible = true;
    S.put(S.bramble, BR[0], BR[1], face(BR, MAN2), {}, 'shock');
    cam(C, T, u, [3.7, 6.0, -2.3], [3.1, 5.9, -1.9], [-6.0, 4.0, 2.4], null, 40, 0.012);
  });
  // 25. "Mr. Bramble looked at the cart.": over his shoulder, the cart heaped with red umbrellas
  add(ls('n13') - 0.1, 'town', NIGHT, (T, t, u, S, C) => {
    town(S, T, 'storm', [0, 0, 0]);
    putCart(S, T, false); S.weather.root.visible = false;
    manAt2(S, { armR: [-1.1, 0, -0.25] }, 'nervousGrin'); S.fedora.visible = false; S.hatInHand.visible = true;
    S.put(S.bramble, BR[0], BR[1], face(BR, [XS, 0.4]), {}, 'serious');
    cam(C, T, u, [-9.5, 5.4, -2.8], [-8.8, 5.3, -2.6], [-1.6, 4.4, -1.0], null, 40, 0.01);
  });
  // 26. "Then at his empty shop.": he turns to his dark shop... and has an idea
  const tIdea = w('n13', 10);
  add(w('n13', 6) - 0.1, 'town', NIGHT, (T, t, u, S, C) => {
    town(S, T, 'storm', [BR[0], 0, BR[1]]);
    putCart(S, T, false);
    let ry0 = face(BR, [XS, 0.4]), ry1 = face(BR, [SHOP[0], SHOP[1]]);
    if (ry1 - ry0 > Math.PI) ry1 -= Math.PI * 2;
    const k = smooth(0.1, 0.9, t);
    S.put(S.bramble, BR[0], BR[1], lerp(ry0, ry1, k), {}, T > tIdea ? 'grin' : 'serious');
    const m = headOf(S.bramble);
    cam(C, T, u, [-0.6, 5.0, -8.6], [-0.8, 4.95, -7.8], [m.x, m.y - 0.3, m.z], null, 40, 0.01);
  }, { bulb: tIdea });

  // ===== THE NEXT MORNING =====
  // 27. "The next morning, the shop had a new sign.": sunshine; a queue at the door; up to the new sign
  add(ls('n14') - 0.1, 'town', MORN, (T, t, u, S, C) => {
    town(S, T, 'morning', [0, 0, -4]);
    S.put(S.bramble, 4.8, -8.2, 0, { armR: [-2.8, 0, -0.3] }, 'hugeGrin');
    S.put(S.lady, 2.6, -5.0, Math.PI * 0.85, {}, 'happy');
    S.put(S.gent, 1.4, -2.8, Math.PI * 0.85, {}, 'smile');
    S.put(S.boy, 0.6, -0.9, Math.PI * 0.85, { armL: [-2.6, 0, 0.3] }, 'hugeGrin');
    cam(C, T, u, [-2, 4.8, 19], [0, 10.5, 16.5], [1.5, 6, -9], [0, 12.8, -10], 44, 0.012);
  });
  // 28. "And that night, the forecast said:": the weatherman on TV
  add(ls('n15') - 0.1, 'studio', STUDIO, (T, t, u, S, C) => {
    S.reset(true);
    S.put(S.weather, -4.2, -3, 0.35, { armR: [-0.3, 0, -1.3], armL: [0, 0, 0.08] }, 'smile');
    cam(C, T, u, [0.3, 5.5, 28], [0.3, 5.5, 26.5], [0.3, 5.6, -6], null, 40, 0.01);
  }, { tv: true });
  // 29. "Sunny. Bring an umbrella.": he pops open a red umbrella and winks
  const tOpen = w('w2', 1);
  add(ls('w2') - 0.05, 'studio', STUDIO, (T, t, u, S, C) => {
    S.reset(true);
    const o = easeOut(smooth(tOpen - 0.1, tOpen + 0.25, T));
    S.put(S.weather, -4.2, -3, 0.35, { armR: [-2.2, 0, -0.15], armL: [0, 0, 0.08] }, T > tOpen + 0.2 ? 'winkGrin' : 'smile');
    S.umb.visible = true;
    const h = handOf(S.weather); S.umb.position.copy(h).add(new THREE.Vector3(0, -2.0, 0));
    S.umb.userData.canopy.scale.set(lerp(0.16, 1, o), lerp(1.9, 1, o), lerp(0.16, 1, o));
    const m = headOf(S.weather);
    cam(C, T, u, [m.x + 2.4, m.y + 0.9, m.z + 9.5], [m.x + 2.0, m.y + 0.9, m.z + 8.4], [m.x + 0.6, m.y + 0.3, m.z], null, 40, 0.01);
  }, { tv: true });
  END = Math.min(D - 1.2, le('w2') + 0.35);
  // the end card over the sunny street, umbrellas everywhere
  add(END, 'town', MORN, (T, t, u, S, C, fx) => {
    town(S, T, 'morning', [0, 0, -4]);
    S.put(S.bramble, 4.8, -8.2, 0, {}, 'hugeGrin');
    fx.fade = 0.5 * smooth(0, 0.4, t);
    cam(C, T, u, [0, 7, 20], [0, 8, 23], [0, 7, -10], null, 44, 0.01);
  }, { card: true });
  return { shots };
}

// ================= 2D: grain, inserts, TV frame, end card =================
const FONT = (w, px, fam = 'Montserrat') => `${w} ${px}px ${fam}, 'Noto Color Emoji'`;
function fit(ctx, text, px, maxW, wgt = 900, fam = 'Montserrat') { ctx.font = FONT(wgt, px, fam); const tw = ctx.measureText(text).width; if (tw > maxW) { px = Math.floor(px * maxW / tw); ctx.font = FONT(wgt, px, fam); } return px; }
function outlined(ctx, text, x, y, px, color, maxW, fam = 'Montserrat') {
  px = fit(ctx, text, px, maxW, 900, fam);
  ctx.lineJoin = 'round'; ctx.lineWidth = px * 0.18; ctx.strokeStyle = '#000'; ctx.strokeText(text, x, y); ctx.fillStyle = color; ctx.fillText(text, x, y);
}
let grainSeed = 1;
function grain(ctx, W, H, T) {
  const r = rng(Math.floor(T * 30) + 7);
  ctx.save();
  for (let i = 0; i < 1400; i++) { const v = r() < 0.5 ? 0 : 255; ctx.fillStyle = `rgba(${v},${v},${v},${0.05 + r() * 0.06})`; ctx.fillRect(r() * W, r() * H, 1 + r() * 2.2, 1 + r() * 2.2); }
  if (r() < 0.25) { ctx.fillStyle = 'rgba(255,255,255,0.06)'; ctx.fillRect(r() * W, 0, 1.5, H); }   // a scratch
  ctx.restore();
}
function paperBg(ctx, x, y, w, h, color = '#efe4c8') {
  ctx.fillStyle = color; ctx.fillRect(x, y, w, h);
  const r = rng(3);
  for (let i = 0; i < 260; i++) { ctx.fillStyle = `rgba(120,90,40,${0.03 + r() * 0.05})`; ctx.beginPath(); ctx.arc(x + r() * w, y + r() * h, 4 + r() * 26, 0, 7); ctx.fill(); }
  const g = ctx.createRadialGradient(x + w / 2, y + h / 2, w * 0.25, x + w / 2, y + h / 2, w * 0.8); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(90,60,20,0.35)');
  ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
}
function newspaper(ctx, W, H, a, hit) {
  ctx.save();
  ctx.fillStyle = `rgba(20,16,12,${0.65 * clamp(a / 0.2)})`; ctx.fillRect(0, 0, W, H);
  const s = lerp(0.9, 1.0, easeOut(clamp(a / 0.4))), rot = lerp(-0.12, -0.035, easeOut(clamp(a / 0.4)));
  ctx.translate(W / 2, H * 0.44); ctx.rotate(rot); ctx.scale(s, s);
  const pw = W * 0.9, ph = H * 0.62, x = -pw / 2, y = -ph / 2;
  ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 40; paperBg(ctx, x, y, pw, ph); ctx.shadowBlur = 0;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#2a2018';
  fit(ctx, 'THE TOWN GAZETTE', 92, pw * 0.86, 700, '"DejaVu Serif"'); ctx.fillText('THE TOWN GAZETTE', 0, y + 80);
  ctx.fillRect(x + 40, y + 132, pw - 80, 5); ctx.fillRect(x + 40, y + 144, pw - 80, 2);
  ctx.font = FONT(400, 26, '"DejaVu Serif"'); ctx.fillText('RAINY EDITION  ·  ONE PENNY', 0, y + 172);
  const hs = hit !== null && a >= hit ? 1 + 0.15 * (1 - clamp((a - hit) / 0.2)) : 1;
  ctx.save(); ctx.scale(hs, hs);
  fit(ctx, 'THE UMBRELLA', 118, pw * 0.88, 900, '"DejaVu Serif"'); ctx.fillText('THE UMBRELLA', 0, y + 270);
  fit(ctx, 'PHANTOM', 150, pw * 0.88, 900, '"DejaVu Serif"'); ctx.fillText('PHANTOM', 0, y + 400);
  fit(ctx, 'STRIKES AGAIN!', 92, pw * 0.88, 900, '"DejaVu Serif"'); ctx.fillText('STRIKES AGAIN!', 0, y + 510);
  ctx.restore();
  // the picture: a bench, a red umbrella, a question mark
  const bx = x + 50, by = y + 580, bw = pw * 0.5, bh = ph - 640;
  ctx.fillStyle = '#d8cdb0'; ctx.fillRect(bx, by, bw, bh); ctx.strokeStyle = '#2a2018'; ctx.lineWidth = 4; ctx.strokeRect(bx, by, bw, bh);
  ctx.fillStyle = '#5a4a3a'; ctx.fillRect(bx + bw * 0.2, by + bh * 0.68, bw * 0.6, 14); ctx.fillRect(bx + bw * 0.22, by + bh * 0.68, 10, bh * 0.25); ctx.fillRect(bx + bw * 0.76, by + bh * 0.68, 10, bh * 0.25);
  ctx.fillStyle = '#b8241f'; ctx.beginPath(); ctx.moveTo(bx + bw * 0.28, by + bh * 0.5); ctx.quadraticCurveTo(bx + bw * 0.5, by + bh * 0.08, bx + bw * 0.72, by + bh * 0.5); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#2a2018'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(bx + bw * 0.5, by + bh * 0.3); ctx.lineTo(bx + bw * 0.5, by + bh * 0.68); ctx.stroke();
  ctx.fillStyle = '#2a2018'; ctx.font = FONT(900, 90, '"DejaVu Serif"'); ctx.fillText('?', bx + bw * 0.84, by + bh * 0.3);
  // columns of text
  ctx.fillStyle = 'rgba(42,32,24,0.45)';
  for (let c = 0; c < 2; c++) for (let i = 0; i < 14; i++) { const lx = x + 70 + pw * 0.5 + c * 0; if (c) continue; ctx.fillRect(lx, by + 10 + i * ((bh - 20) / 14), pw * 0.36 - (i % 4 === 3 ? 60 : 0), 9); }
  for (let i = 0; i < 6; i++) ctx.fillRect(x + 50, by + bh + 26 + i * 20, pw - 100 - (i === 5 ? 200 : 0), 8);
  ctx.restore();
}
function notebook(ctx, W, H, a, hit) {
  ctx.save();
  ctx.fillStyle = `rgba(20,16,12,${0.7 * clamp(a / 0.2)})`; ctx.fillRect(0, 0, W, H);
  const s = lerp(0.92, 1.0, easeOut(clamp(a / 0.4)));
  ctx.translate(W / 2, H * 0.43); ctx.rotate(0.04); ctx.scale(s, s);
  const pw = W * 0.82, ph = H * 0.56, x = -pw / 2, y = -ph / 2;
  ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 40; paperBg(ctx, x, y, pw, ph, '#f4efe0'); ctx.shadowBlur = 0;
  ctx.strokeStyle = 'rgba(80,120,190,0.45)'; ctx.lineWidth = 3;
  for (let ly = y + 120; ly < y + ph - 20; ly += 56) { ctx.beginPath(); ctx.moveTo(x + 20, ly); ctx.lineTo(x + pw - 20, ly); ctx.stroke(); }
  ctx.strokeStyle = 'rgba(210,80,80,0.6)'; ctx.beginPath(); ctx.moveTo(x + 110, y); ctx.lineTo(x + 110, y + ph); ctx.stroke();
  for (let k = 0; k < 7; k++) { ctx.fillStyle = '#2a2420'; ctx.beginPath(); ctx.arc(x + 50, y + 80 + k * (ph - 160) / 6, 14, 0, 7); ctx.fill(); }
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#3a3a48';
  ctx.font = `italic 700 50px "DejaVu Serif"`; ctx.fillText('People I got wet:', x + 140, y + 92);
  // tally marks
  ctx.strokeStyle = '#3a3a48'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  const nT = Math.floor(clamp(a / 0.9) * 30);
  for (let i = 0; i < nT; i++) {
    const grp = Math.floor(i / 5), j = i % 5, gx = x + 150 + (grp % 3) * 210, gy = y + 175 + Math.floor(grp / 3) * 100;
    ctx.beginPath(); if (j < 4) { ctx.moveTo(gx + j * 32, gy); ctx.lineTo(gx + j * 32 + 4, gy + 70); } else { ctx.moveTo(gx - 12, gy + 60); ctx.lineTo(gx + 120, gy + 8); } ctx.stroke();
  }
  if (a >= hit) {
    const k = clamp((a - hit) / 0.2), sc = 1 + 0.4 * (1 - k);
    ctx.save(); ctx.translate(0, y + ph - 170); ctx.rotate(-0.06); ctx.scale(sc, sc);
    ctx.textAlign = 'center'; ctx.fillStyle = '#b8241f'; ctx.font = `italic 900 140px "DejaVu Serif"`; ctx.fillText('12,000', -30, 0);
    ctx.font = FONT(900, 80); ctx.fillText('☂', 260, -10);
    ctx.strokeStyle = '#b8241f'; ctx.lineWidth = 8; ctx.beginPath(); ctx.ellipse(0, 6, 330, 120, 0, 0, 7); ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}
function tvFrame(ctx, W, H, T) {
  ctx.save();
  const m = 36, r = 60;
  ctx.fillStyle = '#0a0a0c';
  ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.roundRect(m, H * 0.12, W - 2 * m, H * 0.7, r); ctx.fill('evenodd');
  ctx.strokeStyle = '#2a2a30'; ctx.lineWidth = 10; ctx.beginPath(); ctx.roundRect(m, H * 0.12, W - 2 * m, H * 0.7, r); ctx.stroke();
  // scanlines
  ctx.fillStyle = 'rgba(0,0,0,0.08)'; for (let y = H * 0.12; y < H * 0.82; y += 6) ctx.fillRect(m, y, W - 2 * m, 2);
  // LIVE bug and the lower third
  ctx.fillStyle = '#d9303d'; ctx.beginPath(); ctx.roundRect(m + 40, H * 0.12 + 40, 150, 58, 12); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.font = FONT(900, 38); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('LIVE', m + 115, H * 0.12 + 70);
  if (Math.floor(T * 2) % 2 === 0) { ctx.beginPath(); ctx.arc(m + 225, H * 0.12 + 69, 12, 0, 7); ctx.fillStyle = '#d9303d'; ctx.fill(); }
  const ly = H * 0.82 - 150;
  ctx.fillStyle = '#1d4fa0'; ctx.fillRect(m, ly, W - 2 * m, 82); ctx.fillStyle = '#ffd34d'; ctx.fillRect(m, ly + 82, W - 2 * m, 50);
  ctx.fillStyle = '#fff'; ctx.textAlign = 'left'; ctx.font = FONT(900, 44); ctx.fillText('☀️ THE WEATHER', m + 30, ly + 42);
  ctx.fillStyle = '#1d4fa0'; ctx.font = FONT(800, 30); ctx.fillText('TONIGHT: SUNNY  ·  CHANCE OF RAIN: ALWAYS', m + 30, ly + 108);
  ctx.restore();
}
export function overlay(ctx, T, W, H, i) {
  const x = EXTRA[i];
  if (x && x.paper) newspaper(ctx, W, H, T - x.paper.t0, x.paper.hit - x.paper.t0);
  if (x && x.notebook) notebook(ctx, W, H, T - x.notebook.t0, x.notebook.hit - x.notebook.t0);
  if (x && x.tv) tvFrame(ctx, W, H, T);
  if (x && x.bulb && T >= x.bulb) {
    const a = T - x.bulb, s = a < 0.12 ? 0.4 + 0.8 * a / 0.12 : 1.2 - 0.2 * clamp((a - 0.12) / 0.1);
    ctx.save(); ctx.translate(W * 0.5, H * 0.2); ctx.scale(s, s); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = FONT(900, 160); ctx.fillText('💡', 0, 0); ctx.restore();
  }
  if (x && x.chip) {   // the series tag at the start
    const a = clamp(T / 0.3) * (1 - clamp((T - 3.2) / 0.4));
    if (a > 0) {
      ctx.save(); ctx.globalAlpha = a; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = FONT(900, 46); const tw = ctx.measureText('📜 TOWN LEGENDS #1').width;
      ctx.fillStyle = 'rgba(20,16,12,0.72)'; ctx.beginPath(); ctx.roundRect(W / 2 - tw / 2 - 34, H * 0.14 - 42, tw + 68, 84, 42); ctx.fill();
      ctx.strokeStyle = '#ffd780'; ctx.lineWidth = 4; ctx.stroke();
      ctx.fillStyle = '#ffd780'; ctx.fillText('📜 TOWN LEGENDS #1', W / 2, H * 0.14 + 2); ctx.restore();
    }
  }
  if (x && x.card) {
    const a = clamp((T - END) / 0.4);
    ctx.save(); ctx.globalAlpha = a; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    outlined(ctx, '📜 TOWN LEGENDS #1', W / 2, H * 0.33, 70, '#ffd780', W * 0.86);
    outlined(ctx, 'THE UMBRELLA MAN', W / 2, H * 0.42, 110, '#ffffff', W * 0.9, '"DejaVu Serif"');
    outlined(ctx, 'FOLLOW FOR THE NEXT LEGEND 👆', W / 2, H * 0.52, 52, '#ffffff', W * 0.86);
    ctx.restore();
  }
  grain(ctx, W, H, T);
}
