# Narration script for "In This Town - The Blank Map" (Part 33). Adventure, then heartfelt.
# The rule: on your tenth birthday, a treasure map falls out of the sky for you.
# My sister Mia's led to a golden yo-yo under the slide; Tyler's led to a pirate chest full of candy. Mine was blank.
# Grandpa just smiled: "Some maps need a little walking." So I walked, and every step drew itself on my map: the
# bakery, the library, the creek nobody goes to; a frog as big as a football; a waterfall behind the school; and a girl
# named Zoe whose map was blank too. After a month we put our maps side by side, and all our lines crossed at one spot:
# the oldest tree in town. We dug, and found a tin box: Grandpa's map from when he was ten, covered in lines, and a
# note: "Mine was blank too. Keep walking." Tyler's candy ran out in a week. Our maps? We're still drawing them.
# Boy narrator with voice acting.
# Each entry: (id, text, pause_before_seconds, options)

NARRATOR = {"range": 1.22}

def ch(voice, formant, median, speed=1.0, rng=1.6, gain=1.3, shaky=None):
    fx = {"formant": formant, "median": median, "range": rng}
    if shaky: fx["shaky"] = shaky
    return {"voice": voice, "speed": speed, "fx": fx, "gain": gain}

TYLER = ch("am_liam", 1.12, 228, 1.06, 2.0, 1.3)
TYLER_FULL = ch("am_liam", 1.12, 236, 1.0, 2.3, 1.3)
GRANDPA = ch("am_onyx", 0.94, 104, 0.92, 2.0, 1.2, 3.0)
ZOE = ch("af_heart", 1.2, 320, 1.06, 2.2, 1.45)

LINES = [
    ("l01", "In this town, on your tenth birthday, a treasure map falls out of the sky.", 0.15, {"range": 1.3, "pitch": 0.3, "el_text": "[excited] In this town, on your tenth birthday, a treasure map falls out of the sky!"}),
    ("l02", "My sister Mia's map led to a golden yo-yo, buried under the slide.", 0.5, {"range": 1.3, "pitch": 0.2, "el_text": "[cheerfully] My sister Mia's map led to a golden yo-yo, buried under the slide."}),
    ("l03", "Tyler's led to a pirate chest full of candy.", 0.45, {"range": 1.3, "pitch": 0.2, "el_text": "[amazed] Tyler's led to a pirate chest full of candy!"}),
    ("t0", "Best. Birthday. Ever!", 0.2, {**TYLER_FULL, "el_text": "[excited] Best. Birthday. Ever!"}),
    ("l04", "So on my tenth birthday, I opened mine...", 0.6, {"range": 1.2, "speed": 0.96, "el_text": "[hopefully] So on my tenth birthday, I opened mine..."}),
    ("l05", "It was blank.", 0.5, {"range": 1.0, "speed": 0.9, "el_text": "[sighs] It was blank."}),
    ("t1", "Dude. Your map is broken.", 0.3, {**TYLER, "el_text": "[smugly] Dude. Your map is broken."}),
    ("l06", "But Grandpa just smiled.", 0.5, {"range": 1.15, "speed": 0.95, "el_text": "[curious] But Grandpa just smiled."}),
    ("g1", "Some maps need a little walking.", 0.25, {**GRANDPA, "el_text": "[warmly] Some maps need a little walking."}),
    ("l07", "So I walked. And with every step, a line drew itself on my map.", 0.6, {"range": 1.3, "pitch": 0.2, "el_text": "[amazed] So I walked. And with every step, a line drew itself on my map!"}),
    ("l08", "The bakery. The library. The creek nobody goes to.", 0.4, {"range": 1.3, "pitch": 0.2, "el_text": "[playfully] The bakery. The library. The creek nobody goes to."}),
    ("l09", "I found a frog the size of a football. A waterfall behind the school.", 0.5, {"range": 1.35, "pitch": 0.3, "el_text": "[excited] I found a frog the size of a football. A waterfall behind the school!"}),
    ("l10", "And a girl named Zoe, whose map was blank too.", 0.5, {"range": 1.25, "el_text": "[cheerfully] And a girl named Zoe, whose map was blank too."}),
    ("z1", "Yours too? I thought I was the only one!", 0.25, {**ZOE, "el_text": "[surprised] Yours too? I thought I was the only one!"}),
    ("l11", "So we walked together.", 0.45, {"range": 1.2, "el_text": "[warmly] So we walked together."}),
    ("l12", "After a month, we put our maps side by side, and all our lines crossed at one spot.", 0.7, {"range": 1.25, "speed": 0.96, "el_text": "[curious] After a month, we put our maps side by side, and all our lines crossed at one spot!"}),
    ("l13", "The oldest tree in town.", 0.4, {"range": 1.2, "speed": 0.92, "el_text": "[whispers] The oldest tree in town."}),
    ("l14", "We dug, and found a rusty tin box.", 0.5, {"range": 1.25, "el_text": "[excited] We dug, and found a rusty tin box!"}),
    ("l15", "Inside was Grandpa's map, from when he was ten. Covered in lines.", 0.6, {"range": 1.15, "speed": 0.94, "el_text": "[amazed] Inside was Grandpa's map, from when he was ten. Covered in lines."}),
    ("l16", "And a note.", 0.35, {"range": 1.1, "speed": 0.92, "el_text": "[softly] And a note."}),
    ("g2", "Mine was blank too. Keep walking.", 0.3, {**GRANDPA, "el_text": "[gently] Mine was blank too. Keep walking."}),
    ("l17", "Tyler's candy ran out in a week.", 0.8, {"range": 1.3, "pitch": 0.2, "el_text": "[giggles] Tyler's candy ran out in a week."}),
    ("l18", "Our maps? We're still drawing them.", 0.5, {"range": 1.25, "pitch": 0.2, "el_text": "[proudly] Our maps? We're still drawing them!"}),
]

WHITE_WORDS = set()
VOICE = "boy"
TAIL_SECONDS = 2.4
EXTRA_WORDS = {}
CAPTION_MERGE = {}
