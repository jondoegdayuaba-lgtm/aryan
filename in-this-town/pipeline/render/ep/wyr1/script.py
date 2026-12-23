# Narration for "Would You Rather... #1" (new series, Dec 23). Three questions; split screen A (top) / B (bottom),
# a spoken countdown, then what happens if you picked each one. Same narrator as In This Town.
# Build: PAUSE_SCALE=1 EL_BLOCKS= TTS_ENGINE=elevenlabs venv/bin/python tts_build.py render/ep/wyr1
# Each entry: (id, text, pause_before_seconds, options)

LINES = [
    ("q1a", "Would you rather have a pet dragon,", 0.15, {"el_text": "[excited] Would you rather have a pet dragon,"}),
    ("q1b", "or a robot best friend?", 0.1, {"el_text": "[playfully] or a robot best friend?"}),
    ("q1c", "Three, two, one!", 0.35, {"el_text": "[excited] Three... two... one!", "keep_pauses": True}),
    ("q1d", "If you picked the dragon,", 0.45, {"el_text": "[curious] If you picked the dragon,"}),
    ("q1e", "he's the size of a hamster. And every time he hiccups, something catches fire!", 0.05, {"el_text": "[laughs] he's the size of a hamster. [playfully] And every time he hiccups, something catches fire!"}),
    ("q1f", "If you picked the robot,", 0.4, {"el_text": "[curious] If you picked the robot,"}),
    ("q1g", "he can only do one thing. Toast.", 0.05, {"el_text": "[playfully] he can only do one thing. [deadpan] Toast."}),

    ("q2a", "Would you rather teleport every time you sneeze,", 0.6, {"el_text": "[excited] Would you rather teleport every time you sneeze,"}),
    ("q2b", "or put everyone to sleep every time you yawn?", 0.1, {"el_text": "[mischievously] or put everyone to sleep every time you yawn?"}),
    ("q2c", "Three, two, one!", 0.35, {"el_text": "[excited] Three... two... one!", "keep_pauses": True}),
    ("q2d", "If you picked sneezing, you sneeze in class, and land in the principal's chair!", 0.45, {"el_text": "[giggles] If you picked sneezing, you sneeze in class, [surprised] and land in the principal's chair!"}),
    ("q2e", "If you picked yawning, you yawn at the dentist, and he falls asleep instead!", 0.4, {"el_text": "[playfully] If you picked yawning, you yawn at the dentist, [laughs] and he falls asleep instead!"}),

    ("q3a", "Would you rather turn invisible every time you get scared,", 0.6, {"el_text": "[curious] Would you rather turn invisible every time you get scared,"}),
    ("q3b", "or have everything you draw come to life?", 0.1, {"el_text": "[excited] or have everything you draw come to life?"}),
    ("q3c", "Three, two, one!", 0.35, {"el_text": "[excited] Three... two... one!", "keep_pauses": True}),
    ("q3d", "If you picked invisible, your school picture is just an empty chair!", 0.45, {"el_text": "[laughs] If you picked invisible, your school picture is just an empty chair!"}),
    ("q3e", "If you picked drawing, your dog has five legs, and can't decide which one to use!", 0.4, {"el_text": "[giggles] If you picked drawing, your dog has five legs, [laughing] and can't decide which one to use!"}),

    ("end", "Which ones did you pick? Comment A or B!", 0.6, {"el_text": "[excited] Which ones did you pick? [playfully] Comment A or B!"}),
]

WHITE_WORDS = set()
VOICE = "boy"
TAIL_SECONDS = 2.2
EXTRA_WORDS = {}
CAPTION_MERGE = {}
