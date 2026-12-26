# Narration script for "Pepper's 30-Day Glow-Up: Day 3" (our own daily vote series).
# The vote on Day 2 was HAIRCUT (2 votes) over SIT (0), real comments, one per person per platform.
# Since the bath, Pepper is a giant fluffy cloud: so fluffy she can't see (she bonks into a chair and wags at it). The loop
# clue, in plain sight from the first shot: she's asleep on top of the humming washing machine. Dad (the grown-up does the
# clipping; the kids help) brings the dog clippers: one BZZZ and she does zoomies, then hides under the table (again).
# One snip: a clump of fluff lands on Max's head like a wig. Then Lily hears it: the clippers hum just like the washing
# machine. Her blanket goes on the running machine, she falls asleep, and Dad trims her gently while she snores. She wakes
# up neat and tidy and can finally see: SHOW-READY 10% -> 20%, 28 days left. Max, still in the wig: "I look like you!"
# The vote for Day 4: SIT (it has lost twice) or TEETH (her first tooth-brushing).
# Each entry: (id, text, pause_before_seconds, options)

# every line on eleven_v3's most expressive setting (stability 0.0, "creative"); the spoken words match the captions
EXPR = {"el": {"stability": 0.0, "style": 0.6}}
N = {"el_role": "explainer", **EXPR}
LILY = {"voice": "af_bella", "speed": 1.05, "el_role": "kid_girl", "gain": 1.3, **EXPR}
MAX = {"voice": "am_fenrir", "el_role": "kid_boy", "gain": 1.25, **EXPR}
DAD = {"voice": "am_michael", "el_role": "dad", "gain": 1.15, **EXPR}

LINES = [
    ("n01", "You voted. Haircut.", 0.15, {**N, "el_text": "[shouting, super excited] You voted... HAIRCUT!"}),
    ("n02", "Since the bath, Pepper's a giant fluffy cloud. She can't see a thing!", 0.35,
     {**N, "el_text": "[amused] Since the bath, Pepper's a GIANT fluffy cloud. She can't see a THING!"}),
    ("m1", "Pepper, that's a chair!", 0.3, {**MAX, "el_text": "[laughing] Pepper! That's a CHAIR!"}),
    ("n03", "So Dad got out the dog clippers.", 0.5, {**N, "el_text": "[playful] So Dad got out... the dog clippers."}),
    ("d1", "Don't worry, girl. It's just a little buzz.", 0.3, {**DAD, "el_text": "[gentle] Don't worry, girl. It's just a little buzz."}),
    ("n04", "One buzz, and Pepper was gone!", 0.3, {**N, "hold": 0.8, "el_text": "[fast, excited] One BUZZ... and Pepper was GONE!"}),
    ("l1", "She's under the table. Again.", 1.4, {**LILY, "el_text": "[sighs, unimpressed] She's under the table. [flatly] Again."}),
    ("n05", "One swipe, and the fluff went flying!", 0.5, {**N, "el_text": "[playful] One SWIPE... and the fluff went FLYING!"}),
    ("m2", "Why is my head warm?", 0.5, {**MAX, "hold": 0.45, "el_text": "[confused] Why is my head... warm?"}),
    ("n06", "Then Lily heard it.", 1.2, {**N, "el_text": "[whispers, mysterious] Then Lily heard it."}),
    ("l2", "Dad! The clippers hum just like the washing machine!", 0.4,
     {**LILY, "el_text": "[gasps] Dad! The clippers hum just like the washing machine!"}),
    ("n07", "On went her blanket, on went the machine, and Pepper fell fast asleep.", 0.8,
     {**N, "hold": 0.5, "el_text": "[playful] On went her blanket... on went the machine... and Pepper fell fast asleep."}),
    ("n08", "Trim, trim, trim. She just snored.", 0.4, {**N, "el_text": "[whispers] Trim... trim... trim. She just snored."}),
    ("n09", "And when she woke up, Pepper could finally see!", 0.6,
     {**N, "el_text": "[amazed] And when she woke up... Pepper could finally SEE!"}),
    ("m3", "Look, Pepper! I look like you!", 0.4, {**MAX, "el_text": "[proud] Look, Pepper! I look like YOU!"}),
    ("n10", "Twenty percent. Twenty eight days to go.", 1.0, {**N, "el_text": "[cheering] Twenty percent! [determined] Twenty eight days to go!"}),
    ("n11", "Day four, will sit finally win, or does Pepper brush her teeth?", 0.4,
     {**N, "el_text": "[dramatic] Day four: will SIT finally win? [teasing] Or does Pepper brush her TEETH?"}),
    ("n12", "Comment one word. Most votes wins.", 0.3, {**N, "el_text": "[excited] Comment ONE word! Most votes WINS!"}),
]

WHITE_WORDS = set()
VOICE = "boy"
TAIL_SECONDS = 3.0
EXTRA_WORDS = {}
CAPTION_MERGE = {}
