// "POV #6: Dog Life": you're a dog in this town. Scenes from In This Town: One Word, Ghost Boy, The Hide-and-Seek
// Champion, The Floor Is Lava, Biscuit Talks. Clips: [episode, shot number].
import { makeMontage } from '../montage_engine.js';

const M = await makeMontage({
  chip: '🐶 DOG LIFE',
  stampTitle: 'DOG RULE!',
  beats: [
    [['oneword', 2], 0],
    [['ghost', 9], 'p02'],
    [['hide', 7], 'p03'],
    [['lava', 2], 'p04'],
    [['lava', 5], ['p04', 8]],
    [['lava', 6], ['p04', 13]],
    [['oneword', 3], 'p05'],
    [['oneword', 4], ['p05', 5]],
    [['oneword', 17], 'p06'],
    [['oneword', 18], ['p06', 4]],
    [['oneword', 19], 'p07'],
    [['biscuit', 6], 'p08'],
    [['biscuit', 7], ['p08', 5]],
    [['biscuit', 8], 'p09'],
  ],
  clock: [[0, '📅 MONDAY'], ['p04', '🕒 FRIDAY 3 PM', '#ff3b4e'], ['p05', '📅 SATURDAY'], ['p08', '🎂 BIRTHDAY!']],
  rules: [
    { at: ['p02', 10], text: 'SCARED = INVISIBLE', emoji: '👻', color: '#22c55e' },
    { at: ['p04', 7], text: 'FRIDAY 3PM = LAVA', emoji: '🌋', color: '#ff3b4e' },
    { at: ['p05', 3], text: 'ONE WORD. EVER.', emoji: '💬', color: '#2f8bff' },
    { at: ['p08', 7], text: 'BIRTHDAY = TALK ALL DAY', emoji: '🎂', color: '#a855f7' },
  ],
  end: { line: 'end', clip: ['biscuit', 9], title: ['IF YOUR PET', 'COULD TALK...', 'WHAT WOULD IT SAY?'], sub: 'COMMENT BELOW', top: '#ffb13d', bottom: '#ff6fa8' },
  emoji: { dog: '🐶', invisible: '👻', hide: '🙈', tail: '🐕', lava: '🌋', word: '💬', poodle: '🐩',
    TV: '📺', Boring: '😑', birthday: '🎂', bacon: '🥓' },
});
export const { makers, buildShots, overlay, style, captionStyle } = M;
