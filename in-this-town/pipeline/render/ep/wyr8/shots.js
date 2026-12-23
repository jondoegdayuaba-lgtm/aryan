// "Would You Rather...? #8: pet edition": a dog who talks for one day or a cat with one word ever; a tiny dragon who
// hiccups fire or a pigeon who follows you everywhere; a famous cat with forty thousand followers or a dog brave enough
// to burp at the mayor. Clips: [episode, shot number (order of add() calls), from, to]; twist shots switch at
// [line, word index].
import { makeWYR } from '../wyr_engine.js';

const W = await makeWYR({
  questions: [
    { a: 'A DOG WHO TALKS FOR A DAY', b: 'A CAT WITH ONE WORD, EVER', ask: ['q1a', 'q1b'], count: 'q1c',
      splitA: [[['biscuit', 7, 0, 1, { cy: 0.45 }], 0], [['biscuit', 11, 0, 1, { cy: 0.45 }], 'count']],
      splitB: [[['oneword', 7, 0, 0.5, { cy: 0.45 }], 0], [['oneword', 7, 0.5, 1, { cy: 0.45 }], 'count']],
      twistA: [[['biscuit', 13], 'q1d'], [['biscuit', 14], ['q1d', 5]], [['biscuit', 16], ['q1d', 14]]],
      twistB: [[['oneword', 6], 'q1e'], [['oneword', 7], ['q1e', 8]], [['oneword', 8], ['q1e', 11]], [['oneword', 9], ['q1e', 13]]] },
    { a: 'A TINY DRAGON WHO HICCUPS FIRE', b: 'A PIGEON THAT FOLLOWS YOU', ask: ['q2a', 'q2b'], count: 'q2c',
      splitA: [[['tooth', 12, 0, 1, { cy: 0.45 }], 0], [['tooth', 20, 0, 1, { cy: 0.45 }], 'count']],
      splitB: [[['follow', 14, 0, 1, { cy: 0.45 }], 0], [['follow', 13, 0, 1, { cy: 0.45 }], 'count']],
      twistA: [[['tooth', 15], 'q2d'], [['tooth', 16], ['q2d', 6]]],
      twistB: [[['follow', 13], 'q2e'], [['follow', 14], ['q2e', 6]]] },
    { a: 'A FAMOUS CAT', b: 'A DOG WHO BURPS AT THE MAYOR', ask: ['q3a', 'q3b'], count: 'q3c',
      splitA: [[['follow', 10, 0, 0.5, { cy: 0.45 }], 0], [['follow', 10, 0.5, 1, { cy: 0.45 }], 'count']],
      splitB: [[['oneword', 50, 0, 1, { cy: 0.45 }], 0], [['oneword', 53, 0, 1, { cy: 0.45 }], 'count']],
      twistA: [[['follow', 10], 'q3d'], [['follow', 11], ['q3d', 12]]],
      twistB: [[['oneword', 54], 'q3e'], [['oneword', 55], ['q3e', 5]], [['oneword', 58], ['q3e', 12]], [['oneword', 59], ['q3e', 13]]] },
  ],
  end: { line: 'end', a: ['biscuit', 7, 0, 1, { cy: 0.45 }], b: ['oneword', 50, 0, 1, { cy: 0.45 }] },
});
export const { makers, buildShots, overlay, style, captionStyle } = W;
