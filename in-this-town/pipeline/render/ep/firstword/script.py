# Narration script for "In This Town - Poppy's First Word" (Part 30).
# The rule: the first word you ever say becomes your superpower.
# Dad's was "car" (he can lift one), Mom's was "hot" (pizza out of the oven, bare hands), Grandpa's was "loud" (no
# alarm clock needed), and the kid next door's was "burp". My baby sister Poppy is eleven months old and hasn't said
# a word, so everybody's trying to get her to say a good one: strong! fly! MONEY! I just want her to say my name.
# She blows a raspberry. Then at the park the ice cream truck's brakes break and it rolls toward the playground.
# Dad jumps; Dad misses. Poppy points: "NO!" Everything stops: the truck, the birds, Dad in mid-air. Everything
# except me, because Poppy is holding my finger. So I move the little kids, put a rock under the wheel, and give Dad
# a pillow. Poppy giggles; everything starts again. Her first word was "no": she can stop anything. Great for ice
# cream trucks, terrible for bath time. Last night she said her second word: "Sam." Not a superpower. My favorite.
# Boy narrator (Sam, the big brother) with voice acting.
# Each entry: (id, text, pause_before_seconds, options)

NARRATOR = {"range": 1.22}

def ch(voice, formant, median, speed=1.0, rng=1.6, gain=1.3, shaky=None):
    fx = {"formant": formant, "median": median, "range": rng}
    if shaky: fx["shaky"] = shaky
    return {"voice": voice, "speed": speed, "fx": fx, "gain": gain}

DAD = ch("am_michael", 0.98, 118, 1.02, 2.0, 1.25)
DAD_HERO = ch("am_michael", 0.98, 126, 1.08, 2.3, 1.25)
MOM = ch("af_sarah", 1.02, 218, 1.02, 1.8, 1.3)
GRANDPA = ch("am_onyx", 0.94, 104, 0.95, 2.2, 1.2, 3.0)
GRANDPA_LOUD = ch("am_onyx", 0.95, 118, 0.95, 2.6, 1.15)
POPPY = ch("af_sky", 1.34, 430, 0.9, 1.8, 1.5)
POPPY_SOFT = ch("af_sky", 1.32, 410, 0.78, 1.5, 1.6)

LINES = [
    ("l01", "In this town, the first word you ever say becomes your superpower.", 0.15, {"range": 1.3, "pitch": 0.3, "el_text": "[cheerfully] In this town, the first word you ever say becomes your superpower!"}),
    ("l02", "My dad's first word was car. So now he can lift one.", 0.45, {"range": 1.3, "pitch": 0.2, "el_text": "[excited] My dad's first word was car. [proudly] So now he can lift one!"}),
    ("l03", "Mom's first word was hot. She takes pizza out of the oven with her bare hands.", 0.45, {"range": 1.25, "el_text": "[playfully] Mom's first word was hot. [amazed] She takes pizza out of the oven with her bare hands!"}),
    ("l04", "Grandpa's first word was loud.", 0.45, {"range": 1.25, "el_text": "[mischievously] Grandpa's first word was loud."}),
    ("gp1", "GOOD MORNING!", 0.25, {**GRANDPA_LOUD, "el_text": "[shouting] GOOD MORNING!", "el_role": "old_man"}),
    ("l05", "That's why we don't need an alarm clock.", 0.35, {"range": 1.25, "pitch": 0.2, "el_text": "[laughs] That's why we don't need an alarm clock."}),
    ("l06", "And the kid next door? His first word was burp.", 0.45, {"range": 1.3, "pitch": 0.2, "el_text": "[laughing] And the kid next door? His first word was burp."}),
    ("l07", "My baby sister Poppy is eleven months old, and she hasn't said a single word.", 0.9, {"range": 1.2, "el_text": "[cheerfully] My baby sister Poppy is eleven months old, and she hasn't said a single word."}),
    ("l08", "So everybody's trying to get her to say a good one.", 0.4, {"range": 1.25, "el_text": "[playfully] So everybody's trying to get her to say a good one."}),
    ("d1", "Say strong, Poppy! Strong!", 0.25, {**DAD, "el_text": "[excited] Say strong, Poppy! Strong!", "el_role": "dad"}),
    ("m1", "Say fly! You could fly!", 0.2, {**MOM, "el_text": "[cheerfully] Say fly! You could fly!"}),
    ("g1", "Say MONEY!", 0.2, {**GRANDPA, "el_text": "[mischievously] Say MONEY!"}),
    ("l09", "I just wanted her to say my name.", 0.4, {"range": 1.15, "speed": 0.95, "el_text": "[hopefully] I just wanted her to say my name."}),
    ("l10", "But Poppy just looked at everybody... and blew a raspberry.", 0.4, {"range": 1.3, "pitch": 0.2, "el_text": "[giggles] But Poppy just looked at everybody... and blew a raspberry!"}),
    ("l11", "Then, at the park on Sunday, the ice cream truck's brakes broke.", 0.9, {"range": 1.25, "el_text": "[gasps] Then, at the park on Sunday, the ice cream truck's brakes broke!"}),
    ("l12", "It rolled down the hill, right toward the playground.", 0.35, {"range": 1.3, "speed": 1.04, "el_text": "[nervously] It rolled down the hill, right toward the playground!"}),
    ("d2", "I got it!", 0.2, {**DAD_HERO, "el_text": "[heroically] I got it!", "el_role": "dad"}),
    ("l13", "Dad jumped. Dad missed.", 0.35, {"range": 1.25, "pitch": 0.2, "el_text": "[excited] Dad jumped. [deadpan] Dad missed."}),
    ("l14", "And then Poppy pointed at the truck, and said her very first word.", 0.4, {"range": 1.2, "speed": 0.96, "el_text": "[whispers] And then Poppy pointed at the truck, and said her very first word."}),
    ("r1", "NO!", 0.35, {**POPPY, "el_text": "[shouting] NO!"}),
    ("l15", "Everything stopped. The truck. The birds. Even Dad, in the middle of the air.", 0.6, {"range": 1.2, "speed": 0.95, "el_text": "[amazed] Everything stopped. The truck. The birds. [giggles] Even Dad, in the middle of the air."}),
    ("l16", "Everything except me. Because Poppy was holding my finger.", 0.45, {"range": 1.15, "speed": 0.95, "el_text": "[surprised] Everything except me. [proudly] Because Poppy was holding my finger."}),
    ("l17", "So I moved the little kids out of the way, put a rock under the wheel, and gave Dad a pillow.", 0.45, {"range": 1.3, "pitch": 0.2, "el_text": "[excited] So I moved the little kids out of the way, put a rock under the wheel, and gave Dad a pillow!"}),
    ("l18", "Then Poppy giggled, and everything started again.", 0.45, {"range": 1.25, "el_text": "[cheerfully] Then Poppy giggled, and everything started again."}),
    ("l19", "Her first word was no. She can stop anything.", 0.6, {"hold": 1.0, "range": 1.25, "el_text": "[proudly] Her first word was no. She can stop anything!"}),
    ("l20", "Which is great for runaway ice cream trucks. And terrible for bath time.", 0.4, {"range": 1.3, "pitch": 0.3, "el_text": "[laughs] Which is great for runaway ice cream trucks. [deadpan] And terrible for bath time."}),
    ("r1b", "No.", 0.3, {**POPPY, "el_text": "[stubbornly] No."}),
    ("l21", "But last night, she said her second word.", 0.7, {"range": 1.1, "speed": 0.94, "el_text": "[whispers] But last night, she said her second word."}),
    ("r2", "Sam.", 0.55, {**POPPY_SOFT, "el_text": "[sweetly] Sam."}),
    ("l22", "It's not a superpower. But it's my favorite one.", 0.7, {"range": 1.1, "speed": 0.93, "el_text": "[warmly] It's not a superpower. But it's my favorite one!"}),
]

WHITE_WORDS = set()
VOICE = "boy"
TAIL_SECONDS = 2.4
EXTRA_WORDS = {}
CAPTION_MERGE = {}
