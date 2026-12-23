# Narration for "POV #5: School Day" (Dec 23). POV: it's just a normal school day... in this town. Picture day
# (scared = invisible), show-and-tell (a hamster-sized dragon), lunch (don't let Leo yawn), and the mayor for a day
# bans recess. Scenes from In This Town: The First Follower, Ghost Boy, The Tooth Garden, Sleepy Leo, The Laundry
# Basket Kart. Same narrator.
# Build: PAUSE_SCALE=1 EL_BLOCKS= TTS_ENGINE=elevenlabs venv/bin/python tts_build.py render/ep/pov5
# Each entry: (id, text, pause_before_seconds, options)

LINES = [
    ("p01", "POV it's just a normal school day, in this town.", 0.15, {"el_text": "[playfully] POV: it's just a normal school day... in this town."}),
    ("p02", "First up, picture day.", 0.45, {"el_text": "[excited] First up, picture day."}),
    ("p03", "Theo gets scared of the flash, so his photo is just an empty chair.", 0.15, {"el_text": "[giggles] Theo gets scared of the flash... [deadpan] so his photo is just an empty chair."}),
    ("p04", "Then, show and tell.", 0.45, {"el_text": "[excited] Then, show and tell."}),
    ("p05", "The new kid brings a dragon. It's the size of a hamster.", 0.15, {"el_text": "[curious] The new kid brings a dragon. [deadpan] It's the size of a hamster."}),
    ("p06", "At lunch, nobody sits with Leo,", 0.45, {"el_text": "[mischievously] At lunch, nobody sits with Leo,"}),
    ("p07", "because if he yawns, the whole cafeteria falls asleep.", 0.1, {"el_text": "[whispers] because if he yawns... [playfully] the whole cafeteria falls asleep."}),
    ("p08", "And then the mayor for a day says, no more recess. Forever!", 0.45, {"el_text": "[curious] And then the mayor for a day says... [shouting] no more recess. Forever!"}),
    ("p09", "Yep. Totally normal.", 0.45, {"el_text": "[deadpan] Yep. Totally normal."}),
    ("end", "What's the weirdest thing at your school? Comment below!", 0.6, {"el_text": "[excited] What's the weirdest thing at your school? [playfully] Comment below!"}),
]

WHITE_WORDS = set()
VOICE = "boy"
TAIL_SECONDS = 2.6
EXTRA_WORDS = {"POV": "P IY OW V IY"}
CAPTION_MERGE = {}
