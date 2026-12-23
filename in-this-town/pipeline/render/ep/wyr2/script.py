# Narration for "Would You Rather... #2" (Dec 23). Three questions; split screen A (top) / B (bottom),
# a spoken countdown, then what happens if you picked each one. Same narrator as In This Town.
# Build: PAUSE_SCALE=1 EL_BLOCKS= TTS_ENGINE=elevenlabs venv/bin/python tts_build.py render/ep/wyr2
# Each entry: (id, text, pause_before_seconds, options)

LINES = [
    ("q1a", "Would you rather get a balloon every time someone says something nice to you,", 0.15, {"el_text": "[excited] Would you rather get a balloon every time someone says something nice to you,"}),
    ("q1b", "or a gold coin every time someone laughs at your joke?", 0.1, {"el_text": "[playfully] or a gold coin every time someone laughs at your joke?"}),
    ("q1c", "Three, two, one!", 0.35, {"el_text": "[excited] Three... two... one!", "keep_pauses": True}),
    ("q1d", "If you picked balloons,", 0.45, {"el_text": "[curious] If you picked balloons,"}),
    ("q1e", "you smile on picture day, the whole school goes aww, and you go up like a rocket!", 0.05, {"el_text": "[playfully] you smile on picture day, the whole school goes awww... [laughs] and you go up like a rocket!"}),
    ("q1f", "If you picked coins,", 0.4, {"el_text": "[curious] If you picked coins,"}),
    ("q1g", "you'd better be funny. Tell a bad joke, and all you get is a tumbleweed.", 0.05, {"el_text": "[mischievously] you'd better be funny. [playfully] Tell a bad joke... [deadpan] and all you get is a tumbleweed."}),

    ("q2a", "Would you rather shrink an inch every time you complain,", 0.6, {"el_text": "[excited] Would you rather shrink an inch every time you complain,"}),
    ("q2b", "or get a year older every time you check your phone?", 0.1, {"el_text": "[mischievously] or get a year older every time you check your phone?"}),
    ("q2c", "Three, two, one!", 0.35, {"el_text": "[excited] Three... two... one!", "keep_pauses": True}),
    ("q2d", "If you picked shrinking, you complain about soggy cereal, and ride the dog to school!", 0.45, {"el_text": "[giggles] If you picked shrinking, you complain about soggy cereal, [laughs] and ride the dog to school!"}),
    ("q2e", "If you picked phones, you check it before breakfast, and you're asking Mom for prunes!", 0.4, {"el_text": "[playfully] If you picked phones, you check it before breakfast, [laughing] and you're asking Mom for prunes!"}),

    ("q3a", "Would you rather have a pet that can talk for one whole day,", 0.6, {"el_text": "[curious] Would you rather have a pet that can talk for one whole day,"}),
    ("q3b", "or a shadow that does everything you secretly want to do?", 0.1, {"el_text": "[mischievously] or a shadow that does everything you secretly want to do?"}),
    ("q3c", "Three, two, one!", 0.35, {"el_text": "[excited] Three... two... one!", "keep_pauses": True}),
    ("q3d", "If you picked the talking pet, he tells your whole class you sleep with a teddy bear!", 0.45, {"el_text": "[giggles] If you picked the talking pet, he tells your whole class [surprised] you sleep with a teddy bear!"}),
    ("q3e", "If you picked the shadow, it does the worm, in the middle of your spelling test!", 0.4, {"el_text": "[laughs] If you picked the shadow, it does the worm... [laughing] in the middle of your spelling test!"}),

    ("end", "Which ones did you pick? Comment A or B!", 0.6, {"el_text": "[excited] Which ones did you pick? [playfully] Comment A or B!"}),
]

WHITE_WORDS = set()
VOICE = "boy"
TAIL_SECONDS = 2.2
EXTRA_WORDS = {"aww": "AO", "tumbleweed": "T AH M B AH L W IY D"}
CAPTION_MERGE = {}
