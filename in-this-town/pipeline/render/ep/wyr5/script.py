# Narration for "Would You Rather... #5: superpower edition" (Dec 23). Three questions; split screen A (top) /
# B (bottom), a spoken countdown, then what happens if you picked each one. Same narrator as In This Town.
# Build: PAUSE_SCALE=1 EL_BLOCKS= TTS_ENGINE=elevenlabs venv/bin/python tts_build.py render/ep/wyr5
# Each entry: (id, text, pause_before_seconds, options)

LINES = [
    ("q1a", "Would you rather have super speed,", 0.15, {"el_text": "[excited] Would you rather have super speed,"}),
    ("q1b", "or wings, and fly anywhere you want?", 0.1, {"el_text": "[amazed] or wings... and fly anywhere you want?"}),
    ("q1c", "Three, two, one!", 0.35, {"el_text": "[excited] Three... two... one!", "keep_pauses": True}),
    ("q1d", "If you picked super speed,", 0.45, {"el_text": "[excited] If you picked super speed,"}),
    ("q1e", "you're the fastest kid in town, until the lights go out, and you just run in circles!", 0.05, {"el_text": "[excited] you're the fastest kid in town... until the lights go out... [laughs] and you just run in circles!"}),
    ("q1f", "If you picked wings,", 0.4, {"el_text": "[curious] If you picked wings,"}),
    ("q1g", "you fly over the whole town, but in the dark, you can't find the way down!", 0.05, {"el_text": "[amazed] you fly over the whole town... [nervously] but in the dark, you can't find the way down!"}),

    ("q2a", "Would you rather have super strength,", 0.6, {"el_text": "[excited] Would you rather have super strength,"}),
    ("q2b", "or be able to make anything glow?", 0.1, {"el_text": "[curious] or be able to make anything... glow?"}),
    ("q2c", "Three, two, one!", 0.35, {"el_text": "[excited] Three... two... one!", "keep_pauses": True}),
    ("q2d", "If you picked strength, you can lift anything, but you can't punch the dark!", 0.45, {"el_text": "[playfully] If you picked strength, you can lift anything... [laughs] but you can't punch the dark!"}),
    ("q2e", "If you picked glow, everyone calls you the night light, until you light up the whole town!", 0.4, {"el_text": "[curious] If you picked glow, everyone calls you the night light... [amazed] until you light up the whole town!"}),

    ("q3a", "Would you rather get a rain cloud over your head every time you lie,", 0.6, {"el_text": "[mischievously] Would you rather get a rain cloud over your head every time you lie,"}),
    ("q3b", "or a gold coin every time someone laughs at your joke?", 0.1, {"el_text": "[excited] or a gold coin every time someone laughs at your joke?"}),
    ("q3c", "Three, two, one!", 0.35, {"el_text": "[excited] Three... two... one!", "keep_pauses": True}),
    ("q3d", "If you picked rain cloud, Dad says he loves Mom's meatloaf, so he eats dinner under an umbrella!", 0.45, {"el_text": "[playfully] If you picked rain cloud, Dad says he loves Mom's meatloaf... [laughs] so he eats dinner under an umbrella!"}),
    ("q3e", "If you picked coins, the class clown has a whole swimming pool full of them!", 0.4, {"el_text": "[excited] If you picked coins, the class clown has a whole swimming pool full of them!"}),

    ("end", "Which ones did you pick? Comment A or B!", 0.6, {"el_text": "[excited] Which ones did you pick? [playfully] Comment A or B!"}),
]

WHITE_WORDS = set()
VOICE = "boy"
TAIL_SECONDS = 2.2
EXTRA_WORDS = {"meatloaf": "M IY T L OW F"}
CAPTION_MERGE = {}
