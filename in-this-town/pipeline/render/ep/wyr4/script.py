# Narration for "Would You Rather... #4" (Dec 23). Three questions; split screen A (top) / B (bottom),
# a spoken countdown, then what happens if you picked each one. Same narrator as In This Town.
# Build: PAUSE_SCALE=1 EL_BLOCKS= TTS_ENGINE=elevenlabs venv/bin/python tts_build.py render/ep/wyr4
# Each entry: (id, text, pause_before_seconds, options)

LINES = [
    ("q1a", "Would you rather plant your tooth, and grow whatever you wish for,", 0.15, {"el_text": "[excited] Would you rather plant your tooth... and grow whatever you wish for,"}),
    ("q1b", "or climb into the dryer, and visit the Land of Lost Socks?", 0.1, {"el_text": "[mischievously] or climb into the dryer... and visit the Land of Lost Socks?"}),
    ("q1c", "Three, two, one!", 0.35, {"el_text": "[excited] Three... two... one!", "keep_pauses": True}),
    ("q1d", "If you picked the tooth,", 0.45, {"el_text": "[curious] If you picked the tooth,"}),
    ("q1e", "you wish for a really big dragon, and he's the size of a hamster, with hiccups!", 0.05, {"el_text": "[excited] you wish for a really, really big dragon... [deadpan] and he's the size of a hamster. [laughs] With hiccups!"}),
    ("q1f", "If you picked the socks,", 0.4, {"el_text": "[curious] If you picked the socks,"}),
    ("q1g", "you land on a mountain of a million socks, and a sock in a top hat says welcome!", 0.05, {"el_text": "[amazed] you land on a mountain of a million socks... [giggles] and a sock in a top hat says welcome!"}),

    ("q2a", "Would you rather your pet could say just one word in its whole life,", 0.6, {"el_text": "[curious] Would you rather your pet could say just one word in its whole life,"}),
    ("q2b", "or have a flower grow every time you say thank you?", 0.1, {"el_text": "[happy] or have a flower grow every time you say thank you?"}),
    ("q2c", "Three, two, one!", 0.35, {"el_text": "[excited] Three... two... one!", "keep_pauses": True}),
    ("q2d", "If you picked one word, Mister Henderson's cat waited fifteen years, looked at his dinner, and said, Diet.", 0.45, {"el_text": "[mischievously] If you picked one word, Mister Henderson's cat waited fifteen years... looked at his dinner... and said... [deadpan] Diet."}),
    ("q2e", "If you picked flowers, the bakery is a jungle, and the bus driver needs a lawnmower to get to work!", 0.45, {"el_text": "[excited] If you picked flowers, the bakery is a jungle... [laughs] and the bus driver needs a lawnmower to get to work!"}),

    ("q3a", "Would you rather be the seeker, when the whole town plays hide and seek,", 0.6, {"el_text": "[excited] Would you rather be the seeker, when the whole town plays hide and seek,"}),
    ("q3b", "or have the floor turn into lava every Friday at three?", 0.1, {"el_text": "[mischievously] or have the floor turn into lava every Friday at three?"}),
    ("q3c", "Three, two, one!", 0.35, {"el_text": "[excited] Three... two... one!", "keep_pauses": True}),
    ("q3d", "If you picked seeker, the baker hides in a wedding cake, and Mister Ortiz is a really good tree!", 0.45, {"el_text": "[playfully] If you picked seeker, the baker hides in a wedding cake... [laughs] and Mister Ortiz is a really good tree!"}),
    ("q3e", "If you picked lava, touch the floor and you're a garden gnome, and Mister Peterson forgets every single Friday!", 0.4, {"el_text": "[excited] If you picked lava, touch the floor and you're a garden gnome... [laughs] and Mister Peterson forgets every single Friday!"}),

    ("end", "Which ones did you pick? Comment A or B!", 0.6, {"el_text": "[excited] Which ones did you pick? [playfully] Comment A or B!"}),
]

WHITE_WORDS = set()
VOICE = "boy"
TAIL_SECONDS = 2.2
EXTRA_WORDS = {"Henderson's": "HH EH N D ER S AH N Z", "Ortiz": "AO R T IY Z", "lawnmower": "L AO N M OW ER"}
CAPTION_MERGE = {}
