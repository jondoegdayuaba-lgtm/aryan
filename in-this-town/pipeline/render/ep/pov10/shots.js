// "POV #10: Winter": it's winter in this town. Scenes from Town Legends #2 (The Snowman Who Walked), #8 (The Mitten
// Tree), #5 (The Lost and Found) and #4 (The Clock That's Always Early). Clips: [episode, shot number].
import { makeMontage } from '../montage_engine.js';

const M = await makeMontage({
  chip: '❄️ WINTER IN THIS TOWN',
  stampTitle: 'WINTER RULE!',
  beats: [
    [['legend2', 1], 0],
    [['legend2', 2], 'p02'],
    [['legend2', 4], ['p02', 11]],
    [['legend2', 6], ['p02', 14]],
    [['legend8', 1], 'p03'],
    [['legend8', 3], ['p03', 3]],
    [['legend8', 2], ['p03', 10]],
    [['legend5', 1], 'p04'],
    [['legend5', 2], ['p04', 3]],
    [['legend5', 6], ['p04', 10]],
    [['legend5', 7], ['p04', 13]],
    [['legend4', 1], 'p05'],
    [['legend4', 2], ['p05', 5]],
    [['legend4', 27], ['p05', 12]],
    [['legend8', 11], 'p06'],
    [['legend2', 16], 'p07'],
    [['legend2', 17], ['p07', 3]],
    [['legend8', 24], 'p08'],
    [['legend8', 22], ['p08', 5]],
    [['legend5', 13], 'p09'],
    [['legend5', 18], ['p09', 2]],
    [['legend5', 19], ['p09', 8]],
    [['legend4', 13], 'p10'],
    [['legend4', 15], ['p10', 7]],
  ],
  clock: [[0, '⛄ THE TOWN SQUARE'], ['p03', '🌳 THE PARK'], ['p04', '🚉 THE STATION'], ['p05', '🕰️ THE CLOCK TOWER'],
    ['p06', '🤫 THE SECRET'], ['p07', '🛷 NUMBER NINE'], ['p08', '🧶 MRS. PELL\'S COTTAGE'], ['p09', '🔦 EVERY NIGHT'],
    ['p10', '🕰️ THE TOP OF THE TOWER']],
  rules: [
    { at: ['p02', 5], text: 'SNOWMEN GO FOR WALKS', emoji: '⛄', color: '#3aa0ff' },
    { at: ['p03', 11], text: 'MITTENS GROW ON TREES', emoji: '🧤', color: '#22c55e' },
    { at: ['p04', 10], text: 'LOST THINGS COME BACK', emoji: '📦', color: '#f59e0b' },
    { at: ['p05', 9], text: 'THE CLOCK IS 1 MIN FAST', emoji: '🕰️', color: '#6b5bd6' },
  ],
  end: { line: 'end', clip: ['legend2', 32], title: ['WOULD YOU SPEND', 'WINTER HERE?'], sub: 'COMMENT BELOW', top: '#3aa0ff', bottom: '#ffd34d' },
  emoji: { winter: '❄️', snowman: '⛄', bakery: '🥐', bus: '🚌', mitten: '🧤', oak: '🌳', Found: '📦', warm: '🔥',
    clock: '🕰️', midnight: '🎆', secret: '🤫', sledge: '🛷', knits: '🧶', lost: '🔦', cane: '🦯' },
});
export const { makers, buildShots, overlay, style, captionStyle } = M;
