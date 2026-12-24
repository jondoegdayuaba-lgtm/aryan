"""Score + sound design for "Explained #11: Why do you get goosebumps?".

Usage: venv/bin/python audio/mix_explain11.py render/ep/explain11/build
Writes <build>/mix.wav (48 kHz stereo).
Original music, the series' own (the instruments and many sounds are shared with #9, read from its mix): the bumps pop up
along Max's arm (a run of tiny pops), a whoosh into the giant skin and every hair springs up (a cascade of boings); a
sneaky pizz as Max runs out the back door through crunchy snow, a tape-stop when he freezes, a cold wind and chattering
teeth for "Brrr!"; a riser and a whoosh for "zoom in"; the curious explainer groove inside the skin, a glow chime for the
pocket, a flex stab for the muscle; the groove drops to an icy pad for "cold", a message zips along the nerve, and a BIG
stab with a cascade of boings when they all squeeze; a rubbery stretch as the hair is pulled up, a bloop as the skin bunches;
a brass stab for GOOSEBUMP and a goose honk; a slide whistle down for "Eww!"; a warm groove for the cat (a meow, a fluffy
poof, a warm swell); the dog's bark, the cat's HISS and a huge poof, a whimper as the dog backs off; a sad slide for "too
thin to help"; two poofs for "much, much hairier"; a jump-scare stab and a gasp; a cheerful tune from the kitchen speaker;
a proud stab, laughter and the sting.
"""
import json, os, sys
import numpy as np
import soundfile as sf
from scipy import signal as sps
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from sfxlib import *  # noqa

B = sys.argv[1] if len(sys.argv) > 1 else 'render/ep/explain11/build'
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
from elsfx import el_sfx

# ---- key moments (the same formulas as the shot list) ----
tPop, tCut, tPuff = w('n01', 0) - 0.05, w('n01', 4) - 0.1, w('n01', 6) - 0.05
tRun, tStop = ls('n02') - 0.1, w('n02', 7) - 0.1
tS3, tBrr, tArm, tQ = ls('m1') - 0.1, w('m1', 0), w('m1', 1) - 0.1, w('m1', 6)
tS5, tZoom, tFlash = ls('n03') - 0.1, w('n03', 1), le('n03')
tS6, tHair, tPocket = ls('n04') - 0.1, w('n04', 1), w('n04', 10)
tS7, tMus = ls('n05') - 0.1, w('n05', 8)
tS8, tCold, tMsg, tSq = ls('n06') - 0.1, w('n06', 3), w('n06', 6) - 0.1, w('n06', 12) - 0.05
tS9, tPull, tBunch, tBump = ls('n07') - 0.1, w('n07', 2), w('n07', 12) - 0.1, w('n07', 15)
tS10, tGB, tGoose = ls('n08') - 0.1, w('n08', 2), w('n08', 12)
tS11, tEw = ls('l1') - 0.15, w('l1', 0)
tS12, tSuper = ls('n09') - 0.1, w('n09', 7)
tS13, tFluff, tWarm, tJack = ls('n10') - 0.1, w('n10', 0), w('n10', 3) - 0.1, w('n10', 11)
tS14, tWoof, tBig, tBack = ls('n11') - 0.1, w('n11', 6) - 0.25, w('n11', 8) - 0.1, w('n11', 12)
tS15, tThin = ls('n12') - 0.1, w('n12', 7)
tS16, tM1, tM2 = ls('n13') - 0.1, w('n13', 10), w('n13', 11)
tS17, tSur, tSong, tGB2 = ls('n14') - 0.1, w('n14', 3) - 0.1, w('n14', 7) - 0.15, w('n14', 12)
tS18 = ls('n15') - 0.1
tS19, tFur = ls('m2') - 0.1, w('m2', 4)
END = le('m2') + 0.25

# ---- new sounds for #11 ----
def pops(n, d, seed=0, f0=900, f1=1800):
    """a quick run of tiny pops (bumps popping up)"""
    r = np.random.default_rng(seed); x = np.zeros(secs(d) + secs(0.2))
    for k in range(n):
        i = secs(d * k / n + r.uniform(0, d / n * 0.6)); dd = 0.05
        b = glide(r.uniform(f0, f1) * 0.6, r.uniform(f0, f1), dd) * np.exp(-tvec(dd) * 60)
        x[i:i + len(b)] += b * r.uniform(0.5, 1.0)
    return x

def springs(n, d, seed=0):
    """a cascade of little springy boings (hairs standing up)"""
    r = np.random.default_rng(seed); x = np.zeros(secs(d) + secs(0.5))
    for k in range(n):
        i = secs(d * k / n); b = boing(r.uniform(260, 420), 0.32)
        x[i:i + len(b)] += b * r.uniform(0.5, 0.9)
    return x

def chatter(d=1.2, seed=0, rate=17):
    """teeth chattering: fast little clicks"""
    r = np.random.default_rng(seed); x = np.zeros(secs(d) + secs(0.1)); t = 0.0
    while t < d:
        c = bp(r.normal(0, 1, secs(0.012)), 2500, 7000) * np.exp(-tvec(0.012) * 300)
        i = secs(t); x[i:i + len(c)] += c * r.uniform(0.6, 1.0); t += 1 / rate * r.uniform(0.8, 1.2)
    return x[:secs(d)]

def poof(d=0.6, seed=0, big=False):
    """fur fluffing out: a soft airy whump"""
    r = np.random.default_rng(seed); t = tvec(d)
    x = bp(r.normal(0, 1, secs(d)), 200, 2500 if big else 1600) * np.exp(-t * (5 if big else 8)) * (1 - np.exp(-t * 200))
    if big:
        k_ = soft_kick(0.4, 90, 40)[:secs(d)]; x[:len(k_)] += k_ * 0.6
    return fade(x / (np.abs(x).max() + 1e-9), 0.003, 0.1)

def speaker_tune(t0, t1, gain=0.03):
    """a cheerful little tune from the kitchen speaker (band-limited like a small speaker)"""
    mel = ['C5', 'E5', 'G5', 'E5', 'F5', 'A5', 'G5', 'E5', 'D5', 'F5', 'E5', 'C5', 'D5', 'G4', 'C5', '-']
    bass = ['C3', 'C3', 'F2', 'F2', 'G2', 'G2', 'C3', 'C3']
    beat = 60 / 124 / 2; d = t1 - t0; buf = np.zeros(secs(d) + SR)
    k = 0; t = 0.0
    while t < d - 0.2:
        n_ = mel[k % len(mel)]
        if n_ != '-':
            s = marimba(midi(nm(n_)), 0.5); i = secs(t); buf[i:i + len(s)] += s * 0.8
        if k % 2 == 0:
            b = pluck(midi(nm(bass[(k // 2) % len(bass)])), 0.4, 0.4, k); i = secs(t); buf[i:i + len(b)] += b * 0.5
        if k % 4 == 2:
            c = bp(noise(0.05), 3000, 9000) * np.exp(-tvec(0.05) * 60); i = secs(t); buf[i:i + len(c)] += c * 0.3
        t += beat; k += 1
    buf = bp(buf, 350, 4500)
    music.add(fade(buf[:secs(d)], 0.05, 0.3), t0, gain, 0.35)

EL = lambda text, d, tag: el_sfx(text, d, tag=tag)
_bk = fade(el_sfx('one single short bark from a small friendly dog, close, no music', 0.6, tag='bark')[:secs(0.42)], 0.003, 0.08)
_door = fade(EL('a wooden back door swung open fast, a creak and a thump, no music', 1.0, 'door11')[:secs(0.9)], 0.003, 0.15)
_steps = fade(EL('a child running fast through deep crunchy snow, quick footsteps, no music', 2.2, 'snowrun11'), 0.02, 0.2)
_teeth = fade(EL('cartoon teeth chattering from the cold, very fast clicking, no music', 1.4, 'teeth11'), 0.01, 0.15)
_honk = fade(EL('one single loud funny goose honk, close up, no music', 0.8, 'honk11')[:secs(0.7)], 0.003, 0.1)
_meow = fade(EL('one short cute friendly cat meow, close up, no music', 0.9, 'meow11')[:secs(0.8)], 0.003, 0.1)
_hiss = fade(EL('an angry cat hissing loudly, one sharp hiss, close up, no music', 1.0, 'hiss11')[:secs(0.95)], 0.003, 0.15)
_wind = EL('cold winter wind blowing across a snowy garden, gentle gusts, ambience, no music', 8.0, 'wind11')
_gasp = fade(EL('a boy gasps in surprise, one short sharp gasp, no music', 0.6, 'gasp11')[:secs(0.5)], 0.003, 0.08)

def wind_bed(t0, t1, gain=0.02):
    d = t1 - t0; n = secs(d); x = np.zeros(n)
    for i in range(0, n, len(_wind) - secs(0.5)):
        seg = fade(_wind, 0.25, 0.25)[:n - i]; x[i:i + len(seg)] += seg
    amb.add(fade(x, 0.3, 0.4), t0, gain)
    amb.add(fade(wind(d, 420), 0.3, 0.4), t0, gain * 0.35)

# ================= the score =================
# 1. the hook: the bumps pop up along Max's arm; a whoosh into the giant skin; every hair springs up
wind_bed(0, tCut + 0.2, 0.016)
music.add(stab(['A3', 'C4', 'E4', 'A4'], 0.3, 2600), tPop, 0.03)
sfx.add(pops(18, 0.55, 1), tPop + 0.05, 0.03, 0.15)
sfx.add(whoosh(0.6), tCut - 0.15, 0.03)
sfx.add(springs(10, 0.5, 2), tPuff, 0.03)
music.add(cymbal(1.2, 3), tPuff, 0.008)
music.add(pad([midi(nm('A2')), midi(nm('E3')), midi(nm('C4'))], tRun - tCut, cutoff=900, a=0.3, r=0.4), tCut, 0.02)
# 2. out of the back door, a sneaky pizz as he runs through crunchy snow; he freezes (a tape stop) and the wind howls
sfx.add(_door, tRun - 0.05, 0.03, -0.1)
sfx.add(_steps[:secs(tStop - tRun + 0.1)], tRun + 0.1, 0.03)
sneak = ['D4', 'F4', 'A4', 'D5', 'C5', 'A4', 'F4', 'A4']
for k, n_ in enumerate(sneak):
    if tRun + 0.1 + k * 0.26 < tStop - 0.1: music.add(pz(midi(nm(n_)), 0.3, 0.6), tRun + 0.1 + k * 0.26, 0.03, 0.18 if k % 2 else -0.18)
sfx.add(tape_stop(0.5), tStop - 0.05, 0.02)
wind_bed(tRun, tS5 + 1.4, 0.022)
sfx.add(shimmer(1.6, 2093), tStop + 0.1, 0.012)
# 3. "Brrr!": chattering teeth; 4. the bumpy arm: question bloops
sfx.add(_teeth, tBrr - 0.1, 0.028); sfx.add(chatter(1.0, 3), tBrr, 0.01, 0.1)
for k, t_ in enumerate((tQ - 0.15, tQ + 0.15)): sfx.add(bloop(260 + 70 * k, 620 + 90 * k, 0.28), t_, 0.022, [-0.2, 0.2][k])
# 5. "Let's zoom in.": a riser and a whoosh
sfx.add(riser(tFlash - tZoom + 0.2, 300, 2800), tZoom - 0.1, 0.018)
sfx.add(whoosh(0.9), tFlash - 0.25, 0.032)
# 6. inside the skin: the curious explainer groove; a glow chime for the hair and the pocket
groove(tS6, tS8 - 0.05, 0.032, CH_MIN, 'marimba', bpm=100)
sfx.add(ov(bell(1760, 0.8), bell(2637, 0.6) * 0.4), tHair, 0.016, 0.2)
sfx.add(ov(bell(1318, 0.8), bell(1976, 0.6) * 0.4), tPocket, 0.018, -0.2)
sfx.add(pop(), tPocket + 0.05, 0.014)
# 7. "its own tiny muscle": a flex stab and a little boing
music.add(stab(['E3', 'G#3', 'B3', 'E4'], 0.3, 2600), tMus, 0.026)
sfx.add(boing(220, 0.4), tMus + 0.1, 0.014)
# 8. cold: the groove drops to an icy pad; the message zips along the nerve; they ALL squeeze: a BIG stab and a cascade of boings
music.add(pad([midi(nm('A2')), midi(nm('E3')), midi(nm('B3')), midi(nm('E4'))], tSq - tS8 + 0.3, cutoff=1200, a=0.3, r=0.5), tS8, 0.03)
sfx.add(shimmer(1.8, 2349), tCold - 0.1, 0.016)
amb.add(fade(wind(tSq - tCold, 600), 0.3, 0.2), tCold, 0.012)
sfx.add(riser(tSq - tMsg, 500, 3200), tMsg, 0.016)
sfx.add(blip(1600, 0.06), tMsg, 0.014); sfx.add(blip(2000, 0.06), tMsg + 0.12, 0.012)
music.add(stab(['A2', 'E3', 'A3', 'C4', 'E4'], 0.45, 3000), tSq, 0.045)
music.add(cymbal(1.4, 4), tSq, 0.014)
sfx.add(springs(14, 0.6, 5), tSq + 0.02, 0.032)
sfx.add(soft_kick(0.5, 110, 40), tSq, 0.04)
# 9. the hair is pulled straight up (a rubbery stretch); the skin bunches (a bloop up)
groove(tS9, tS11 - 0.05, 0.03, CH_MAJ, 'glock', drums=True, bpm=104)
sfx.add(stretch(0.8), tPull, 0.012)
sfx.add(boing(170, 0.5), tPull + 0.75, 0.016)
sfx.add(bloop(200, 520, 0.35), tBunch + 0.05, 0.022)
sfx.add(pops(6, 0.5, 7, 500, 900), tBump - 0.1, 0.02)
# 10. GOOSEBUMP!: a brass stab; "plucked goose": a honk
music.add(stab(['C3', 'G3', 'C4', 'E4', 'G4'], 0.4, 2800), tGB, 0.04)
music.add(cymbal(1.2, 2), tGB, 0.01)
sfx.add(_honk, tGoose + 0.3, 0.04, 0.2)
# 11. "Eww!": a slide whistle down and a squish
sfx.add(slide_whistle(0.6, 1200, 400), tEw + 0.1, 0.012)
sfx.add(squish(0.4, 8), tEw + 0.05, 0.016)
wind_bed(tS11, tS17 + 0.2, 0.014)
# 12-13. the cat: a warm groove, a meow; the fur fluffs up (a poof) and a warm swell; "puffy jacket": a zip and a sparkle
groove(tS12, tWoof - 0.1, 0.028, CH_MAJ, 'marimba', drums=False, bpm=96)
sfx.add(_meow, tS12 + 0.3, 0.03, -0.2)
sfx.add(poof(0.7, 9), tFluff + 0.05, 0.04, -0.1)
music.add(pad([midi(nm('C3')), midi(nm('G3')), midi(nm('E4')), midi(nm('C5'))], tS14 - tWarm, cutoff=1400, a=0.6, r=0.6), tWarm, 0.03)
sfx.add(ov(bell(2093, 1.0), sparkle(0.8, 6, 16) * 0.5), tJack, 0.02)
# 14. the fright: two barks, the HISS and a huge poof; the dog backs off whimpering
sfx.add(_steps[:secs(0.7)], tWoof - 0.7, 0.012, 0.2)
sfx.add(_bk, tWoof, 0.05, 0.25); sfx.add(_bk, tWoof + 0.38, 0.046, 0.25)
sfx.add(_hiss, tBig - 0.05, 0.045, -0.25)
sfx.add(poof(0.8, 10, big=True), tBig, 0.05, -0.2)
music.add(stab(['D3', 'G#3', 'D4', 'F4'], 0.35, 3000), tBig, 0.035)
music.add(cymbal(1.2, 5), tBig, 0.012)
sfx.add(whimper(0.7), tBack + 0.1, 0.016, 0.25)
# 15. "too thin to help": a sad slide down; chattering teeth again
music.add(pad([midi(nm('D3')), midi(nm('F3')), midi(nm('A3'))], tS16 - tS15, cutoff=800, a=0.4, r=0.5), tS15, 0.028)
sfx.add(slide_whistle(0.9, 900, 250), tThin + 0.1, 0.011)
sfx.add(_teeth[:secs(1.0)], tThin + 0.6, 0.02)
# 16. "much, much hairier": two poofs, a boing, a big brass stab
mystery(tS16, tM1 - 0.05, 0.022)
sfx.add(poof(0.6, 11, big=True), tM1, 0.04); sfx.add(poof(0.7, 12, big=True), tM2, 0.05)
music.add(stab(['F3', 'A3', 'C4', 'F4'], 0.3, 2600), tM1, 0.03); music.add(stab(['G3', 'B3', 'D4', 'G4'], 0.4, 2800), tM2, 0.04)
sfx.add(boing(150, 0.6), tM2 + 0.35, 0.02)
sfx.add(laugh(0.8, 4, 360), tM2 + 0.4, 0.012, 0.2)
# 17. the kitchen: a jump-scare stab and a gasp (and the bumps pop); then the cheerful tune from the speaker
for k in range(int((tSur - tS17) / 0.5) + 1): sfx.add(tick(), tS17 + 0.05 + k * 0.5, 0.008, 0.3 if k % 2 else -0.3)
music.add(stab(['C3', 'F#3', 'C4', 'D#4'], 0.3, 3200), tSur, 0.04)
sfx.add(_gasp, tSur + 0.05, 0.03, 0.1)
sfx.add(pops(10, 0.35, 13), tSur + 0.2, 0.018, 0.1)
speaker_tune(tSong, tS18 + 0.3, 0.05)
sfx.add(pops(12, 0.45, 14), tGB2 - 0.3, 0.018, 0.1)
sfx.add(shimmer(1.2, 2637), tGB2 - 0.2, 0.01)
# 18. "So next time you get them...": a soft pad, a glock
music.add(pad([midi(nm('F3')), midi(nm('A3')), midi(nm('C4')), midi(nm('E4'))], tS19 - tS18 + 0.3, cutoff=900, a=0.3, r=0.4), tS18, 0.03)
sfx.add(glock(midi(nm('A5')), 0.6), tS18 + 0.5, 0.014, 0.25)
# 19. "I'm puffing up my invisible fur!": a proud stab, a poof, laughter, the sting and the end card
music.add(stab(['C3', 'E3', 'G3', 'C4'], 0.35, 2600), tS19 + 0.1, 0.035)
for k, n_ in enumerate(['C4', 'E4', 'G4']): music.add(pz(midi(nm(n_)), 0.3, 0.6), tS19 + 0.5 + k * 0.28, 0.028, 0.15)
sfx.add(poof(0.6, 15, big=True), tFur - 0.05, 0.035)
sfx.add(ov(bell(2093, 1.0), sparkle(0.8, 7, 16) * 0.5), tFur + 0.1, 0.016)
sfx.add(laugh(1.0, 2, 520), tFur + 0.3, 0.016, 0.25); sfx.add(laugh(1.0, 3, 300), tFur + 0.45, 0.014, 0.1)
music.add(stab(['C3', 'G3', 'C4', 'E4', 'G4'], 0.5, 2800), END - 0.05, 0.04)
music.add(cymbal(1.6, 2), END - 0.05, 0.012)
for k, n_ in enumerate(['C5', 'E5', 'G5', 'C6']): music.add(glock(midi(nm(n_)), 1.2), END + 0.2 + k * 0.12, 0.02, 0.2 * (-1) ** k)
sfx.add(whoosh(0.5), END - 0.2, 0.015)

# ================= assemble =================
_asm = _src[_src.index('# ================= assemble ================='):]
exec(_asm)
