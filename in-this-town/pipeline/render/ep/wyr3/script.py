# Narration for "Would You Rather... #3" (Dec 23). Three questions; split screen A (top) / B (bottom),
# a spoken countdown, then what happens if you picked each one. Same narrator as In This Town.
# Build: PAUSE_SCALE=1 EL_BLOCKS= TTS_ENGINE=elevenlabs venv/bin/python tts_build.py render/ep/wyr3
# Each entry: (id, text, pause_before_seconds, options)

LINES = [
    ("q1a", "Would you rather have your pants catch fire every time you lie,", 0.15, {"el_text": "[excited] Would you rather have your pants catch fire every time you lie,"}),
    ("q1b", "or have every follower you get really follow you, everywhere?", 0.1, {"el_text": "[mischievously] or have every follower you get really follow you... everywhere?"}),
    ("q1c", "Three, two, one!", 0.35, {"el_text": "[excited] Three... two... one!", "keep_pauses": True}),
    ("q1d", "If you picked fire,", 0.45, {"el_text": "[curious] If you picked fire,"}),
    ("q1e", "you say you didn't eat the cookies, and the whole street points and laughs at your flaming pants!", 0.05, {"el_text": "[playfully] you say you didn't eat the cookies... [laughs] and the whole street points and laughs at your flaming pants!"}),
    ("q1f", "If you picked followers,", 0.4, {"el_text": "[curious] If you picked followers,"}),
    ("q1g", "you can't even go to the bathroom alone, or the dentist!", 0.05, {"el_text": "[giggles] you can't even go to the bathroom alone... [laughing] or the dentist!"}),

    ("q2a", "Would you rather get a superpower from your very first word,", 0.6, {"el_text": "[excited] Would you rather get a superpower from your very first word,"}),
    ("q2b", "or a treasure map that falls from the sky on your tenth birthday?", 0.1, {"el_text": "[curious] or a treasure map that falls from the sky on your tenth birthday?"}),
    ("q2c", "Three, two, one!", 0.35, {"el_text": "[excited] Three... two... one!", "keep_pauses": True}),
    ("q2d", "If you picked the superpower, Grandpa's first word was loud, so he's your alarm clock!", 0.45, {"el_text": "[playfully] If you picked the superpower, Grandpa's first word was... loud. [laughs] So he's your alarm clock!"}),
    ("q2e", "If you picked the map, Tyler's leads to a chest full of candy, and yours is totally blank!", 0.4, {"el_text": "[excited] If you picked the map, Tyler's leads to a chest full of candy... [deadpan] and yours is totally blank!"}),

    ("q3a", "Would you rather win the big race and be mayor for a day,", 0.6, {"el_text": "[excited] Would you rather win the big race and be mayor for a day,"}),
    ("q3b", "or have your grandpa turn ten years old again for a day?", 0.1, {"el_text": "[playfully] or have your grandpa turn ten years old again for a day?"}),
    ("q3c", "Three, two, one!", 0.35, {"el_text": "[excited] Three... two... one!", "keep_pauses": True}),
    ("q3d", "If you picked mayor, you have to beat Chad, and his kart has rockets!", 0.45, {"el_text": "[mischievously] If you picked mayor, you have to beat Chad... [surprised] and his kart has rockets!"}),
    ("q3e", "If you picked Grandpa, he lands a kickflip on his first try, and eats four ice creams!", 0.4, {"el_text": "[laughs] If you picked Grandpa, he lands a kickflip on his first try... [excited] and eats four ice creams!"}),

    ("end", "Which ones did you pick? Comment A or B!", 0.6, {"el_text": "[excited] Which ones did you pick? [playfully] Comment A or B!"}),
]

WHITE_WORDS = set()
VOICE = "boy"
TAIL_SECONDS = 2.2
EXTRA_WORDS = {"kickflip": "K IH K F L IH P", "Tyler's": "T AY L ER Z", "Grandpa's": "G R AE N P AA Z"}
CAPTION_MERGE = {}
