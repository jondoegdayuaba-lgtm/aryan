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
            out = None
            for floor in (60, 75, 90, 110):  # praat's pitch analysis now and then fails on a clip at one floor and not another
                try:
                    out = call(snd, "Change gender", floor, 600, fx.get("formant", 1.0), fx["median"], fx.get("range", 1.0), fx.get("dur", 1.0))
                    break
                except parselmouth.PraatError:
                    pass
            if out is None:
                # a very short prefix with no voiced frames: keep it as it is (only its length is used, which the change keeps)
                print("  (pitch change skipped for:", repr(text[:40]), ")")
            else:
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


# ---------- ElevenLabs (TTS_ENGINE=elevenlabs) ----------
# Every spoken line is made by ElevenLabs instead of Kokoro, in a voice picked by the line's role (the narrator, or a
# character's Kokoro voice + pitch from the script mapped to kid boy / kid girl / mum / dad / old man ...). ElevenLabs
# gives exact per-character timings, so no aligner is needed. Each reply is cached on disk (build/el_cache) by its
# request, so re-running a build spends no characters. Voices and settings: el_voices.json next to this file.
ENGINE = os.environ.get("TTS_ENGINE", "kokoro")
if ENGINE == "elevenlabs":
    # the series sound the user picked (Dec 23): one flowing take per narrator stretch, dead air cut out, tight joins
    os.environ.setdefault("EL_BLOCKS", "1")
    os.environ.setdefault("SQUEEZE", "0.07")
    os.environ.setdefault("PAUSE_SCALE", "0.2")
EL_CFG = None


def el_cfg():
    global EL_CFG
    if EL_CFG is None:
        with open(os.path.join(HERE, "el_voices.json")) as f:
            EL_CFG = json.load(f)
    return EL_CFG


def el_role(voice, fx):
    """the ElevenLabs role for a line: None/narrator, else from the Kokoro voice and its target pitch"""
    if voice is None:
        return "narrator"
    med = (fx or {}).get("median", 0)
    female = voice.startswith("af_") or voice.startswith("bf_")
    if female:
        if med >= 400:
            return "toddler"
        if med >= 290:
            return "kid_girl"
        if (fx or {}).get("shaky"):
            return "old_woman"
        return "woman"
    if med >= 200:
        return "kid_boy2" if voice in ("am_fenrir", "am_eric") else "kid_boy"
    if med >= 140:
        return "teen"
    if (fx or {}).get("shaky") or med and med < 108:
        return "old_man"
    return "man"


TAG = re.compile(r"\[[^\]]*\]")


def el_synth(text, speed, voice, fx, role=None, settings=None):
    """(audio at SR, word start offsets in s) for one line. `text` may carry eleven_v3 audio tags ([excited],
    [whispers], [laughs] ...): they are acted, not spoken, and they get no caption word."""
    import base64, hashlib, urllib.request, urllib.error
    cfg = el_cfg()
    role = role or el_role(voice, fx)
    r = {**cfg["roles"]["default"], **cfg["roles"][role], **(settings or {})}
    model = r.get("model", cfg.get("model", "eleven_multilingual_v2"))
    vs = {"stability": r.get("stability", 0.4), "similarity_boost": r.get("similarity", 0.8), "style": r.get("style", 0.35),
          "use_speaker_boost": True}
    if model != "eleven_v3":
        vs["speed"] = float(min(1.2, max(0.7, speed * r.get("speed", 1.0))))
    body = {"text": text, "model_id": model, "voice_settings": vs}
    if r.get("seed") is not None:
        body["seed"] = int(r["seed"])
    key = hashlib.sha1(json.dumps([r["voice_id"], body], sort_keys=True).encode()).hexdigest()[:20]
    cdir = os.path.join(OUT, "el_cache"); os.makedirs(cdir, exist_ok=True)
    cpath = os.path.join(cdir, key + ".json")
    if os.path.exists(cpath):
        with open(cpath) as f:
            d = json.load(f)
    else:
        url = f"https://api.elevenlabs.io/v1/text-to-speech/{r['voice_id']}/with-timestamps?output_format=pcm_24000"
        req = urllib.request.Request(url, data=json.dumps(body).encode(), method="POST",
                                     headers={"Content-Type": "application/json", "xi-api-key": os.environ.get("ELEVEN_API_KEY", "proxy-injected")})
        import time
        for attempt in range(4):
            try:
                with urllib.request.urlopen(req, timeout=180) as resp:
                    d = json.loads(resp.read())
                break
            except urllib.error.HTTPError as e:
                msg = e.read().decode(errors="replace")[:300]
                if e.code in (429, 500, 502, 503) and attempt < 3:
                    time.sleep(5 * (attempt + 1)); continue
                raise RuntimeError(f"ElevenLabs {e.code}: {msg}")
        with open(cpath, "w") as f:
            json.dump(d, f)
    pcm = np.frombuffer(base64.b64decode(d["audio_base64"]), dtype="<i2").astype(np.float32) / 32768.0
    al = d.get("alignment") or d.get("normalized_alignment")
    words = TAG.sub(" ", text).split()
    starts = None
    if al and al.get("characters"):
        chars, st = al["characters"], al["character_start_times_seconds"]
        joined = "".join(chars)
        # the spoken words: the text with its [tags] blanked out (same length, so positions still match)
        spoken = TAG.sub(lambda m: " " * len(m.group(0)), text)
        if len(joined) == len(text):
            starts = [float(st[m.start()]) for m in re.finditer(r"\S+", spoken)]
        else:   # the alignment's characters differ from the input: find each word in order
            starts, i = [], 0
            for w in words:
                j = joined.find(w, i)
                j = joined.find(w[0], i) if j < 0 else j
                j = i if j < 0 else j
                starts.append(float(st[min(j, len(st) - 1)]))
                i = j + len(w)
    # trim leading/trailing silence a little so lines join as tightly as Kokoro's
    env = np.abs(pcm)
    nz = np.nonzero(env > env.max() * 0.02)[0]
    lead = max(0, int(nz[0]) - int(0.04 * SR)) if len(nz) else 0
    tail = min(len(pcm), int(nz[-1]) + int(0.12 * SR)) if len(nz) else len(pcm)
    pcm = pcm[lead:tail]
    off = lead / SR
    if starts is None or len(starts) != len(words):
        ts = align(pcm, 0.0, len(pcm) / SR, " ".join(words))
        starts = ts if ts is not None else [len(pcm) / SR * i / max(1, len(words)) for i in range(len(words))]
    else:
        starts = [max(0.0, s - off) for s in starts]
    for k in range(1, len(starts)):
        starts[k] = max(starts[k], starts[k - 1] + 0.06)
    if r.get("tempo") and abs(r["tempo"] - 1) > 1e-3:   # faster or slower, same pitch
        import parselmouth
        from parselmouth.praat import call
        snd = parselmouth.Sound(pcm.astype(np.float64), sampling_frequency=SR)
        y = call(snd, "Lengthen (overlap-add)", 75, 600, 1.0 / r["tempo"]).values[0]
        pcm = y.astype(np.float32)
        starts = [s_ / r["tempo"] for s_ in starts]
    if r.get("fx"):
        import parselmouth
        from parselmouth.praat import call
        f_ = r["fx"]
        snd = parselmouth.Sound(pcm.astype(np.float64), sampling_frequency=SR)
        y = call(snd, "Change gender", 75, 600, f_.get("formant", 1.0), f_["median"], f_.get("range", 1.0), 1.0).values[0]
        pcm = y[: len(pcm)].astype(np.float32)
    pcm = pcm / (np.abs(pcm).max() + 1e-9) * 0.89
    return pcm.astype(np.float32), starts


def synth_fx_only(a, fx):
    pk = float(np.abs(a).max())
    t = np.arange(len(a)) / SR
    r = 0.45 * a + 0.85 * a * np.sin(2 * np.pi * fx["robot"] * t)
    d = int(0.0045 * SR)
    for _ in range(3):
        r[d:] += 0.45 * r[:-d]
    return (r / (np.abs(r).max() + 1e-9) * pk).astype(np.float32)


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
        # timing only: the pitch change keeps the length, so the prefix is made without it (praat can also hang on a
        # prefix that ends mid-word, which once stalled a whole build)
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


def squeeze(a, starts, keep=0.07, thr_db=-34.0):
    """SQUEEZE=<s>: cut every pause inside a line down to `keep` seconds (fast, no-dead-air narration, the way the
    short-video storytellers edit theirs). Word start times are moved with the audio."""
    hop = 120
    rms, _ = envelope(a, hop)
    if not len(rms):
        return a, starts
    quiet = 20 * np.log10(rms / (rms.max() + 1e-12) + 1e-12) < thr_db
    kept, removed = [], []   # removed: (start_s, length_s) in the original timeline
    i, n = 0, len(quiet)
    pieces, last = [], 0
    while i < n:
        if quiet[i]:
            j = i
            while j < n and quiet[j]:
                j += 1
            run = (j - i) * hop / SR
            edge = i == 0 or j == n
            lim = keep / 2 if edge else keep
            if run > lim + 0.02:
                cut0 = i * hop + int(lim / 2 * SR) if i else 0
                cut1 = j * hop - int(lim / 2 * SR) if j < n else len(a)
                if i == 0: cut1 = j * hop - int(lim * SR)
                if j == n: cut0 = i * hop + int(lim * SR)
                if cut1 > cut0:
                    pieces.append(a[last:cut0]); removed.append((cut0 / SR, (cut1 - cut0) / SR)); last = cut1
            i = j
        else:
            i += 1
    pieces.append(a[last:])
    xf = int(0.004 * SR)
    out = pieces[0].copy()
    for p_ in pieces[1:]:
        if len(out) > xf and len(p_) > xf:
            ramp = np.linspace(0, 1, xf, dtype=np.float32)
            out[-xf:] = out[-xf:] * (1 - ramp) + p_[:xf] * ramp
            out = np.concatenate([out, p_[xf:]])
        else:
            out = np.concatenate([out, p_])
    def remap(t):
        sh = 0.0
        for r0, rl in removed:
            if t >= r0 + rl: sh += rl
            elif t > r0: sh += t - r0
        return t - sh
    return out.astype(np.float32), [remap(t) for t in starts]


def level(a, target=0.13, lo=0.6, hi=2.2):
    """even out how loud each line is (a soft phrase in a one-take block comes out as loud as the rest)"""
    rms, hop = envelope(a, 240)
    if not len(rms):
        return a
    act = rms[rms > rms.max() * 10 ** (-30 / 20)]
    g = float(np.clip(target / (np.sqrt((act ** 2).mean()) + 1e-9), lo, hi))
    y = a * g
    pk = np.abs(y).max()
    if pk > 0.95:   # soft-limit the loudest peaks instead of turning the whole line down
        y = np.where(np.abs(y) > 0.8, np.sign(y) * (0.8 + 0.18 * np.tanh((np.abs(y) - 0.8) / 0.18)), y)
    return y.astype(np.float32)


def el_blocks(lines):
    """EL_BLOCKS=1: the narrator's consecutive lines are spoken in ONE ElevenLabs request, so the story flows like one
    breath (natural, quick joins, no dead air), then cut back into lines at the quietest point between them.
    Returns {line id: (audio, word starts)} and the set of ids that follow on directly from the line before."""
    out, joined = {}, set()
    groups, cur = [], []
    for lid, text, pause, opt in lines:
        narr = opt.get("kind") != "sfx" and opt.get("voice") is None and not opt.get("el_solo")
        if narr:
            cur.append((lid, text, pause, opt))
        else:
            if cur: groups.append(cur)
            cur = []
    if cur: groups.append(cur)
    for g in groups:
        if len(g) == 1:
            continue
        el_texts = [o.get("el_text", t) for _, t, _, o in g]
        nwords = [len(TAG.sub(" ", e).split()) for e in el_texts]
        settings = {}
        for _, _, _, o in g: settings.update(o.get("el") or {})
        pcm, starts = el_synth(" ".join(el_texts), 1.0, None, None, None, settings or None)
        rms, hop = envelope(pcm, 120)
        first = [sum(nwords[:i]) for i in range(len(g))]
        cuts = [0]
        for i in range(1, len(g)):
            nxt = starts[first[i]]
            lo = max(starts[first[i] - 1] + 0.12, nxt - 0.45)
            a, b = int(lo * SR / hop), max(int(lo * SR / hop) + 1, int((nxt - 0.015) * SR / hop))
            k = a + int(np.argmin(rms[a:b])) if b > a else int(nxt * SR / hop)
            cuts.append(k * hop)
        cuts.append(len(pcm))
        for i, (lid, text, pause, opt) in enumerate(g):
            seg = pcm[cuts[i]:cuts[i + 1]]
            st = [max(0.0, x - cuts[i] / SR) for x in starts[first[i]:first[i] + nwords[i]]]
            out[lid] = (seg, st)
            if i:
                joined.add(lid)
    return out, joined


def main():
    cursor = 0.0
    pieces = []  # (start_sample, audio)
    lines_out = []
    events = []
    pause_scale = float(os.environ.get("PAUSE_SCALE", "1.0"))   # < 1 keeps the story moving (no dead air between lines)
    blocks, joined = el_blocks(LINES) if ENGINE == "elevenlabs" and os.environ.get("EL_BLOCKS") else ({}, set())
    for lid, text, pause, opt in LINES:
        cursor += 0.0 if lid in joined else pause * pause_scale
        cursor += opt.get("hold", 0.0)   # hold: silence the picture needs (a wordless shot), never scaled or joined away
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
        words = text.split()
        if ENGINE == "elevenlabs":
            el_text = opt.get("el_text", text)
            if lid in blocks:
                full, starts = blocks[lid]
            else:
                full, starts = el_synth(el_text, speed, voice, fx, opt.get("el_role"), opt.get("el"))
            if len(TAG.sub(" ", el_text).split()) != len(words):   # spoken words differ from the captions: spread them
                starts = [len(full) / SR * i / len(words) for i in range(len(words))]
            if os.environ.get("SQUEEZE") and not opt.get("keep_pauses"):   # keep_pauses: e.g. a spoken countdown
                full, starts = squeeze(full, starts, float(os.environ["SQUEEZE"]))
            full = level(full)
            if fx and fx.get("robot"):
                full = synth_fx_only(full, fx)
            if opt.get("post"):
                full = post_fx(full, opt["post"])
            full = full * opt.get("gain", 1.0)
        else:
            full = synth(text, speed, voice, fx, emo, opt.get("post")) * opt.get("gain", 1.0)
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
                          "words": ws, **({"voice": voice} if voice else {}), **({"el": True} if ENGINE == "elevenlabs" else {})})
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
    sf.write(os.path.join(OUT, "narration.wav"), voice_fx(audio, SR) if VOICE_FX and ENGINE != "elevenlabs" else audio, SR)
    for l in lines_out:
        if l.get("sfx") or l.get("el"):   # ElevenLabs lines already have exact word times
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
