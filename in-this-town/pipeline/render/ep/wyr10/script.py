# Narration for "Would You Rather... #10: Christmas Eve edition" (Dec 24). Three questions; split screen A (top) / B
# (bottom), a spoken countdown, then what happens if you picked each one. Scenes from Town Legends #2 (The Snowman Who
# Walked) and #8 (The Mitten Tree), and In This Town: Biscuit Talks, Grandpa's Best Friend. Same narrator as In This Town.
# Build: PAUSE_SCALE=1 EL_BLOCKS= TTS_ENGINE=elevenlabs venv/bin/python tts_build.py render/ep/wyr10
# Each entry: (id, text, pause_before_seconds, options)

LINES = [
    ("q1a", "Would you rather have a snowman that walks around town every night,", 0.15, {"el_text": "[excited] Would you rather have a snowman that walks around town every night,"}),
    ("q1b", "or a tree that grows brand new mittens every morning?", 0.1, {"el_text": "[curious] or a tree that grows brand new mittens every morning?"}),
    ("q1c", "Three, two, one!", 0.35, {"el_text": "[excited] Three... two... one!", "keep_pauses": True}),
    ("q1d", "If you picked snowman, he shows up outside the bakery. Then on top of the bus stop! And the whole town stares.", 0.45, {"el_text": "[amazed] If you picked snowman, he shows up outside the bakery. [laughs] Then on top of the bus stop! [whispers] And the whole town stares."}),
    ("q1e", "If you picked mittens, your hands are always warm. But they never match. And you love them anyway!", 0.45, {"el_text": "[happy] If you picked mittens, your hands are always warm. [deadpan] But they never match. [happy] And you love them anyway!"}),

    ("q2a", "Would you rather your dog could talk for one whole day,", 0.6, {"el_text": "[excited] Would you rather your dog could talk for one whole day,"}),
    ("q2b", "or your grandpa turned ten years old again?", 0.1, {"el_text": "[playfully] or your grandpa turned ten years old again?"}),
    ("q2c", "Three, two, one!", 0.35, {"el_text": "[excited] Three... two... one!", "keep_pauses": True}),
    ("q2d", "If you picked dog, he says I love you! Then he tells your whole class you sleep with a teddy bear.", 0.45, {"el_text": "[happy] If you picked dog, he says I love you! [nervously] Then he tells your whole class... you sleep with a teddy bear."}),
    ("q2e", "If you picked grandpa, he's the fastest kid in town. He eats four ice creams, and gets brain freeze!", 0.45, {"el_text": "[amazed] If you picked grandpa, he's the fastest kid in town. [playfully] He eats four ice creams... [laughs] and gets brain freeze!"}),

    ("q3a", "Would you rather stay up till midnight on Christmas Eve,", 0.6, {"el_text": "[mischievously] Would you rather stay up till midnight on Christmas Eve,"}),
    ("q3b", "or wake up at five on Christmas morning?", 0.1, {"el_text": "[excited] or wake up at five on Christmas morning?"}),
    ("q3c", "Three, two, one!", 0.35, {"el_text": "[excited] Three... two... one!", "keep_pauses": True}),
    ("q3d", "If you picked midnight, you watch the street for hours. Just snow. Then you hear it. Crunch. Crunch. Crunch.", 0.45, {"el_text": "[whispers] If you picked midnight, you watch the street for hours. [sleepy] Just snow. [nervously] Then you hear it. [whispers] Crunch. Crunch. Crunch."}),
    ("q3e", "If you picked five, you pull on your boots, wake up Dad, and run. Something is glowing in the park!", 0.45, {"el_text": "[excited] If you picked five, you pull on your boots, wake up Dad, and run. [amazed] Something is glowing in the park!"}),

    ("end", "Which ones did you pick? Comment A or B! Merry Christmas!", 0.8, {"el_text": "[excited] Which ones did you pick? [playfully] Comment A or B! [happy] Merry Christmas!"}),
]

WHITE_WORDS = set()
VOICE = "boy"
TAIL_SECONDS = 2.2
EXTRA_WORDS = {}
CAPTION_MERGE = {}
