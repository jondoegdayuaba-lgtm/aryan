# Narration script for "In This Town - The Land of Lost Socks" (Part 37). Adventure / comedy.
# The rule: in this town, every sock that goes missing ends up in the same place. Nobody knows where.
# The night before the big game my lucky sock disappeared, so I threw the other one in the dryer and climbed in after
# it. I landed on a mountain of socks: millions of them, every one alone. A grand old argyle sock welcomed me
# ("Population: one of each!"). The sock in my hand wiggled, jumped out and ran; I chased it across a river of lint and
# up the great laundry pile, and there was my lucky sock. They found each other, hugged and spun. "A pair is a pair,
# kid." Then the dryer buzzer went off: the door was closing. I could have grabbed them. I didn't. I played the big game
# in my dad's socks (one brown, one with a cat on it) and we won anyway. Two weeks later the dryer beeped: inside was a
# tiny striped sock. My lucky socks had a baby.
# Boy narrator with voice acting.
# Each entry: (id, text, pause_before_seconds, options)

NARRATOR = {"range": 1.22}

def ch(voice, formant, median, speed=1.0, rng=1.6, gain=1.3, shaky=None):
    fx = {"formant": formant, "median": median, "range": rng}
    if shaky: fx["shaky"] = shaky
    return {"voice": voice, "speed": speed, "fx": fx, "gain": gain}

# Sir Argyle: a grand old argyle sock, theatrical, a bit posh
ARGYLE = ch("bm_fable", 1.06, 150, 0.98, 2.4, 1.25)
ARGYLE_SOFT = ch("bm_fable", 1.06, 140, 0.9, 1.8, 1.3)
ARGYLE_LOUD = ch("bm_fable", 1.06, 172, 1.05, 2.8, 1.2)

LINES = [
    ("l01", "In this town, every sock that goes missing ends up in the same place.", 0.15, {"range": 1.3, "pitch": 0.3, "el_text": "[cheerfully] In this town, every sock that goes missing ends up in the same place."}),
    ("l02", "Nobody knows where.", 0.45, {"range": 1.0, "speed": 0.9, "el_text": "[whispers] Nobody knows where."}),
    ("l03", "The night before the big game, my lucky sock disappeared.", 0.55, {"range": 1.25, "pitch": 0.2, "el_text": "[gasps] The night before the big game, my lucky sock disappeared!"}),
    ("m0", "No, no, no! Not the lucky sock!", 0.3, {"range": 1.5, "pitch": 0.6, "speed": 1.06, "el_text": "[panicking] No, no, no! Not the lucky sock!"}),
    ("l04", "So I threw the other one in the dryer, and climbed in after it.", 0.4, {"range": 1.3, "pitch": 0.3, "el_text": "[mischievously] So I threw the other one in the dryer, and climbed in after it."}),
    ("l05", "I landed on a mountain of socks.", 0.8, {"hold": 1.0, "range": 1.35, "pitch": 0.3, "el_text": "[amazed] I landed on a mountain of socks!"}),
    ("l06", "Millions of them. And every single one was alone.", 0.4, {"range": 1.1, "speed": 0.95, "el_text": "[excited] Millions of them. [softly] And every single one was alone."}),
    ("a0", "Welcome to the Land of Lost Socks! Population: one of each!", 0.35, {**ARGYLE, "el_text": "[cheerfully] Welcome to the Land of Lost Socks! Population: one of each!"}),
    ("l07", "Then the sock in my hand started to wiggle.", 0.45, {"range": 1.25, "pitch": 0.2, "el_text": "[surprised] Then the sock in my hand started to wiggle!"}),
    ("l08", "It jumped out and ran.", 0.25, {"range": 1.35, "pitch": 0.3, "el_text": "[excited] It jumped out and ran!"}),
    ("l09", "I chased it across a river of lint, and up the great laundry pile.", 0.3, {"range": 1.35, "pitch": 0.3, "el_text": "[laughing] I chased it across a river of lint, and up the great laundry pile!"}),
    ("l10", "And there it was. My lucky sock.", 0.5, {"range": 1.15, "speed": 0.95, "el_text": "[gasps] And there it was. My lucky sock."}),
    ("l11", "They found each other. They hugged. They spun around.", 0.4, {"range": 1.25, "pitch": 0.2, "el_text": "[giggles] They found each other. They hugged. They spun around!"}),
    ("a1", "A pair is a pair, kid. Nothing's stronger.", 0.4, {**ARGYLE_SOFT, "el_text": "[warmly] A pair is a pair, kid. Nothing's stronger."}),
    ("l12", "Then the dryer buzzer went off.", 0.5, {"range": 1.3, "pitch": 0.3, "el_text": "[nervously] Then the dryer buzzer went off!"}),
    ("a2", "The door's closing! Go, go, go!", 0.25, {**ARGYLE_LOUD, "el_text": "[shouting] The door's closing! Go, go, go!"}),
    ("l13", "I could've grabbed them.", 0.5, {"range": 1.0, "speed": 0.92, "el_text": "[softly] I could've grabbed them."}),
    ("l14", "But I didn't.", 0.4, {"range": 1.0, "speed": 0.88, "el_text": "[proudly] But I didn't."}),
    ("l15", "I played the big game in my dad's socks. One brown, one with a cat on it.", 0.7, {"hold": 1.6, "range": 1.3, "pitch": 0.2, "el_text": "[laughs] I played the big game in my dad's socks. One brown, one with a cat on it!"}),
    ("l16", "We won anyway.", 0.35, {"hold": 1.2, "range": 1.4, "pitch": 0.4, "el_text": "[excited] We won anyway!"}),
    ("l17", "Two weeks later, the dryer beeped.", 0.7, {"range": 1.1, "speed": 0.95, "el_text": "[curious] Two weeks later, the dryer beeped."}),
    ("l18", "Inside was a tiny striped sock.", 0.45, {"range": 1.1, "speed": 0.92, "el_text": "[whispers] Inside was a tiny striped sock."}),
    ("l19", "My lucky socks had a baby.", 0.5, {"range": 1.35, "pitch": 0.3, "el_text": "[laughing] My lucky socks had a baby!"}),
]

WHITE_WORDS = set()
VOICE = "boy"
TAIL_SECONDS = 2.6
EXTRA_WORDS = {"argyle": "AA R G AY L"}
CAPTION_MERGE = {}
