"""Score + sound design for "Pick Your Racer #2: Candy Obby".

Usage: venv/bin/python audio/mix_race2.py render/ep/race2/build
Writes <build>/mix.wav (48 kHz stereo).
Original music (the same instruments as #1, a new key and tunes): a bouncy candy-shop groove for the lineup (claps, bells),
the countdown drone with three beeps and the GO horn, a driving race theme in F major (kick, snare, hats, a pumping bass,
brass stabs, a whistly lead), "wah-wah" stings at each elimination, a tense tremolo when the bridge cracks (the music cuts
out, a heartbeat), a big riser for the jump, and a victory fanfare for the crown.
Sounds: a crowd, running feet, the lollipop spinners swooshing, the BONK, jelly boings, donuts rumbling, the cannon POP,
gumballs whizzing past, the BOOM, chocolate splashes, the candy bridge cracking and snapping, the landing, confetti.
The real-sounding layers are ElevenLabs sound effects (cached in audio/.el_sfx); shared instruments come from
mix_legend8.py, mix_legend10.py and mix_race1.py.
"""
import json, os, sys
import numpy as np
import soundfile as sf
from scipy import signal as sps
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from sfxlib import *  # noqa
from elsfx import el_sfx

B = sys.argv[1] if len(sys.argv) > 1 else 'render/ep/race2/build'
TL = json.load(open(f'{B}/timeline.json'))
D = TL['duration']
L = {l['id']: l for l in TL['lines']}
w = lambda i, k: L[i]['words'][k]['s']
ls = lambda i: L[i]['s']
le = lambda i: L[i]['e']

music = Mix(D); sfx = Mix(D); amb = Mix(D)
N = None
_src = open(os.path.join(HERE, 'mix_legend8.py')).read()
exec(_src[_src.index('# ---- instruments ----'):_src.index('# ---- the cuts')])
exec(_src[_src.index('# ---- winter sounds ----'):_src.index('# ---- the themes')])
_src10 = open(os.path.join(HERE, 'mix_legend10.py')).read()
exec(_src10[_src10.index('# ---- new instruments ----'):_src10.index('# ---- the legend theme')])
_srcr = open(os.path.join(HERE, 'mix_race1.py')).read()
exec(_srcr[_srcr.index('# ---- new instruments ----\ndef clap'):_srcr.index('# the race tune')])
CH.update({'Bb': ['D4', 'F4', 'A#4'], 'C7': ['E4', 'G4', 'A#4'], 'Gm': ['D4', 'G4', 'A#4']})
ROOT.update({'Bb': 'A#1', 'C7': 'C2', 'Gm': 'G1'})

# ---- the timings (the same formulas as the shot list) ----
TG = w('c1', 3)
TS = w('c3', 5); TSS = TS + 0.85
TT1 = w('c4', 3); TT2 = w('c4', 5); TTS = w('c4', 7)
TD0 = 25.6; TBZ = 29.457; TBE = 30.75; TBS = TBE + 0.816
F = [32.62, 34.07, 36.35, 37.95]
TSU = w('c6', 6); TSUS = TSU + 1.05
TCR = w('c8', 9); TOP = w('c9', 1); TJ = w('c9', 5); TL_ = TJ + 0.9; TBK = TJ - 0.07; TGS = TBK + 1.01
TW = w('c10', 0); TPOD = w('c10', 2) - 0.1; END = le('c11') + 0.3
OUTS = {'splash': w('c3', 9), 'tango': w('c4', 8), 'blaze': TBS - 0.1, 'sunny': w('c6', 7), 'grape': TGS - 0.4}
JL = []   # jelly landings
for dl in (0, 0.3, 0.15, -0.1): JL += [20.35 + dl, 21.15 + dl, 21.95 + dl, 22.75 + dl]
JL += [TT1, TT2]

# ---- tunes (F major) ----
RACE_TUNE = [(0, 'A5', 0.5), (0.5, 'C6', 0.5), (1, 'F6', 1), (2, 'E6', 0.5), (2.5, 'C6', 0.5), (3, 'G5', 1),
             (4, 'A#5', 0.5), (4.5, 'D6', 0.5), (5, 'F6', 0.75), (5.75, 'D6', 0.25), (6, 'C6', 0.5), (6.5, 'A#5', 0.5), (7, 'A5', 1),
             (8, 'G5', 0.5), (8.5, 'A#5', 0.5), (9, 'D6', 1), (10, 'C6', 0.5), (10.5, 'A#5', 0.5), (11, 'G5', 1),
             (12, 'C6', 0.5), (12.5, 'E6', 0.5), (13, 'G6', 0.75), (13.75, 'F6', 0.25), (14, 'E6', 0.5), (14.5, 'D6', 0.5), (15, 'C6', 1)]
LINEUP_TUNE = [(0, 'C6', 0.5), (1, 'A5', 0.5), (1.5, 'C6', 0.5), (2.5, 'D6', 0.5), (3, 'C6', 1),
               (4, 'A#5', 0.5), (5, 'G5', 0.5), (5.5, 'A#5', 0.5), (6.5, 'C6', 0.5), (7, 'A5', 1)]

# ================= the score =================
c1 = ls('c1')
groove(0.0, c1 - 0.2, 126, 0.05, ['F', 'C', 'Dm', 'Bb'], LINEUP_TUNE, claps=True, bells=True, stabs=False)
music.add(fade(riser(1.4, 200, 2400), 0.05, 0.05), c1 - 1.45, 0.012)
music.add(cymbal(1.2), w('h2', 2) - 0.05, 0.01)
for k, n_ in enumerate(['F5', 'A5', 'C6', 'F6']): music.add(glock(midi(nm(n_)), 0.9), w('h2', 2) + k * 0.06, 0.016, 0.25)
music.add(shimmer(1.4, 2794), w('h2', 2), 0.012)
# the countdown
music.add(fade(drone(87.3, TG - c1 + 0.2), 0.2, 0.1), c1 - 0.1, 0.02)
for k in range(int((TG - c1) / 0.25)): music.add(tick(), c1 + k * 0.25, 0.008, 0.2)
for k in range(3): sfx.add(beep(698, 0.22), w('c1', k), 0.03)
sfx.add(beep(1397, 0.75), TG - 0.02, 0.034)
music.add(cymbal(1.6, 2), TG, 0.016)
# the race: the driving theme from GO until the bridge cracks
groove(TG, TCR - 0.08, 152, 0.05, ['F', 'C', 'Dm', 'Bb'], RACE_TUNE)
for n_, t_ in OUTS.items(): wahwah(t_ + 0.05, 0.035)
# the crack: the music cuts; a tremolo string chord, a heartbeat, a riser to the jump
music.add(cymbal(1.0, 3), TCR - 0.05, 0.012)
music.add(fade(strings(['F3', 'C4', 'F4', 'G#4'], TJ - TCR + 0.2, 1500, 0.5, 0.6) * (1 + 0.6 * np.sin(2 * np.pi * 11 * tvec(TJ - TCR + 0.2))), 0.05, 0.1), TCR, 0.02)
heartbeat(TCR + 0.15, 3, 0.04, 0.62, mix=music)
music.add(fade(riser(TJ - TOP, 300, 3200), 0.05, 0.02), TOP, 0.014)
# the jump: a big hit and the victory fanfare when he wins
music.add(cymbal(1.8, 4), TJ, 0.02)
music.add(fade(timp(87.3, 1.0), 0.002, 0.3), TJ, 0.035)
music.add(cymbal(2.4, 5), TW, 0.03)
for k, (n_, d) in enumerate([('C5', 0.18), ('F5', 0.18), ('A5', 0.18), ('C6', 0.7)]):
    music.add(stab([n_], d, 2800), TW + k * 0.16, 0.05)
music.add(stab(['F4', 'A4', 'C5', 'F5'], 1.4, 2600), TW + 0.64, 0.05)
WIN_TUNE = [(0, 'F6', 0.5), (0.5, 'C6', 0.5), (1, 'A5', 0.5), (1.5, 'C6', 0.5), (2, 'F6', 1), (3, 'G6', 1),
            (4, 'A6', 0.5), (4.5, 'G6', 0.5), (5, 'F6', 0.5), (5.5, 'E6', 0.5), (6, 'F6', 2)]
groove(TW + 1.3, END + 1.0, 128, 0.045, ['F', 'Bb', 'C', 'F'], WIN_TUNE, claps=True, bells=True)
music.add(fade(stab(['F4', 'A4', 'C5', 'F5'], 2.0, 2400), 0.01, 1.2), END + 0.6, 0.04)

# ================= sounds =================
E = {}
E['crowd'] = el_sfx('a big excited stadium crowd cheering and clapping at a fun kids obstacle race, outdoors, no music', 10, tag='crowd')
E['feet'] = el_sfx('several kids sprinting fast on a hollow plastic platform, quick light footsteps, no voices, no music', 4, tag='feet')
E['bonk'] = el_sfx('a cartoon BONK, a padded spinning bar smacking someone, hollow comedic hit with a boing, no music', 1.0, tag='bonk')
E['fall'] = el_sfx('a cartoon falling whistle, long descending slide whistle as someone falls far away, no music', 2.2, tag='fall')
E['ding'] = el_sfx('a single bright twinkle star ding, magical sparkle chime, no music', 1.2, tag='ding')
E['confetti'] = el_sfx('a confetti cannon party popper blast with paper confetti fluttering down, no music', 1.6, tag='confetti')
E['whoosh'] = el_sfx('a fast whoosh of someone running past very quickly, no music', 0.8, tag='whoosh')
E['choc'] = el_sfx('a cartoon character plopping into a river of thick melted chocolate, a big gloopy splash, no music', 1.4, tag='choc')
E['jelly'] = el_sfx('a big wobbly jelly bounce, a squishy wet cartoon boing, no music', 0.8, tag='jelly')
E['donut'] = el_sfx('giant heavy donuts rolling fast across a wooden floor, a deep rumbling roll, no music', 4.0, tag='donut')
E['cannon'] = el_sfx('a cartoon cannon firing a giant gumball, a big hollow POP with a puff of air, no music', 1.2, tag='cannon')
E['gboom'] = el_sfx('a giant rubber gumball smashing into someone, a huge comedic BOOM impact with a boing, no music', 1.2, tag='gboom')
E['crack'] = el_sfx('a hard candy bridge cracking and creaking, sugary crunchy cracks spreading, no music', 1.6, tag='crack')
E['snap'] = el_sfx('a big hard candy cane bridge snapping in half and breaking apart, crunchy crack and crumble, no music', 1.4, tag='snap')

def el(key, t0, d, gain, pan=0.0, fi=0.01, fo=0.15, mix=None, off=0.0):
    x = E[key][secs(off):secs(off + d)]
    (mix or sfx).add(fade(x, fi, fo), t0, gain, pan)

def crowd_bed(a, b, gain, off=0.0):
    t = a; k = 0
    while t < b - 0.1:
        d = min(b - t + 0.3, 9.5); el('crowd', t, d, gain, 0.0, 0.4, 0.5, mix=amb, off=(off + k * 2.3) % 0.5)
        if t + d >= b: break
        t += d - 0.5; k += 1

crowd_bed(0.0, c1, 0.008)
crowd_bed(c1, TG, 0.004)
crowd_bed(TG, TCR, 0.007, 0.2)
crowd_bed(TCR, TW, 0.002, 0.1)
crowd_bed(TW, END + 1.0, 0.012, 0.3)
amb.add(fade(cheer(2.5, 4), 0.01, 0.6), TG + 0.05, 0.008)
amb.add(fade(cheer(3.0, 9), 0.01, 0.8), TW + 0.05, 0.012)
# the hook: the gumball plops into the chocolate river
el('fall', w('h2', 12) - 0.8, 0.8, 0.012, 0.1, 0.05, 0.1, off=1.0)
el('choc', w('h2', 12) - 0.05, 1.4, 0.035, 0.1, 0.003, 0.3)
# GO: the barrier swings up; feet; Pickle's nervous squeak
sfx.add(whoosh(0.4), TG + 0.02, 0.01, -0.2)
el('feet', TG + 0.1, 3.8, 0.02, 0.0, 0.05, 0.6)
el('feet', ls('c3'), 3.6, 0.014, -0.1, 0.1, 0.5, off=0.3)
# the lollipop spinners: swooshes as the arms go round; BONK; Splash's fall and splash
for k in range(5): sfx.add(whoosh(0.45), ls('c3') + 0.2 + k * 0.62, 0.009, 0.3 - 0.15 * k)
el('bonk', TS - 0.03, 1.0, 0.05, 0.0, 0.003, 0.2)
el('fall', TS + 0.15, 0.75, 0.016, -0.2, 0.05, 0.1, off=0.5)
el('choc', TSS - 0.03, 1.4, 0.045, -0.1, 0.003, 0.3)
amb.add(fade(ooh(1.6, 3), 0.05, 0.4), TS + 0.15, 0.01)
# the jelly: a squishy boing for every landing; Tango's big bounce up; the fall; SPLASH
for t_ in sorted(JL): el('jelly', t_ - 0.02, 0.8, 0.02 if t_ not in (TT1, TT2) else 0.035, (hash(round(t_, 2)) % 7 - 3) * 0.08, 0.003, 0.3)
sfx.add(fade(glide(300, 1300, 0.7), 0.05, 0.2), TT2 + 0.05, 0.008, 0.1)
el('fall', TT2 + 0.6, TTS - TT2 - 0.55, 0.018, 0.2, 0.05, 0.1, off=0.2)
el('choc', TTS - 0.03, 1.4, 0.05, 0.2, 0.003, 0.3)
amb.add(fade(laugh(1.2, 9, 150, 260), 0.05, 0.3), TTS + 0.3, 0.008)
# the donuts: a rolling rumble; Blaze caught (BONK) and spinning (whooshes); the drop; the splash
el('donut', TD0, 4.0, 0.03, 0.1, 0.3, 0.5)
el('donut', TD0 + 3.6, 2.5, 0.022, -0.2, 0.2, 0.6, off=0.8)
el('bonk', TBZ - 0.02, 1.0, 0.04, -0.1, 0.003, 0.2)
for k in range(3): sfx.add(whoosh(0.4), TBZ + 0.3 + k * 0.42, 0.01, -0.2)
el('fall', TBE, TBS - TBE + 0.05, 0.018, -0.3, 0.05, 0.05, off=0.3)
el('choc', TBS - 0.03, 1.4, 0.05, -0.2, 0.003, 0.3)
amb.add(fade(ooh(1.4, 6), 0.05, 0.4), TBZ + 0.4, 0.01)
# the gumball cannon: four POPs, each gumball whizzing past; BOOM on Sunny; the crown flies off; the splash
for k, f in enumerate(F):
    el('cannon', f - 0.03, 1.2, 0.04 if k != 1 else 0.05, 0.35, 0.003, 0.3)
    if k != 1: el('whoosh', f + 0.2, 0.8, 0.026, 0.3 - 0.6 * (k % 2))
el('gboom', TSU - 0.03, 1.2, 0.06, 0.0, 0.003, 0.3)
el('ding', TSU + 0.4, 1.0, 0.014, 0.25)
el('fall', TSU + 0.35, TSUS - TSU - 0.3, 0.018, -0.1, 0.05, 0.05, off=0.6)
el('choc', TSUS - 0.03, 1.4, 0.05, -0.1, 0.003, 0.3)
amb.add(fade(ooh(1.6, 12), 0.05, 0.4), TSU + 0.2, 0.012)
# Pickle sleepwalking past the gumballs: feet, and a little "huh?" crowd laugh at the near miss
el('feet', ls('c7'), 3.0, 0.012, 0.0, 0.2, 0.6, off=0.6)
amb.add(fade(laugh(1.0, 5, 150, 260), 0.05, 0.3), F[2] + 0.5, 0.006)
# the bridge: cracking, then the snap; the crowd gasps; Grape falls; the splash
el('crack', TCR - 0.08, 1.6, 0.04, 0.0, 0.01, 0.4)
sfx.add(glock(midi(nm('C7')), 0.6), TOP + 0.02, 0.016, 0.0)
sfx.add(boing(500, 900, 0.18) * 0.6, TOP + 0.05, 0.01, 0.0)
el('snap', TBK - 0.03, 1.4, 0.05, 0.0, 0.003, 0.3)
amb.add(fade(ooh(1.5, 14), 0.05, 0.4), TBK + 0.1, 0.012)
el('fall', TBK + 0.2, TGS - TBK - 0.15, 0.016, 0.2, 0.05, 0.05, off=0.2)
el('choc', TGS - 0.03, 1.4, 0.045, 0.2, 0.003, 0.3)
# the jump: a big whoosh; the landing thud
el('whoosh', TJ - 0.05, 0.8, 0.034, 0.0)
sfx.add(fade(soft_kick(0.4, 90, 40), 0.002, 0.2), TL_, 0.045, 0.0)
# the podium: the crown, confetti
el('confetti', TW + 0.05, 1.6, 0.035, 0.0, 0.003, 0.5)
el('confetti', w('c10', 7) - 0.05, 1.6, 0.04, 0.1, 0.003, 0.5)
for k, n_ in enumerate(['C7', 'F7', 'A7']): sfx.add(glock(midi(nm(n_)), 0.7), w('c10', 7) + 0.1 + k * 0.06, 0.012, 0.2)

# ================= assemble =================
_src9 = open(os.path.join(HERE, 'mix_race1.py')).read()
exec(_src9[_src9.index('# ================= assemble ================='):])
