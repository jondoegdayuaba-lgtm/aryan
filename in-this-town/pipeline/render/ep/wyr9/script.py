# Narration for "Would You Rather... #9: school edition" (Dec 23). Three questions; split screen A (top) / B (bottom), a
# spoken countdown, then what happens if you picked each one. Scenes from In This Town: The Shadow Dance, Pants on Fire,
# The Land of Lost Socks, Screen Time. Same narrator as In This Town.
# Build: PAUSE_SCALE=1 EL_BLOCKS= TTS_ENGINE=elevenlabs venv/bin/python tts_build.py render/ep/wyr9
# Each entry: (id, text, pause_before_seconds, options)

LINES = [
    ("q1a", "Would you rather have a shadow that dances in the middle of class,", 0.15, {"el_text": "[excited] Would you rather have a shadow that dances in the middle of class,"}),
    ("q1b", "or pants that catch fire every time you lie?", 0.1, {"el_text": "[mischievously] or pants that catch fire every time you lie?"}),
    ("q1c", "Three, two, one!", 0.35, {"el_text": "[excited] Three... two... one!", "keep_pauses": True}),
    ("q1d", "If you picked shadow, it does the worm in the middle of your spelling test. The whole class turns around!", 0.45, {"el_text": "[nervously] If you picked shadow, it does the worm... in the middle of your spelling test. [laughs] The whole class turns around!"}),
    ("q1e", "If you picked fire, you tell Mom you didn't eat the cookies, with crumbs all over your face. Fwoosh!", 0.45, {"el_text": "[playfully] If you picked fire, you tell Mom you didn't eat the cookies... [deadpan] with crumbs all over your face. [laughs] Fwoosh!"}),

    ("q2a", "Would you rather freeze on stage at the school talent show,", 0.6, {"el_text": "[nervously] Would you rather freeze on stage at the school talent show,"}),
    ("q2b", "or lose your lucky socks the night before the big game?", 0.1, {"el_text": "[curious] or lose your lucky socks the night before the big game?"}),
    ("q2c", "Three, two, one!", 0.35, {"el_text": "[excited] Three... two... one!", "keep_pauses": True}),
    ("q2d", "If you picked talent show, your shadow starts dancing for you. And then everybody claps!", 0.45, {"el_text": "[amazed] If you picked talent show, your shadow starts dancing for you. [happy] And then everybody claps!"}),
    ("q2e", "If you picked socks, you play in your dad's socks. One has a cat on it. And you still win!", 0.45, {"el_text": "[playfully] If you picked socks, you play in your dad's socks. [laughs] One has a cat on it. [excited] And you still win!"}),

    ("q3a", "Would you rather have a teacher whose shadow shows how she really feels,", 0.6, {"el_text": "[curious] Would you rather have a teacher whose shadow shows how she REALLY feels,"}),
    ("q3b", "or a classmate who checks his phone so much, he looks like the principal?", 0.1, {"el_text": "[mischievously] or a classmate who checks his phone so much... he looks like the principal?"}),
    ("q3c", "Three, two, one!", 0.35, {"el_text": "[excited] Three... two... one!", "keep_pauses": True}),
    ("q3d", "If you picked teacher, she smiles and says, wonderful work, everyone! And her shadow screams into a pillow.", 0.45, {"el_text": "[happy] If you picked teacher, she smiles and says, wonderful work, everyone! [deadpan] And her shadow screams into a pillow."}),
    ("q3e", "If you picked classmate, he falls asleep in gym class. A ball bounces off his head. He doesn't even wake up.", 0.45, {"el_text": "[playfully] If you picked classmate, he falls asleep in gym class. [laughs] A ball bounces off his head... [whispers] he doesn't even wake up."}),

    ("end", "Which ones did you pick? Comment A or B!", 0.8, {"el_text": "[excited] Which ones did you pick? [playfully] Comment A or B!"}),
]

WHITE_WORDS = set()
VOICE = "boy"
TAIL_SECONDS = 2.2
EXTRA_WORDS = {}
CAPTION_MERGE = {}
