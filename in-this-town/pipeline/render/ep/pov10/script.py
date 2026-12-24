# Narration for "POV #10: Winter" (Dec 24). POV: it's winter in this town. The snowman in the square goes for a walk
# every night; lose a mitten and a new pair grows on the old oak; the Lost and Found always has the thing you lost, folded
# and still warm; the clock tower is a minute fast on New Year's Eve so nobody misses midnight. Then the secret nobody tells
# you: it's the old folks of the town, every time. Scenes from Town Legends #2 (The Snowman Who Walked), #8 (The Mitten
# Tree), #5 (The Lost and Found) and #4 (The Clock That's Always Early).
# Build: PAUSE_SCALE=1 EL_BLOCKS= TTS_ENGINE=elevenlabs venv/bin/python tts_build.py render/ep/pov10
# Each entry: (id, text, pause_before_seconds, options)

LINES = [
    ("p01", "POV it's winter, in this town.", 0.15, {"el_text": "[excited] POV: it's winter... in this town."}),
    ("p02", "The snowman in the square goes for a walk every night. Outside the bakery. On top of the bus stop!", 0.45, {"el_text": "[amazed] The snowman in the square goes for a walk every night. [playfully] Outside the bakery. [laughs] On top of the bus stop!"}),
    ("p03", "Lose a mitten? Check the old oak in the park. A new pair grows there every morning.", 0.45, {"el_text": "[curious] Lose a mitten? Check the old oak in the park. [happy] A new pair grows there every morning."}),
    ("p04", "Lose anything else? The Lost and Found at the station always has it. Folded. And still warm.", 0.45, {"el_text": "[playfully] Lose anything else? The Lost and Found at the station always has it. [whispers] Folded. And still warm."}),
    ("p05", "And on New Year's Eve, the clock tower is one minute fast. So nobody misses midnight.", 0.45, {"el_text": "[excited] And on New Year's Eve, the clock tower is one minute fast. [happy] So nobody misses midnight."}),
    ("p06", "But here's the secret nobody tells you.", 0.55, {"el_text": "[whispers] But here's the secret nobody tells you."}),
    ("p07", "Old Mrs. Hollis pulls the snowman on a sledge, all over town.", 0.35, {"el_text": "[mischievously] Old Mrs. Hollis pulls the snowman on a sledge, all over town."}),
    ("p08", "Mrs. Pell knits the mittens by her fire.", 0.3, {"el_text": "[softly] Mrs. Pell knits the mittens by her fire."}),
    ("p09", "Mr. Pip walks the whole town every night, finding lost things.", 0.3, {"el_text": "[warmly] Mr. Pip walks the whole town every night, finding lost things."}),
    ("p10", "And Mrs. Hale pushes the clock forward with her cane.", 0.3, {"el_text": "[playfully] And Mrs. Hale pushes the clock forward... with her cane."}),
    ("end", "Would you spend winter in this town? Comment below!", 0.6, {"el_text": "[curious] Would YOU spend winter in this town? [playfully] Comment below!"}),
]

WHITE_WORDS = set()
VOICE = "boy"
TAIL_SECONDS = 2.6
EXTRA_WORDS = {}
CAPTION_MERGE = {}
