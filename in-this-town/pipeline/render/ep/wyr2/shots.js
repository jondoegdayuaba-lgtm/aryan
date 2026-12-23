// "Would You Rather...? #2": balloons or coins; shrink when you complain or age when you check your phone;
// a talking pet or a dancing shadow. Clips: [episode, shot number, from, to]; twist shots switch at [line, word index].
import { makeWYR } from '../wyr_engine.js';

const W = await makeWYR({
  questions: [
    { a: 'COMPLIMENT = BALLOON', b: 'LAUGH = GOLD COIN', ask: ['q1a', 'q1b'], count: 'q1c',
      splitA: [[['balloon', 14, 0, 1, { cy: 0.45 }], 0], [['balloon', 16, 0, 1, { cy: 0.45 }], 'count']],
      splitB: [[['coins', 2, 0, 1, { cy: 0.45 }], 0], [['coins', 3, 0, 1, { cy: 0.45 }], 'count']],
      twistA: [[['balloon', 23], 'q1d'], [['balloon', 25], ['q1e', 0]], [['balloon', 27], ['q1e', 5]], [['balloon', 29], ['q1e', 10]]],
      twistB: [[['coins', 3], 'q1f'], [['coins', 7], ['q1g', 4]], [['coins', 8], ['q1g', 8]], [['coins', 10], ['q1g', 12]]] },
    { a: 'COMPLAIN = SHRINK', b: 'PHONE = 1 YEAR OLDER', ask: ['q2a', 'q2b'], count: 'q2c',
      splitA: [[['shrink', 3, 0, 1, { cy: 0.45 }], 0], [['shrink', 6, 0, 1, { cy: 0.5 }], 'count']],
      splitB: [[['aging', 2, 0, 1, { cy: 0.45 }], 0], [['aging', 4, 0, 1, { cy: 0.45 }], 'count']],
      twistA: [[['shrink', 7], 'q2d'], [['shrink', 8], ['q2d', 4]], [['shrink', 12], ['q2d', 9]]],
      twistB: [[['aging', 8], 'q2e'], [['aging', 9], ['q2e', 4]], [['aging', 12], ['q2e', 9]]] },
    { a: 'PET TALKS FOR A DAY', b: 'SHADOW DOES ANYTHING', ask: ['q3a', 'q3b'], count: 'q3c',
      splitA: [[['biscuit', 2, 0, 1, { cy: 0.45 }], 0], [['biscuit', 8, 0, 1, { cy: 0.45 }], 'count']],
      splitB: [[['shadow', 1, 0, 1, { cy: 0.5 }], 0], [['shadow', 2, 0, 1, { cy: 0.5 }], 'count']],
      twistA: [[['biscuit', 7], 'q3d'], [['biscuit', 14], ['q3d', 6]], [['biscuit', 16], ['q3d', 13]]],
      twistB: [[['shadow', 15], 'q3e'], [['shadow', 18], ['q3e', 5]], [['shadow', 19], ['q3e', 14]]] },
  ],
  end: { line: 'end', a: ['balloon', 28, 0, 1, { cy: 0.45 }], b: ['shadow', 37, 0, 1, { cy: 0.45 }] },
});
export const { makers, buildShots, overlay, style, captionStyle } = W;
