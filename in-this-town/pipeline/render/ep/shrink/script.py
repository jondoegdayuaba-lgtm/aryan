# Narration script for "In This Town - One Inch Shorter" (Part 24).
# The rule: every time you complain, you shrink one inch. On Mondays, everybody's tiny.
# My big sister Zoe complains about everything, so she's the size of a cat and rides the dog to school. Grandpa Joe
# never complains (not even when he steps on a toy brick), and he's the tallest man in town by a lot. Zoe keeps
# shrinking until she's mouse-sized and might disappear. Grandpa's secret: every time he wants to complain, he finds
# something to say thank you for. She tries it, and she grows an inch: nobody knew that, which is why Grandpa is so
# tall. She thanks everyone, and by dinner she's taller than me. "That's not fair!" Grandpa says I'll grow out of it.
# Boy narrator with voice acting; Zoe's voice gets higher and squeakier the smaller she gets, and drops as she grows.
# Each entry: (id, text, pause_before_seconds, options)

NARRATOR = {"range": 1.22}

def zoe(formant, median, speed=1.04, gain=1.35):
    return {"voice": "af_bella", "speed": speed, "fx": {"formant": formant, "median": median, "range": 1.55}, "gain": gain}

ZOE = zoe(1.12, 245)            # a bit small already
ZOE_S1 = zoe(1.16, 262)
ZOE_S2 = zoe(1.22, 288)         # cat-sized
ZOE_S3 = zoe(1.28, 320, 1.06)
ZOE_MOUSE = zoe(1.36, 372, 1.08, 1.5)
ZOE_TALL = zoe(1.07, 228, 1.0)
GRANDPA = {"voice": "am_onyx", "speed": 0.93, "fx": {"formant": 0.96, "median": 100, "range": 1.7}, "gain": 1.3}
MOM = {"voice": "af_sarah", "speed": 1.02, "fx": {"formant": 1.02, "median": 218, "range": 1.55}, "gain": 1.3}
TRAFFIC = {"voice": "am_fenrir", "speed": 1.05, "fx": {"formant": 0.98, "median": 112, "range": 1.7}, "gain": 1.2}
LADY = {"voice": "af_nicole", "speed": 0.95, "fx": {"formant": 1.04, "median": 225, "range": 1.7}, "gain": 1.3}
KID = {"voice": "am_liam", "speed": 1.06, "fx": {"formant": 1.14, "median": 245, "range": 1.6}, "gain": 1.3}

LINES = [
    ("l01", "In this town, every time you complain, you shrink. One inch.", 0.15, {"range": 1.3, "pitch": 0.4}),
    ("c1", "Ugh! This traffic!", 0.35, {**TRAFFIC}),
    ("c2", "It's sooo hot!", 0.3, {**LADY}),
    ("c3", "Broccoli? Again?", 0.3, {**KID}),
    ("l02", "That's why on Mondays, everybody is tiny.", 0.5, {"range": 1.3, "pitch": 0.2}),
    ("l03", "My big sister Zoe complained about everything.", 0.5, {"range": 1.2}),
    ("z1", "My cereal is soggy!", 0.3, {**ZOE}),
    ("z2", "This shirt is itchy!", 0.25, {**ZOE_S1}),
    ("z3", "Why is it always Monday?", 0.25, {**ZOE_S2}),
    ("l04", "By spring, she was the size of a cat.", 0.5, {"range": 1.25}),
    ("l05", "She rode the dog to school.", 0.35, {"range": 1.2}),
    ("l06", "And then there was Grandpa Joe.", 0.55, {"range": 1.15, "speed": 0.95}),
    ("l07", "Grandpa Joe never complained. Not once. Not even when he stepped on a toy brick.", 0.35, {"range": 1.25}),
    ("g1", "Ow! ... Well. At least I found it.", 0.3, {**GRANDPA}),
    ("l08", "He was the tallest man in town. By a lot.", 0.45, {"range": 1.25, "pitch": 0.2}),
    ("l09", "But Zoe kept shrinking.", 0.55, {"range": 1.1, "speed": 0.95, "pitch": -0.2}),
    ("z4a", "The bus is too loud!", 0.3, {**zoe(1.24, 300)}),
    ("z4b", "The sun is too bright!", 0.2, {**zoe(1.27, 312, 1.05)}),
    ("z4c", "Everything is too big!", 0.2, {**ZOE_S3}),
    ("l10", "One morning, she was so small, I almost stepped on her.", 0.45, {"range": 1.25}),
    ("z5", "Hey! Watch it!", 0.25, {**ZOE_MOUSE}),
    ("l11", "Mom said if Zoe shrank any more, she might disappear.", 0.45, {"range": 1.1, "speed": 0.95, "pitch": -0.25}),
    ("l12", "So Zoe went to Grandpa.", 0.5, {"range": 1.15}),
    ("z6", "Grandpa, how do you never complain?", 0.3, {**ZOE_MOUSE}),
    ("g2", "Easy. Every time I want to complain, I find something to say thank you for.", 0.35, {**GRANDPA}),
    ("z7", "That's it?", 0.3, {**ZOE_MOUSE}),
    ("g3", "Try it.", 0.3, {**GRANDPA}),
    ("l13", "So she looked out the window, at the rain.", 0.45, {"range": 1.1, "speed": 0.95}),
    ("z8", "Um... thank you, rain... for watering the flowers?", 0.3, {**ZOE_MOUSE}),
    ("l14", "And she grew. One inch.", 0.5, {"range": 1.3, "pitch": 0.3}),
    ("l15", "Nobody knew that. That's why Grandpa was so tall!", 0.35, {"range": 1.3, "pitch": 0.3}),
    ("l16", "So Zoe kept going.", 0.45, {"range": 1.2}),
    ("z9", "Thank you, Mom, for breakfast!", 0.25, {**ZOE_S3}),
    ("z10", "Thank you, bus driver!", 0.25, {**ZOE_S2}),
    ("z11", "Thank you, Biscuit, for all the rides!", 0.25, {**ZOE_S1}),
    ("l17", "By lunch, she was back to normal.", 0.45, {"range": 1.2}),
    ("l18", "By dinner, she was taller than me.", 0.4, {"range": 1.3, "pitch": 0.2}),
    ("z12", "Thank you, little brother.", 0.35, {**ZOE_TALL}),
    ("l19", "And I said the only thing I could think of.", 0.45, {"range": 1.1}),
    ("me1", "That's not fair!", 0.3, {"pitch": 0.6, "range": 1.5, "speed": 1.05}),
    ("l20", "Grandpa says I'll grow out of it.", 0.7, {"range": 1.2, "speed": 0.95}),
]

WHITE_WORDS = set()
VOICE = "boy"
TAIL_SECONDS = 2.6
EXTRA_WORDS = {}
CAPTION_MERGE = {}
