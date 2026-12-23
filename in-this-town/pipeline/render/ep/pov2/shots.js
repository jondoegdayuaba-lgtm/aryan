// "POV #2: Day One": you just moved to a town where everything has a rule. Scenes from In This Town: a balloon for a
// compliment (The Balloon Brother), a rain cloud for a lie (The Rain Cloud), a flower for a thank-you (Mr. Grumble's
// Garden), and Friday at three, the floor is lava (The Floor Is Lava). Clips: [episode, shot number, from, to].
import { makeMontage } from '../montage_engine.js';

const M = await makeMontage({
  chip: '📍 DAY 1 IN THIS TOWN',
  beats: [
    [['balloon', 1], 0],
    [['balloon', 2], 'p02'],
    [['balloon', 4], ['p03', 3]],
    [['raincloud', 2], 'p04'],
    [['raincloud', 3], ['p05', 2]],
    [['thanks', 1], 'p06'],
    [['thanks', 2], ['p06', 7]],
    [['thanks', 4], 'p07'],
    [['lava', 1], 'p08'],
    [['lava', 2], 'p09'],
    [['lava', 5], 'p10'],
    [['lava', 6], ['p10', 3]],
    [['lava', 14, 0.3, 1], 'p11'],
    [['lava', 15], 'p12'],
  ],
  clock: [[0, '🕗 8:00 AM'], ['p04', '🕛 12:15 PM'], ['p06', '🕜 1:30 PM'], ['p08', '🕒 3:00 PM', '#ff3b4e']],
  rules: [
    { at: ['p03', 0], text: 'COMPLIMENT =', emoji: '🎈', color: '#ff3b4e' },
    { at: ['p05', 9], text: 'LIE =', emoji: '🌧️', color: '#2f8bff' },
    { at: ['p06', 10], text: 'THANK YOU =', emoji: '🌷', color: '#22c55e' },
    { at: ['p09', 4], text: 'FRIDAY 3PM =', emoji: '🌋', color: '#ff7a1a' },
  ],
  end: { line: 'end', clip: ['lava', 3], title: ['WHICH RULE', 'WOULD YOU', 'BREAK FIRST?'], sub: 'COMMENT BELOW' },
  emoji: { town: '🏘️', rule: '📜', shoes: '👟', balloon: '🎈', compliment: '💬', cookie: '🍪', cloud: '🌧️', lemonade: '🍋',
    flower: '🌷', bus: '🚌', mow: '🚜', clock: '🕒', friday: '📅', lava: '🌋', gnome: '🧙', forgot: '😬', break: '💥' },
});
export const { makers, buildShots, overlay, style, captionStyle } = M;
