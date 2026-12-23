// "POV #5: School Day": just a normal school day... in this town. Scenes from In This Town: The First Follower,
// Ghost Boy, The Tooth Garden, Sleepy Leo, The Laundry Basket Kart, The Rain Cloud. Clips: [episode, shot number].
import { makeMontage } from '../montage_engine.js';

const M = await makeMontage({
  chip: '🏫 A NORMAL SCHOOL DAY',
  stampTitle: 'NEXT UP!',
  beats: [
    [['follow', 18], 0],
    [['ghost', 15], 'p02'],
    [['ghost', 16], ['p03', 6]],
    [['tooth', 17], 'p04'],
    [['tooth', 12], 'p05'],
    [['tooth', 19], ['p05', 6]],
    [['yawn', 21], 'p06'],
    [['yawn', 22], ['p06', 2]],
    [['yawn', 23], 'p07'],
    [['yawn', 2], ['p07', 4]],
    [['kart', 5], 'p08'],
    [['kart', 6], ['p08', 8]],
    [['kart', 7], ['p08', 11]],
    [['raincloud', 11], 'p09'],
  ],
  clock: [[0, '🕗 8:00 AM'], ['p02', '🕘 9:00 AM'], ['p04', '🕥 10:30 AM'], ['p06', '🕛 12:00 PM'], ['p08', '🕐 1:00 PM', '#ff3b4e']],
  rules: [
    { at: ['p02', 2], text: 'PICTURE DAY', emoji: '📸', color: '#2f8bff' },
    { at: ['p04', 1], text: 'SHOW & TELL', emoji: '🐉', color: '#22c55e' },
    { at: ['p06', 1], text: 'LUNCH', emoji: '🍕', color: '#ff8a00' },
    { at: ['p08', 10], text: 'NO RECESS!', emoji: '⛔', color: '#ff3b4e' },
  ],
  end: { line: 'end', clip: ['follow', 3], title: ["WHAT'S THE", 'WEIRDEST THING', 'AT YOUR SCHOOL?'], sub: 'COMMENT BELOW', top: '#22c55e', bottom: '#2f8bff' },
  emoji: { school: '🏫', picture: '📸', flash: '📸', scared: '😱', chair: '🪑', dragon: '🐉', hamster: '🐹', lunch: '🍕',
    yawns: '🥱', asleep: '💤', mayor: '👑', recess: '⛔', Forever: '⛔', normal: '🙂' },
});
export const { makers, buildShots, overlay, style, captionStyle } = M;
