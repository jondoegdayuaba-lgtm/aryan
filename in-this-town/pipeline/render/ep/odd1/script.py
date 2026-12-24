# Narration script for "Odd One Out #1" (a new series: a three-level spot-the-different-one challenge, in the family's
# 3D Roblox style). One hyped quiz host. Level 1 (easy): twelve Peppers, one is winking. Level 2 (medium): twenty donuts,
# one has no hole. Level 3 (hard): thirty rubber ducks, one has no beak. Each level: the grid, a countdown (silence with
# ticks on screen), then the reveal. Ends asking viewers to comment their score.
# Each entry: (id, text, pause_before_seconds, options)

A = {"el_role": "announcer", "el": {"tempo": 1.1}}

LINES = [
    ("h1", "Find the odd one out! Three levels. Let's see how far you get.", 0.1,
     {**A, "el_text": "[excited, fast] Find the odd one out! Three levels... let's see how far YOU get."}),
    ("a1", "Level one. Easy. One of these Peppers is different. Five seconds!", 0.3,
     {**A, "el_text": "[playful] Level one. Easy. One of these Peppers is different. [fast] Five seconds!"}),
    ("r1", "Did you see it? This Pepper is winking!", 5.3,
     {**A, "el_text": "[excited] Did you see it? [laughing] THIS Pepper is winking!"}),
    ("a2", "Level two. Medium. Find the different donut. Go!", 0.4,
     {**A, "el_text": "[building] Level two. Medium. Find the different donut. [shouting] GO!"}),
    ("r2", "There! It has no hole!", 5.3,
     {**A, "el_text": "[excited] There! [laughing] It has no HOLE!"}),
    ("a3", "Level three. Hard. Almost nobody finds this one. Find the different duck!", 0.4,
     {**A, "el_text": "[suspense, dramatic] Level three. HARD. Almost nobody finds this one... [fast] Find the different duck!"}),
    ("r3", "Found it? This duck has no beak!", 4.3,
     {**A, "el_text": "[amazed] Found it? [laughing] This duck has no BEAK!"}),
    ("e1", "How many did you get? Comment your score: one, two, or three!", 0.4,
     {**A, "el_text": "[cheerful] How many did you get? Comment your score... one, two, or THREE!"}),
]

WHITE_WORDS = set()
VOICE = "boy"
TAIL_SECONDS = 2.2
EXTRA_WORDS = {}
CAPTION_MERGE = {}
