// "Would You Rather...? #9: school edition": a shadow that dances in class or pants that catch fire when you lie; freeze
// on stage at the talent show or lose your lucky socks before the big game; a teacher whose shadow shows how she really
// feels or a classmate who checks his phone so much he looks like the principal. Clips: [episode, shot number (order of
// add() calls), from, to]; twist shots switch at [line, word index].
import { makeWYR } from '../wyr_engine.js';

const W = await makeWYR({
  questions: [
    { a: 'A SHADOW THAT DANCES IN CLASS', b: 'PANTS THAT CATCH FIRE WHEN YOU LIE', ask: ['q1a', 'q1b'], count: 'q1c',
      splitA: [[['shadow', 15, 0, 1, { cy: 0.45 }], 0], [['shadow', 16, 0, 1, { cy: 0.45 }], 'count']],
      splitB: [[['fire', 2, 0, 1, { cy: 0.45 }], 0], [['fire', 4, 0, 1, { cy: 0.45 }], 'count']],
      twistA: [[['shadow', 18], 'q1d'], [['shadow', 20], ['q1d', 15]]],
      twistB: [[['fire', 3], 'q1e'], [['fire', 4], ['q1e', 18]]] },
    { a: 'FREEZE AT THE TALENT SHOW', b: 'LOSE YOUR LUCKY SOCKS', ask: ['q2a', 'q2b'], count: 'q2c',
      splitA: [[['shadow', 26, 0, 1, { cy: 0.45 }], 0], [['shadow', 29, 0, 1, { cy: 0.45 }], 'count']],
      splitB: [[['socks', 3, 0, 1, { cy: 0.45 }], 0], [['socks', 6, 0, 1, { cy: 0.45 }], 'count']],
      twistA: [[['shadow', 31], 'q2d'], [['shadow', 32], ['q2d', 8]], [['shadow', 34], ['q2d', 13]]],
      twistB: [[['socks', 32], 'q2e'], [['socks', 33], ['q2e', 10]], [['socks', 35], ['q2e', 16]]] },
    { a: 'A TEACHER WITH AN HONEST SHADOW', b: 'A CLASSMATE WHO LOOKS 89', ask: ['q3a', 'q3b'], count: 'q3c',
      splitA: [[['shadow', 4, 0, 1, { cy: 0.45 }], 0], [['shadow', 5, 0, 1, { cy: 0.45 }], 'count']],
      splitB: [[['aging', 13, 0, 1, { cy: 0.45 }], 0], [['aging', 14, 0, 1, { cy: 0.45 }], 'count']],
      twistA: [[['shadow', 5], 'q3d'], [['shadow', 6], ['q3d', 11]]],
      twistB: [[['aging', 20], 'q3e'], [['aging', 21], ['q3e', 10]]] },
  ],
  end: { line: 'end', a: ['shadow', 38, 0, 1, { cy: 0.45 }], b: ['socks', 35, 0, 1, { cy: 0.45 }] },
});
export const { makers, buildShots, overlay, style, captionStyle } = W;
