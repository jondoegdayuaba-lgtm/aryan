# Narration script for "In This Town - The Worst Joke" (Part 22).
# The rule: every time someone laughs at your joke, a gold coin falls from the sky.
# My dad tells the worst jokes in town. Only my little sister Lily ever laughs. When the whole town tries to make
# grumpy Mister Stone laugh for a million coins, Dad's joke flops, but Lily's laugh wins it, and she gives it all to Dad.
# Boy narrator with voice acting (NARRATOR range + per-line pitch/range/speed); the others speak in their own voices.
# Each entry: (id, text, pause_before_seconds, options)

NARRATOR = {"range": 1.22}

DAD = {"voice": "am_eric", "speed": 1.0, "fx": {"formant": 1.0, "median": 125, "range": 1.7}, "gain": 1.15}
LILY = {"voice": "af_heart", "speed": 1.05, "fx": {"formant": 1.24, "median": 355, "range": 1.6}, "gain": 1.5}
STONE = {"voice": "am_onyx", "speed": 0.92, "fx": {"formant": 0.96, "median": 96, "range": 1.3}, "gain": 1.2}
STONE_LAUGH = {"voice": "am_onyx", "speed": 1.0, "fx": {"formant": 0.97, "median": 110, "range": 2.0}, "gain": 1.25}

LINES = [
    ("l01", "In this town, every time someone laughs at your joke, a gold coin falls from the sky.", 0.15, {"range": 1.3, "pitch": 0.4, "el_text": "[cheerfully] In this town, every time someone laughs at your joke, a gold coin falls from the sky!"}),
    ("l02", "Funny people are rich. The class clown has a swimming pool full of them.", 0.5, {"range": 1.3, "el_text": "[excited] Funny people are rich. [laughs] The class clown has a swimming pool full of them!"}),
    ("l03", "And then there's my dad.", 0.55, {"range": 1.15, "pitch": -0.1, "el_text": "[playfully] And then there's my dad."}),
    ("d1", "Why did the cookie go to the doctor? Because it felt crummy!", 0.35, {**DAD, "el_text": "[cheerfully] Why did the cookie go to the doctor? [laughs] Because it felt crummy!", "el_role": "dad"}),
    ("l04", "Nothing. Not one coin. My dad tells the worst jokes in town.", 0.7, {"range": 1.2, "el_text": "[deadpan] Nothing. Not one coin. [giggles] My dad tells the worst jokes in town."}),
    ("l05", "Well. Almost nothing.", 0.45, {"range": 1.1, "pitch": -0.2, "speed": 0.95, "el_text": "[mischievously] Well. Almost nothing."}),
    ("ly1", "Ha ha ha ha ha!", 0.2, {**LILY, "el_text": "[laughing] Ha ha ha ha ha!"}),
    ("l06", "That's my little sister, Lily. She's four. And she laughs at every single one.", 0.45, {"range": 1.3, "el_text": "[cheerfully] That's my little sister, Lily. She's four. [giggles] And she laughs at every single one!"}),
    ("d2", "What do you call a sleeping dinosaur? A dino snore!", 0.4, {**DAD, "el_text": "[excited] What do you call a sleeping dinosaur? [proudly] A dino snore!", "el_role": "dad"}),
    ("ly2", "Ha ha ha ha!", 0.15, {**LILY, "el_text": "[giggles] Ha ha ha ha!"}),
    ("l07", "Every coin in Dad's jar came from Lily. He says one laugh is enough. As long as it's hers.", 0.45, {"range": 1.15, "speed": 0.95, "pitch": -0.2, "el_text": "[warmly] Every coin in Dad's jar came from Lily. He says one laugh is enough. As long as it's hers."}),
    ("l08", "Then the whole town got a problem. Mister Stone.", 0.6, {"range": 1.3, "pitch": 0.2, "el_text": "[surprised] Then the whole town got a problem. [mischievously] Mister Stone."}),
    ("l09", "The grumpiest man in town. He hasn't laughed in forty years.", 0.4, {"range": 1.3, "el_text": "[whispers] The grumpiest man in town. [deadpan] He hasn't laughed in forty years."}),
    ("l10", "So the mayor made a deal. Whoever makes Mister Stone laugh wins one million coins.", 0.45, {"range": 1.35, "pitch": 0.3, "el_text": "[excited] So the mayor made a deal. Whoever makes Mister Stone laugh wins one million coins!"}),
    ("l11", "Everybody tried. The class clown. A cream pie. A dog in a tutu.", 0.5, {"range": 1.35, "speed": 1.03, "el_text": "[laughs] Everybody tried. The class clown. A cream pie. A dog in a tutu!"}),
    ("st1", "No.", 0.3, {**STONE, "el_text": "[grumpy] No."}),
    ("l12", "Then my dad stepped up.", 0.5, {"range": 1.2, "pitch": 0.1, "el_text": "[nervously] Then my dad stepped up."}),
    ("l13", "Dad, no.", 0.3, {"range": 0.9, "pitch": -0.4, "speed": 0.95, "el_text": "[whispers] Dad, no."}),
    ("d3", "Why did the scarecrow win an award? Because he was outstanding in his field!", 0.35, {**DAD, "el_text": "[proudly] Why did the scarecrow win an award? [excited] Because he was outstanding in his field!", "el_role": "dad"}),
    ("l14", "Silence. The worst silence in history.", 0.6, {"range": 1.1, "pitch": -0.2, "speed": 0.92, "el_text": "[deadpan] Silence. The worst silence in history."}),
    ("l15", "Then Lily laughed so hard, milk came out of her nose.", 0.55, {"range": 1.35, "pitch": 0.3, "el_text": "[laughs] Then Lily laughed so hard, milk came out of her nose!"}),
    ("ly3", "Ha ha ha ha ha!", 0.15, {**LILY, "el_text": "[laughing] Ha ha ha ha ha!"}),
    ("l16", "And Mister Stone...", 0.4, {"range": 1.1, "speed": 0.9, "el_text": "[gasps] And Mister Stone..."}),
    ("st2", "Heh. Heh heh. Ha ha ha ha ha!", 0.4, {**STONE_LAUGH, "el_text": "[chuckles] Heh. Heh heh. [laughing] Ha ha ha ha ha!", "el_role": "old_man"}),
    ("l17", "laughed for the first time in forty years. Not at Dad's joke. At Lily.", 0.35, {"range": 1.3, "el_text": "[amazed] laughed for the first time in forty years! Not at Dad's joke. [giggles] At Lily."}),
    ("l18", "So the million coins fell on Lily.", 0.5, {"range": 1.4, "pitch": 0.5, "el_text": "[excited] So the million coins fell on Lily!"}),
    ("l19", "And do you know what she did with them? She put every single one in Dad's jar.", 0.55, {"range": 1.25, "el_text": "[curious] And do you know what she did with them? [proudly] She put every single one in Dad's jar."}),
    ("l20", "Well. Dad's new jar.", 0.45, {"range": 1.1, "pitch": -0.1, "el_text": "[laughs] Well. Dad's new jar."}),
    ("l21", "Dad is still the worst comedian in town. But he's the richest.", 0.6, {"range": 1.25, "el_text": "[playfully] Dad is still the worst comedian in town. [proudly] But he's the richest!"}),
    ("d4", "Why don't skeletons ever fight? They don't have the guts!", 0.4, {**DAD, "el_text": "[excited] Why don't skeletons ever fight? They don't have the guts!", "el_role": "dad"}),
    ("l22", "And Lily still laughs at every single one.", 0.45, {"speed": 0.94, "pitch": -0.2, "range": 1.1, "el_text": "[warmly] And Lily still laughs at every single one."}),
    ("ly4", "Ha ha ha ha!", 0.2, {**LILY, "el_text": "[giggles] Ha ha ha ha!"}),
]

WHITE_WORDS = set()
VOICE = "boy"
TAIL_SECONDS = 2.6
EXTRA_WORDS = {"heh": "HH EH", "crummy": "K R AH M IY", "snore": "S N AO R", "tutu": "T UW T UW", "dino": "D AY N OW", "grumpiest": "G R AH M P IY AH S T"}
CAPTION_MERGE = {}
