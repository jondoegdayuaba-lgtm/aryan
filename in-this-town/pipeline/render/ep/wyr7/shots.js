// "Would You Rather...? #7: family edition": a baby sister who freezes the world with "NO!" or a little brother whose
// yawns put everyone to sleep; a sister who teleports when she sneezes or a brother so cute he floats away; a grandpa
// nobody can find at hide and seek or a dad who can lift a car. Clips: [episode, shot number (order of add() calls),
// from, to]; twist shots switch at [line, word index].
import { makeWYR } from '../wyr_engine.js';

const W = await makeWYR({
  questions: [
    { a: 'A SISTER WHO FREEZES TIME', b: 'A BROTHER WHO MAKES YOU NAP', ask: ['q1a', 'q1b'], count: 'q1c',
      splitA: [[['firstword', 30, 0, 1, { cy: 0.45 }], 0], [['firstword', 31, 0, 1, { cy: 0.45 }], 'count']],
      splitB: [[['yawn', 13, 0, 1, { cy: 0.45 }], 0], [['yawn', 14, 0, 1, { cy: 0.45 }], 'count']],
      twistA: [[['firstword', 31], 'q1d'], [['firstword', 32], ['q1d', 7]], [['firstword', 45], ['q1d', 11]], [['firstword', 46], ['q1d', 14]]],
      twistB: [[['yawn', 12], 'q1e'], [['yawn', 13], ['q1e', 5]], [['yawn', 14], ['q1e', 10]], [['yawn', 15], ['q1e', 13]]] },
    { a: 'A SISTER WHO SNEEZE-TELEPORTS', b: 'A BROTHER WHO FLOATS AWAY', ask: ['q2a', 'q2b'], count: 'q2c',
      splitA: [[['sneeze', 20, 0, 1, { cy: 0.45 }], 0], [['sneeze', 21, 0, 1, { cy: 0.45 }], 'count']],
      splitB: [[['balloon', 16, 0, 1, { cy: 0.45 }], 0], [['balloon', 17, 0, 1, { cy: 0.45 }], 'count']],
      twistA: [[['sneeze', 19], 'q2d'], [['sneeze', 21], ['q2d', 5]], [['sneeze', 27], ['q2d', 10]]],
      twistB: [[['balloon', 17], 'q2e'], [['balloon', 18], ['q2e', 7]]] },
    { a: 'A GRANDPA NOBODY CAN FIND', b: 'A DAD WHO CAN LIFT A CAR', ask: ['q3a', 'q3b'], count: 'q3c',
      splitA: [[['hide', 2, 0, 1, { cy: 0.45 }], 0], [['hide', 3, 0, 1, { cy: 0.45 }], 'count']],
      splitB: [[['firstword', 3, 0, 1, { cy: 0.45 }], 0], [['firstword', 13, 0, 1, { cy: 0.45 }], 'count']],
      twistA: [[['hide', 3], 'q3d'], [['hide', 35], ['q3d', 12]], [['hide', 38], ['q3d', 15]]],
      twistB: [[['firstword', 24], 'q3e'], [['firstword', 25], ['q3e', 5]], [['firstword', 26], ['q3e', 11]]] },
  ],
  end: { line: 'end', a: ['hide', 52, 0, 1, { cy: 0.45 }], b: ['firstword', 3, 0, 1, { cy: 0.45 }] },
});
export const { makers, buildShots, overlay, style, captionStyle } = W;
