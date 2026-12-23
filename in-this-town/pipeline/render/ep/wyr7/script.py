# Narration for "Would You Rather... #7: family edition" (Dec 23). Three questions; split screen A (top) / B (bottom),
# a spoken countdown, then what happens if you picked each one. Scenes from In This Town: Poppy's First Word, Sleepy
# Leo, Bless You, The Balloon Brother, The Hide-and-Seek Champion. Same narrator as In This Town.
# Build: PAUSE_SCALE=1 EL_BLOCKS= TTS_ENGINE=elevenlabs venv/bin/python tts_build.py render/ep/wyr7
# Each entry: (id, text, pause_before_seconds, options)

LINES = [
    ("q1a", "Would you rather have a baby sister who freezes the whole world when she says no,", 0.15, {"el_text": "[excited] Would you rather have a baby sister who freezes the whole world when she says no,"}),
    ("q1b", "or a little brother whose yawns put everyone to sleep?", 0.1, {"el_text": "[curious] or a little brother whose yawns put everyone to sleep?"}),
    ("q1c", "Three, two, one!", 0.35, {"el_text": "[excited] Three... two... one!", "keep_pauses": True}),
    ("q1d", "If you picked sister, she stops a runaway ice cream truck! But bath time? No.", 0.45, {"el_text": "[amazed] If you picked sister, she stops a runaway ice cream truck! [mischievously] But bath time? [deadpan] No."}),
    ("q1e", "If you picked brother, he yawns once in math class, and even the teacher falls asleep!", 0.45, {"el_text": "[playfully] If you picked brother, he yawns ONCE in math class... [laughs] and even the teacher falls asleep!"}),

    ("q2a", "Would you rather have a little sister who teleports every time she sneezes,", 0.6, {"el_text": "[excited] Would you rather have a little sister who teleports every time she sneezes,"}),
    ("q2b", "or a little brother so cute, he floats away on balloons?", 0.1, {"el_text": "[playfully] or a little brother so cute... he floats away on balloons?"}),
    ("q2c", "Three, two, one!", 0.35, {"el_text": "[excited] Three... two... one!", "keep_pauses": True}),
    ("q2d", "If you picked sister, she sneezes in math class, and lands in the lion cage!", 0.45, {"el_text": "[nervously] If you picked sister, she sneezes in math class... [surprised] and lands in the lion cage!"}),
    ("q2e", "If you picked brother, you have to walk him like a kite!", 0.45, {"el_text": "[laughs] If you picked brother, you have to walk him... like a kite!"}),

    ("q3a", "Would you rather have a grandpa nobody can find at hide and seek,", 0.6, {"el_text": "[mischievously] Would you rather have a grandpa nobody can find at hide and seek,"}),
    ("q3b", "or a dad who can lift a car?", 0.1, {"el_text": "[excited] or a dad who can lift a car?"}),
    ("q3c", "Three, two, one!", 0.35, {"el_text": "[excited] Three... two... one!", "keep_pauses": True}),
    ("q3d", "If you picked Grandpa, he's won forty nine years in a row, sitting on the same bench!", 0.45, {"el_text": "[amazed] If you picked Grandpa, he's won forty-nine years in a row... [laughs] sitting on the same bench!"}),
    ("q3e", "If you picked Dad, he jumps to catch a runaway truck, and misses.", 0.45, {"el_text": "[excited] If you picked Dad, he jumps to catch a runaway truck... [deadpan] and misses."}),

    ("end", "Which ones did you pick? Comment A or B!", 0.8, {"el_text": "[excited] Which ones did you pick? [playfully] Comment A or B!"}),
]

WHITE_WORDS = set()
VOICE = "boy"
TAIL_SECONDS = 2.2
EXTRA_WORDS = {}
CAPTION_MERGE = {}
