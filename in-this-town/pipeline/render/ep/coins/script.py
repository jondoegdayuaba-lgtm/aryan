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
    ("l01", "In this town, every time someone laughs at your joke, a gold coin falls from the sky.", 0.15, {"range": 1.3, "pitch": 0.4}),
    ("l02", "Funny people are rich. The class clown has a swimming pool full of them.", 0.5, {"range": 1.3}),
    ("l03", "And then there's my dad.", 0.55, {"range": 1.15, "pitch": -0.1}),
    ("d1", "Why did the cookie go to the doctor? Because it felt crummy!", 0.35, {**DAD}),
    ("l04", "Nothing. Not one coin. My dad tells the worst jokes in town.", 0.7, {"range": 1.2}),
    ("l05", "Well. Almost nothing.", 0.45, {"range": 1.1, "pitch": -0.2, "speed": 0.95}),
    ("ly1", "Ha ha ha ha ha!", 0.2, {**LILY}),
    ("l06", "That's my little sister, Lily. She's four. And she laughs at every single one.", 0.45, {"range": 1.3}),
    ("d2", "What do you call a sleeping dinosaur? A dino snore!", 0.4, {**DAD}),
    ("ly2", "Ha ha ha ha!", 0.15, {**LILY}),
    ("l07", "Every coin in Dad's jar came from Lily. He says one laugh is enough. As long as it's hers.", 0.45, {"range": 1.15, "speed": 0.95, "pitch": -0.2}),
    ("l08", "Then the whole town got a problem. Mister Stone.", 0.6, {"range": 1.3, "pitch": 0.2}),
    ("l09", "The grumpiest man in town. He hasn't laughed in forty years.", 0.4, {"range": 1.3}),
    ("l10", "So the mayor made a deal. Whoever makes Mister Stone laugh wins one million coins.", 0.45, {"range": 1.35, "pitch": 0.3}),
    ("l11", "Everybody tried. The class clown. A cream pie. A dog in a tutu.", 0.5, {"range": 1.35, "speed": 1.03}),
    ("st1", "No.", 0.3, {**STONE}),
    ("l12", "Then my dad stepped up.", 0.5, {"range": 1.2, "pitch": 0.1}),
    ("l13", "Dad, no.", 0.3, {"range": 0.9, "pitch": -0.4, "speed": 0.95}),
    ("d3", "Why did the scarecrow win an award? Because he was outstanding in his field!", 0.35, {**DAD}),
    ("l14", "Silence. The worst silence in history.", 0.6, {"range": 1.1, "pitch": -0.2, "speed": 0.92}),
    ("l15", "Then Lily laughed so hard, milk came out of her nose.", 0.55, {"range": 1.35, "pitch": 0.3}),
    ("ly3", "Ha ha ha ha ha!", 0.15, {**LILY}),
    ("l16", "And Mister Stone...", 0.4, {"range": 1.1, "speed": 0.9}),
    ("st2", "Heh. Heh heh. Ha ha ha ha ha!", 0.4, {**STONE_LAUGH}),
    ("l17", "laughed for the first time in forty years. Not at Dad's joke. At Lily.", 0.35, {"range": 1.3}),
    ("l18", "So the million coins fell on Lily.", 0.5, {"range": 1.4, "pitch": 0.5}),
    ("l19", "And do you know what she did with them? She put every single one in Dad's jar.", 0.55, {"range": 1.25}),
    ("l20", "Well. Dad's new jar.", 0.45, {"range": 1.1, "pitch": -0.1}),
    ("l21", "Dad is still the worst comedian in town. But he's the richest.", 0.6, {"range": 1.25}),
    ("d4", "Why don't skeletons ever fight? They don't have the guts!", 0.4, {**DAD}),
    ("l22", "And Lily still laughs at every single one.", 0.45, {"speed": 0.94, "pitch": -0.2, "range": 1.1}),
    ("ly4", "Ha ha ha ha!", 0.2, {**LILY}),
]

WHITE_WORDS = set()
VOICE = "boy"
TAIL_SECONDS = 2.6
EXTRA_WORDS = {"heh": "HH EH", "crummy": "K R AH M IY", "snore": "S N AO R", "tutu": "T UW T UW", "dino": "D AY N OW", "grumpiest": "G R AH M P IY AH S T"}
CAPTION_MERGE = {}
