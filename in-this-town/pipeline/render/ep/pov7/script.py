# Narration for "POV #7: Mailman" (Dec 23). POV: you're the mailman in this town. Monday you sneeze and land on the
# water tower; Tuesday you grumble about one soggy letter and shrink an inch; Wednesday you pet a puppy and your shadow
# runs for its life; Friday at three the floor is lava, so you deliver on a pogo stick; Saturday a kid in a laundry
# basket kart sends your letters everywhere; Mr. Grumble just says "Hmph." Then the whole street learns that every
# thank-you grows a flower... and nobody's seen you since Tuesday. Scenes from In This Town: Bless You, One Inch Shorter,
# The Shadow Dance, The Floor Is Lava, The Laundry Basket Kart, Mr. Grumble's Garden. Same narrator.
# Build: PAUSE_SCALE=1 EL_BLOCKS= TTS_ENGINE=elevenlabs venv/bin/python tts_build.py render/ep/pov7
# Each entry: (id, text, pause_before_seconds, options)

LINES = [
    ("p01", "POV you're the mailman, in this town.", 0.15, {"el_text": "[excited] POV: you're the mailman... in this town."}),
    ("p02", "Monday, you sneeze, and land on the water tower.", 0.45, {"el_text": "[playfully] Monday, you sneeze... [surprised] and land on the water tower!"}),
    ("p03", "Tuesday, you complain about one soggy letter, and you shrink an inch.", 0.45, {"el_text": "[sighs] Tuesday, you complain about ONE soggy letter... [deadpan] and you shrink an inch."}),
    ("p04", "Wednesday, you pet a puppy. Your shadow runs for its life.", 0.45, {"el_text": "[happy] Wednesday, you pet a puppy. [laughs] Your shadow runs for its life."}),
    ("p05", "Friday at three, the floor is lava. So you deliver on a pogo stick!", 0.45, {"el_text": "[excited] Friday at three, the floor is lava. [mischievously] So you deliver... on a pogo stick!"}),
    ("p06", "Saturday? A kid in a laundry basket. Letters everywhere.", 0.45, {"el_text": "[nervously] Saturday? A kid in a laundry basket. [laughs] Letters everywhere."}),
    ("p07", "And Mr. Grumble just says, hmph.", 0.45, {"el_text": "[curious] And Mr. Grumble just says... [deadpan] hmph."}),
    ("p08", "Then the whole street learns that every thank you grows a flower.", 0.5, {"el_text": "[amazed] Then the whole street learns that every thank-you... grows a flower."}),
    ("p09", "Nobody's seen you since Tuesday.", 0.25, {"el_text": "[laughs] Nobody's seen you since Tuesday."}),
    ("end", "Would you take this job? Comment below!", 0.6, {"el_text": "[curious] Would YOU take this job? [playfully] Comment below!"}),
]

WHITE_WORDS = set()
VOICE = "boy"
TAIL_SECONDS = 2.6
EXTRA_WORDS = {"POV": "P IY OW V IY", "hmph": "HH AH M F", "pogo": "P OW G OW"}
CAPTION_MERGE = {}
