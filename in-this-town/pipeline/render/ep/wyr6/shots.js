// "Would You Rather...? #6: town people edition": Mr. Grumble or Mr. Stone next door; the pogo-stick mailman or the
// always-wet weatherman; a grandma who always tells the truth or a dad with the worst jokes. Clips: [episode, shot
// number (order of add() calls), from, to]; twist shots switch at [line, word index].
import { makeWYR } from '../wyr_engine.js';

const W = await makeWYR({
  questions: [
    { a: 'MR. GRUMBLE NEXT DOOR', b: 'MR. STONE NEXT DOOR', ask: ['q1a', 'q1b'], count: 'q1c',
      splitA: [[['thanks', 9, 0, 1, { cy: 0.45 }], 0], [['thanks', 10, 0, 1, { cy: 0.45 }], 'count']],
      splitB: [[['coins', 21, 0, 1, { cy: 0.45 }], 0], [['coins', 23, 0, 1, { cy: 0.45 }], 'count']],
      twistA: [[['thanks', 11], 'q1d'], [['thanks', 13], ['q1d', 5]], [['thanks', 14], ['q1d', 10]]],
      twistB: [[['coins', 20], 'q1e'], [['coins', 22], ['q1e', 5]], [['coins', 23], ['q1e', 12]]] },
    { a: 'THE POGO STICK MAILMAN', b: 'THE SOAKING WET WEATHERMAN', ask: ['q2a', 'q2b'], count: 'q2c',
      splitA: [[['lava', 9, 0, 1, { cy: 0.45 }], 0], [['lava', 10, 0, 1, { cy: 0.45 }], 'count']],
      splitB: [[['raincloud', 9, 0, 1, { cy: 0.45 }], 0], [['raincloud', 10, 0, 1, { cy: 0.45 }], 'count']],
      twistA: [[['lava', 9], 'q2d'], [['lava', 11], ['q2d', 5]], [['lava', 10], ['q2d', 11]]],
      twistB: [[['raincloud', 9], 'q2e'], [['raincloud', 10], ['q2e', 10]], [['raincloud', 11], ['q2e', 12]]] },
    { a: 'A GRANDMA WHO NEVER LIES', b: 'A DAD WITH THE WORST JOKES', ask: ['q3a', 'q3b'], count: 'q3c',
      splitA: [[['raincloud', 14, 0, 1, { cy: 0.45 }], 0], [['raincloud', 16, 0, 1, { cy: 0.45 }], 'count']],
      splitB: [[['coins', 5, 0, 1, { cy: 0.45 }], 0], [['coins', 10, 0, 1, { cy: 0.45 }], 'count']],
      twistA: [[['raincloud', 17], 'q3d'], [['raincloud', 18], ['q3d', 15]]],
      twistB: [[['coins', 6], 'q3e'], [['coins', 7], ['q3e', 12]], [['coins', 8], ['q3e', 15]]] },
  ],
  end: { line: 'end', a: ['thanks', 14, 0, 1, { cy: 0.45 }], b: ['coins', 10, 0, 1, { cy: 0.45 }] },
});
export const { makers, buildShots, overlay, style, captionStyle } = W;
