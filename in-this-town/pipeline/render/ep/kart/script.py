# Narration script for "In This Town - The Laundry Basket Kart" (Part 34). A downhill race, comedy, then heartfelt.
# The rule: whoever wins the big hill race becomes mayor for a day.
# Last year Chad won, in a golden kart with rockets, and his first law was: no more recess. So this year I built a
# kart to beat him: Mom's laundry basket, my skateboard, and a pizza box for a spoiler. Chad blasted off; I rolled. But
# the hill is steep and laundry baskets are light: past the bakery, the mailman, a very confused cow. At the last turn
# I caught him. His rockets sputtered and he flipped into the mud. The finish line was right there... and I stopped.
# Chad was stuck, and crying. So I pulled him out, put him in my basket, and we rolled over the line together. A tie:
# two mayors. Chad's first law: recess is back, twice as long. Mine: free ice cream. Next year we build one together.
# Boy narrator with voice acting.
# Each entry: (id, text, pause_before_seconds, options)

NARRATOR = {"range": 1.22}

def ch(voice, formant, median, speed=1.0, rng=1.6, gain=1.3, shaky=None):
    fx = {"formant": formant, "median": median, "range": rng}
    if shaky: fx["shaky"] = shaky
    return {"voice": voice, "speed": speed, "fx": fx, "gain": gain}

CHAD = ch("am_fenrir", 1.14, 228, 1.0, 2.3, 1.3)
CHAD_HAPPY = ch("am_fenrir", 1.14, 240, 1.04, 2.5, 1.3)
ANNOUNCER = ch("am_michael", 0.98, 124, 1.0, 2.6, 1.25)

LINES = [
    ("l01", "In this town, whoever wins the big hill race becomes mayor for a day.", 0.15, {"range": 1.3, "pitch": 0.3, "el_text": "[excited] In this town, whoever wins the big hill race becomes mayor for a day!"}),
    ("l02", "Last year, Chad won. And his first law?", 0.5, {"range": 1.3, "pitch": 0.2, "el_text": "[playfully] Last year, Chad won. [curious] And his first law?"}),
    ("c0", "No more recess. Forever!", 0.2, {**CHAD, "el_text": "[smugly] No more recess. Forever!"}),
    ("l03", "So this year, I was going to beat him. Only problem? I didn't have a kart.", 0.6, {"range": 1.3, "pitch": 0.2, "el_text": "[proudly] So this year, I was going to beat him. [deadpan] Only problem? I didn't have a kart."}),
    ("l04", "So I built one. Mom's laundry basket, my skateboard, and a pizza box for a spoiler.", 0.5, {"range": 1.3, "pitch": 0.2, "el_text": "[giggles] So I built one. Mom's laundry basket, my skateboard, and a pizza box for a spoiler!"}),
    ("l05", "Chad's kart had rockets.", 0.5, {"range": 1.1, "speed": 0.94, "el_text": "[nervously] Chad's kart had rockets."}),
    ("c1", "Nice basket, loser.", 0.25, {**CHAD, "el_text": "[mocking] Nice basket, loser."}),
    ("a0", "Three! Two! One! GO!", 0.45, {"hold": 0.5, **ANNOUNCER, "el_text": "[shouting] Three! Two! One! GO!", "el_role": "mayor"}),
    ("l06", "Chad blasted off. I... rolled.", 0.3, {"range": 1.2, "speed": 0.95, "el_text": "[excited] Chad blasted off. [deadpan] I... rolled."}),
    ("l07", "But the hill is really steep. And laundry baskets are really light.", 0.45, {"range": 1.35, "pitch": 0.3, "el_text": "[mischievously] But the hill is really steep. And laundry baskets are really light."}),
    ("l08", "I flew past the bakery. The mailman. A very confused cow.", 0.4, {"range": 1.4, "pitch": 0.3, "el_text": "[excited] I flew past the bakery. The mailman. [laughs] A very confused cow!"}),
    ("l09", "And at the last turn, I caught up with Chad.", 0.45, {"range": 1.3, "pitch": 0.2, "el_text": "[amazed] And at the last turn, I caught up with Chad!"}),
    ("l10", "Then his rockets sputtered, and his kart flipped right into the mud.", 0.35, {"range": 1.35, "pitch": 0.2, "el_text": "[gasps] Then his rockets sputtered, and his kart flipped right into the mud!"}),
    ("l11", "The finish line was right there. Everyone was screaming.", 0.5, {"range": 1.3, "pitch": 0.2, "el_text": "[excited] The finish line was right there. Everyone was screaming!"}),
    ("l12", "And I stopped.", 0.5, {"range": 1.0, "speed": 0.88, "el_text": "[softly] And I stopped."}),
    ("l13", "Chad was stuck in the mud. And he was crying.", 0.5, {"range": 1.1, "speed": 0.93, "el_text": "[sad] Chad was stuck in the mud. And he was crying."}),
    ("l14", "So I pulled him out, put him in my basket, and we rolled over the line together.", 0.55, {"range": 1.25, "speed": 0.97, "el_text": "[warmly] So I pulled him out, put him in my basket, and we rolled over the line together."}),
    ("a1", "It's a... tie?!", 0.4, {**ANNOUNCER, "el_text": "[surprised] It's a... tie?!", "el_role": "mayor"}),
    ("l15", "So this year, the town got two mayors.", 0.5, {"range": 1.3, "pitch": 0.2, "el_text": "[laughs] So this year, the town got two mayors!"}),
    ("c2", "Recess is back! And it's twice as long!", 0.3, {**CHAD_HAPPY, "el_text": "[excited] Recess is back! And it's twice as long!"}),
    ("l16", "My law? Free ice cream.", 0.45, {"range": 1.3, "pitch": 0.3, "el_text": "[proudly] My law? Free ice cream!"}),
    ("l17", "And next year, we're building a kart together. With two seats.", 0.6, {"range": 1.25, "pitch": 0.2, "el_text": "[cheerfully] And next year, we're building a kart together. With two seats."}),
]

WHITE_WORDS = set()
VOICE = "boy"
TAIL_SECONDS = 2.4
EXTRA_WORDS = {"kart": "K AA R T"}
CAPTION_MERGE = {}
