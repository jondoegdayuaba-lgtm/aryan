# Narration script for "Explained #17: Why do you see stars when you stand up too fast?".
# Our own original in the short 3D explainer format. One narrator; Max and his big sister Lily (the family from #4 to #16)
# speak in their own voices.
# The science: when you stand up, gravity pulls blood down into your legs and belly (roughly half a litre pools there),
# so for a moment less comes back to the heart and the blood pressure drops. The brain briefly gets less blood, and vision
# is often the first thing to go: things go grey or sparkly ("seeing stars", a "head rush"). Pressure sensors in the neck
# (the carotid baroreceptors) notice the drop and set off a reflex: the heart beats faster and the blood vessels squeeze,
# and within a few seconds the brain's blood supply is back. (Standing up slowly gives the reflex time to catch up.)
# Each entry: (id, text, pause_before_seconds, options)

N = {"el_role": "explainer"}
LILY = {"voice": "af_bella", "speed": 1.05, "el_role": "kid_girl", "gain": 1.3}
MAX = {"voice": "am_fenrir", "el_role": "kid_boy", "gain": 1.25}

LINES = [
    ("n01", "Stand up too fast, and you see stars. That's not magic. That's your blood falling down.", 0.1,
     {**N, "el_text": "[intrigued] Stand up too fast... and you see stars. That's not magic. [dramatic] That's your blood... falling DOWN."}),
    ("n02", "Max had been gaming for three hours.", 0.35, {**N, "el_text": "[dry] Max had been gaming for three hours."}),
    ("l1", "Max! Pizza's here!", 0.25, {**LILY, "el_text": "[shouting from far, excited] Max! PIZZA'S here!"}),
    ("m1", "Pizza!", 0.15, {**MAX, "el_text": "[excited, shouting] PIZZA!"}),
    ("n03", "Big mistake.", 0.5, {**N, "el_text": "[dry] Big mistake."}),
    ("m2", "Whoa. Why is everything sparkly?", 0.3, {**MAX, "el_text": "[dizzy, confused, slow] Whoa... why is everything... sparkly?"}),
    ("n04", "Here's why. Your blood is heavy, and gravity pulls it down.", 0.4,
     {**N, "el_text": "[curious] Here's why. Your blood is heavy... and gravity pulls it DOWN."}),
    ("n05", "Stand up fast, and about half a litre drops into your legs. Like ketchup in a bottle.", 0.3,
     {**N, "el_text": "Stand up fast, and about half a litre drops into your legs. [playful] Like ketchup in a bottle."}),
    ("n06", "So for a second, your brain gets less blood. And the first thing to glitch is your eyes.", 0.3,
     {**N, "el_text": "So for a second... your brain gets less blood. And the first thing to glitch... is your EYES."}),
    ("n07", "But your neck has tiny pressure sensors. They spot the drop, and yell at your heart.", 0.35,
     {**N, "el_text": "But your neck has tiny pressure sensors. They spot the drop... [comedic] and YELL at your heart."}),
    ("n08", "Your heart beats faster, your blood vessels squeeze, and in a few seconds, the blood is back. Stars gone.", 0.3,
     {**N, "el_text": "Your heart beats faster, your blood vessels squeeze... and in a few seconds, the blood is back. [satisfied] Stars gone."}),
    ("n09", "So next time, stand up slowly.", 0.4, {**N, "el_text": "So next time... stand up slowly."}),
    ("m3", "Got it.", 0.3, {**MAX, "el_text": "[determined, slow] Got it."}),
    ("n10", "By the time he got there, Pepper had eaten the pizza.", 1.0,
     {**N, "el_text": "[dry, amused] By the time he got there... Pepper had eaten the pizza."}),
]

WHITE_WORDS = set()
VOICE = "boy"
TAIL_SECONDS = 2.4
EXTRA_WORDS = {}
CAPTION_MERGE = {}
