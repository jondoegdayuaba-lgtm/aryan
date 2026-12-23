"""Keep the narration on top: a side-chain ducker that turns the music + effects bed down only where (and only as much
as) it would crowd a spoken word. Needed once the narration got faster and tighter (Dec 23): hits and stings that
used to land in pauses now land under words."""
import numpy as np


def protect(bed, vo, sr, margin_db=12.0, floor_db=-15.0, win=0.3, hop=0.02, attack=0.05, release=0.3):
    """bed, vo: (n, 2) or (n,) float arrays at sr. Returns bed with a smooth gain applied."""
    b = bed.mean(1) if bed.ndim > 1 else bed
    v = vo.mean(1) if vo.ndim > 1 else vo
    h, w = int(hop * sr), int(win * sr)
    m = len(b) // h
    def rms_db(x):
        p = np.convolve(np.pad(x ** 2, (w // 2, w // 2)), np.ones(w) / w, mode='valid')[: len(x)]
        return 10 * np.log10(p[::h][:m] + 1e-12)
    vd, bd = rms_db(v), rms_db(b)
    need = np.where(vd > -42, np.minimum(0.0, vd - margin_db - bd), 0.0)
    need = np.maximum(need, floor_db)
    # look ahead a little so the dip is already there when the word starts, then smooth (fast down, slow up)
    la = int(0.06 / hop)
    need = np.minimum(need, np.concatenate([need[la:], np.zeros(la)]))
    g = np.zeros(m); cur = 0.0
    a_c, r_c = np.exp(-hop / attack), np.exp(-hop / release)
    for i in range(m):
        c = a_c if need[i] < cur else r_c
        cur = c * cur + (1 - c) * need[i]
        g[i] = cur
    gain = 10 ** (np.interp(np.arange(len(b)), np.arange(m) * h + h / 2, g) / 20)
    return bed * (gain[:, None] if bed.ndim > 1 else gain)
