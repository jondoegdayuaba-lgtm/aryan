"""Small synth + sound-effect library for the "In this town" shorts.

Everything is generated from scratch with numpy (no samples), at 48 kHz stereo.
A Mix holds a stereo buffer; cues are added with mix.add(signal, t, gain, pan).
"""
import numpy as np
from scipy import signal as sps

SR = 48000
rng = np.random.default_rng(7)


def secs(n):
    return int(round(n * SR))


def tvec(d):
    return np.arange(secs(d)) / SR


def env_adsr(n, a=0.01, d=0.1, s=0.7, r=0.2):
    a, d, r = secs(a), secs(d), secs(r)
    s_len = max(0, n - a - d - r)
    e = np.concatenate([np.linspace(0, 1, max(a, 1)), np.linspace(1, s, max(d, 1)), np.full(s_len, s), np.linspace(s, 0, max(r, 1))])
    return np.pad(e, (0, max(0, n - len(e))))[:n]


def fade(x, fi=0.01, fo=0.05):
    x = x.copy()
    a, b = secs(fi), secs(fo)
    if a + b > len(x):   # a sound squeezed shorter than its fades (tighter narration): shrink the fades to fit
        k = len(x) / max(1, a + b); a, b = int(a * k), int(b * k)
    if a: x[:a] *= np.linspace(0, 1, a)
    if b: x[-b:] *= np.linspace(1, 0, b)
    return x


def lp(x, f, order=2):
    b, a = sps.butter(order, min(f / (SR / 2), 0.99), 'low')
    return sps.lfilter(b, a, x)


def hp(x, f, order=2):
    b, a = sps.butter(order, f / (SR / 2), 'high')
    return sps.lfilter(b, a, x)


def bp(x, f1, f2, order=2):
    b, a = sps.butter(order, [f1 / (SR / 2), min(f2 / (SR / 2), 0.99)], 'band')
    return sps.lfilter(b, a, x)


def noise(d):
    return rng.standard_normal(secs(d))


def midi(m):
    return 440.0 * 2 ** ((m - 69) / 12)


NOTE = {n: i for i, n in enumerate(['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'])}


def nm(name):
    """'A3' -> midi number"""
    pitch, octv = name[:-1], int(name[-1])
    return 12 * (octv + 1) + NOTE[pitch]


# ---------------- reverb ----------------
_ir_cache = {}


def reverb_ir(length=1.8, decay=3.0, bright=6000, seed=3):
    key = (length, decay, bright, seed)
    if key not in _ir_cache:
        r = np.random.default_rng(seed)
        n = secs(length)
        t = np.arange(n) / SR
        irs = []
        for _ in range(2):
            ir = r.standard_normal(n) * np.exp(-decay * t)
            ir = lp(ir, bright)
            ir[: secs(0.012)] = 0
            irs.append(ir / np.sqrt(np.sum(ir ** 2)))
        _ir_cache[key] = np.stack(irs, 1)
    return _ir_cache[key]


def reverb(st, wet=0.3, **kw):
    """st: (n,2) stereo -> (n+ir,2)"""
    ir = reverb_ir(**kw)
    out = np.zeros((st.shape[0] + ir.shape[0] - 1, 2))
    for c in range(2):
        out[:, c] = sps.fftconvolve(st[:, c], ir[:, c])
    dry = np.pad(st, ((0, ir.shape[0] - 1), (0, 0)))
    return dry * (1 - wet) + out * wet * 2.0


def to_st(x, pan=0.0):
    l = np.cos((pan + 1) * np.pi / 4)
    r = np.sin((pan + 1) * np.pi / 4)
    return np.stack([x * l, x * r], 1) * 1.414


class Mix:
    def __init__(self, dur):
        self.buf = np.zeros((secs(dur) + SR * 4, 2))

    def add(self, x, t, gain=1.0, pan=0.0):
        st = x if x.ndim == 2 else to_st(x, pan)
        i = secs(t)
        if i < 0:
            st = st[-i:]; i = 0
        n = min(len(st), len(self.buf) - i)
        if n > 0:
            self.buf[i:i + n] += st[:n] * gain


# ---------------- instruments ----------------
def pluck(f, d=0.6, bright=0.5, seed=None):
    """Karplus-Strong plucked string (pizzicato-like)."""
    n = secs(d)
    p = max(2, int(SR / f))
    r = np.random.default_rng(seed if seed is not None else int(f * 13) % 9973)
    buf = r.uniform(-1, 1, p)
    buf = lp(buf, 1500 + 6000 * bright, 1)
    out = np.zeros(n)
    k = 0.5 * (0.994 + 0.004 * bright)
    for i in range(n):
        j = i % p
        out[i] = buf[j]
        buf[j] = k * (buf[j] + buf[(j + 1) % p])
    return fade(out, 0.001, 0.02)


def bell(f, d=1.6, partials=((1, 1.0, 1.0), (2.76, 0.45, 1.8), (5.4, 0.25, 3.0), (8.93, 0.12, 4.5)), wobble=0.0):
    t = tvec(d)
    x = np.zeros_like(t)
    vib = 1 + wobble * np.sin(2 * np.pi * 4.3 * t + 1.1)
    for ratio, amp, dk in partials:
        x += amp * np.sin(2 * np.pi * f * ratio * np.cumsum(vib) / SR) * np.exp(-dk * 2.2 * t / d)
    return fade(x, 0.002, 0.05)


def music_box(f, d=1.8, wobble=0.004):
    return bell(f, d, partials=((1, 1.0, 1.4), (3.0, 0.3, 3.0), (5.98, 0.12, 5.0), (2.0, 0.15, 2.0)), wobble=wobble)


def saw(f, d, detune=0.0):
    t = tvec(d)
    ph = (f * (1 + detune)) * t
    return 2 * (ph - np.floor(ph + 0.5))


def pad(freqs, d, cutoff=1400, a=1.2, r=1.5, detune=0.006, voices=3):
    x = np.zeros(secs(d))
    for f in freqs:
        for v in range(voices):
            dt = (v - (voices - 1) / 2) * detune
            x += saw(f, d, dt) / voices
    x = lp(x, cutoff, 2)
    return x * env_adsr(len(x), a, 0.3, 0.85, r) / max(1, len(freqs))


def sine(f, d, a=0.02, r=0.2):
    t = tvec(d)
    return np.sin(2 * np.pi * f * t) * env_adsr(len(t), a, 0.05, 1.0, r)


def drone(f, d, a=2.0, r=2.0, beat=0.12):
    t = tvec(d)
    x = (np.sin(2 * np.pi * f * t) + 0.6 * np.sin(2 * np.pi * (f * 1.5 + beat) * t) + 0.35 * np.sin(2 * np.pi * (f * 2 - beat) * t)
         + 0.25 * lp(saw(f, d, 0.003), 500))
    return x * env_adsr(len(t), a, 0.1, 1.0, r) * 0.5


def soft_kick(d=0.35, f0=110, f1=45):
    t = tvec(d)
    f = f1 + (f0 - f1) * np.exp(-t * 30)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 9)


# ---------------- sound effects ----------------
def knock(hard=True, seed=0):
    """Knuckles on a wooden door."""
    d = 0.32
    t = tvec(d)
    r = np.random.default_rng(seed)
    body = (np.sin(2 * np.pi * (165 + r.uniform(-8, 8)) * t) * np.exp(-t * 32) * 0.9
            + np.sin(2 * np.pi * (310 + r.uniform(-15, 15)) * t) * np.exp(-t * 45) * 0.6
            + np.sin(2 * np.pi * 92 * t) * np.exp(-t * 22) * 0.7)
    click = bp(r.standard_normal(len(t)), 400, 3200) * np.exp(-t * 160) * 0.9
    x = body + click
    if not hard:
        x = lp(x, 1800) * 0.55
    return x / np.max(np.abs(x))


def muffled_knock(seed=0):
    return lp(knock(True, seed), 600, 2) * 0.9


def creak(d=2.3, seed=4):
    """Slow door creak: stick-slip pulse train through wooden resonances."""
    r = np.random.default_rng(seed)
    n = secs(d)
    t = np.arange(n) / SR
    rate = 55 + 45 * np.sin(np.pi * t / d) + 18 * np.sin(2 * np.pi * 1.3 * t) + 6 * r.standard_normal(n).cumsum() / np.sqrt(n)
    ph = np.cumsum(rate) / SR
    pulses = (np.diff(np.floor(ph), prepend=0) > 0).astype(float)
    pulses *= 0.6 + 0.4 * r.random(n)
    x = np.zeros(n)
    for fc, q, g in [(420, 12, 1.0), (980, 15, 0.7), (1750, 18, 0.45), (2900, 20, 0.25)]:
        b, a = sps.iirpeak(fc / (SR / 2), q)
        x += g * sps.lfilter(b, a, pulses)
    x *= np.sin(np.pi * np.clip(t / d, 0, 1)) ** 0.6
    return x / np.max(np.abs(x))


def slam():
    d = 1.4
    t = tvec(d)
    boom = np.sin(2 * np.pi * np.cumsum(38 + 70 * np.exp(-t * 18)) / SR) * np.exp(-t * 5)
    crack = lp(noise(d), 2500) * np.exp(-t * 28)
    wood = np.sin(2 * np.pi * 130 * t) * np.exp(-t * 14) * 0.6
    x = boom * 1.0 + crack * 0.8 + wood
    return x / np.max(np.abs(x))


def riser(d=2.0, f0=200, f1=2400):
    t = tvec(d)
    k = (t / d) ** 2
    f = f0 + (f1 - f0) * k
    tone = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.3
    nz = bp(noise(d), 800, 7000) * 0.5
    return (tone + nz) * k * fade(np.ones(len(t)), 0.01, 0.02)


def reverse_swell(d=1.2):
    t = tvec(d)
    x = hp(noise(d), 1500) * (t / d) ** 3
    return x / np.max(np.abs(x))


def sting(root=57):
    """Horror hit: dissonant brassy cluster + sub boom."""
    d = 3.2
    t = tvec(d)
    x = np.zeros(len(t))
    for m in [root - 12, root, root + 1, root + 6, root + 13]:
        x += lp(saw(midi(m), d, 0.004) + saw(midi(m), d, -0.004), 2200)
    x *= np.exp(-t * 1.3) * (1 - np.exp(-t * 200))
    boom = np.sin(2 * np.pi * np.cumsum(32 + 60 * np.exp(-t * 10)) / SR) * np.exp(-t * 2.2)
    y = x / np.max(np.abs(x)) * 0.7 + boom * 0.8
    return y / np.max(np.abs(y))


def shimmer(d=2.0, base=1760):
    t = tvec(d)
    x = np.zeros(len(t))
    for i, m in enumerate([0, 7, 12, 15, 19, 24]):
        f = base * 2 ** (m / 12)
        on = i * 0.08
        e = np.clip((t - on) * 20, 0, 1) * np.exp(-np.clip(t - on, 0, None) * 1.6)
        x += np.sin(2 * np.pi * f * t) * e * (1 + 0.3 * np.sin(2 * np.pi * 7 * t))
    return x / np.max(np.abs(x))


def tick():
    t = tvec(0.04)
    x = hp(rng.standard_normal(len(t)), 2500) * np.exp(-t * 400) + np.sin(2 * np.pi * 3200 * t) * np.exp(-t * 300) * 0.5
    return x / np.max(np.abs(x))


def crickets(d, seed=1):
    r = np.random.default_rng(seed)
    n = secs(d)
    x = np.zeros(n)
    for voice in range(3):
        f = 4300 + voice * 450 + r.uniform(-80, 80)
        per = r.uniform(0.7, 1.1)
        tt = r.uniform(0, per)
        while tt < d:
            for k in range(3):
                s = secs(tt + k * 0.045)
                ln = secs(0.03)
                if s + ln < n:
                    tc = np.arange(ln) / SR
                    x[s:s + ln] += np.sin(2 * np.pi * f * tc) * np.sin(np.pi * tc / tc[-1]) * (0.6 + 0.4 * r.random())
            tt += per * r.uniform(0.85, 1.15)
    return x


def birds(d, seed=2):
    r = np.random.default_rng(seed)
    n = secs(d)
    x = np.zeros(n)
    tt = r.uniform(0, 0.4)
    while tt < d - 0.5:
        notes = r.integers(2, 5)
        for k in range(notes):
            ln = r.uniform(0.06, 0.12)
            s = secs(tt)
            tc = np.arange(secs(ln)) / SR
            f0, f1 = r.uniform(2400, 3600), r.uniform(3000, 4800)
            f = f0 + (f1 - f0) * (tc / ln)
            seg = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * tc / ln)
            if s + len(seg) < n:
                x[s:s + len(seg)] += seg
            tt += ln + r.uniform(0.02, 0.06)
        tt += r.uniform(0.6, 1.6)
    return x


def wind(d, cutoff=500):
    x = lp(noise(d), cutoff, 2)
    t = tvec(d)
    x *= 0.6 + 0.4 * np.sin(2 * np.pi * 0.17 * t + 1) * np.sin(2 * np.pi * 0.11 * t)
    return x / np.max(np.abs(x))


def whoosh(d=0.6):
    t = tvec(d)
    e = np.sin(np.pi * t / d) ** 2
    f = 400 + 3000 * (t / d)
    x = np.zeros(len(t))
    nz = noise(d)
    # cheap moving bandpass via short blocks
    blk = secs(0.02)
    for i in range(0, len(t), blk):
        fc = f[min(i, len(f) - 1)]
        seg = nz[max(0, i - blk * 4): i + blk]
        y = bp(seg, fc * 0.7, fc * 1.4)
        x[i:i + blk] = y[-len(x[i:i + blk]):]
    return x * e / (np.max(np.abs(x * e)) + 1e-9)


def pop():
    t = tvec(0.12)
    f = 300 + 900 * np.exp(-t * 40)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 30)


# ---------------- helpers for the mix ----------------
def voice_envelope(voice, smooth=0.12):
    """0..1 'speech present' curve at SR, for ducking."""
    a = np.abs(voice)
    k = secs(smooth)
    e = np.convolve(a, np.ones(k) / k, mode='same')
    e = np.clip(e / (np.percentile(e[e > 1e-4], 60) + 1e-9), 0, 1)
    # hold + release
    out = np.zeros_like(e)
    rel = np.exp(-1 / (0.25 * SR))
    v = 0.0
    for i in range(len(e)):
        v = e[i] if e[i] > v else v * rel
        out[i] = v
    return out


def master(buf, peak=0.97):
    # gentle soft clip + peak normalize
    y = np.tanh(buf * 1.1) / np.tanh(1.1)
    return y / (np.max(np.abs(y)) + 1e-9) * peak


def ov(*xs):
    """Overlay mono signals of different lengths."""
    n = max(len(x) for x in xs)
    out = np.zeros(n)
    for x in xs:
        out[:len(x)] += x
    return out


# ---------------- extra cues (added for later episodes) ----------------
def sweep_noise(d, f0, f1, q=4.0, seed=0):
    """Band-passed noise whose centre glides f0 -> f1 (log)."""
    r = np.random.default_rng(seed)
    n = secs(d)
    x = r.normal(0, 1, n)
    out = np.zeros(n)
    blk = 256
    zi = None
    for i in range(0, n, blk):
        fc = f0 * (f1 / f0) ** (i / n)
        lo, hi = fc / (1 + 1 / q), fc * (1 + 1 / q)
        sos = sps.butter(2, [lo, min(hi, SR / 2 - 100)], 'bandpass', fs=SR, output='sos')
        if zi is None:
            zi = np.zeros((sos.shape[0], 2))
        out[i:i + blk], zi = sps.sosfilt(sos, x[i:i + blk], zi=zi)
    return out


def glide(f0, f1, d, wave='sine'):
    t = tvec(d)
    f = f0 * (f1 / f0) ** (t / d)
    ph = np.cumsum(f) / SR
    if wave == 'sine':
        return np.sin(2 * np.pi * ph)
    return 2 * (ph - np.floor(ph + 0.5))


def drip(f=700, seed=0):
    r = np.random.default_rng(seed)
    f = f * r.uniform(0.8, 1.25)
    d = 0.14
    t = tvec(d)
    return fade(glide(f, f * 2.3, d) * np.exp(-t * 38), 0.001, 0.01)


def step_sound(seed=0, soft=False):
    r = np.random.default_rng(seed)
    t = tvec(0.14)
    body = soft_kick(0.14, 150 * r.uniform(0.9, 1.1), 70)
    grit = hp(r.normal(0, 1, len(t)), 1500) * np.exp(-t * 90) * (0.12 if soft else 0.25)
    return body * (0.45 if soft else 0.7) + grit


def rustle(d=0.6, seed=0):
    r = np.random.default_rng(seed)
    n = secs(d)
    x = hp(r.normal(0, 1, n), 2500)
    env = np.zeros(n)
    w = secs(0.03)
    for _ in range(int(d * 22)):
        c = r.integers(0, n - w)
        env[c:c + w] += np.hanning(w) * r.uniform(0.3, 1.0)
    return x * env * 0.5


def hum(d, f=60):
    t = tvec(d)
    x = sum(np.sin(2 * np.pi * f * h * t) / h for h in (1, 2, 3, 5))
    return lp(x, 400) * (1 + 0.1 * np.sin(2 * np.pi * 0.7 * t))


def plop(seed=0):
    r = np.random.default_rng(seed)
    t = tvec(0.25)
    return glide(320, 70, 0.25) * np.exp(-t * 18) + lp(r.normal(0, 1, len(t)), 500) * np.exp(-t * 40) * 0.5


def cloth(d=0.5, seed=0):
    """Fabric swish + soft landing."""
    r = np.random.default_rng(seed)
    t = tvec(d)
    sw = sweep_noise(d, 900, 2600, 1.5, seed) * np.sin(np.pi * np.clip(t / d, 0, 1)) ** 1.5
    land = lp(r.normal(0, 1, secs(0.18)), 400) * np.exp(-tvec(0.18) * 22)
    out = sw * 0.5
    out[-len(land):] += land * 1.2
    return fade(out, 0.01, 0.05)


def sizzle(d, seed=0):
    r = np.random.default_rng(seed)
    n = secs(d)
    x = hp(r.normal(0, 1, n), 3000) * 0.15
    crack = np.zeros(n)
    for _ in range(int(d * 40)):
        c = r.integers(0, n - 200)
        crack[c:c + 200] += hp(r.normal(0, 1, 200), 2000) * np.exp(-np.arange(200) / 40) * r.uniform(0.2, 1)
    return (x + crack * 0.5) * (0.8 + 0.2 * np.sin(2 * np.pi * 0.5 * tvec(d)))


def glass_knock(seed=0):
    """Knuckle on a mirror: knock body + short glassy ring."""
    k = knock(True, seed)
    ring = bell(2300 + 140 * seed, 0.5, partials=((1, 1.0, 5), (2.32, 0.5, 7), (4.1, 0.3, 10))) * 0.25
    return ov(k, ring)


def whisperize(x, nper=1024, seed=0):
    """Turn a voice into a whisper: keep the spectral envelope, randomise the phase."""
    r = np.random.default_rng(seed)
    f, t, Z = sps.stft(x, SR, nperseg=nper)
    ph = r.uniform(0, 2 * np.pi, Z.shape)
    _, y = sps.istft(np.abs(Z) * np.exp(1j * ph), SR, nperseg=nper)
    return hp(y[:len(x)], 500)


def town_bell(notes=(784.0, 659.3, 523.3), at=(0.10, 0.42, 0.74), d=2.4):
    """The town hall bell: three strikes going down (G5, E5, C5), for the "In this town" opening and the loop at the end.
    Strikes land at 0.10, 0.42 and 0.74 s from the start of the sound."""
    out = np.zeros(secs(at[-1] + d + 0.05))
    for i, (f, a) in enumerate(zip(notes, at)):
        b = bell(f, d, partials=((0.5, 0.3, 0.7), (1, 1.0, 1.1), (2.0, 0.35, 1.8), (2.76, 0.28, 2.4), (4.07, 0.12, 3.4), (5.4, 0.08, 4.2)), wobble=0.0025)
        clang = hp(noise(0.03), 2500) * np.exp(-np.arange(secs(0.03)) / SR * 140) * 0.5
        s = secs(a)
        out[s:s + len(b)] += b * (1.0 - 0.1 * i)
        out[s:s + len(clang)] += clang
    return out / (np.abs(out).max() + 1e-9)
