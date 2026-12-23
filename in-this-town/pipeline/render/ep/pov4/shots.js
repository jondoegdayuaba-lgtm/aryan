// "POV #4: In Charge": you're the oldest kid and Mom just left you in charge. Scenes from In This Town: Bless You
// (Mia sneezes = teleports), Sleepy Leo (yawn = everyone sleeps), Ghost Boy (scared = invisible).
// Clips: [episode, shot number, from, to].
import { makeMontage } from '../montage_engine.js';

const M = await makeMontage({
  chip: '👑 THE OLDEST KID',
  stampTitle: 'SIBLING ALERT!',
  beats: [
    [['yawn', 10], 0],
    [['yawn', 11], ['p01', 8]],
    [['sneeze', 20], 'p02'],
    [['sneeze', 21], ['p02', 4]],
    [['sneeze', 22], 'p03'],
    [['sneeze', 24], 'p04'],
    [['sneeze', 25], ['p04', 3]],
    [['sneeze', 27], 'p05'],
    [['sneeze', 28], ['p05', 4]],
    [['yawn', 12], 'p06'],
    [['yawn', 13], ['p06', 4]],
    [['yawn', 14], 'p07'],
    [['yawn', 15], ['p07', 6]],
    [['ghost', 8], 'p08'],
    [['ghost', 9], ['p08', 4]],
    [['ghost', 13], 'p09'],
    [['ghost', 14], ['p09', 6]],
    [['yawn', 24], 'p10'],
    [['yawn', 30], 'p11'],
  ],
  clock: [[0, '🕒 3:00 PM'], ['p06', '🕓 4:00 PM'], ['p08', '🕓 4:30 PM'], ['p10', '🕔 4:55 PM', '#ff3b4e']],
  rules: [
    { at: ['p02', 4], text: 'SNEEZE = TELEPORT', emoji: '🤧', color: '#2f8bff' },
    { at: ['p06', 4], text: 'YAWN = NAP TIME', emoji: '😴', color: '#a855f7' },
    { at: ['p08', 6], text: 'SCARED = INVISIBLE', emoji: '👻', color: '#22c55e' },
  ],
  end: { line: 'end', clip: ['yawn', 20], title: ['ARE YOU', 'THE OLDEST?'], sub: 'COMMENT BELOW', top: '#2f8bff', bottom: '#a855f7' },
  emoji: { oldest: '👑', charge: '👑', sneezes: '🤧', roof: '🏫', chair: '🪑', lion: '🦁', zoo: '🦁', yawns: '😴',
    asleep: '💤', teacher: '🍎', puppy: '🐶', backpack: '🎒', Mom: '👩', minutes: '⏰', job: '💼' },
});
export const { makers, buildShots, overlay, style, captionStyle } = M;
