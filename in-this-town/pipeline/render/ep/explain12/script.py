# Narration script for "Explained #12: Why do cats always land on their feet?".
# Our own original in the short 3D explainer format. One narrator; Max and his big sister Lily (the family from #4 to #11)
# speak in their own voices. Ginger the cat (from #11) and Pepper the dog are back.
# The science: cats have a "righting reflex". The balance organ in the inner ear (the vestibular system: fluid-filled loops)
# tells the cat which way is up within a split second of falling. The head turns first; then the cat rotates the front half
# of its body (front legs tucked in, back legs out), then the back half follows (front legs out, back legs tucked) — it can
# do this because its backbone is very flexible and it has no fixed collarbone. It then stretches its legs towards the
# ground and arches its back, and on landing the legs bend to absorb the impact. Kittens start doing this at about three to
# four weeks and have it down by about seven weeks. The twist needs a little time (a little height), and cats can still get
# hurt, so nobody should ever drop a cat to test it. People can't do it.
# Each entry: (id, text, pause_before_seconds, options)

N = {"el_role": "explainer"}
LILY = {"voice": "af_bella", "speed": 1.05, "el_role": "kid_girl", "gain": 1.3}
MAX = {"voice": "am_fenrir", "el_role": "kid_boy", "gain": 1.25}

LINES = [
    ("n01", "A cat can fall upside down, and still land on its feet.", 0.1,
     {**N, "el_text": "[amazed] A cat can fall UPSIDE DOWN... and still land on its feet."}),
    ("n02", "Ginger was napping on top of the fridge.", 0.35, {**N, "el_text": "[softly] Ginger was napping on top of the fridge."}),
    ("n03", "Until Pepper barked.", 0.2, {**N, "el_text": "[dramatic] Until Pepper barked."}),
    ("n04", "She rolled right off. Upside down!", 0.5, {**N, "el_text": "[gasps] She rolled right off. Upside DOWN!"}),
    ("l1", "Ginger, no!", 0.15, {**LILY, "el_text": "[panicked] Ginger, NO!"}),
    ("n05", "Let's slow it down.", 0.3, {**N, "el_text": "[curious] Let's slow it down."}),
    ("n06", "First, a tiny balance sensor deep inside her ear tells her which way is down.", 0.3,
     {**N, "el_text": "First, a tiny balance sensor deep inside her ear tells her which way is down."}),
    ("n07", "In a split second, her head spins round to face the floor.", 0.3,
     {**N, "el_text": "In a split second... her head spins round to face the floor."}),
    ("n08", "Then she twists her front half, and her back half follows.", 0.3,
     {**N, "el_text": "Then she twists her front half... [excited] and her back half follows!"}),
    ("n09", "She can do that because her backbone is super bendy.", 0.3,
     {**N, "el_text": "She can do that because her backbone is SUPER bendy."}),
    ("n10", "Then she stretches her legs out, and arches her back.", 0.3,
     {**N, "el_text": "Then she stretches her legs out... and arches her back."}),
    ("n11", "And when she lands, her legs bend like springs to soften the bump.", 0.3,
     {**N, "el_text": "And when she lands, her legs bend like springs... to soften the bump."}),
    ("n12", "Kittens learn this trick when they're only a few weeks old.", 0.4,
     {**N, "el_text": "[impressed] Kittens learn this trick when they're only a few weeks old."}),
    ("n13", "But it still takes time to twist. So never, ever drop a cat to test it.", 0.35,
     {**N, "el_text": "But it still takes time to twist. [serious] So never, EVER drop a cat to test it."}),
    ("m1", "So if I twist like a cat...", 0.45, {**MAX, "el_text": "[excited, scheming] Sooo... if I twist like a cat..."}),
    ("n14", "Max. No.", 0.2, {**N, "el_text": "[dry] Max. No."}),
    ("l2", "He landed on his face!", 1.3, {**LILY, "el_text": "[laughing] He landed on his FACE!"}),
    ("n15", "Turns out the cat twist only works if you're a cat.", 0.3,
     {**N, "el_text": "[amused] Turns out the cat twist only works... if you're a cat."}),
    ("m2", "I'm okay!", 0.3, {**MAX, "el_text": "[muffled, cheerful] I'm okay!"}),
]

WHITE_WORDS = set()
VOICE = "boy"
TAIL_SECONDS = 2.2
EXTRA_WORDS = {}
CAPTION_MERGE = {}
