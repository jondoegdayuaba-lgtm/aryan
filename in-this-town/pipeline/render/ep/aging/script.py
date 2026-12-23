# Narration script for "In This Town - Screen Time" (Part 25).
# The rule: every time you check your phone, you get one year older. Most people keep their phones in the freezer.
# My big brother Max, fifteen, checks his 47 times before breakfast: by breakfast he's 62, asking for prunes; he walks
# to school with a cane; by three o'clock he's 89 and asleep in gym class. Mom takes his phone. Grandma Rose never had
# one; she's 91 and can still do a cartwheel. Her secret: look up. Every time he looks up, at something real, he gets
# a year back: the clouds, the birds, the kites, me doing a wheelie. By sunset he's fifteen again, and doesn't miss his
# phone. Then Dad comes home from work, with a beard down to his knees. "Just a few." It goes in the freezer.
# Boy narrator with voice acting; Max's voice gets older and shakier with every check, and young again at sunset.
# Each entry: (id, text, pause_before_seconds, options)

NARRATOR = {"range": 1.22}

def ch(voice, formant, median, speed=1.0, rng=1.6, gain=1.3, shaky=None):
    fx = {"formant": formant, "median": median, "range": rng}
    if shaky: fx["shaky"] = shaky
    return {"voice": voice, "speed": speed, "fx": fx, "gain": gain}

TEEN = ch("am_liam", 1.04, 150, 1.0, 1.5)
LADY = ch("af_nicole", 1.04, 228, 1.02, 1.7)
SCORE = ch("am_michael", 0.98, 118, 1.0, 1.6)
MAX_YOUNG = ch("am_liam", 1.05, 148, 1.0, 1.5)
MAX_MID = ch("am_michael", 0.96, 112, 0.9, 1.7, 1.3, 4.0)       # 62
MAX_OLD = ch("am_onyx", 0.93, 98, 0.84, 1.9, 1.35, 5.5)          # 89
KID = ch("am_liam", 1.14, 245, 1.06, 1.6)
MOM = ch("af_sarah", 1.02, 218, 1.0, 1.55)
GRANDMA = ch("af_nicole", 0.99, 205, 0.95, 1.8, 1.3, 3.5)
DAD_OLD = ch("am_fenrir", 0.94, 96, 0.82, 1.8, 1.35, 5.0)

LINES = [
    ("l01", "In this town, every time you check your phone, you get one year older.", 0.15, {"range": 1.3, "pitch": 0.4}),
    ("c1", "Just one more video...", 0.35, {**TEEN}),
    ("c2", "Ooh! Three new likes!", 0.3, {**LADY}),
    ("c3", "Let me just check the score.", 0.3, {**SCORE}),
    ("l02", "That's why most people keep their phones in the freezer.", 0.5, {"range": 1.3, "pitch": 0.2}),
    ("l03", "Not my big brother Max.", 0.5, {"range": 1.2}),
    ("l04", "Max was fifteen. He checked his phone forty seven times before breakfast.", 0.35, {"range": 1.25}),
    ("l05", "By breakfast, he was sixty two.", 0.4, {"range": 1.3, "pitch": 0.2}),
    ("m1", "Pass the prunes, please.", 0.3, {**MAX_MID}),
    ("l06", "He walked to school with a cane.", 0.45, {"range": 1.2}),
    ("k1", "Are you the new principal?", 0.3, {**KID}),
    ("m2", "I'm in the ninth grade!", 0.25, {**MAX_MID}),
    ("l07", "At lunch, he checked it again. And again. And again.", 0.45, {"range": 1.25}),
    ("l08", "By three o'clock, he was eighty nine. He fell asleep in gym class.", 0.4, {"range": 1.2}),
    ("l09", "So Mom took his phone.", 0.5, {"range": 1.15}),
    ("m3", "Hey! I need that!", 0.3, {**MAX_OLD}),
    ("mo1", "What you need is a nap.", 0.3, {**MOM}),
    ("l10", "So Max went to see Grandma Rose.", 0.5, {"range": 1.15}),
    ("l11", "Grandma Rose never had a phone. She was ninety one... and she could still do a cartwheel.", 0.35, {"range": 1.25}),
    ("m4", "Grandma, how do I get young again?", 0.4, {**MAX_OLD}),
    ("gr1", "Easy, sweetie. Look up.", 0.35, {**GRANDMA}),
    ("l12", "So he looked up. At the clouds.", 0.5, {"range": 1.1, "speed": 0.95}),
    ("l13", "And he got one year back.", 0.4, {"range": 1.3, "pitch": 0.3}),
    ("l14", "He looked up at the birds. At the kites. At me, doing a wheelie.", 0.4, {"range": 1.25}),
    ("l15", "Every time he looked up, he got younger.", 0.4, {"range": 1.2}),
    ("l16", "By sunset, he was fifteen again.", 0.45, {"range": 1.3, "pitch": 0.2}),
    ("m5", "Whoa. The sky is so... orange.", 0.35, {**MAX_YOUNG}),
    ("l17", "He didn't even miss his phone.", 0.4, {"range": 1.15}),
    ("l18", "Then Dad came home from work.", 0.6, {"range": 1.1, "speed": 0.95, "pitch": -0.2}),
    ("me1", "Dad... how many emails?", 0.5, {"pitch": 0.4, "range": 1.4}),
    ("d1", "Just a few.", 0.4, {**DAD_OLD}),
    ("l19", "We put Dad's phone in the freezer.", 0.7, {"range": 1.2, "speed": 0.95}),
]

WHITE_WORDS = set()
VOICE = "boy"
TAIL_SECONDS = 2.6
EXTRA_WORDS = {"wheelie": "W IY L IY"}
CAPTION_MERGE = {
    "l04": [(("fifteen",), "15"), (("forty", "seven"), "47")],
    "l05": [(("sixty", "two"), "62")],
    "l08": [(("eighty", "nine"), "89")],
    "l11": [(("ninety", "one"), "91")],
    "l16": [(("fifteen",), "15")],
}
