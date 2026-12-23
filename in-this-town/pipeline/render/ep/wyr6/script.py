# Narration for "Would You Rather... #6: town people edition" (Dec 23). Three questions; split screen A (top) /
# B (bottom), a spoken countdown, then what happens if you picked each one. Same narrator as In This Town.
# Build: PAUSE_SCALE=1 EL_BLOCKS= TTS_ENGINE=elevenlabs venv/bin/python tts_build.py render/ep/wyr6
# Each entry: (id, text, pause_before_seconds, options)

LINES = [
    ("q1a", "Would you rather live next door to Mister Grumble,", 0.15, {"el_text": "[mischievously] Would you rather live next door to Mister Grumble,"}),
    ("q1b", "or Mister Stone, who hasn't laughed in forty years?", 0.1, {"el_text": "[curious] or Mister Stone... who hasn't laughed in forty years?"}),
    ("q1c", "Three, two, one!", 0.35, {"el_text": "[excited] Three... two... one!", "keep_pauses": True}),
    ("q1d", "If you picked Mister Grumble, he's never said thank you, and if you touch his lawn... get off my lawn!", 0.45, {"el_text": "[playfully] If you picked Mister Grumble, he's never said thank you... and if you touch his lawn... [shouting] GET OFF MY LAWN!"}),
    ("q1e", "If you picked Mister Stone, your ball rolls up to him, and he just stares at it.", 0.45, {"el_text": "[curious] If you picked Mister Stone, your ball rolls up to him... [deadpan] and he just stares at it."}),

    ("q2a", "Would you rather be the mailman who hasn't touched the ground in eleven years,", 0.6, {"el_text": "[excited] Would you rather be the mailman who hasn't touched the ground in eleven years,"}),
    ("q2b", "or the weatherman who's always soaking wet?", 0.1, {"el_text": "[playfully] or the weatherman who's always soaking wet?"}),
    ("q2c", "Three, two, one!", 0.35, {"el_text": "[excited] Three... two... one!", "keep_pauses": True}),
    ("q2d", "If you picked mailman, you deliver every single letter on a pogo stick!", 0.45, {"el_text": "[excited] If you picked mailman, you deliver every single letter... [laughs] on a pogo stick!"}),
    ("q2e", "If you picked weatherman, you say it'll be sunny tomorrow, every day, and it never is!", 0.4, {"el_text": "[playfully] If you picked weatherman, you say it'll be sunny tomorrow... every day... [laughs] and it never is!"}),

    ("q3a", "Would you rather have a grandma who always tells the truth,", 0.6, {"el_text": "[curious] Would you rather have a grandma who always tells the truth,"}),
    ("q3b", "or a dad who tells the worst jokes in town?", 0.1, {"el_text": "[mischievously] or a dad who tells the worst jokes in town?"}),
    ("q3c", "Three, two, one!", 0.35, {"el_text": "[excited] Three... two... one!", "keep_pauses": True}),
    ("q3d", "If you picked Grandma, you show her your drawing of a horse, and she says, it looks like a potato.", 0.45, {"el_text": "[happy] If you picked Grandma, you show her your drawing of a horse... and she says... [deadpan] it looks like a potato."}),
    ("q3e", "If you picked Dad, why did the cookie go to the doctor? Because it felt crummy!", 0.45, {"el_text": "[playfully] If you picked Dad... why did the cookie go to the doctor? [laughs] Because it felt crummy!"}),

    ("end", "Which ones did you pick? Comment A or B!", 0.8, {"el_text": "[excited] Which ones did you pick? [playfully] Comment A or B!"}),
]

WHITE_WORDS = set()
VOICE = "boy"
TAIL_SECONDS = 2.2
EXTRA_WORDS = {"Grumble": "G R AH M B AH L", "crummy": "K R AH M IY", "pogo": "P OW G OW"}
CAPTION_MERGE = {}
