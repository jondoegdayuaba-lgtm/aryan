// "POV #8: Mayor": you're the mayor in this town. Scenes from In This Town: Coins, The Balloon Brother, The Rain Cloud,
// Bless You, Ruby's Drawings, One Word, The Tooth Garden, The Hide-and-Seek Champion, The Laundry Basket Kart. Clips: [episode, shot number].
import { makeMontage } from '../montage_engine.js';

const M = await makeMontage({
  chip: '🎩 MAYOR LIFE',
  stampTitle: 'MAYOR PROBLEMS!',
  beats: [
    [['coins', 24], 0],
    [['balloon', 5], 'p02'],
    [['balloon', 6], ['p02', 4]],
    [['raincloud', 12], 'p03'],
    [['raincloud', 13], ['p03', 10]],
    [['sneeze', 8], 'p04'],
    [['sneeze', 9], ['p04', 5]],
    [['drawings', 21], 'p05'],
    [['drawings', 25], ['p05', 6]],
    [['oneword', 16], 'p06'],
    [['oneword', 17], ['p06', 9]],
    [['oneword', 18], ['p06', 12]],
    [['oneword', 20], ['p06', 14]],
    [['tooth', 24], 'p07'],
    [['tooth', 25], ['p07', 13]],
    [['tooth', 26], ['p07', 16]],
    [['kart', 3], 'p08'],
    [['kart', 5], ['p08', 9]],
    [['kart', 6], ['p08', 12]],
    [['kart', 7], ['p08', 15]],
  ],
  clock: [[0, '🏛️ TOWN HALL'], ['p03', '🎤 EVERY SPEECH'], ['p04', '🎤 THE BIG SPEECH'], ['p05', '🎨 THE ART FAIR'], ['p06', '📺 LIVE TV'],
    ['p07', '🎄 WINTER LIGHTS'], ['p08', '🏁 RACE DAY']],
  rules: [
    { at: ['p02', 3], text: 'COMPLIMENT = BALLOON', emoji: '🎈', color: '#ff4f9a' },
    { at: ['p03', 4], text: 'LIE = RAIN CLOUD', emoji: '🌧️', color: '#2f8bff' },
    { at: ['p04', 1], text: 'SNEEZE = TELEPORT', emoji: '🤧', color: '#6b5bd6' },
    { at: ['p05', 3], text: 'DRAWINGS COME ALIVE', emoji: '🖍️', color: '#f59e0b' },
    { at: ['p06', 6], text: 'PETS GET ONE WORD', emoji: '🐩', color: '#22c55e' },
    { at: ['p08', 6], text: 'RACE WINNER = MAYOR', emoji: '🏁', color: '#ff3b4e' },
  ],
  end: { line: 'end', clip: ['hide', 48], title: ['WOULD YOU BE', 'THE MAYOR?'], sub: 'COMMENT BELOW', top: '#3aa0ff', bottom: '#ffd34d' },
  emoji: { mayor: '🎩', balloons: '🎈', boots: '🥾', lie: '🤥', rain: '🌧️', tent: '⛺', sneeze: '🤧', microphone: '🎤', cake: '🎂',
    drawing: '🖍️', car: '🚗', dog: '🐩', TV: '📺', boring: '🥱', switch: '🎚️', power: '⚡', recess: '🛝', Forever: '😱' },
});
export const { makers, buildShots, overlay, style, captionStyle } = M;
