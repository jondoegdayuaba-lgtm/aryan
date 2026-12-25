# Narration script for "Pepper's 30-Day Glow-Up: Day 2" (our own daily vote series).
# The vote on Day 1 was BATH (4 votes) over SIT (1), real comments, one per person per platform.
# Pepper's first bath ever: zoomies round the kitchen, under the table again, stiff as a plank over the tub, the water
# goes everywhere (mostly on Max), until Lily remembers what Pepper keeps in her bed: a yellow rubber duck (it sits in
# her bed from the first shot). One squeak and she jumps in by herself. Scrub, scrub; for the first time, she's clean
# (a fluffy cloud), SHOW-READY 0% -> 10%, then she shakes on Max again. 29 days left. The vote: SIT or HAIRCUT.
# Each entry: (id, text, pause_before_seconds, options)

N = {"el_role": "explainer"}
LILY = {"voice": "af_bella", "speed": 1.05, "el_role": "kid_girl", "gain": 1.3}
MAX = {"voice": "am_fenrir", "el_role": "kid_boy", "gain": 1.25}

LINES = [
    ("n01", "You voted. Bath.", 0.15, {**N, "el_text": "[excited] You voted... BATH!"}),
    ("n02", "Pepper's first bath. Ever.", 0.35, {**N, "el_text": "Pepper's first bath. [dramatic pause] Ever."}),
    ("m1", "How hard can it be?", 0.3, {**MAX, "el_text": "[confident] Pfft. How hard can it be?"}),
    ("n03", "Step one: get Pepper to the bathroom.", 0.5, {**N, "el_text": "Step one: get Pepper to the bathroom."}),
    ("l1", "She's under the table. Again.", 1.6, {**LILY, "el_text": "[deadpan] She's under the table. Again."}),
    ("n04", "Step two: get Pepper into the tub.", 0.5, {**N, "el_text": "Step two: get Pepper into the tub."}),
    ("m2", "Pepper, it's just water!", 0.9, {**MAX, "el_text": "[straining, desperate] Pepper! It's just WATER!"}),
    ("n05", "Step three: the water.", 0.4, {**N, "el_text": "Step three... [uh-oh] the water."}),
    ("l2", "Who's getting the bath here?", 1.3, {**LILY, "el_text": "[giggling] Who's getting the bath here?"}),
    ("n06", "Then Lily remembered what Pepper keeps in her bed.", 0.5,
     {**N, "el_text": "Then Lily remembered... what Pepper keeps in her bed."}),
    ("n07", "One squeak, and Pepper jumped right in.", 0.9, {**N, "el_text": "[delighted] One squeak... and Pepper jumped right in!"}),
    ("n08", "Bubbles. Shampoo. Scrub, scrub, scrub!", 0.3, {**N, "el_text": "Bubbles. Shampoo. [fast, playful] Scrub, scrub, scrub!"}),
    ("n09", "And for the first time ever, Pepper was clean.", 0.6,
     {**N, "el_text": "And for the first time EVER... [warm, amazed] Pepper was clean."}),
    ("m3", "She looks like a cloud!", 0.4, {**MAX, "el_text": "[amazed, happy] Whoa. She looks like a CLOUD!"}),
    ("n10", "Ten percent. Twenty nine days to go.", 1.3, {**N, "el_text": "[proud] Ten percent! Twenty-nine days to go."}),
    ("n11", "Day three: does Pepper learn to sit, or get her first haircut?", 0.4,
     {**N, "el_text": "Day three: does Pepper learn to SIT... or get her first HAIRCUT?"}),
    ("n12", "Comment one word. Most votes wins.", 0.3, {**N, "el_text": "[excited] Comment ONE word. Most votes wins!"}),
]

WHITE_WORDS = set()
VOICE = "boy"
TAIL_SECONDS = 3.0
EXTRA_WORDS = {}
CAPTION_MERGE = {}
