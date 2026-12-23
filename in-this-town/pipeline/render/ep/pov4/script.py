# Narration for "POV #4: In Charge" (Dec 23). POV: you're the oldest kid, and Mom just left you in charge of your
# little siblings, in a town where sneezing teleports you, yawning puts everyone to sleep, and getting scared makes
# you invisible. Scenes from Bless You, Sleepy Leo and Ghost Boy. Same narrator.
# Build: PAUSE_SCALE=1 EL_BLOCKS= TTS_ENGINE=elevenlabs venv/bin/python tts_build.py render/ep/pov4
# Each entry: (id, text, pause_before_seconds, options)

LINES = [
    ("p01", "POV you're the oldest kid, and Mom just left you in charge.", 0.15, {"el_text": "[excited] POV: you're the oldest kid... [nervously] and Mom just left you in charge."}),
    ("p02", "Your little sister Mia sneezes,", 0.45, {"el_text": "[curious] Your little sister Mia sneezes,"}),
    ("p03", "and she's on the school roof.", 0.15, {"el_text": "[surprised] and she's on the school roof."}),
    ("p04", "Then the principal's chair.", 0.3, {"el_text": "[playfully] Then the principal's chair."}),
    ("p05", "Then the lion cage at the zoo!", 0.3, {"el_text": "[shouting] Then the lion cage at the zoo!"}),
    ("p06", "Your little brother Leo yawns,", 0.5, {"el_text": "[curious] Your little brother Leo yawns,"}),
    ("p07", "and the whole class falls asleep. Even the teacher.", 0.15, {"el_text": "[playfully] and the whole class falls asleep... [deadpan] Even the teacher."}),
    ("p08", "Your little brother Theo sees a puppy,", 0.5, {"el_text": "[curious] Your little brother Theo sees a puppy,"}),
    ("p09", "and now he's just a backpack, walking to school.", 0.15, {"el_text": "[deadpan] and now he's just a backpack... walking to school."}),
    ("p10", "And Mom gets home in five minutes.", 0.5, {"el_text": "[nervously] And Mom gets home in five minutes."}),
    ("p11", "Being the oldest is a full time job.", 0.45, {"el_text": "[sighs] Being the oldest is a full-time job."}),
    ("end", "Are you the oldest? Comment below!", 0.6, {"el_text": "[excited] Are you the oldest? [playfully] Comment below!"}),
]

WHITE_WORDS = set()
VOICE = "boy"
TAIL_SECONDS = 2.6
EXTRA_WORDS = {"POV": "P IY OW V IY", "principal's": "P R IH N S AH P AH L Z"}
CAPTION_MERGE = {}
