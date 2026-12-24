# Narration script for "Pepper's 30-Day Glow-Up: Day 1" (our own daily vote series; each day ends with a
# "comment one word" vote, and the most-voted word is what happens the next day).
# Pepper, the family dog (Max and Lily's, from Explained), is a mess: mud, burrs, a leaf, half a sandwich, a sock in her
# mouth, and she has never once sat on command. In 30 days she's entering the Town Dog Show, where Duchess, the
# champion, has won five years in a row. Day 1 sets it all up: 30 days left, 0% show-ready. The vote: BATH or SIT.
# Each entry: (id, text, pause_before_seconds, options)

N = {"el_role": "explainer"}
LILY = {"voice": "af_bella", "speed": 1.05, "el_role": "kid_girl", "gain": 1.3}
MAX = {"voice": "am_fenrir", "el_role": "kid_boy", "gain": 1.25}

LINES = [
    ("n01", "This is Pepper. In thirty days, she's entering the Town Dog Show.", 0.1,
     {**N, "el_text": "[upbeat] This is Pepper. In thirty days... she's entering the Town Dog Show."}),
    ("n02", "Right now, she's at zero percent.", 0.3, {**N, "el_text": "[dry] Right now... she's at zero percent."}),
    ("m1", "Zero? She's perfect!", 0.3, {**MAX, "el_text": "[offended, excited] Zero?! She's PERFECT!"}),
    ("n03", "Let's look at the damage.", 1.3, {**N, "el_text": "[amused] Let's look at the damage."}),
    ("n04", "Problem one: the fur. Two burrs, one leaf, and half a sandwich.", 0.3,
     {**N, "el_text": "Problem one: the fur. Two burrs... one leaf... [comedic] and half a sandwich."}),
    ("n05", "Problem two: she does not sit.", 0.4, {**N, "el_text": "Problem two: she does NOT sit."}),
    ("m2", "Pepper, sit!", 0.2, {**MAX, "el_text": "[firm, hopeful] Pepper... SIT!"}),
    ("l1", "That's the opposite of sitting.", 1.1, {**LILY, "el_text": "[deadpan] That's the opposite of sitting."}),
    ("n06", "Problem three: the sock collection.", 0.4, {**N, "el_text": "Problem three: the sock collection."}),
    ("l2", "That's where my socks went?!", 0.5, {**LILY, "el_text": "[shocked, outraged] THAT'S where my socks went?!"}),
    ("n07", "And then there's Duchess.", 0.5, {**N, "el_text": "[dramatic] And then... there's Duchess."}),
    ("n08", "Five years. Five trophies. She has never lost.", 0.3,
     {**N, "el_text": "Five years. Five trophies. [serious] She has never lost."}),
    ("m3", "Okay. We have work to do.", 0.6, {**MAX, "el_text": "[determined] Okay. We have work to do."}),
    ("n09", "Thirty days. Zero percent. So here's where you come in.", 0.4,
     {**N, "el_text": "Thirty days. Zero percent. [excited] So here's where YOU come in."}),
    ("n10", "Day two starts tomorrow. Does Pepper get her first bath, or learn to sit?", 0.3,
     {**N, "el_text": "Day two starts tomorrow. Does Pepper get her first BATH... or learn to SIT?"}),
    ("n11", "Comment one word. Most votes wins.", 0.3, {**N, "el_text": "[excited] Comment ONE word. Most votes wins!"}),
]

WHITE_WORDS = set()
VOICE = "boy"
TAIL_SECONDS = 3.0
EXTRA_WORDS = {}
CAPTION_MERGE = {}
