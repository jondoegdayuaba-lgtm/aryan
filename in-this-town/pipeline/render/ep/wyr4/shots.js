// "Would You Rather...? #4": plant your tooth or visit the Land of Lost Socks; a pet's one word or a flower for every
// thank-you; seeker in the town hide-and-seek or the floor is lava. Clips: [episode, shot number (order of add()
// calls), from, to]; twist shots switch at [line, word index].
import { makeWYR } from '../wyr_engine.js';

const W = await makeWYR({
  questions: [
    { a: 'PLANT A TOOTH = A WISH', b: 'LAND OF LOST SOCKS', ask: ['q1a', 'q1b'], count: 'q1c',
      splitA: [[['tooth', 1, 0, 1, { cy: 0.45 }], 0], [['tooth', 4, 0, 1, { cy: 0.45 }], 'count']],
      splitB: [[['socks', 1, 0, 1, { cy: 0.45 }], 0], [['socks', 12, 0, 1, { cy: 0.45 }], 'count']],
      twistA: [[['tooth', 9], 'q1d'], [['tooth', 10], ['q1e', 4]], [['tooth', 12], ['q1e', 7]], [['tooth', 15], ['q1e', 14]]],
      twistB: [[['socks', 9], 'q1f'], [['socks', 11], ['q1g', 0]], [['socks', 13], ['q1g', 6]], [['socks', 14], ['q1g', 9]]] },
    { a: 'PETS SAY 1 WORD EVER', b: 'THANK YOU = A FLOWER', ask: ['q2a', 'q2b'], count: 'q2c',
      splitA: [[['oneword', 2, 0, 1, { cy: 0.45 }], 0], [['oneword', 4, 0, 1, { cy: 0.45 }], 'count']],
      splitB: [[['thanks', 1, 0, 1, { cy: 0.45 }], 0], [['thanks', 5, 0, 1, { cy: 0.45 }], 'count']],
      twistA: [[['oneword', 3], 'q2d'], [['oneword', 6], ['q2d', 5]], [['oneword', 7], ['q2d', 11]], [['oneword', 9], ['q2d', 15]]],
      twistB: [[['thanks', 2], 'q2e'], [['thanks', 3], ['q2e', 4]], [['thanks', 4], ['q2e', 9]]] },
    { a: 'SEEKER IN TOWN HIDE & SEEK', b: 'FRIDAY 3PM = FLOOR IS LAVA', ask: ['q3a', 'q3b'], count: 'q3c',
      splitA: [[['hide', 1, 0, 1, { cy: 0.45 }], 0], [['hide', 4, 0, 1, { cy: 0.45 }], 'count']],
      splitB: [[['lava', 1, 0, 1, { cy: 0.45 }], 0], [['lava', 2, 0, 1, { cy: 0.45 }], 'count']],
      twistA: [[['hide', 10], 'q3d'], [['hide', 11], ['q3d', 4]], [['hide', 13], ['q3d', 11]], [['hide', 14], ['q3d', 15]]],
      twistB: [[['lava', 5], 'q3e'], [['lava', 6], ['q3e', 9]], [['lava', 14], ['q3e', 12]], [['lava', 15], ['q3e', 16]]] },
  ],
  end: { line: 'end', a: ['hide', 23, 0, 1, { cy: 0.45 }], b: ['lava', 8, 0, 1, { cy: 0.45 }] },
});
export const { makers, buildShots, overlay, style, captionStyle } = W;
