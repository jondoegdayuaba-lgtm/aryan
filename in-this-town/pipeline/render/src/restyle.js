// The bright Roblox series look (from Part 14 on), applied to the older episodes when they are remade:
// Roblox R6 characters, the boy narrator, plain white captions and a brighter, more saturated grade.
// An episode opts in with:  export { captionStyle, style } from '/src/restyle.js';
// the narrator, same as ME in ep/glow/sets.js
const ME = { roblox: true, tee: true, skin: 0xf3c9a2, hair: 0x4a2a17, hairStyle: 'short', shirt: 0x2f8fd6,
  pants: 0x23262e, shoes: 0x23262e, sole: 0x23262e };

export const captionStyle = { size: 96, weight: 800, stroke: 0.13, shadow: 0.5, y: 0.7, color: '#ffffff' };

export function brightGrade(fx) {
  fx.exposure = (fx.exposure ?? 1) * 1.06;
  fx.vignette = (fx.vignette ?? 0.4) * 0.72;
  const sat = fx.sat ?? 1;
  if (sat > 0.5) fx.sat = Math.max(sat * 1.12, 1.1);   // keep deliberate black-and-white moments
  fx.sepia = (fx.sepia ?? 0) * 0.3;
}

export const style = { roblox: true, tee: true, narrator: ME, grade: brightGrade };
