# Narration script for "Guess the Shadow #1" (Christmas edition), a new series: a black shadow on a glowing
# backdrop, 3 seconds to guess, then the reveal (a flash, the colours come on, a spin). One hyped quiz host.
# Five rounds: a Christmas tree, a snowman, Santa's hat, a candy cane, and the bonus: Pepper.
# Each entry: (id, text, pause_before_seconds, options)

A = {"el_role": "announcer", "el": {"tempo": 1.1}}

LINES = [
    ("q1", "Guess the shadow! Christmas edition! Number one!", 0.1,
     {**A, "el_text": "[excited, fast] Guess the shadow! Christmas edition! Number ONE!"}),
    ("r1", "It's a Christmas tree!", 3.2, {**A, "el_text": "[excited] It's a Christmas tree!"}),
    ("q2", "Number two!", 0.5, {**A, "el_text": "[excited] Number two!"}),
    ("r2", "A snowman!", 3.2, {**A, "el_text": "[happy] A snowman!"}),
    ("q3", "Number three. Getting harder!", 0.5, {**A, "el_text": "[playful] Number three... getting harder!"}),
    ("r3", "Santa's hat!", 3.2, {**A, "el_text": "[excited] Santa's hat!"}),
    ("q4", "Number four. This one's tricky!", 0.5, {**A, "el_text": "[mischievous] Number four... this one's tricky!"}),
    ("r4", "A candy cane!", 3.2, {**A, "el_text": "[excited] A candy cane!"}),
    ("q5", "Bonus round! Who is this?", 0.5, {**A, "el_text": "[excited, building] BONUS round! Who... is THIS?"}),
    ("r5", "It's Pepper!", 3.2, {**A, "el_text": "[delighted, laughing] It's PEPPER!"}),
    ("e1", "How many did you get? Comment your score! Merry Christmas!", 0.6,
     {**A, "el_text": "[cheerful] How many did you get? Comment your score! Merry Christmas!"}),
]

WHITE_WORDS = set()
VOICE = "boy"
TAIL_SECONDS = 2.2
EXTRA_WORDS = {}
CAPTION_MERGE = {}
