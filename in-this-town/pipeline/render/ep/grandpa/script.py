# Narration script for "In This Town - Grandpa's Best Friend" (Part 36). Comedy, then heartfelt.
# The rule: once a year, every grandparent gets to be ten years old again, for one whole day.
# My grandpa never did it: what's the point, he never had anybody to play with. So this year I asked him to play with
# me. A long quiet... "Can I be the pirate captain?" Next morning he was ten, glasses still on. He was the fastest kid
# in town, landed a kickflip first try, ate four ice creams (brain freeze), and was the best pirate captain ever. At
# sunset he took me up the hill to the old oak and dug up a rusty lunch box he buried at ten, for his best friend; he
# just never found one. Inside: a blue marble and a note, "to my best friend, whoever you are." The sun went down,
# he was old again: "Guess I found you." I keep the marble in my pocket; next year, I'm the pirate captain.
# Boy narrator with voice acting.
# Each entry: (id, text, pause_before_seconds, options)

NARRATOR = {"range": 1.22}

def ch(voice, formant, median, speed=1.0, rng=1.6, gain=1.3, shaky=None):
    fx = {"formant": formant, "median": median, "range": rng}
    if shaky: fx["shaky"] = shaky
    return {"voice": voice, "speed": speed, "fx": fx, "gain": gain}

GRANDPA = ch("am_onyx", 0.94, 104, 0.92, 2.0, 1.2, 3.0)
GRANDPA_SOFT = ch("am_onyx", 0.94, 100, 0.84, 1.6, 1.3, 3.0)
KIDPA = ch("am_fenrir", 1.13, 226, 1.04, 2.4, 1.3)
KIDPA_LOUD = ch("am_fenrir", 1.13, 238, 1.0, 2.8, 1.25)
KIDPA_SOFT = ch("am_fenrir", 1.13, 214, 0.9, 1.6, 1.4)

LINES = [
    ("l01", "In this town, once a year, every grandparent gets to be ten years old again. For one whole day.", 0.15, {"range": 1.3, "pitch": 0.3, "el_text": "[excited] In this town, once a year, every grandparent gets to be ten years old again. [cheerfully] For one whole day!"}),
    ("l02", "My grandpa never did it. Not once.", 0.5, {"range": 1.05, "speed": 0.95, "el_text": "[sighs] My grandpa never did it. Not once."}),
    ("g0", "What's the point? I never had anybody to play with.", 0.35, {**GRANDPA, "el_text": "[grumpy] What's the point? [sad] I never had anybody to play with."}),
    ("l03", "So this year, I asked him.", 0.45, {"range": 1.1, "speed": 0.95, "el_text": "[hopefully] So this year, I asked him."}),
    ("m0", "Grandpa... will you play with me?", 0.3, {"range": 1.3, "pitch": 0.4, "speed": 0.95, "el_text": "[shyly] Grandpa... will you play with me?"}),
    ("l04", "He was quiet for a really long time.", 0.45, {"range": 1.0, "speed": 0.92, "el_text": "[whispers] He was quiet for a really long time."}),
    ("g1", "Can I be the pirate captain?", 0.6, {**GRANDPA, "el_text": "[hopefully] Can I be the pirate captain?"}),
    ("l05", "The next morning, he was ten years old. With his glasses still on.", 0.6, {"range": 1.35, "pitch": 0.3, "el_text": "[laughs] The next morning, he was ten years old. With his glasses still on!"}),
    ("j0", "Last one to the park is a rotten egg!", 0.3, {**KIDPA_LOUD, "el_text": "[shouting] Last one to the park is a rotten egg!"}),
    ("l06", "Grandpa was the fastest kid in town.", 0.35, {"range": 1.35, "pitch": 0.3, "el_text": "[amazed] Grandpa was the fastest kid in town!"}),
    ("l07", "He landed a kickflip on his very first try.", 0.3, {"range": 1.3, "pitch": 0.2, "el_text": "[excited] He landed a kickflip on his very first try!"}),
    ("l08", "He ate four ice creams with no brain freeze.", 0.3, {"range": 1.3, "pitch": 0.2, "el_text": "[proudly] He ate four ice creams with no brain freeze."}),
    ("j1", "Brain freeze! Brain freeze!", 0.2, {**KIDPA_LOUD, "el_text": "[laughing] Brain freeze! Brain freeze!"}),
    ("l09", "And on the pirate ship, he was the best captain ever.", 0.35, {"range": 1.35, "pitch": 0.3, "el_text": "[cheerfully] And on the pirate ship, he was the best captain ever!"}),
    ("j2", "Arr! Walk the plank, matey!", 0.25, {**KIDPA_LOUD, "el_text": "[playfully] Arr! Walk the plank, matey!"}),
    ("l10", "At sunset, he took me up the hill to the old oak tree.", 0.7, {"range": 1.1, "speed": 0.95, "el_text": "[curious] At sunset, he took me up the hill to the old oak tree."}),
    ("l11", "And he dug up a rusty old lunch box.", 0.35, {"range": 1.1, "speed": 0.95, "el_text": "[surprised] And he dug up a rusty old lunch box."}),
    ("j3", "I buried this when I was ten. For my best friend. I just never found one.", 0.4, {**KIDPA_SOFT, "el_text": "[softly] I buried this when I was ten. For my best friend. I just never found one."}),
    ("l12", "Inside was a blue marble. And a note.", 0.55, {"range": 1.05, "speed": 0.92, "el_text": "[whispers] Inside was a blue marble. And a note."}),
    ("l13", "To my best friend... whoever you are.", 0.45, {"range": 1.0, "speed": 0.88, "el_text": "[softly] To my best friend... whoever you are."}),
    ("l14", "Then the sun went down.", 0.6, {"range": 1.0, "speed": 0.9, "el_text": "[sighs] Then the sun went down."}),
    ("g2", "Guess I found you.", 0.5, {**GRANDPA_SOFT, "el_text": "[warmly] Guess I found you."}),
    ("l15", "I keep that marble in my pocket. And next year... I'm the pirate captain.", 0.7, {"range": 1.25, "pitch": 0.2, "el_text": "[proudly] I keep that marble in my pocket. [mischievously] And next year... I'm the pirate captain."}),
]

WHITE_WORDS = set()
VOICE = "boy"
TAIL_SECONDS = 2.6
EXTRA_WORDS = {"kickflip": "K IH K F L IH P", "arr": "AA R"}
CAPTION_MERGE = {}
