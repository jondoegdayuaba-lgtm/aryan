# Narration script for "Spot the Difference #1" (a new series: two pictures of the family's kitchen, top and bottom;
# the bottom one has three differences). One hyped quiz host. The hunt (12 seconds of music and a timer), then the
# three reveals, circled on both pictures: Pepper's collar is red, the clock is gone, an apple is missing.
# Each entry: (id, text, pause_before_seconds, options)

A = {"el_role": "announcer", "el": {"tempo": 1.1}}

LINES = [
    ("h1", "Spot three differences! Top picture, bottom picture. Twelve seconds. Go!", 0.1,
     {**A, "el_text": "[excited, fast] Spot THREE differences! Top picture... bottom picture. Twelve seconds. [shouting] GO!"}),
    ("t1", "Time's up!", 12.3, {**A, "el_text": "[playful, loud] Time's UP!"}),
    ("d1", "Number one: Pepper's collar is red!", 0.3, {**A, "el_text": "[excited] Number one... Pepper's collar is RED!"}),
    ("d2", "Number two: the clock is gone!", 0.4, {**A, "el_text": "[excited] Number two... the clock is GONE!"}),
    ("d3", "And number three: an apple is missing!", 0.4, {**A, "el_text": "[amazed] And number three... an apple is MISSING!"}),
    ("e1", "Did you find all three? Comment how many you got!", 0.5,
     {**A, "el_text": "[cheerful] Did you find all three? Comment how many you got!"}),
]

WHITE_WORDS = set()
VOICE = "boy"
TAIL_SECONDS = 2.2
EXTRA_WORDS = {}
CAPTION_MERGE = {}
