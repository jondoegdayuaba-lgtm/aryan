# Narration script for "Pick a Present #2" (Christmas Day edition: pick one of three wrapped presents, then see what
# was inside each). One excited host. Present 1: a lump of coal. Present 2: a kitten. Present 3: a giant chocolate cake.
# Ends asking which number viewers picked.
# Each entry: (id, text, pause_before_seconds, options)

A = {"el_role": "announcer", "el": {"tempo": 1.08}}

LINES = [
    ("h1", "Pick a present! One, two, or three. Remember your number!", 0.1,
     {**A, "el_text": "[excited, fast] Pick a present! One... two... or three! [whispering] Remember your number!"}),
    ("h2", "No changing your mind!", 1.0, {**A, "el_text": "[playful] No changing your mind!"}),
    ("o1", "Present number one is...", 0.5, {**A, "el_text": "[suspense] Present number one is..."}),
    ("r1", "A lump of coal. Somebody was naughty!", 0.7, {**A, "el_text": "[deadpan, flat] A lump of coal. [laughing] Somebody was NAUGHTY!"}),
    ("o2", "Present number two is...", 0.6, {**A, "el_text": "[suspense] Present number two is..."}),
    ("r2", "A kitten! The best present ever!", 0.7, {**A, "el_text": "[overjoyed, shouting] A KITTEN! [laughing] The best present EVER!"}),
    ("o3", "And present number three is...", 0.7, {**A, "el_text": "[suspense, building] And present number three is..."}),
    ("r3", "A giant chocolate cake! Yum!", 0.8, {**A, "el_text": "[excited, shouting] A GIANT chocolate cake! [happy] Yum!"}),
    ("e1", "Which one did you pick? Comment your number! Merry Christmas!", 0.6,
     {**A, "el_text": "[cheerful] Which one did you pick? Comment your number! [warm] Merry Christmas!"}),
]

WHITE_WORDS = set()
VOICE = "boy"
TAIL_SECONDS = 2.2
EXTRA_WORDS = {}
CAPTION_MERGE = {}
