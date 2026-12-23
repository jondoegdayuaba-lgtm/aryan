// "POV #7: Mailman": you're the mailman in this town. Scenes from In This Town: Mr. Grumble's Garden, Bless You,
// One Inch Shorter, The Shadow Dance, The Floor Is Lava, The Laundry Basket Kart. Clips: [episode, shot number].
import { makeMontage } from '../montage_engine.js';

const M = await makeMontage({
  chip: '📬 MAILMAN LIFE',
  stampTitle: 'ON YOUR ROUTE!',
  beats: [
    [['thanks', 11], 0],
    [['sneeze', 4], 'p02'],
    [['sneeze', 5], ['p02', 3]],
    [['shrink', 2], 'p03'],
    [['shadow', 9], 'p04'],
    [['shadow', 10], ['p04', 5]],
    [['lava', 9], 'p05'],
    [['lava', 11], ['p05', 7]],
    [['kart', 22], 'p06'],
    [['kart', 23], ['p06', 7]],
    [['thanks', 12], 'p07'],
    [['thanks', 13], ['p07', 5]],
    [['thanks', 44], 'p08'],
    [['thanks', 45], ['p08', 9]],
    [['thanks', 48], 'p09'],
  ],
  clock: [[0, '📅 MONDAY'], ['p03', '📅 TUESDAY'], ['p04', '📅 WEDNESDAY'], ['p05', '🕒 FRIDAY 3 PM', '#ff3b4e'], ['p06', '📅 SATURDAY'],
    ['p07', '📅 EVERY DAY'], ['p08', '🌸 ONE DAY'], ['p09', '📅 TUESDAY']],
  rules: [
    { at: ['p02', 2], text: 'SNEEZE = TELEPORT', emoji: '🤧', color: '#2f8bff', y: 0.5 },
    { at: ['p03', 9], text: 'COMPLAIN = SHRINK', emoji: '📏', color: '#f59e0b' },
    { at: ['p04', 6], text: 'SHADOW = SECRET YOU', emoji: '👤', color: '#6b5bd6' },
    { at: ['p05', 6], text: 'FRIDAY 3PM = LAVA', emoji: '🌋', color: '#ff3b4e' },
    { at: ['p08', 7], text: 'THANK YOU = FLOWER', emoji: '🌸', color: '#22c55e' },
  ],
  end: { line: 'end', clip: ['lava', 10], title: ['WOULD YOU', 'TAKE THIS JOB?'], sub: 'COMMENT BELOW', top: '#3aa0ff', bottom: '#ffd34d' },
  emoji: { mailman: '📬', sneeze: '🤧', tower: '🗼', complain: '😤', letter: '✉️', shrink: '📏', puppy: '🐶', shadow: '👤',
    lava: '🌋', pogo: '🦘', basket: '🧺', everywhere: '✉️', Grumble: '😠', hmph: '😤', flower: '🌸', Tuesday: '📅' },
});
export const { makers, buildShots, overlay, style, captionStyle } = M;
