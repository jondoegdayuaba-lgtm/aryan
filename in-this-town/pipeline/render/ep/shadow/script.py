# Narration script for "In This Town - The Shadow Dance" (Part 32).
# The rule: your shadow does whatever you secretly want to do.
# My teacher Mrs. Pratt smiles all day; her shadow screams into a pillow. Dad's "on a diet"; his shadow lives in the
# fridge. The mailman "loves dogs"; his shadow runs from every one. Me? I'm the quiet kid: I never raise my hand, I never
# dance. But my shadow dances all the time: in class, in the lunch line, in the middle of the spelling test. Everybody
# could see what I wanted, except me. So when the school talent show came, my shadow signed me up. On the night, the
# spotlight hits me and I freeze. Two hundred people, not a sound. Then, behind me on the giant curtain, my shadow starts
# to dance: big, wild, ridiculous. Somebody claps; then everybody claps. My foot moves, then my arm, and for the first
# time ever I dance, right along with my shadow. Even Tyler's shadow gets up and dances (Tyler pretends not to notice).
# We didn't win (a girl who juggled rubber chickens won). But now my shadow and I finally want the same thing.
# And Mrs. Pratt's shadow? Still screaming into that pillow.
# Boy narrator (the quiet kid) with voice acting.
# Each entry: (id, text, pause_before_seconds, options)

NARRATOR = {"range": 1.22}

def ch(voice, formant, median, speed=1.0, rng=1.6, gain=1.3, shaky=None):
    fx = {"formant": formant, "median": median, "range": rng}
    if shaky: fx["shaky"] = shaky
    return {"voice": voice, "speed": speed, "fx": fx, "gain": gain}

PRATT = ch("af_sarah", 1.03, 234, 1.04, 1.7, 1.3)
TYLER = ch("am_liam", 1.12, 228, 1.06, 2.0, 1.3)
TYLER_SMUG = ch("am_liam", 1.12, 222, 0.98, 2.2, 1.3)
PRINCIPAL = ch("am_onyx", 0.97, 104, 0.92, 1.5, 1.25)

LINES = [
    ("l01", "In this town, your shadow does whatever you secretly want to do.", 0.15, {"range": 1.3, "pitch": 0.3, "el_text": "[mischievously] In this town, your shadow does whatever you secretly want to do!"}),
    ("l02", "My teacher, Mrs. Pratt, smiles all day long.", 0.5, {"hold": 0.6, "range": 1.3, "pitch": 0.2, "el_text": "[cheerfully] My teacher, Mrs. Pratt, smiles all day long."}),
    ("p1", "Wonderful work, everyone!", 0.2, {**PRATT, "el_text": "[sweetly] Wonderful work, everyone!"}),
    ("l03", "Her shadow screams into a pillow.", 0.35, {"range": 1.25, "el_text": "[whispers] Her shadow screams into a pillow."}),
    ("l04", "My dad says he's on a diet. His shadow lives in the fridge.", 0.6, {"range": 1.3, "pitch": 0.2, "el_text": "[giggles] My dad says he's on a diet. [laughs] His shadow lives in the fridge!"}),
    ("l05", "And the mailman says he loves dogs. His shadow? Not so much.", 0.55, {"range": 1.3, "pitch": 0.2, "el_text": "[playfully] And the mailman says he loves dogs. [deadpan] His shadow? Not so much."}),
    ("l06", "Me? I'm the quiet kid. I never raise my hand. I never dance. Ever.", 0.8, {"range": 1.1, "speed": 0.95, "el_text": "[shyly] Me? I'm the quiet kid. I never raise my hand. I never dance. Ever."}),
    ("l07", "But my shadow does. All. The. Time.", 0.5, {"hold": 0.5, "range": 1.3, "pitch": 0.2, "el_text": "[excited] But my shadow does. All. The. Time!"}),
    ("l08", "In class. In the lunch line. In the middle of the spelling test.", 0.35, {"range": 1.3, "pitch": 0.2, "el_text": "[laughs] In class. In the lunch line. In the middle of the spelling test!"}),
    ("t0", "Dude, your shadow's doing the worm again!", 0.25, {**TYLER, "el_text": "[laughing] Dude, your shadow's doing the worm again!"}),
    ("l09", "Everybody could see what I wanted. Everybody except me.", 0.6, {"range": 1.1, "speed": 0.95, "el_text": "[sighs] Everybody could see what I wanted. Everybody except me."}),
    ("l10", "So when the school talent show came... my shadow signed me up.", 0.7, {"range": 1.25, "el_text": "[surprised] So when the school talent show came... my shadow signed me up!"}),
    ("t1", "You? Dance? This I gotta see.", 0.25, {**TYLER_SMUG, "el_text": "[mocking] You? Dance? This I gotta see."}),
    ("l11", "The night of the show, the spotlight hit me... and I froze.", 0.8, {"range": 1.15, "speed": 0.96, "el_text": "[nervously] The night of the show, the spotlight hit me... and I froze."}),
    ("pr1", "Um... whenever you're ready.", 0.3, {**PRINCIPAL, "el_text": "[awkwardly] Um... whenever you're ready.", "el_role": "mayor"}),
    ("l12", "Two hundred people. Not a sound. My legs wouldn't move.", 0.5, {"range": 1.05, "speed": 0.92, "el_text": "[whispers] Two hundred people. Not a sound. My legs wouldn't move."}),
    ("l13", "But behind me, on the giant curtain... my shadow started to dance.", 0.8, {"range": 1.2, "speed": 0.95, "el_text": "[amazed] But behind me, on the giant curtain... my shadow started to dance!"}),
    ("l14", "Big. Wild. Totally ridiculous.", 0.4, {"range": 1.35, "pitch": 0.2, "el_text": "[laughing] Big. Wild. Totally ridiculous!"}),
    ("l15", "Somebody clapped. Then everybody clapped.", 0.45, {"range": 1.25, "el_text": "[surprised] Somebody clapped. [excited] Then everybody clapped!"}),
    ("l16", "Then my foot moved. Then my arm.", 0.5, {"range": 1.2, "speed": 0.96, "el_text": "[curious] Then my foot moved. Then my arm."}),
    ("l17", "And for the first time ever... I danced. Right along with my shadow.", 0.4, {"range": 1.3, "pitch": 0.2, "el_text": "[proudly] And for the first time ever... I danced. Right along with my shadow!"}),
    ("l18", "Even Tyler's shadow got up and danced. Tyler pretended not to notice.", 0.7, {"range": 1.3, "pitch": 0.2, "el_text": "[giggles] Even Tyler's shadow got up and danced. [mischievously] Tyler pretended not to notice."}),
    ("l19", "We didn't win. A girl who juggled rubber chickens won.", 0.7, {"range": 1.25, "el_text": "[laughs] We didn't win. A girl who juggled rubber chickens won."}),
    ("l20", "But now, my shadow and I finally want the same thing.", 0.6, {"range": 1.1, "speed": 0.93, "el_text": "[warmly] But now, my shadow and I finally want the same thing."}),
    ("l21", "And Mrs. Pratt's shadow? Still screaming into that pillow.", 0.8, {"range": 1.3, "pitch": 0.2, "el_text": "[playfully] And Mrs. Pratt's shadow? [laughing] Still screaming into that pillow."}),
]

WHITE_WORDS = set()
VOICE = "boy"
TAIL_SECONDS = 2.4
EXTRA_WORDS = {}
CAPTION_MERGE = {}
