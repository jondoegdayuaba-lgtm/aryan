# Narration for "POV #8: Mayor" (Dec 23). POV: you're the mayor in this town. Forty balloons and iron boots; every lie
# makes it rain, so every speech is from a tent; one sneeze into the microphone and you land in a wedding cake; a kid's
# drawing comes to life and sits on your car; you try to say something mean to a floating kid and it comes out nice; on the biggest night of
# the year you pull the big switch and the power goes out; and once a year a kid in a kart wins your job (this year, two). Scenes from In This Town: The Balloon
# Brother, The Rain Cloud, Bless You, Ruby's Drawings, One Word, The Tooth Garden, The Laundry Basket Kart.
# Build: PAUSE_SCALE=1 EL_BLOCKS= TTS_ENGINE=elevenlabs venv/bin/python tts_build.py render/ep/pov8
# Each entry: (id, text, pause_before_seconds, options)

LINES = [
    ("p01", "POV you're the mayor, in this town.", 0.15, {"el_text": "[excited] POV: you're the mayor... in this town."}),
    ("p02", "You have forty balloons, so you wear really heavy boots.", 0.45, {"el_text": "[playfully] You have forty balloons... [laughs] so you wear really heavy boots."}),
    ("p03", "Every lie makes it rain. So you give every speech from inside a tent.", 0.45, {"el_text": "[mischievously] Every lie makes it rain. [deadpan] So you give every speech... from inside a tent."}),
    ("p04", "You sneeze into the microphone, and land in a wedding cake!", 0.45, {"el_text": "[nervously] You sneeze into the microphone... [surprised] and land in a wedding cake!"}),
    ("p05", "A kid's drawing comes to life, and sits on your car.", 0.45, {"el_text": "[amazed] A kid's drawing comes to life... [deadpan] and sits on your car."}),
    ("p06", "A kid floats away on his balloons, so you try to say something mean. Your shoelaces are... very nicely tied!", 0.45, {"el_text": "[nervously] A kid floats away on his balloons, so you try to say something mean. [hesitant] Your shoelaces are... [excited] very nicely tied!"}),
    ("p07", "On the biggest night of the year, you pull the big switch, and the power goes out.", 0.45, {"el_text": "[excited] On the biggest night of the year, you pull the big switch... [nervously] and the power goes out."}),
    ("p08", "And once a year, a kid in a kart wins your job. This year? Two of them.", 0.5, {"el_text": "[excited] And once a year, a kid in a kart wins your job. [deadpan] This year? Two of them."}),
    ("end", "Would you be the mayor? Comment below!", 0.6, {"el_text": "[curious] Would YOU be the mayor? [playfully] Comment below!"}),
]

WHITE_WORDS = set()
VOICE = "boy"
TAIL_SECONDS = 2.6
EXTRA_WORDS = {}
CAPTION_MERGE = {}
