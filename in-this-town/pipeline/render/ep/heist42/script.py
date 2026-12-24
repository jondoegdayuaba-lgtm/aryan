# Narration script for "In This Town - The Cookie Heist" (Part 42). A heist comedy with a warm twist.
# The rule: Mrs. Crumb's bakery leaves a cookie jar out every night, no lock, just a sign: "Take one... if you can."
# In forty years nobody has, because of Captain, her parrot, who screams the whole town awake. Our crew (Lily the
# brains, Jake the muscle, my little brother Max, small enough for the cat flap) has four minutes while Captain sleeps
# at three. Jake steps on the squeaky board; Captain opens one eye... and closes it. Ten seconds left, I lift the lid:
# empty. Crumbs and a green feather. Captain burps: he's been eating them all himself for forty years. The lights come
# on: Mrs. Crumb. We're the first ones who ever got this far. In the oven: four warm cookies with our names on them.
# "Same time next year? I'm getting a second parrot."
# Each entry: (id, text, pause_before_seconds, options)

LILY = {"voice": "af_bella", "el_role": "kid_girl", "gain": 1.25}
CRUMB = {"voice": "af_sarah", "el_role": "old_woman", "gain": 1.2}
# Captain the parrot: the little-kid voice, pitched way up and squeezed (a squawk)
CAPTAIN = {"voice": "af_nicole", "el_role": "toddler", "gain": 1.15, "el": {"fx": {"formant": 1.32, "median": 600, "range": 1.9}}}

LINES = [
    ("l01", "In this town, Mrs. Crumb's bakery leaves a cookie jar out every single night.", 0.15,
     {"range": 1.35, "pitch": 0.3, "el_text": "[excited, mysterious] In this town, Mrs. Crumb's bakery leaves a cookie jar out... every single night."}),
    ("l02", "No lock. Just a sign. Take one, if you can.", 0.4,
     {"range": 1.25, "el_text": "[whispering, intrigued] No lock. Just a sign. Take one... if you can."}),
    ("l03", "In forty years, nobody has.", 0.4, {"range": 1.2, "el_text": "[dramatic] In forty years... nobody has."}),
    ("l04", "Because of Captain.", 0.45, {"range": 1.3, "el_text": "[dramatic, ominous] Because of... Captain."}),
    ("c0", "Thief! Thief!", 0.3, {**CAPTAIN, "el_text": "[screaming] THIEF! THIEF!"}),
    ("l05", "Captain sees everything. And when he sees you, he screams the whole town awake.", 0.35,
     {"range": 1.3, "pitch": 0.2, "el_text": "[nervous, fast] Captain sees everything. And when he sees you... he screams the whole town awake."}),
    ("l06", "So we made a plan.", 0.5, {"range": 1.2, "el_text": "[sly, excited] So... we made a plan."}),
    ("l07", "Lily, the brains. Jake, the muscle. And my little brother Max, small enough for the cat flap.", 0.4,
     {"range": 1.3, "pitch": 0.2, "el_text": "[cool, like a heist movie] Lily, the brains. Jake, the muscle. And my little brother Max... small enough for the cat flap."}),
    ("l08", "Every night at three, Captain falls asleep. For exactly four minutes.", 0.45,
     {"range": 1.2, "el_text": "[serious, whispering] Every night at three, Captain falls asleep. For exactly... four minutes."}),
    ("l09", "Three o'clock. Go.", 0.5, {"range": 1.35, "pitch": 0.3, "el_text": "[intense whisper] Three o'clock. GO."}),
    ("l10", "Max crawled through the cat flap. Click. We were in.", 0.35,
     {"range": 1.35, "pitch": 0.2, "speed": 1.05, "el_text": "[fast, excited whisper] Max crawled through the cat flap. Click! We were in."}),
    ("y0", "Don't step on the squeaky board.", 0.35, {**LILY, "el_text": "[whispering urgently] Don't step on the squeaky board."}),
    ("l11", "Jake stepped on the squeaky board.", 0.4, {"range": 1.1, "el_text": "[deadpan] Jake stepped on the squeaky board."}),
    ("l12", "Captain opened one eye.", 0.55, {"range": 1.2, "el_text": "[tense whisper] Captain opened... one eye."}),
    ("l13", "Nobody breathed.", 0.45, {"range": 1.1, "el_text": "[holding breath, whispering] Nobody breathed."}),
    ("l14", "Then he closed it again.", 0.5, {"range": 1.2, "el_text": "[relieved sigh] Then he closed it again."}),
    ("l15", "Ten seconds left. I grabbed the jar. I lifted the lid.", 0.35,
     {"range": 1.4, "pitch": 0.35, "speed": 1.05, "el_text": "[fast, excited] Ten seconds left! I grabbed the jar... I lifted the lid..."}),
    ("l16", "Empty. Just crumbs. And one green feather.", 0.45, {"range": 1.2, "el_text": "[confused] Empty. Just crumbs... and one green feather."}),
    ("l17", "Captain burped.", 0.5, {"range": 1.1, "el_text": "[deadpan] Captain burped."}),
    ("l18", "Forty years. He'd been eating them all himself.", 0.4,
     {"range": 1.45, "pitch": 0.4, "el_text": "[outraged, then laughing] Forty YEARS! He'd been eating them all himself!"}),
    ("l19", "Then the lights came on.", 0.55, {"range": 1.25, "el_text": "[gasps] Then the lights came on."}),
    ("m0", "Well, well. Forty years, and you're the first ones who ever got this far.", 0.5,
     {**CRUMB, "el_text": "[amused, warm] Well, well. Forty years... and you're the first ones who ever got this far."}),
    ("l20", "She opened the oven. Four warm cookies, with our names on them.", 0.5,
     {"range": 1.25, "pitch": 0.2, "el_text": "[amazed, warm] She opened the oven. Four warm cookies... with our names on them."}),
    ("m1", "Same time next year? I'm getting a second parrot.", 0.5,
     {**CRUMB, "el_text": "[playful, chuckles] Same time next year? I'm getting a second parrot."}),
]

WHITE_WORDS = set()
VOICE = "boy"
TAIL_SECONDS = 2.6
EXTRA_WORDS = {}
CAPTION_MERGE = {}
