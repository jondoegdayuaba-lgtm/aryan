# Narration for "POV #9: Grandpa" (Dec 23). POV: you're Grandpa in this town. Once a year you're ten again (glasses and
# all); a kickflip on your first try; four ice creams and a brain freeze; your grandson wants a robot, so you build one out of a
# toaster; your other grandson checks his phone so much he looks older than you; and nobody has found you at hide and seek in
# forty-nine years: a bench and a newspaper. Scenes from In This Town: Grandpa's Best Friend, The Toaster Robot, Screen Time,
# The Hide-and-Seek Champion.
# Build: PAUSE_SCALE=1 EL_BLOCKS= TTS_ENGINE=elevenlabs venv/bin/python tts_build.py render/ep/pov9
# Each entry: (id, text, pause_before_seconds, options)

LINES = [
    ("p01", "POV you're Grandpa, in this town.", 0.15, {"el_text": "[excited] POV: you're Grandpa... in this town."}),
    ("p02", "Once a year, you get to be ten again. Glasses and all.", 0.45, {"el_text": "[amazed] Once a year, you get to be ten again. [laughs] Glasses and all."}),
    ("p03", "You land a kickflip on your very first try.", 0.4, {"el_text": "[excited] You land a kickflip... on your very first try!"}),
    ("p04", "You eat four ice creams. Brain freeze!", 0.4, {"el_text": "[proudly] You eat four ice creams... [shouting] Brain freeze!"}),
    ("p05", "Your grandson wants a robot, so you build him one. Out of a toaster.", 0.5, {"el_text": "[playfully] Your grandson wants a robot, so you build him one... [deadpan] out of a toaster."}),
    ("p06", "Your other grandson checks his phone so much, he looks older than you.", 0.5, {"el_text": "[curious] Your other grandson checks his phone so much... [laughs] he looks older than you."}),
    ("p07", "And every year, the whole town plays hide and seek. Nobody has found you in forty nine years.", 0.5, {"el_text": "[mischievously] And every year, the whole town plays hide and seek. [whispers] Nobody has found you... in forty-nine years."}),
    ("p08", "Your secret? A bench, and a newspaper.", 0.4, {"el_text": "[whispers] Your secret? [playfully] A bench... and a newspaper."}),
    ("end", "Would you want to be Grandpa in this town? Comment below!", 0.6, {"el_text": "[curious] Would YOU want to be Grandpa in this town? [playfully] Comment below!"}),
]

WHITE_WORDS = set()
VOICE = "boy"
TAIL_SECONDS = 2.6
EXTRA_WORDS = {}
CAPTION_MERGE = {}
