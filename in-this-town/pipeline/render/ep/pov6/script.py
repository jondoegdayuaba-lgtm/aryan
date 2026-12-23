# Narration for "POV #6: Dog Life" (Dec 23). POV: you're a dog in this town. Your tail gives you away at hide and
# seek, touch the floor on a Friday at three and you're a garden gnome, you only get one word in your whole life (the mayor's poodle
# used his on live TV)... but on your human's birthday you can talk all day. Scenes from In This Town: Ghost Boy,
# The Hide-and-Seek Champion, The Floor Is Lava, One Word, Biscuit Talks. Same narrator.
# Build: PAUSE_SCALE=1 EL_BLOCKS= TTS_ENGINE=elevenlabs venv/bin/python tts_build.py render/ep/pov6
# Each entry: (id, text, pause_before_seconds, options)

LINES = [
    ("p01", "POV you're a dog, in this town.", 0.15, {"el_text": "[excited] POV: you're a dog... in this town."}),
    ("p02", "You say hi to a little kid, and he turns invisible.", 0.45, {"el_text": "[happy] You say hi to a little kid... [surprised] and he turns invisible."}),
    ("p03", "At hide and seek, your tail always gives you away.", 0.45, {"el_text": "[playfully] At hide and seek, your tail always gives you away."}),
    ("p04", "Every Friday at three, the floor is lava. Touch it, and you're a garden gnome!", 0.45, {"el_text": "[excited] Every Friday at three, the floor is lava. [mischievously] Touch it... [laughs] and you're a garden gnome!"}),
    ("p05", "You only get one word in your whole life.", 0.45, {"el_text": "[curious] You only get one word... in your whole life."}),
    ("p06", "The mayor's poodle used his on live TV.", 0.2, {"el_text": "[mischievously] The mayor's poodle used his on live TV."}),
    ("p07", "Boring.", 0.25, {"el_text": "[deadpan] Boring."}),
    ("p08", "But on your human's birthday, you can talk all day!", 0.5, {"el_text": "[excited] But on your human's birthday... you can talk all day!"}),
    ("p09", "And all you want to talk about is bacon.", 0.2, {"el_text": "[laughs] And all you want to talk about is... bacon."}),
    ("end", "If your pet could talk, what would it say? Comment below!", 0.6, {"el_text": "[curious] If your pet could talk, what would it say? [playfully] Comment below!"}),
]

WHITE_WORDS = set()
VOICE = "boy"
TAIL_SECONDS = 2.6
EXTRA_WORDS = {"POV": "P IY OW V IY", "poodle": "P UW D AH L"}
CAPTION_MERGE = {}
