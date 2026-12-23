# Narration for "Would You Rather... #8: pet edition" (Dec 23). Three questions; split screen A (top) / B (bottom), a
# spoken countdown, then what happens if you picked each one. Scenes from In This Town: Biscuit Talks, One Word, The
# Tooth Garden, The First Follower. Same narrator as In This Town.
# Build: PAUSE_SCALE=1 EL_BLOCKS= TTS_ENGINE=elevenlabs venv/bin/python tts_build.py render/ep/wyr8
# Each entry: (id, text, pause_before_seconds, options)

LINES = [
    ("q1a", "Would you rather have a dog who can talk for one whole day,", 0.15, {"el_text": "[excited] Would you rather have a dog who can talk for one whole day,"}),
    ("q1b", "or a cat who gets to say one word, ever?", 0.1, {"el_text": "[curious] or a cat who gets to say ONE word... ever?"}),
    ("q1c", "Three, two, one!", 0.35, {"el_text": "[excited] Three... two... one!", "keep_pauses": True}),
    ("q1d", "If you picked dog, he tells your whole class you still sleep with a teddy bear!", 0.45, {"el_text": "[nervously] If you picked dog, he tells your whole class... [laughs] you still sleep with a teddy bear!"}),
    ("q1e", "If you picked cat, he waits fifteen years, looks at your dinner, and says, diet.", 0.45, {"el_text": "[curious] If you picked cat, he waits fifteen years... looks at your dinner... and says... [deadpan] diet."}),

    ("q2a", "Would you rather have a tiny dragon who hiccups fire,", 0.6, {"el_text": "[excited] Would you rather have a tiny dragon who hiccups fire,"}),
    ("q2b", "or a pigeon who follows you everywhere?", 0.1, {"el_text": "[mischievously] or a pigeon who follows you everywhere?"}),
    ("q2c", "Three, two, one!", 0.35, {"el_text": "[excited] Three... two... one!", "keep_pauses": True}),
    ("q2d", "If you picked dragon, every hiccup sets Dad's newspaper on fire!", 0.45, {"el_text": "[laughs] If you picked dragon, every hiccup sets Dad's newspaper on fire!"}),
    ("q2e", "If you picked pigeon, every time you turn around, it pretends it's not following you.", 0.45, {"el_text": "[playfully] If you picked pigeon, every time you turn around... [whispers] it pretends it's not following you."}),

    ("q3a", "Would you rather have a famous cat with forty thousand followers,", 0.6, {"el_text": "[amazed] Would you rather have a famous cat with forty thousand followers,"}),
    ("q3b", "or a dog who's brave enough to burp at the mayor?", 0.1, {"el_text": "[mischievously] or a dog who's brave enough to burp at the mayor?"}),
    ("q3c", "Three, two, one!", 0.35, {"el_text": "[excited] Three... two... one!", "keep_pauses": True}),
    ("q3d", "If you picked cat, the whole street follows you to the vet. And he's never caught a single mouse.", 0.45, {"el_text": "[playfully] If you picked cat, the whole street follows you to the vet. [deadpan] And he's never caught a single mouse."}),
    ("q3e", "If you picked dog, he looks the mayor right in the eye, and burps.", 0.45, {"el_text": "[mischievously] If you picked dog, he looks the mayor right in the eye... [laughs] and burps."}),

    ("end", "Which ones did you pick? Comment A or B!", 0.8, {"el_text": "[excited] Which ones did you pick? [playfully] Comment A or B!"}),
]

WHITE_WORDS = set()
VOICE = "boy"
TAIL_SECONDS = 2.2
EXTRA_WORDS = {}
CAPTION_MERGE = {}
