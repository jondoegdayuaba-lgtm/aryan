// "Would You Rather...? #5: superpower edition": super speed or wings; super strength or glowing; a rain cloud when
// you lie or a gold coin when they laugh. Clips: [episode, shot number (order of add() calls / the shots array),
// from, to]; twist shots switch at [line, word index].
import { makeWYR } from '../wyr_engine.js';

const W = await makeWYR({
  questions: [
    { a: 'SUPER SPEED', b: 'WINGS', ask: ['q1a', 'q1b'], count: 'q1c',
      splitA: [[['glow', 4, 0, 1, { cy: 0.45 }], 0], [['glow', 2, 0, 1, { cy: 0.45 }], 'count']],
      splitB: [[['glow', 5, 0, 1, { cy: 0.45 }], 0], [['glow', 5, 0.55, 1, { cy: 0.45 }], 'count']],
      twistA: [[['glow', 4], 'q1d'], [['glow', 13], ['q1e', 6]], [['glow', 17], ['q1e', 11]]],
      twistB: [[['glow', 5], 'q1f'], [['glow', 15], ['q1g', 6]], [['glow', 16], ['q1g', 10]]] },
    { a: 'SUPER STRENGTH', b: 'MAKE ANYTHING GLOW', ask: ['q2a', 'q2b'], count: 'q2c',
      splitA: [[['glow', 6, 0, 1, { cy: 0.45 }], 0], [['glow', 6, 0.7, 1, { cy: 0.45 }], 'count']],
      splitB: [[['glow', 10, 0, 1, { cy: 0.45 }], 0], [['glow', 11, 0, 1, { cy: 0.45 }], 'count']],
      twistA: [[['glow', 6, 0.55, 1], 'q2d'], [['glow', 18], ['q2d', 8]]],
      twistB: [[['glow', 12], 'q2e'], [['glow', 19], ['q2e', 10]], [['glow', 20], ['q2e', 14]]] },
    { a: 'LIE = A RAIN CLOUD', b: 'A LAUGH = A GOLD COIN', ask: ['q3a', 'q3b'], count: 'q3c',
      splitA: [[['raincloud', 2, 0, 1, { cy: 0.45 }], 0], [['raincloud', 9, 0, 1, { cy: 0.45 }], 'count']],
      splitB: [[['coins', 1, 0, 1, { cy: 0.45 }], 0], [['coins', 26, 0, 1, { cy: 0.45 }], 'count']],
      twistA: [[['raincloud', 4], 'q3d'], [['raincloud', 6], ['q3d', 5]], [['raincloud', 7], ['q3d', 11]]],
      twistB: [[['coins', 3], 'q3e'], [['coins', 4], ['q3e', 4]]] },
  ],
  end: { line: 'end', a: ['raincloud', 7, 0, 1, { cy: 0.45 }], b: ['coins', 4, 0, 1, { cy: 0.45 }] },
});
export const { makers, buildShots, overlay, style, captionStyle } = W;
