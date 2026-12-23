"""Synthesize the narration with Kokoro and estimate per-word timings.

Outputs build/narration.wav (24 kHz mono) and build/timeline.json.
Word timing: synthesize each prefix of a line on its own; the prefix's length marks
where the next word starts in the full line, then snap that onto the next speech onset.
"""
import json
import os
import re

import numpy as np
import soundfile as sf
from kokoro_onnx import Kokoro

import sys
HERE = os.path.dirname(os.path.abspath(__file__))
EPDIR = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else HERE
sys.path.insert(0, EPDIR)
from script import CAPTION_MERGE, LINES, TAIL_SECONDS, VOICE, WHITE_WORDS  # noqa: E402
try:
    from script import EXTRA_WORDS  # noqa: E402
except ImportError:
    EXTRA_WORDS = {}
# Voice acting (opt-in per episode): NARRATOR = {"range": 1.2, "pitch": 0} livens the narrator's intonation;
# a line's options can then add "pitch" (semitones), "range" and "speed" for emotion, and "post" for
# a character effect: "muffle" (inside a cake or a mailbox), "whisper", "megaphone", "far".
try:
    from script import NARRATOR  # noqa: E402
except ImportError:
    NARRATOR = None
from pocketsphinx import Decoder  # noqa: E402

# Narrator presets: (voice or [(voice, weight), ...] blend, praat fx or None, speed).
# "boy" is the series narrator from Part 14 on: plain am_puck, no pitch processing, a bit faster
# (the user picked it as Voice 4 from a 4-voice sample).
VOICE_PRESETS = {
    "boy": ("am_puck", None, 1.1),
    "teen": ([("am_puck", 0.65), ("af_heart", 0.35)], None, 1.1),
    "liam": ("am_liam", None, 1.1),
    "eric": ("am_eric", None, 1.1),
    "guy": ("am_puck", None, 1.0),
    "boy_fx": ("am_puck", {"formant": 1.07, "median": 150, "range": 1.1}, 1.0),
    "kid": ("am_puck", {"formant": 1.14, "median": 205, "range": 1.15}, 1.0),
}
VOICE_FX = None
BASE_SPEED = 1.0
if VOICE in VOICE_PRESETS:
    VOICE, VOICE_FX, BASE_SPEED = VOICE_PRESETS[VOICE]


def voice_fx(audio, sr):
    import parselmouth
    from parselmouth.praat import call
    snd = parselmouth.Sound(audio.astype(np.float64), sampling_frequency=sr)
    out = call(snd, "Change gender", 60, 400, VOICE_FX["formant"], VOICE_FX["median"], VOICE_FX["range"], 1.0)
    y = out.values[0][: len(audio)].astype(np.float32)
    return y / (np.abs(y).max() + 1e-9) * 0.89
from scipy.signal import resample_poly  # noqa: E402

OUT = os.path.join(EPDIR, "build")
os.makedirs(OUT, exist_ok=True)

k = Kokoro(os.path.join(HERE, "tts/kokoro-v1.0.onnx"), os.path.join(HERE, "tts/voices-v1.0.bin"))
if isinstance(VOICE, list):  # blend of voice styles
    VOICE = sum(w * k.get_voice_style(n) for n, w in VOICE).astype(np.float32)
SR = 24000
_cache = {}


def emote(a, pitch=0.0, rng=1.0):
    """shift the line's pitch by `pitch` semitones and stretch its intonation range by `rng` (timing kept)"""
    import parselmouth
    from parselmouth.praat import call
    snd = parselmouth.Sound(a.astype(np.float64), sampling_frequency=SR)
    f = snd.to_pitch_ac(time_step=0.01, pitch_floor=60, pitch_ceiling=500).selected_array["frequency"]
    f = f[f > 0]
    if len(f) < 5:
        return a
    med = float(np.median(f)) * 2 ** (pitch / 12)
    out = call(snd, "Change gender", 60, 500, 1.0, med, rng, 1.0)
    y = out.values[0][: len(a)].astype(np.float32)
    return y / (np.abs(y).max() + 1e-9) * float(np.abs(a).max())


def post_fx(a, kind):
    from scipy import signal as sps
    pk = float(np.abs(a).max())
    if kind == "muffle":      # a voice from inside something: dull and boxy
        y = sps.sosfilt(sps.butter(4, 750, "lowpass", fs=SR, output="sos"), a)
        y += 0.5 * sps.sosfilt(sps.butter(2, [260, 420], "bandpass", fs=SR, output="sos"), a)
        d = int(0.011 * SR); y[d:] += 0.35 * y[:-d]
    elif kind == "megaphone":
        y = sps.sosfilt(sps.butter(4, [480, 3400], "bandpass", fs=SR, output="sos"), a)
        y = np.tanh(y / (np.abs(y).max() + 1e-9) * 2.4)
        d = int(0.06 * SR); y[d:] += 0.18 * y[:-d]
    elif kind == "whisper":
        n = 1024
        rg = np.random.default_rng(3)
        f_, t_, Z = sps.stft(a, SR, nperseg=n)
        _, y = sps.istft(np.abs(Z) * np.exp(1j * rg.uniform(0, 2 * np.pi, Z.shape)), SR, nperseg=n)
        y = sps.sosfilt(sps.butter(2, 450, "highpass", fs=SR, output="sos"), y[: len(a)])
    elif kind == "far":
        y = sps.sosfilt(sps.butter(2, 2600, "lowpass", fs=SR, output="sos"), a)
        for d, g in ((0.07, 0.3), (0.13, 0.2), (0.21, 0.12)):
            k_ = int(d * SR); y[k_:] += g * y[:-k_]
    else:
        return a
    y = np.asarray(y[: len(a)], dtype=np.float32)
    return y / (np.abs(y).max() + 1e-9) * pk


def synth(text, speed, voice=None, fx=None, emo=None, post=None):
    """voice/fx: a character line in another Kokoro voice (speed is then used as given), with an
    optional praat pitch change {formant, median, range}; None = the narrator.
    emo: (pitch semitones, range) for the narrator's voice acting; post: a character effect."""
    key = (text, speed, voice, json.dumps(fx, sort_keys=True) if fx else None, emo, post)
    if key not in _cache:
        if voice is None:
            a, sr = k.create(text, voice=VOICE, speed=speed * BASE_SPEED, lang="en-us")
        else:
            a, sr = k.create(text, voice=voice, speed=speed, lang="en-us")
        assert sr == SR
        a = a.astype(np.float32)
        if fx:
            import parselmouth
            from parselmouth.praat import call
            snd = parselmouth.Sound(a.astype(np.float64), sampling_frequency=sr)
            for floor in (60, 75, 90):  # praat's pitch analysis now and then fails on a clip at one floor and not another
                try:
                    out = call(snd, "Change gender", floor, 600, fx.get("formant", 1.0), fx["median"], fx.get("range", 1.0), fx.get("dur", 1.0))
                    break
                except parselmouth.PraatError:
                    if floor == 90:
                        raise
            y = out.values[0].astype(np.float32)
            a = y / (np.abs(y).max() + 1e-9) * float(np.abs(a).max())
        if fx and fx.get("robot"):
            # robot: ring-modulate, add a short metallic comb, keep the original peak level
            pk = float(np.abs(a).max())
            t = np.arange(len(a)) / sr
            r = 0.45 * a + 0.85 * a * np.sin(2 * np.pi * fx["robot"] * t)
            d = int(0.0045 * sr)
            for _ in range(3):
                r[d:] += 0.45 * r[:-d]
            a = (r / (np.abs(r).max() + 1e-9) * pk).astype(np.float32)
        if fx and fx.get("shaky"):
            # an old, shaky voice: a slow pitch wobble (a moving delay) and a little tremolo
            pk = float(np.abs(a).max()); f = fx["shaky"]
            t = np.arange(len(a)) / sr
            d = 0.0016 * sr * (1 + np.sin(2 * np.pi * f * t))
            a = np.interp(np.arange(len(a)) - d, np.arange(len(a)), a).astype(np.float32)
            a = a * (1 - 0.18 * (0.5 + 0.5 * np.sin(2 * np.pi * f * t + 1.3))).astype(np.float32)
            a = (a / (np.abs(a).max() + 1e-9) * pk).astype(np.float32)
        if emo and (abs(emo[0]) > 1e-3 or abs(emo[1] - 1) > 1e-3):
            a = emote(a, *emo)
        if post:
            a = post_fx(a, post)
        _cache[key] = a
    return _cache[key]


def envelope(a, hop=240):
    n = len(a) // hop
    frames = a[: n * hop].reshape(n, hop)
    rms = np.sqrt((frames ** 2).mean(axis=1) + 1e-12)
    return rms, hop


def word_starts(words, full, speed, voice=None, fx=None, emo=None, post=None):
    """Start time (s) of each word inside the synthesized full line."""
    rms, hop = envelope(full)
    thr = rms.max() * 10 ** (-32 / 20)  # -32 dB below the line's peak counts as speech
    total = len(full) / SR
    starts = [0.0]
    for i in range(1, len(words)):
        prefix = " ".join(words[:i])
        try:
            d = len(synth(prefix, speed, voice, fx)) / SR  # timing only: the effects keep the length
        except Exception:  # praat refuses very short clips (a single "Ha"); the unpitched clip has the same length
            d = len(synth(prefix, speed, voice, None)) / SR
        d = min(d * 0.97, total - 0.05)
        # snap onto the next onset if we landed in a pause (e.g. after a comma)
        f0 = int(d * SR / hop)
        f = f0
        limit = min(len(rms) - 1, f0 + int(0.7 * SR / hop))
        while f < limit and rms[f] < thr:
            f += 1
        t = f * hop / SR if f != f0 else d
        starts.append(max(t, starts[-1] + 0.08))
    return starts


EXTRA_DICT = {"hoodie": "HH UH D IY", **EXTRA_WORDS}


def norm_words(text):
    return re.sub(r"[^a-z' ]", " ", text.lower()).split()


def align(audio24, start, end, text):
    """Forced-align text inside audio24[start:end] (seconds); returns word start times or None."""
    s0 = max(0, int((start - 0.05) * SR))
    s1 = min(len(audio24), int((end + 0.12) * SR))
    a16 = resample_poly(audio24[s0:s1], 2, 3)
    pcm = (np.clip(a16, -1, 1) * 32767).astype(np.int16)
    d = Decoder(lm=None)
    for word, phones in EXTRA_DICT.items():
        if d.lookup_word(word) is None:
            d.add_word(word, phones, False)
    # possessives the dictionary lacks (shadow's, Pratt's): the base word plus a Z
    for word in set(norm_words(text)):
        if word.endswith("'s") and d.lookup_word(word) is None and d.lookup_word(word[:-2]):
            d.add_word(word, d.lookup_word(word[:-2]) + " Z", False)
    try:
        d.set_align_text(" ".join(norm_words(text)))
    except RuntimeError as exc:
        print("alignment setup failed:", exc)
        return None
    d.start_utt()
    d.process_raw(pcm.tobytes(), full_utt=True)
    d.end_utt()
    try:
        segs = [(seg.word, seg.start_frame / 100 + s0 / SR) for seg in d.seg()
                if not seg.word.startswith("<") and seg.word != "</s>"]
    except TypeError:   # the search found no path through the grammar
        return None
    if len(segs) != len(norm_words(text)):
        return None
    return [t for _, t in segs]


def clean_caption(w):
    return re.sub(r"[\.\,\!\?]+$", "", w)


def main():
    cursor = 0.0
    pieces = []  # (start_sample, audio)
    lines_out = []
    events = []
    for lid, text, pause, opt in LINES:
        cursor += pause
        if opt.get("kind") == "sfx":
            n, gap = opt["knocks"], opt["gap"]
            words = text.split()
            ws = []
            for i in range(n):
                t = cursor + i * gap
                events.append({"type": opt.get("sfx", "knock"), "t": round(t, 3), "soft": bool(opt.get("soft")), "line": lid})
                ws.append({"w": clean_caption(words[i]), "s": round(t, 3), "e": round(t + gap, 3),
                           "white": True})
            end = cursor + (n - 1) * gap + 0.45
            lines_out.append({"id": lid, "text": text, "s": round(cursor, 3), "e": round(end, 3),
                              "words": ws, "sfx": True})
            cursor = end
            continue
        speed = opt.get("speed", 1.0)
        voice, fx = opt.get("voice"), opt.get("fx")
        emo = None
        if voice is None and (NARRATOR or "pitch" in opt or "range" in opt):
            base = NARRATOR or {}
            emo = (float(base.get("pitch", 0.0)) + float(opt.get("pitch", 0.0)), float(opt.get("range", base.get("range", 1.0))))
        elif voice is not None and ("pitch" in opt or "range" in opt):
            emo = (float(opt.get("pitch", 0.0)), float(opt.get("range", 1.0)))
        full = synth(text, speed, voice, fx, emo, opt.get("post")) * opt.get("gain", 1.0)
        words = text.split()
        starts = word_starts(words, full, speed, voice, fx)
        dur = len(full) / SR
        ws = []
        for i, w in enumerate(words):
            s = cursor + starts[i]
            e = cursor + (starts[i + 1] if i + 1 < len(words) else dur)
            cap = clean_caption(w)
            ws.append({"w": cap, "s": round(s, 3), "e": round(e, 3),
                       "white": w.lower() in WHITE_WORDS or cap.lower() in WHITE_WORDS})
        pieces.append((int(round(cursor * SR)), full))
        lines_out.append({"id": lid, "text": text, "s": round(cursor, 3), "e": round(cursor + dur, 3),
                          "words": ws, **({"voice": voice} if voice else {})})
        print(f"{lid} {cursor:6.2f}-{cursor + dur:6.2f}  {text}")
        cursor += dur

    total = cursor + TAIL_SECONDS
    audio = np.zeros(int(total * SR) + SR, dtype=np.float32)
    for st, a in pieces:
        audio[st:st + len(a)] += a
    audio = audio[: int(total * SR)]
    peak = np.abs(audio).max()
    audio = audio / peak * 0.89
    # the aligner listens to the plain voice; the file gets the narrator's voice change (same timing)
    sf.write(os.path.join(OUT, "narration.wav"), voice_fx(audio, SR) if VOICE_FX else audio, SR)
    for l in lines_out:
        if l.get("sfx"):
            continue
        ts = align(audio, l["s"], l["e"], l["text"])
        if ts is None:
            print("alignment failed, keeping estimate:", l["id"])
            continue
        if len(ts) != len(l["words"]):
            # hyphenated words (T-rex, grown-ups) are several aligner tokens: use each caption word's first token
            counts = [max(1, len(norm_words(w["w"]))) for w in l["words"]]
            if sum(counts) != len(ts):
                print("word count mismatch after caption merge, keeping estimate:", l["id"])
                continue
            idx = [sum(counts[:i]) for i in range(len(counts))]
            ts = [ts[i] for i in idx]
        for i, w in enumerate(l["words"]):
            w["s"] = round(ts[i], 3)
            w["e"] = round(ts[i + 1], 3) if i + 1 < len(ts) else l["e"]
    # caption merges happen after alignment so the aligner still sees every spoken word
    for l in lines_out:
        if l.get("sfx") or l["id"] not in CAPTION_MERGE:
            continue
        specs = CAPTION_MERGE[l["id"]]
        if len(specs) == 2 and isinstance(specs[1], str):
            specs = [specs]
        ws = l["words"]
        for seq, rep in specs:
            caps = [x["w"] for x in ws]
            for i in range(len(caps) - len(seq) + 1):
                if tuple(caps[i:i + len(seq)]) == tuple(seq):
                    merged = {"w": rep, "s": ws[i]["s"], "e": ws[i + len(seq) - 1]["e"], "white": True}
                    ws = ws[:i] + [merged] + ws[i + len(seq):]
                    break
        l["words"] = ws
    tl = {"fps": 30, "duration": round(total, 3), "lines": lines_out, "events": events}
    with open(os.path.join(OUT, "timeline.json"), "w") as f:
        json.dump(tl, f, indent=1)
    print("total", round(total, 2), "s")


if __name__ == "__main__":
    main()
