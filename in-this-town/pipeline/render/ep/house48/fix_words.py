"""Pull late first-word timings back to where the voice really starts (run after the TTS build, before rendering).

The aligner put a few first words up to 0.8 s late (worst: "Delicious." and "Ruthie."), so their captions and mouths
came in after the word. This moves each line's first word to the voice onset in narration.wav.
Usage: ../../../venv/bin/python fix_words.py   (from this folder)
"""
import json
import numpy as np
import soundfile as sf

p = 'build/timeline.json'
v, sr = sf.read('build/narration.wav')
if v.ndim > 1:
    v = v.mean(1)
T = json.load(open(p))
env = np.array([np.sqrt(np.mean(v[i:i + sr // 100] ** 2)) for i in range(0, len(v) - sr // 100, sr // 100)])
for l in T['lines']:
    a, b = int(l['s'] * 100), int(l['e'] * 100)
    on = next((i for i in range(a, b) if env[i] > 0.01), None)
    w0 = l['words'][0]
    if on is not None and w0['s'] - on / 100 > 0.25:
        print(l['id'], w0['w'], w0['s'], '->', round(on / 100 - 0.02, 3))
        w0['s'] = round(on / 100 - 0.02, 3)
open(p, 'w').write(json.dumps(T))
