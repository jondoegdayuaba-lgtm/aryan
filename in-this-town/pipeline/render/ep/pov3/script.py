# Narration for "POV #3: Birthday" (Dec 23). POV: it's your tenth birthday in a town where birthdays are basically
# magic: your dog gets to talk for a day (it's all about bacon), a treasure map falls out of the sky (it's blank),
# and every kid gets a robot (yours is a toaster). Best birthday ever... until show and tell.
# The pictures are scenes from the In This Town episodes. Same narrator.
# Build: PAUSE_SCALE=1 EL_BLOCKS= TTS_ENGINE=elevenlabs venv/bin/python tts_build.py render/ep/pov3
# Each entry: (id, text, pause_before_seconds, options)

LINES = [
    ("p01", "POV it's your tenth birthday, in a town where birthdays are basically magic.", 0.15, {"el_text": "[excited] POV: it's your tenth birthday... in a town where birthdays are basically magic."}),
    ("p02", "Your dog wakes you up, and says his very first words.", 0.45, {"el_text": "[curious] Your dog wakes you up... [excited] and says his very first words."}),
    ("p03", "They're all about bacon.", 0.2, {"el_text": "[deadpan] They're all about bacon."}),
    ("p04", "Then a treasure map falls out of the sky!", 0.45, {"el_text": "[excited] Then a treasure map falls out of the sky!"}),
    ("p05", "You open it, and it's totally blank.", 0.2, {"el_text": "[curious] You open it... [deadpan] and it's totally blank."}),
    ("p06", "And every kid gets a robot on their tenth birthday.", 0.45, {"el_text": "[excited] And every kid gets a robot on their tenth birthday."}),
    ("p07", "Jake's can fly. Yours is a toaster.", 0.2, {"el_text": "[playfully] Jake's can fly. [deadpan] Yours is a toaster."}),
    ("p08", "It can only do one thing.", 0.3, {"el_text": "[curious] It can only do one thing."}),
    ("p09", "Toast.", 0.2, {"el_text": "[deadpan] Toast."}),
    ("p10", "Still, best birthday ever.", 0.45, {"el_text": "[happy] Still... best birthday ever."}),
    ("p11", "Until your dog tells your whole class you sleep with a teddy bear.", 0.4, {"el_text": "[mischievously] Until your dog tells your whole class... [laughs] you sleep with a teddy bear."}),
    ("end", "What would you want for your birthday? Comment below!", 0.6, {"el_text": "[excited] What would you want for your birthday? [playfully] Comment below!"}),
]

WHITE_WORDS = set()
VOICE = "boy"
TAIL_SECONDS = 2.6
EXTRA_WORDS = {"POV": "P IY OW V IY", "Jake's": "JH EY K S"}
CAPTION_MERGE = {}
