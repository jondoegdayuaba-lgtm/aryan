# Narration script for "In This Town - Bless You" (Part 26).
# The rule: every time you sneeze, you teleport somewhere random. The mailman lands on the water tower, a grandma in
# the pool, the mayor in a wedding cake; that's why nobody here has pepper, flowers or cats. My little sister Mia
# (allergic) wants a kitten more than anything, and sneaks one to school: ACHOO, the school roof; ACHOO, the
# principal's chair; ACHOO, the lion cage; then, hungry, she thinks of ice cream: ACHOO, the ice cream truck. It isn't
# random: you land wherever you're thinking about. Mom finds the kitten; it goes back tomorrow. Mia cries, but not
# about the kitten: she misses Dad, a trucker, a month away. She hugs the kitten, thinks of Dad: ACHOO, Dad's truck, a
# thousand miles away. Then Dad sneezes, thinking of home: they land in Mom's spaghetti. The kitten can stay.
# Comedy, then heartfelt. Each entry: (id, text, pause_before_seconds, options)

NARRATOR = {"range": 1.22}

def ch(voice, formant, median, speed=1.0, rng=1.6, gain=1.3):
    return {"voice": voice, "speed": speed, "fx": {"formant": formant, "median": median, "range": rng}, "gain": gain}

MIA = ch("af_heart", 1.24, 350, 1.04, 1.6, 1.5)
MIA_SAD = ch("af_heart", 1.22, 330, 0.92, 1.3, 1.55)
MOM = ch("af_sarah", 1.02, 218, 1.0, 1.55)
PRINCIPAL = ch("am_onyx", 0.97, 104, 0.92, 1.5, 1.25)
ICE = ch("am_fenrir", 1.0, 120, 0.95, 1.9, 1.2)
DAD = ch("am_michael", 0.98, 118, 1.0, 1.8, 1.25)
SNEEZE = ch("af_heart", 1.24, 360, 1.1, 2.1, 1.45)

LINES = [
    ("l01", "In this town, every time you sneeze, you teleport somewhere random.", 0.15, {"range": 1.3, "pitch": 0.4}),
    ("l02", "The mailman sneezed... and landed on the water tower.", 0.5, {"range": 1.25}),
    ("l03", "A grandma landed in the swimming pool.", 0.35, {"range": 1.25}),
    ("l04", "And the mayor landed in somebody's wedding cake.", 0.35, {"range": 1.3, "pitch": 0.2}),
    ("l05", "That's why nobody here has pepper. Or flowers. Or cats.", 0.5, {"range": 1.25}),
    ("l06", "But my little sister Mia wanted a kitten more than anything.", 0.5, {"range": 1.2}),
    ("mi1", "Pleeease? Just one tiny kitten?", 0.3, {**MIA}),
    ("mo1", "Mia, you're allergic!", 0.25, {**MOM}),
    ("l07", "So Mia snuck a kitten to school. In her backpack.", 0.45, {"range": 1.25}),
    ("l08", "In math class...", 0.45, {"range": 1.1, "speed": 0.95}),
    ("s1a", "Ah... ahh...", 0.25, {**SNEEZE, "speed": 0.72}),
    ("s1", "ACHOO!", 0.3, {**SNEEZE}),
    ("l09", "She landed on the school roof.", 0.35, {"range": 1.3, "pitch": 0.2}),
    ("s2", "ACHOO!", 0.35, {**SNEEZE}),
    ("l10", "The principal's chair.", 0.25, {"range": 1.25}),
    ("pr1", "Can I... help you?", 0.3, {**PRINCIPAL}),
    ("s3", "ACHOO!", 0.35, {**SNEEZE}),
    ("l11", "The lion cage at the zoo.", 0.25, {"range": 1.3, "pitch": 0.2}),
    ("mi2", "Nice... big... kitty.", 0.35, {**MIA, "speed": 0.9}),
    ("l12", "Then she got hungry, and thought about ice cream.", 0.45, {"range": 1.2}),
    ("s4", "ACHOO!", 0.3, {**SNEEZE}),
    ("l13", "She landed in the ice cream truck.", 0.25, {"range": 1.25}),
    ("ic1", "Sprinkles?", 0.3, {**ICE}),
    ("l14", "That's when Mia figured it out. You land wherever you're thinking about.", 0.5, {"range": 1.25}),
    ("l15", "That night, Mom found the kitten.", 0.6, {"range": 1.1, "speed": 0.95, "pitch": -0.2}),
    ("mo2", "It goes back tomorrow, sweetie.", 0.3, {**MOM, "speed": 0.92}),
    ("l16", "Mia cried. But not about the kitten.", 0.45, {"range": 1.1, "speed": 0.95}),
    ("mi3", "I miss Daddy.", 0.4, {**MIA_SAD}),
    ("l17", "Dad drives a big truck. He'd been gone for a whole month.", 0.45, {"range": 1.15}),
    ("l18", "So she hugged the kitten, and thought about Dad. Really, really hard.", 0.5, {"range": 1.2}),
    ("s5", "ACHOO!", 0.3, {**SNEEZE}),
    ("l19", "She landed in Dad's truck. A thousand miles away.", 0.3, {"range": 1.3, "pitch": 0.2}),
    ("da1", "Mia?!", 0.3, {**DAD}),
    ("l20", "Dad hugged her so tight. Then... Dad sneezed.", 0.45, {"range": 1.25}),
    ("l21", "He was thinking about home. They landed right in Mom's spaghetti.", 0.6, {"range": 1.3, "pitch": 0.2}),
    ("mo3", "Okay. The kitten can stay.", 0.4, {**MOM}),
    ("l22", "Now Dad comes home for dinner every night. He keeps a cat hair in his wallet. Just in case.", 0.5, {"range": 1.25}),
]

WHITE_WORDS = set()
VOICE = "boy"
TAIL_SECONDS = 2.6
EXTRA_WORDS = {"achoo": "AA CH UW", "ahh": "AA", "pleeease": "P L IY Z", "mia": "M IY AH"}
CAPTION_MERGE = {}
