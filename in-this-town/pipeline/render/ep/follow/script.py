# Narration script for "In This Town - The First Follower" (Part 20).
# The rule: every follower you get actually follows you, in real life. Comedy with a heartfelt turn:
# the new kid has zero, so I follow him, and everybody who follows me follows him too.
# Boy narrator with voice acting (NARRATOR range + per-line pitch/range/speed); Bella and Leo speak in their own voices.
# Each entry: (id, text, pause_before_seconds, options)

NARRATOR = {"range": 1.22}

BELLA = {"voice": "af_bella", "speed": 1.08, "fx": {"formant": 1.08, "median": 250, "range": 1.5}, "post": "muffle", "gain": 1.45}
LEO = {"voice": "am_liam", "speed": 1.0, "fx": {"formant": 1.12, "median": 210, "range": 1.35}, "gain": 1.2}
LEO_DOOR = {**LEO, "speed": 1.1, "fx": {"formant": 1.12, "median": 225, "range": 1.6}, "post": "muffle", "gain": 1.5}

LINES = [
    ("l01", "In this town, every follower you get... actually follows you.", 0.15, {"range": 1.3, "pitch": 0.4, "el_text": "[excited] In this town, every follower you get... [playfully] actually follows you!"}),
    ("l02", "In real life. Everywhere.", 0.35, {"range": 1.3, "el_text": "[giggles] In real life. Everywhere!"}),
    ("l03", "Bella has two million followers. She hasn't been alone since second grade.", 0.5, {"range": 1.3, "el_text": "[amazed] Bella has two million followers. [laughs] She hasn't been alone since second grade!"}),
    ("b1", "Guys! I just need to pee!", 0.3, {**BELLA, "el_text": "[exasperated] Guys! I just need to pee!", "el_role": "kid_girl"}),
    ("l04", "My dad has nine. They follow him to the dentist.", 0.45, {"range": 1.3, "el_text": "[playfully] My dad has nine. They follow him to the dentist."}),
    ("l05", "Mr. Pickles the cat has forty thousand. He has never caught a single mouse.", 0.45, {"range": 1.3, "el_text": "[mischievously] Mr. Pickles the cat has forty thousand. [deadpan] He has never caught a single mouse."}),
    ("l06", "And me? I have three. My mom. My grandma. And a pigeon.", 0.55, {"range": 1.3, "pitch": 0.3, "el_text": "[cheerfully] And me? I have three. [giggles] My mom. My grandma. And a pigeon."}),
    ("l07", "Nobody knows why the pigeon follows me.", 0.35, {"range": 1.2, "speed": 0.97, "el_text": "[playfully] Nobody knows why the pigeon follows me."}),
    ("l08", "Then a new kid moved here. Leo.", 0.6, {"pitch": -0.2, "el_text": "[curious] Then a new kid moved here. Leo."}),
    ("l09", "Zero followers.", 0.4, {"pitch": -0.6, "range": 1.0, "speed": 0.94, "el_text": "[sad] Zero followers."}),
    ("l10", "He walked to school on the emptiest sidewalk in town.", 0.45, {"speed": 0.97, "range": 1.15, "el_text": "[softly] He walked to school on the emptiest sidewalk in town."}),
    ("l11", "At lunch, every table was packed. Leo's table was just... Leo.", 0.5, {"speed": 0.96, "range": 1.15, "el_text": "[sighs] At lunch, every table was packed. Leo's table was just... Leo."}),
    ("l12", "Not even a pigeon.", 0.35, {"pitch": -0.6, "range": 1.0, "speed": 0.94, "el_text": "[softly] Not even a pigeon."}),
    ("l13", "So one morning, I did something nobody had ever done. I followed him.", 0.6, {"range": 1.3, "pitch": 0.3, "el_text": "[mischievously] So one morning, I did something nobody had ever done. [proudly] I followed him!"}),
    ("l14", "He turned around. I froze and pretended to be a mailbox.", 0.45, {"range": 1.35, "speed": 1.03, "el_text": "[giggles] He turned around. I froze and pretended to be a mailbox!"}),
    ("l15", "He turned around again. I pretended to be a tree. A really good tree.", 0.4, {"range": 1.35, "speed": 1.03, "el_text": "[playfully] He turned around again. I pretended to be a tree. [laughs] A really good tree."}),
    ("lo1", "Are you... following me?", 0.4, {**LEO, "el_text": "[curious] Are you... following me?"}),
    ("l16", "Yeah.", 0.3, {"pitch": 0.2, "el_text": "[cheerfully] Yeah."}),
    ("lo2", "Why?", 0.3, {**LEO, "speed": 0.95, "el_text": "[confused] Why?"}),
    ("l17", "Because nobody else was.", 0.5, {"speed": 0.9, "pitch": -0.7, "range": 1.0, "el_text": "[softly] Because nobody else was."}),
    ("l18", "But here's the thing. My followers follow me.", 0.6, {"range": 1.3, "pitch": 0.3, "el_text": "[excited] But here's the thing. My followers follow me!"}),
    ("l19", "So Mom followed me. Grandma followed Mom. And the pigeon followed Grandma.", 0.35, {"range": 1.3, "speed": 1.03, "el_text": "[playfully] So Mom followed me. Grandma followed Mom. [giggles] And the pigeon followed Grandma!"}),
    ("l20", "Then Bella saw a pigeon, following a grandma, following a mom, following me, following Leo.", 0.45, {"range": 1.3, "speed": 1.06, "el_text": "[excited] Then Bella saw a pigeon, following a grandma, following a mom, following me, following Leo!"}),
    ("l21", "So she followed too. Which means two million people did.", 0.4, {"range": 1.4, "pitch": 0.5, "el_text": "[amazed] So she followed too. Which means two million people did!"}),
    ("l22", "By lunch, Leo was the most followed kid in town.", 0.55, {"range": 1.3, "pitch": 0.3, "el_text": "[proudly] By lunch, Leo was the most followed kid in town!"}),
    ("lo3", "Guys! I just need to pee!", 0.35, {**LEO_DOOR, "el_text": "[exasperated] Guys! I just need to pee!"}),
    ("l23", "He still can't go anywhere alone.", 0.45, {"range": 1.2, "el_text": "[laughs] He still can't go anywhere alone."}),
    ("l24", "But at lunch, out of two million people, there's only one he lets sit next to him.", 0.6, {"speed": 0.92, "pitch": -0.5, "range": 1.05, "el_text": "[warmly] But at lunch, out of two million people, there's only one he lets sit next to him."}),
    ("l25", "Me.", 0.55, {"speed": 0.9, "pitch": -0.3, "range": 1.0, "el_text": "[proudly] Me."}),
    ("l26", "And the pigeon.", 0.7, {"range": 1.35, "pitch": 0.4, "el_text": "[laughing] And the pigeon!"}),
]

WHITE_WORDS = set()
VOICE = "boy"
TAIL_SECONDS = 2.8
EXTRA_WORDS = {"emptiest": "EH M P T IY IH S T"}
CAPTION_MERGE = {}
