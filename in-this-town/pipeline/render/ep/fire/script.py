# Narration script for "In This Town - Pants on Fire" (Part 23).
# The rule: every time you tell a lie, your pants catch on fire. It doesn't hurt; it's just embarrassing.
# My little brother Ben (5) has never lied. Dad plans a surprise party for Mom, and to keep the secret the whole town
# has to lie to her: Dad, me, the baker, the mayor, even the fire chief. Then Mom asks Ben. He can't lie, and he
# won't spoil it: "I'm not allowed to tell you." At the party Mom says she had no idea, and her pants catch fire:
# she knew all along, because she saw everybody's pants. Ben's card says she's the best mom in the world: not a spark.
# Boy narrator with voice acting (NARRATOR range + per-line pitch/range/speed); the others speak in their own voices.
# Each entry: (id, text, pause_before_seconds, options)

NARRATOR = {"range": 1.22}

MOM = {"voice": "af_sarah", "speed": 1.02, "fx": {"formant": 1.02, "median": 218, "range": 1.55}, "gain": 1.3}
BEN = {"voice": "af_nova", "speed": 1.02, "fx": {"formant": 1.19, "median": 318, "range": 1.5}, "gain": 1.6}
DAD = {"voice": "am_michael", "speed": 1.0, "fx": {"formant": 1.0, "median": 120, "range": 1.6}, "gain": 1.2}
KID = {"voice": "am_liam", "speed": 1.08, "fx": {"formant": 1.14, "median": 245, "range": 1.6}, "gain": 1.3}
BAKER = {"voice": "am_onyx", "speed": 1.05, "fx": {"formant": 1.0, "median": 118, "range": 1.6}, "gain": 1.3}
MAYOR = {"voice": "am_fenrir", "speed": 1.0, "fx": {"formant": 0.98, "median": 112, "range": 1.6}, "gain": 1.15}
CHIEF = {"voice": "am_adam", "speed": 1.02, "fx": {"formant": 1.0, "median": 108, "range": 1.6}, "gain": 1.2}

LINES = [
    ("l01", "In this town, every time you tell a lie, your pants catch on fire.", 0.15, {"range": 1.3, "pitch": 0.4}),
    ("k1", "I didn't eat the cookies!", 0.35, {**KID}),
    ("l02", "It doesn't hurt. It's just really, really embarrassing.", 0.6, {"range": 1.3}),
    ("l03", "That's why the fire station is the busiest place in town.", 0.4, {"range": 1.25}),
    ("l04", "Everybody lies a little. Except my little brother, Ben.", 0.5, {"range": 1.2}),
    ("l05", "He's five. And he has never told a lie. Not once.", 0.4, {"range": 1.2, "speed": 0.97}),
    ("m1", "Ben, who drew on the wall?", 0.35, {**MOM}),
    ("b1", "Me! It's a dinosaur!", 0.3, {**BEN}),
    ("l06", "So when Dad planned a surprise party for Mom's birthday, there was one problem.", 0.55, {"range": 1.3, "pitch": 0.2}),
    ("l07", "To keep a secret, sometimes you have to lie.", 0.35, {"range": 1.1, "speed": 0.92, "pitch": -0.2}),
    ("m2", "Honey, why is there a giant cake in the garage?", 0.45, {**MOM}),
    ("d1", "What cake?", 0.3, {**DAD}),
    ("l08", "Dad was out.", 0.75, {"range": 1.0, "pitch": -0.3, "speed": 0.95}),
    ("m3", "Where is everybody going?", 0.45, {**MOM}),
    ("me1", "Uh... nowhere!", 0.3, {"range": 1.4, "pitch": 0.6, "speed": 1.08}),
    ("l09", "So was I. By lunch, the whole town had lied to Mom.", 0.7, {"range": 1.3}),
    ("l10", "The baker.", 0.35, {"range": 1.2, "pitch": 0.1}),
    ("bk", "It's for my cat!", 0.2, {**BAKER}),
    ("l11", "The mayor.", 0.55, {"range": 1.2, "pitch": 0.1}),
    ("my", "Balloons? What balloons?", 0.2, {**MAYOR}),
    ("l12", "Even the fire chief.", 0.55, {"range": 1.25, "pitch": 0.2}),
    ("fc", "There is no party!", 0.2, {**CHIEF}),
    ("l13", "The fire trucks ran out of water.", 0.6, {"range": 1.2, "pitch": -0.1}),
    ("l14", "Then Mom found Ben.", 0.6, {"range": 1.15, "pitch": -0.2, "speed": 0.94}),
    ("m4", "Ben, sweetie. Is something going on?", 0.4, {**MOM, "speed": 0.95}),
    ("l15", "Ben can't lie. But if he tells the truth, the surprise is ruined.", 0.45, {"range": 1.25, "speed": 0.97}),
    ("l16", "The whole town held its breath.", 0.4, {"range": 1.1, "speed": 0.92, "pitch": -0.1}),
    ("b2", "Mom... I'm not allowed to tell you.", 0.5, {**BEN, "speed": 0.94}),
    ("l17", "That's not a lie. His pants didn't even get warm.", 0.5, {"range": 1.3, "pitch": 0.2}),
    ("l18", "That night, the whole town jumped out.", 0.6, {"range": 1.3, "pitch": 0.2}),
    ("sp", "Surprise!", 0.3, {**DAD}),
    ("m5", "Oh my goodness! I had no idea!", 0.25, {**MOM}),
    ("l19", "Mom knew. The whole time.", 0.8, {"range": 1.2, "pitch": -0.1}),
    ("d2", "Who told you?", 0.35, {**DAD}),
    ("m6", "Nobody. Your pants did.", 0.3, {**MOM}),
    ("l20", "Then Ben gave her his card. It said, you're the best mom in the whole world.", 0.6, {"range": 1.2, "speed": 0.95}),
    ("l21", "Not even a spark.", 0.45, {"range": 1.0, "speed": 0.9, "pitch": -0.2}),
    ("b3", "Happy birthday, Mommy!", 0.35, {**BEN}),
]

WHITE_WORDS = set()
VOICE = "boy"
TAIL_SECONDS = 2.6
EXTRA_WORDS = {}
CAPTION_MERGE = {}
