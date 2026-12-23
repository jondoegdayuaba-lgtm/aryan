// "Would You Rather...? #1": dragon or robot; sneeze-teleport or sleepy yawn; invisible or drawings come to life.
// Clips: [episode, shot number, from, to]; twist shots switch at [line, word index].
import { makeWYR } from '../wyr_engine.js';

const W = await makeWYR({
  questions: [
    { a: 'A PET DRAGON', b: 'A ROBOT BEST FRIEND', ask: ['q1a', 'q1b'], count: 'q1c',
      splitA: [[['tooth', 10, 0, 1, { cy: 0.42 }], 0]],
      splitB: [[['toaster', 3, 0, 1, { cy: 0.33 }], 0], [['toaster', 2, 0, 1, { cy: 0.45 }], 'count']],
      twistA: [[['tooth', 11], 'q1d'], [['tooth', 12], ['q1e', 0]], [['tooth', 15], ['q1e', 6]], [['tooth', 16], ['q1e', 11]]],
      twistB: [[['toaster', 9], 'q1f'], [['toaster', 13], ['q1g', 0]], [['toaster', 14], ['q1g', 6]]] },
    { a: 'SNEEZE = TELEPORT', b: 'YAWN = EVERYONE SLEEPS', ask: ['q2a', 'q2b'], count: 'q2c',
      splitA: [[['sneeze', 3, 0, 1, { cy: 0.38 }], 0], [['sneeze', 5, 0, 1, { cy: 0.3 }], 'count']],
      splitB: [[['yawn', 2, 0, 1, { cy: 0.55 }], 0], [['yawn', 3, 0, 1, { cy: 0.5 }], 'count']],
      twistA: [[['sneeze', 2], 'q2d'], [['sneeze', 21], ['q2d', 4]], [['sneeze', 24], ['q2d', 8]], [['sneeze', 25], ['q2d', 12]]],
      twistB: [[['yawn', 13], 'q2e'], [['yawn', 19], ['q2e', 4]], [['yawn', 20], ['q2e', 12]]] },
    { a: 'SCARED = INVISIBLE', b: 'DRAWINGS COME ALIVE', ask: ['q3a', 'q3b'], count: 'q3c',
      splitA: [[['ghost', 2, 0, 1, { cy: 0.45 }], 0], [['ghost', 4, 0, 1, { cy: 0.45 }], 'count']],
      splitB: [[['drawings', 4, 0, 1, { cy: 0.5 }], 0], [['drawings', 2, 0, 1, { cy: 0.45 }], 'count']],
      twistA: [[['ghost', 11], 'q3d'], [['ghost', 15], ['q3d', 4]], [['ghost', 16], ['q3d', 8]]],
      twistB: [[['drawings', 9], 'q3e'], [['drawings', 11], ['q3e', 4]], [['drawings', 12], ['q3e', 9]]] },
  ],
  end: { line: 'end', a: ['tooth', 31, 0, 1, { cy: 0.42 }], b: ['drawings', 42, 0, 1, { cy: 0.5 }] },
});
export const { makers, buildShots, overlay, style, captionStyle } = W;
