# Narration for "POV #2: Day One" (Dec 23). POV: you just moved to a town where everything has a rule. A day of
# finding them out the hard way: a balloon for a compliment, a rain cloud for a lie, a flower for a thank-you, and
# Friday at three... the floor is lava. Same narrator as In This Town. The pictures are scenes from the episodes.
# Build: PAUSE_SCALE=1 EL_BLOCKS= TTS_ENGINE=elevenlabs venv/bin/python tts_build.py render/ep/pov2
# Each entry: (id, text, pause_before_seconds, options)

LINES = [
    ("p01", "POV you just moved to a town where everything has a rule.", 0.15, {"el_text": "[excited] POV: you just moved to a town where everything has a rule."}),
    ("p02", "Your new neighbor says, nice shoes.", 0.45, {"el_text": "[playfully] Your new neighbor says... nice shoes."}),
    ("p03", "Pop! A balloon. Every compliment gets you one.", 0.2, {"el_text": "[surprised] Pop! A balloon. [excited] Every compliment gets you one."}),
    ("p04", "At lunch, you say you didn't eat the last cookie.", 0.5, {"el_text": "[mischievously] At lunch, you say you didn't eat the last cookie."}),
    ("p05", "You did. And now you have your very own rain cloud.", 0.2, {"el_text": "[deadpan] You did. [laughs] And now you have your very own rain cloud."}),
    ("p06", "You say thank you for your lemonade, and a flower pops up at your feet.", 0.5, {"el_text": "[curious] You say thank you for your lemonade... [surprised] and a flower pops up at your feet."}),
    ("p07", "That's why the bus driver has to mow his way to work.", 0.2, {"el_text": "[laughs] That's why the bus driver has to mow his way to work."}),
    ("p08", "Then the clock hits three. It's Friday.", 0.5, {"el_text": "[curious] Then the clock hits three. [nervous] It's Friday."}),
    ("p09", "And the floor is lava!", 0.15, {"el_text": "[shouting] And the floor is lava!"}),
    ("p10", "Touch it, and you're a garden gnome until four.", 0.3, {"el_text": "[mischievously] Touch it... and you're a garden gnome until four."}),
    ("p11", "Guess who forgot?", 0.5, {"el_text": "[sighs] Guess who forgot?"}),
    ("p12", "Day one. And you're already a gnome.", 0.3, {"el_text": "[deadpan] Day one. [laughs] And you're already a gnome."}),
    ("end", "Which rule would you break first? Comment below!", 0.6, {"el_text": "[excited] Which rule would you break first? [playfully] Comment below!"}),
]

WHITE_WORDS = set()
VOICE = "boy"
TAIL_SECONDS = 2.6
EXTRA_WORDS = {"POV": "P IY OW V IY"}
CAPTION_MERGE = {}
