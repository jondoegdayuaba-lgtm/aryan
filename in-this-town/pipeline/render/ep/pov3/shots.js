// "POV #3: Birthday": your tenth birthday in a town where birthdays are basically magic. Scenes from In This Town:
// Biscuit Talks (the dog talks for one day), The Blank Map, The Toaster Robot. Clips: [episode, shot number, from, to].
import { makeMontage } from '../montage_engine.js';

const M = await makeMontage({
  chip: '🎂 YOUR 10TH BIRTHDAY',
  stampTitle: 'BIRTHDAY GIFT!',
  beats: [
    [['biscuit', 1], 0],
    [['biscuit', 4], 'p02'],
    [['biscuit', 5], ['p02', 5]],
    [['biscuit', 6], ['p02', 8]],
    [['biscuit', 8], 'p03'],
    [['map', 9], 'p04'],
    [['map', 10], 'p05'],
    [['map', 11], ['p05', 3]],
    [['toaster', 2], 'p06'],
    [['toaster', 3], 'p07'],
    [['toaster', 9], ['p07', 3]],
    [['toaster', 13], 'p08'],
    [['toaster', 14], 'p09'],
    [['biscuit', 10], 'p10'],
    [['biscuit', 13], 'p11'],
    [['biscuit', 14], ['p11', 3]],
    [['biscuit', 16], ['p11', 11]],
  ],
  clock: [[0, '🕖 7:00 AM'], ['p04', '🕘 9:00 AM'], ['p06', '🕛 12:00 PM'], ['p11', '📅 NEXT DAY', '#ff3b4e']],
  rules: [
    { at: ['p02', 9], text: 'PET TALKS FOR A DAY', emoji: '🐶', color: '#ff3b4e' },
    { at: ['p04', 3], text: 'A TREASURE MAP', emoji: '🗺️', color: '#2f8bff' },
    { at: ['p06', 5], text: 'A ROBOT', emoji: '🤖', color: '#22c55e' },
  ],
  end: { line: 'end', clip: ['biscuit', 10], title: ['WHAT WOULD', 'YOU WANT FOR', 'YOUR BIRTHDAY?'], sub: 'COMMENT BELOW', top: '#ff6fa8', bottom: '#ffb13d' },
  emoji: { birthday: '🎂', magic: '✨', dog: '🐶', words: '💬', bacon: '🥓', map: '🗺️', sky: '☁️', blank: '😐', robot: '🤖',
    fly: '🚀', toaster: '🍞', toast: '🍞', ever: '🎉', class: '🏫', teddy: '🧸', bear: '🧸' },
});
export const { makers, buildShots, overlay, style, captionStyle } = M;
