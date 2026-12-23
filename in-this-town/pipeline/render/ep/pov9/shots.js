// "POV #9: Grandpa": you're Grandpa in this town. Scenes from In This Town: Grandpa's Best Friend, The Toaster Robot,
// Screen Time, The Hide-and-Seek Champion. Clips: [episode, shot number].
import { makeMontage } from '../montage_engine.js';

const M = await makeMontage({
  chip: '👴 GRANDPA LIFE',
  stampTitle: 'GRANDPA RULE!',
  beats: [
    [['grandpa', 5], 0],
    [['grandpa', 1], 'p02'],
    [['grandpa', 3], ['p02', 6]],
    [['grandpa', 16], ['p02', 9]],
    [['grandpa', 19], 'p03'],
    [['grandpa', 20], ['p03', 6]],
    [['grandpa', 22], 'p04'],
    [['grandpa', 23], ['p04', 5]],
    [['toaster', 8], 'p05'],
    [['toaster', 9], ['p05', 10]],
    [['toaster', 11], ['p05', 13]],
    [['aging', 7], 'p06'],
    [['aging', 11], ['p06', 8]],
    [['aging', 13], ['p06', 12]],
    [['hide', 1], 'p07'],
    [['hide', 2], ['p07', 10]],
    [['hide', 3], ['p07', 15]],
    [['hide', 40], 'p08'],
    [['hide', 41], ['p08', 2]],
    [['hide', 37], ['p08', 5]],
  ],
  clock: [[0, '🏡 THE PORCH'], ['p02', '🎉 KID AGAIN DAY'], ['p03', '🛹 THE SKATE PARK'], ['p04', '🍦 ICE CREAM TRUCK'],
    ['p05', '🔧 THE GARAGE'], ['p06', '📱 BREAKFAST'], ['p07', '🙈 HIDE AND SEEK DAY'], ['p08', '🦆 THE DUCK POND']],
  rules: [
    { at: ['p02', 7], text: 'ONCE A YEAR = AGE 10', emoji: '🧒', color: '#22c55e' },
    { at: ['p05', 4], text: 'EVERY KID GETS A ROBOT', emoji: '🤖', color: '#6b5bd6' },
    { at: ['p06', 3], text: 'PHONE CHECK = +1 YEAR', emoji: '📱', color: '#ff4f9a' },
    { at: ['p07', 7], text: 'TOWN HIDE AND SEEK', emoji: '🙈', color: '#f59e0b' },
  ],
  end: { line: 'end', clip: ['hide', 52], title: ['WOULD YOU WANT', 'TO BE GRANDPA?'], sub: 'COMMENT BELOW', top: '#3aa0ff', bottom: '#ffd34d' },
  emoji: { Grandpa: '👴', ten: '🔟', Glasses: '👓', kickflip: '🛹', ice: '🍦', freeze: '🥶', robot: '🤖', toaster: '🍞',
    phone: '📱', older: '👴', hide: '🙈', forty: '🏆', bench: '🪑', newspaper: '📰' },
});
export const { makers, buildShots, overlay, style, captionStyle } = M;
