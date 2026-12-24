// "Would You Rather...? #10: Christmas Eve edition": a snowman that walks around town every night or a tree that grows
// brand new mittens every morning; your dog can talk for one whole day or your grandpa turns ten again; stay up till
// midnight on Christmas Eve or wake up at five on Christmas morning. Clips: [episode, shot number (order of add()
// calls), from, to]; twist shots switch at [line, word index].
import { makeWYR } from '../wyr_engine.js';

const W = await makeWYR({
  questions: [
    { a: 'A SNOWMAN THAT WALKS AT NIGHT', b: 'A TREE THAT GROWS MITTENS', ask: ['q1a', 'q1b'], count: 'q1c',
      splitA: [[['legend2', 2, 0, 1, { cy: 0.33 }], 0], [['legend2', 4, 0, 1, { cy: 0.45 }], 'count']],
      splitB: [[['legend8', 2, 0, 1, { cy: 0.45 }], 0], [['legend8', 4, 0, 1, { cy: 0.45 }], 'count']],
      twistA: [[['legend2', 4], 'q1d'], [['legend2', 6], ['q1d', 10]], [['legend2', 7], ['q1d', 17]]],
      twistB: [[['legend8', 5], 'q1e'], [['legend8', 27], ['q1e', 9]]] },
    { a: 'A DOG THAT TALKS FOR A DAY', b: 'GRANDPA IS TEN AGAIN', ask: ['q2a', 'q2b'], count: 'q2c',
      splitA: [[['biscuit', 6, 0, 1, { cy: 0.45 }], 0], [['biscuit', 7, 0, 1, { cy: 0.45 }], 'count']],
      splitB: [[['grandpa', 3, 0, 1, { cy: 0.45 }], 0], [['grandpa', 15, 0, 1, { cy: 0.45 }], 'count']],
      twistA: [[['biscuit', 7], 'q2d'], [['biscuit', 14], ['q2d', 9]], [['biscuit', 16], ['q2d', 15]]],
      twistB: [[['grandpa', 18], 'q2e'], [['grandpa', 21], ['q2e', 10]], [['grandpa', 23], ['q2e', 15]]] },
    { a: 'STAY UP TILL MIDNIGHT', b: 'WAKE UP AT 5 AM', ask: ['q3a', 'q3b'], count: 'q3c',
      splitA: [[['legend2', 9, 0, 1, { cy: 0.45 }], 0], [['legend2', 11, 0, 1, { cy: 0.5 }], 'count']],
      splitB: [[['legend8', 8, 0, 1, { cy: 0.45 }], 0], [['legend8', 9, 0, 1, { cy: 0.45 }], 'count']],
      twistA: [[['legend2', 12], 'q3d'], [['legend2', 13], ['q3d', 10]], [['legend2', 14], ['q3d', 12]], [['legend2', 15], ['q3d', 16]]],
      twistB: [[['legend8', 13], 'q3e'], [['legend8', 14], ['q3e', 9]], [['legend8', 15], ['q3e', 12]], [['legend8', 11], ['q3e', 14]]] },
  ],
  end: { line: 'end', a: ['legend2', 32, 0, 1, { cy: 0.45 }], b: ['legend8', 32, 0, 1, { cy: 0.45 }] },
});
export const { makers, buildShots, overlay, style, captionStyle } = W;
