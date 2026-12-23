// "Would You Rather...? #3": pants on fire or real-life followers; a first-word superpower or a treasure map; mayor
// for a day or Grandpa is ten again. Clips: [episode, shot number (order of add() calls), from, to];
// twist shots switch at [line, word index].
import { makeWYR } from '../wyr_engine.js';

const W = await makeWYR({
  questions: [
    { a: 'LIE = PANTS ON FIRE', b: 'FOLLOWERS REALLY FOLLOW', ask: ['q1a', 'q1b'], count: 'q1c',
      splitA: [[['fire', 4, 0, 1, { cy: 0.58 }], 0], [['fire', 8, 0, 1, { cy: 0.5 }], 'count']],
      splitB: [[['follow', 1, 0, 1, { cy: 0.45 }], 0], [['follow', 3, 0, 1, { cy: 0.45 }], 'count']],
      twistA: [[['fire', 3], 'q1d'], [['fire', 5], ['q1e', 7]], [['fire', 6], ['q1e', 15]]],
      twistB: [[['follow', 5], 'q1f'], [['follow', 7], ['q1g', 0]], [['follow', 9], ['q1g', 8]]] },
    { a: '1ST WORD = SUPERPOWER', b: 'A TREASURE MAP', ask: ['q2a', 'q2b'], count: 'q2c',
      splitA: [[['firstword', 1, 0, 1, { cy: 0.45 }], 0], [['firstword', 3, 0, 1, { cy: 0.45 }], 'count']],
      splitB: [[['map', 2, 0, 1, { cy: 0.45 }], 0], [['map', 5, 0, 1, { cy: 0.45 }], 'count']],
      twistA: [[['firstword', 2], 'q2d'], [['firstword', 6], ['q2d', 5]], [['firstword', 7], ['q2d', 9]], [['firstword', 8], ['q2d', 11]]],
      twistB: [[['map', 2], 'q2e'], [['map', 7], ['q2e', 5]], [['map', 11], ['q2e', 13]]] },
    { a: 'MAYOR FOR A DAY', b: 'GRANDPA IS 10 AGAIN', ask: ['q3a', 'q3b'], count: 'q3c',
      splitA: [[['kart', 1, 0, 1, { cy: 0.45 }], 0], [['kart', 3, 0, 1, { cy: 0.45 }], 'count']],
      splitB: [[['grandpa', 3, 0, 1, { cy: 0.45 }], 0], [['grandpa', 4, 0, 1, { cy: 0.45 }], 'count']],
      twistA: [[['kart', 5], 'q3d'], [['kart', 15], ['q3d', 4]], [['kart', 18], ['q3d', 9]]],
      twistB: [[['grandpa', 15], 'q3e'], [['grandpa', 19], ['q3e', 4]], [['grandpa', 21], ['q3e', 12]]] },
  ],
  end: { line: 'end', a: ['kart', 21, 0, 1, { cy: 0.45 }], b: ['grandpa', 25, 0, 1, { cy: 0.45 }] },
});
export const { makers, buildShots, overlay, style, captionStyle } = W;
