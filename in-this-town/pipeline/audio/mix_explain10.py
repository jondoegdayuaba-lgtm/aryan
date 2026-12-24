"""Score + sound design for "Explained #10: Why does your stomach growl?".

Usage: venv/bin/python audio/mix_explain10.py render/ep/explain10/build
Writes <build>/mix.wav (48 kHz stereo).
Original music, the series' own (the instruments and many sounds are shared with #9, read from its mix): a quiet homework
afternoon (a clock, a sneaky pizz); every tummy growl is a low gurgling rumble with bubbly gloops (the loud one shakes the
room); Pepper's barks; a nervous slide whistle for "That wasn't me!" and a little betraying grr; the music stops for "what
is that noise?"; a whoosh into the giant see-through Max and the curious explainer groove; a brass stab for BORBORYGMI;
pops for the name tags, a rubbery boing for "stretchy", a flex stab for "muscle"; squelches as the food, the juice and the
air ride the squeeze; a toothpaste squirt; a crunchy bite; a muffled grr under the food; a hollow drip and a tick-tock
for "empty, every couple of hours"; a sweeping riser for the cleaning wave; the drum: a big echoing GRRRWWL and a BOOM;
a "nuh-uh" for "isn't asking for food"; scrubbing, soap bubbles and a sparkle for the dishes; a text-message whoosh and a
phone ding for the brain; a silent room and the loudest growl; a proud brass stab, laughter and the sting.
"""
import json, os, sys
import numpy as np
import soundfile as sf
from scipy import signal as sps
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from sfxlib import *  # noqa

B = sys.argv[1] if len(sys.argv) > 1 else 'render/ep/explain10/build'
TL = json.load(open(f'{B}/timeline.json'))
D = TL['duration']
L = {l['id']: l for l in TL['lines']}
w = lambda i, k: L[i]['words'][k]['s']
ls = lambda i: L[i]['s']
le = lambda i: L[i]['e']

music = Mix(D); sfx = Mix(D); amb = Mix(D)

# the instruments and sounds of #9 (marimba, glock, brass, stab, pz, strings, groove, pulse, the sound effects)
_src = open(os.path.join(HERE, 'mix_explain9.py')).read()
exec(_src[_src.index('# ---- instruments (the series\' own) ----'):_src.index('# ================= the score =================')])

# ---- key moments (the same formulas as the shot list) ----
tG1 = w('n01', 3) - 0.05
tS2, tG2 = w('n02', 0) - 0.1, w('n02', 2) - 0.05
tS3, tB1, tB2 = w('n02', 6) - 0.12, w('n02', 7), w('n02', 9) - 0.05
tS4, tG4 = ls('m1') - 0.1, le('m1') - 0.15
tS5 = ls('n03') - 0.1
tS6, tBor = ls('n04') - 0.1, w('n04', 4)
tS7 = ls('l1') - 0.1
tS8, tSt, tGut, tStr, tMus = ls('n05') - 0.1, w('n05', 1), w('n05', 4), w('n05', 7), w('n05', 10)
tS9, tFood, tJuice, tAir = ls('n06') - 0.1, w('n06', 4), w('n06', 5), w('n06', 7)
tTP = w('n06', 9); tS10 = tTP - 0.1
tS11, tBite = ls('n07') - 0.1, w('n07', 2) - 0.1
tS12, tMuf = w('n07', 3) - 0.1, w('n07', 5)
tS13, tEmp, tClk = ls('n08') - 0.1, w('n08', 5), w('n08', 6)
tS14, tWave = w('n08', 10) - 0.1, w('n08', 12)
tS15, tSq, tDrum = ls('n09') - 0.1, w('n09', 8), w('n09', 10)
tS16, tNo = ls('n10') - 0.1, w('n10', 3)
tDish, tSpark = w('n10', 7), w('n10', 10); tS17 = tDish - 0.15
tS18, tTxt, tArr = ls('n11') - 0.1, w('n11', 5), w('n11', 8) - 0.1
tS19, tG19 = ls('n12') - 0.1, w('n12', 4) - 0.05
tS20 = ls('m2') - 0.1
END = le('m2') + 0.25

# ---- new sounds for #10 ----
def tummy(d=1.2, seed=0, f0=75, bright=900):
    """a tummy growl: a low wobbling buzz with a gurgle in it"""
    r = np.random.default_rng(seed); t = tvec(d); k = t / d
    f = f0 * (1 + 0.35 * np.sin(2 * np.pi * r.uniform(0.6, 1.0) * t + r.uniform(0, 6)) + 0.12 * np.sin(2 * np.pi * 7 * t))
    ph = 2 * np.pi * np.cumsum(f) / SR
    tone = (2 * ((ph / (2 * np.pi)) % 1) - 1) * 0.6 + np.sin(ph * 2) * 0.3
    am = 0.55 + 0.45 * np.sin(2 * np.pi * np.cumsum(11 + 4 * np.sin(2 * np.pi * 1.3 * t)) / SR)
    gl = bp(r.normal(0, 1, secs(d)), 120, 700) * 0.5
    x = lp((tone + gl) * am, bright) * np.sin(np.pi * np.clip(k * 1.1, 0, 1)) ** 0.6
    return fade(x / (np.abs(x).max() + 1e-9), 0.05, 0.15)

def gloops(d, seed=0, rate=7):
    """bubbly little gloops in the tummy"""
    r = np.random.default_rng(seed); x = np.zeros(secs(d) + secs(0.3))
    for _ in range(int(d * rate)):
        i = r.integers(0, secs(d)); dd = r.uniform(0.06, 0.12); b = glide(r.uniform(140, 260), r.uniform(300, 520), dd) * np.exp(-tvec(dd) * 25)
        x[i:i + len(b)] += b * r.uniform(0.4, 1.0)
    return x[:secs(d)]

from elsfx import el_sfx
# real-sounding growls (ElevenLabs sound effects) layered over the synthesized rumble and gloops
EL_GROWL = {
    'small': ('short funny cartoon stomach growl, gurgling rumble, close up, no music', 1.4),
    'big': ('loud long hungry stomach growl, deep gurgling rumble, funny cartoon, no music', 1.9),
    'muffled': ('very quiet muffled stomach gurgle heard through a pillow, soft, no music', 1.1),
    'huge': ('enormous echoing stomach growl rumble like a deep drum in a big hall, cartoon, no music', 2.2),
}
def growl(t0, d=1.2, gain=0.05, seed=0, f0=75, bright=900, pan=0.0, kind=None):
    kind = kind or ('muffled' if bright < 400 else 'big' if gain >= 0.07 else 'small')
    sfx.add(tummy(d, seed, f0, bright), t0, gain * 0.55, pan)
    sfx.add(gloops(d * 0.9, seed + 50, 8), t0 + 0.1, gain * 0.3, pan + 0.15)
    text, ed = EL_GROWL[kind]; x = el_sfx(text, ed, tag=kind)
    x = fade(x[:secs(max(d + 0.4, 0.6))], 0.01, 0.25)
    sfx.add(x, t0 - 0.03, gain * (0.42 if kind != 'muffled' else 0.5), pan)

def bark(seed=0, f0=620):
    d = 0.2; t = tvec(d); k = t / d
    f = f0 * (1 + 0.25 * np.exp(-t * 30)) * (1 - 0.35 * k)
    ph = 2 * np.pi * np.cumsum(f) / SR
    x = (2 * ((ph / (2 * np.pi)) % 1) - 1) * 0.7 + bp(np.random.default_rng(seed).normal(0, 1, secs(d)), 500, 3000) * 0.5
    x = bp(x, 350, 3200) * np.exp(-t * 14) * (1 - np.exp(-t * 400))
    return fade(x / (np.abs(x).max() + 1e-9), 0.002, 0.04)

def squirt(d=1.2, seed=0):
    """toothpaste: a squeezy squelch, then the paste blorping out"""
    r = np.random.default_rng(seed); t = tvec(d)
    x = lp(r.normal(0, 1, secs(d)), 700) * (0.5 + 0.5 * np.sin(2 * np.pi * 6 * t) ** 2) * 0.5
    x += glide(240, 120, d) * 0.35 * (1 - t / d)
    return fade(x / (np.abs(x).max() + 1e-9), 0.05, 0.25)

def boom():
    return ov(soft_kick(0.9, 110, 36) * 1.2, soft_kick(0.5, 190, 90) * 0.5, lp(noise(0.4), 500) * np.exp(-tvec(0.4) * 9) * 0.4)

def scrub(d, seed=0, every=0.35):
    r = np.random.default_rng(seed); x = np.zeros(secs(d) + secs(0.4)); t = 0.0
    while t < d:
        dd = 0.26; s = bp(r.normal(0, 1, secs(dd)), 1800, 7000) * np.sin(np.pi * tvec(dd) / dd) ** 1.5
        i = secs(t); x[i:i + len(s)] += s * r.uniform(0.7, 1.0); t += every
    return x[:secs(d)]

def phone_ding():
    return ov(bell(1760, 0.9) * 0.7, bell(2637, 0.7) * 0.4)

def nuh_uh():
    return np.concatenate([glide(420, 380, 0.12) * np.exp(-tvec(0.12) * 8), np.zeros(secs(0.06)), glide(380, 300, 0.2) * np.exp(-tvec(0.2) * 6)])

def drip_echo():
    return ov(glide(1400, 2600, 0.05) * np.exp(-tvec(0.05) * 40), np.zeros(1))

# ================= the score =================
# 1. a quiet homework afternoon: a slow clock, a sneaky pizz; the first growl
for k in range(int(tS5 / 0.5)): sfx.add(tick(), 0.1 + k * 0.5, 0.008, 0.3 if k % 2 else -0.3)
sneak = ['D4', 'F4', 'A4', 'G#4', 'A4', 'F4', 'D4', 'E4']
for k, n_ in enumerate(sneak): music.add(pz(midi(nm(n_)), 0.3, 0.6), 0.15 + k * 0.3, 0.03, 0.18 if k % 2 else -0.18)
growl(tG1, 1.3, 0.05, 1, 78)
# 2. the loud one; the family turns; a "huh?"
for k, n_ in enumerate(['D4', 'F4', 'A4', 'D5']): music.add(pz(midi(nm(n_)), 0.3, 0.6), tS2 + 0.05 + k * 0.3, 0.026, 0.15)
growl(tG2, 1.6, 0.075, 2, 68, 1100)
music.add(lp(noise(0.6), 200) * np.exp(-tvec(0.6) * 5), tG2 + 0.05, 0.03)
sfx.add(huh(0.5), tG2 + 0.6, 0.008, 0.2)
# 3. Pepper's barks
_bk = el_sfx('one single short bark from a small friendly dog, close, no music', 0.6, tag='bark')
_bk = fade(_bk[:secs(0.42)], 0.003, 0.08)
sfx.add(bark(1, 640), tB1, 0.025, 0.2); sfx.add(bark(2, 600), tB2, 0.025, 0.2)
sfx.add(_bk, tB1 - 0.02, 0.05, 0.2); sfx.add(_bk, tB2 - 0.02, 0.046, 0.2)
sfx.add(cloth(0.4, 3), tS3 + 0.15, 0.012, 0.2)
# 4. "That wasn't me!": a nervous slide whistle up, the little betraying grr
sfx.add(slide_whistle(0.5, 600, 1400), tS4 + 0.05, 0.01)
music.add(stab(['D3', 'F3', 'A3'], 0.2, 2000), tS4 + 0.1, 0.02)
growl(tG4, 1.1, 0.035, 3, 92, 800)
# 5. "So what is that noise?": silence; three question bloops
music.add(stab(['A2', 'E3', 'A3', 'C4'], 0.3, 2200), tS5, 0.026)
for k, t_ in enumerate((w('n03', 1), w('n03', 3), w('n03', 4) - 0.05)): sfx.add(bloop(260 + 60 * k, 600 + 90 * k, 0.28), t_, 0.024, [-0.25, 0.25, 0][k])
# 6. into the giant see-through Max: a whoosh, the explainer groove; BORBORYGMI: a brass stab and a big growl
sfx.add(whoosh(0.8), tS6 - 0.05, 0.03)
groove(tS6, tS11 - 0.05, 0.034, CH_MIN, 'marimba', bpm=100)
music.add(stab(['A3', 'C4', 'E4', 'A4'], 0.4, 2800), tBor, 0.04)
music.add(cymbal(1.2, 3), tBor, 0.01)
growl(tBor - 0.1, 1.2, 0.045, 4, 70, 1000)
# 7. "Borbo-what?": a goofy boing
sfx.add(boing(200, 0.45), tS7 + 0.15, 0.02)
# 8. the name tags pop; "stretchy": a rubbery boing; "muscle": a flex stab
sfx.add(pop(), tSt, 0.022, 0.25); sfx.add(pop(), tGut, 0.022, -0.25)
sfx.add(stretch(0.6), tStr - 0.05, 0.012); sfx.add(boing(160, 0.5), tStr + 0.45, 0.02)
music.add(stab(['E3', 'G#3', 'B3', 'E4'], 0.3, 2600), tMus, 0.024)
# 9. food, juice, air ride the squeeze: squelches and a gulp and a bubble
sfx.add(squish(0.5, 1), tS9 + 0.1, 0.024)
sfx.add(squish(0.45, 2), tFood, 0.026, -0.15); sfx.add(gulp(3), tJuice, 0.03, 0.1); sfx.add(bubbles(0.5, 4, 14), tAir, 0.02, 0.2)
for k in range(4): sfx.add(squish(0.3, 5 + k), tFood + 0.5 + k * 0.42, 0.012, 0.2 * (-1) ** k)
# 10. toothpaste
sfx.add(squirt(1.3, 6), tTP, 0.03)
sfx.add(squeak(0.22), tTP + 0.1, 0.008)
# 11. the bite: crunch, chew
sfx.add(crunch(0.35, 7), tBite + 0.1, 0.035); sfx.add(chomp(8), tBite + 0.45, 0.024); sfx.add(chomp(9), tBite + 0.75, 0.02)
# 12. full: the food drops in (plops), and the growl comes out muffled
for k in range(6): sfx.add(plop(), tS12 + 0.1 + k * 0.12, 0.012, 0.25 * (-1) ** k)
growl(tMuf - 0.1, 1.0, 0.026, 10, 80, 280)
# 13. empty: the groove drops out; a hollow drip, a sleepy little snore; tick-tock for "every couple of hours"
music.add(pad([midi(nm('A2')), midi(nm('E3')), midi(nm('C4'))], tS15 - tS13, cutoff=700, a=0.4, r=0.6), tS13, 0.03)
sfx.add(drip_echo(), tEmp, 0.014); sfx.add(drip_echo(), tEmp + 0.45, 0.01)
for k in range(6): sfx.add(tick(), tClk + k * 0.3, 0.016, 0.3 if k % 2 else -0.3)
sfx.add(ov(bell(1318, 0.6), bell(1046, 0.6) * 0.6), tClk + 1.85, 0.016)
# 14. the cleaning wave: a sweeping riser and a whoosh through the gut
sfx.add(riser(1.0, 300, 2400), tWave - 0.3, 0.016)
sfx.add(whoosh(1.2), tWave + 0.2, 0.026, -0.2)
sfx.add(squish(0.6, 11), tWave + 0.1, 0.018)
# 15. "air and juice": hollow bubbles; the squeeze: a giant echoing GRRRWWL; "like a drum": BOOM
amb.add(bubbles(tSq - tS15, 12, 6), tS15, 0.012)
growl(tSq - 0.12, 1.3, 0.085, 13, 62, 1300, kind='huge')
sfx.add(boom(), tDrum + 0.12, 0.08)
sfx.add(boom(), tDrum + 0.55, 0.04)
music.add(cymbal(1.4, 4), tDrum + 0.12, 0.012)
# 16. "isn't asking for food": a nuh-uh; the explainer groove back, brighter
sfx.add(nuh_uh(), tNo, 0.02)
groove(tS16, tS18 - 0.05, 0.032, CH_MAJ, 'glock', drums=True, bpm=104)
# 17. the dishes: scrubbing, soap bubbles, a sparkle
sfx.add(scrub(tS18 - tS17, 14), tS17 + 0.1, 0.022, 0.1)
sfx.add(bubbles(tS18 - tS17, 15, 10), tS17 + 0.2, 0.014, -0.2)
sfx.add(ov(bell(2093, 1.2), sparkle(0.9, 5, 18) * 0.5), tSpark, 0.024)
# 18. the text: a swoosh up the nerve, a phone ding at the brain, a hungry little grr
music.add(pad([midi(nm('F3')), midi(nm('A3')), midi(nm('C4')), midi(nm('E4'))], tS19 - tS18 + 0.2, cutoff=900, a=0.4, r=0.4), tS18, 0.03)
pulse(tS18, tS19 - 0.05, 0.022, bpm=104)
sfx.add(riser(tArr - tTxt + 0.1, 400, 3000), tTxt - 0.1, 0.014)
sfx.add(phone_ding(), tArr, 0.035)
sfx.add(blip(1600, 0.06), tTxt - 0.05, 0.012)
# 19. a quiet room: no music, just the clock; then the loudest growl
for k in range(int((tG19 - tS19) / 0.5) + 1): sfx.add(tick(), tS19 + 0.05 + k * 0.5, 0.01, 0.3 if k % 2 else -0.3)
growl(tG19, 1.5, 0.085, 16, 64, 1200)
music.add(lp(noise(0.7), 200) * np.exp(-tvec(0.7) * 5), tG19 + 0.05, 0.035)
# 20. "It's just doing the dishes!": a proud brass stab; Lily and Dad crack up; the sting and the end card
music.add(stab(['D3', 'F#3', 'A3', 'D4'], 0.35, 2600), tS20 + 0.1, 0.035)
for k, n_ in enumerate(['D4', 'F#4', 'A4']): music.add(pz(midi(nm(n_)), 0.3, 0.6), tS20 + 0.5 + k * 0.28, 0.028, 0.15)
sfx.add(laugh(1.0, 2, 520), w('m2', 4), 0.018, 0.25); sfx.add(laugh(1.0, 3, 300), w('m2', 4) + 0.15, 0.016, 0.1)
music.add(stab(['D3', 'A3', 'D4', 'F#4', 'A4'], 0.5, 2800), END - 0.05, 0.04)
music.add(cymbal(1.6, 2), END - 0.05, 0.012)
growl(END + 0.3, 1.0, 0.03, 17, 80, 900)
for k, n_ in enumerate(['D5', 'F#5', 'A5', 'D6']): music.add(glock(midi(nm(n_)), 1.2), END + 0.2 + k * 0.12, 0.02, 0.2 * (-1) ** k)
sfx.add(whoosh(0.5), END - 0.2, 0.015)

# ================= assemble =================
_asm = _src[_src.index('# ================= assemble ================='):]
exec(_asm)
