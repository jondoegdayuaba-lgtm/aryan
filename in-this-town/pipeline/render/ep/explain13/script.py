# Narration script for "Explained #13: What happens when you crack your knuckles?".
# Our own original in the short 3D explainer format. One narrator; Max and his big sister Lily (the family from #4 to #12)
# speak in their own voices.
# The science: a knuckle is a joint where two finger bones meet. The joint sits inside a capsule filled with synovial fluid,
# which keeps the bone ends slippery. The fluid has gases (mostly carbon dioxide and nitrogen) dissolved in it. When you
# bend or pull the finger, the joint surfaces separate, the pressure inside the capsule drops, and the dissolved gas suddenly
# forms a bubble (cavitation, seen live in an MRI study in 2015): that's the "pop". It takes roughly twenty minutes for the
# gas to dissolve back into the fluid, which is why you can't crack the same knuckle again straight away. Cracking your
# knuckles has not been shown to cause arthritis: one doctor cracked the knuckles of only his left hand, at least twice a day
# for about sixty years, and found no arthritis in either hand. If a joint hurts or swells, tell a grown-up.
# Each entry: (id, text, pause_before_seconds, options)

N = {"el_role": "explainer"}
LILY = {"voice": "af_bella", "speed": 1.05, "el_role": "kid_girl", "gain": 1.3}
MAX = {"voice": "am_fenrir", "el_role": "kid_boy", "gain": 1.25}

LINES = [
    ("n01", "When you crack your knuckles, that pop is a bubble, appearing out of nowhere inside your finger.", 0.1,
     {**N, "el_text": "[intrigued] When you crack your knuckles... that POP is a bubble, appearing out of nowhere, inside your finger."}),
    ("n02", "Max was cracking his knuckles at the table.", 0.35, {**N, "el_text": "Max was cracking his knuckles at the table."}),
    ("m1", "Listen to this!", 0.15, {**MAX, "el_text": "[proud, excited] Listen to this!"}),
    ("l1", "Ew! Stop! Your fingers are gonna fall off!", 1.2, {**LILY, "el_text": "[disgusted] Ewww! STOP! Your fingers are gonna fall off!"}),
    ("n03", "They won't. Let's zoom in.", 0.3, {**N, "el_text": "[calm] They won't. [curious] Let's zoom in."}),
    ("n04", "Your knuckle is where two bones meet, inside a little bag of slippery juice.", 0.35,
     {**N, "el_text": "Your knuckle is where two bones meet... inside a little bag of slippery juice."}),
    ("n05", "And that juice has gas hiding in it, like the fizz in a soda.", 0.3,
     {**N, "el_text": "And that juice has gas hiding in it... like the fizz in a soda."}),
    ("n06", "Bend your finger back, the bones pull apart, the space gets bigger...", 0.3,
     {**N, "el_text": "Bend your finger back... the bones pull apart... the space gets bigger..."}),
    ("n07", "and the gas suddenly turns into a bubble. Pop!", 0.1,
     {**N, "el_text": "[building up] and the gas suddenly turns into a bubble. [excited] POP!"}),
    ("m2", "Again! Huh? Why won't it pop?", 0.5, {**MAX, "el_text": "[eager] Again! [confused] ...Huh? Why won't it pop?"}),
    ("n08", "It takes about twenty minutes for the gas to soak back into the juice.", 0.3,
     {**N, "el_text": "It takes about twenty minutes for the gas to soak back into the juice."}),
    ("n09", "And no, it won't wreck your fingers. One doctor cracked the knuckles on just one hand, every day, for sixty years.", 0.4,
     {**N, "el_text": "And no, it won't wreck your fingers. [impressed] One doctor cracked the knuckles on just ONE hand... every day... for SIXTY years."}),
    ("n10", "Both hands ended up totally fine.", 0.3, {**N, "el_text": "[cheerful] Both hands ended up totally fine."}),
    ("n11", "But if it ever hurts, tell a grown-up.", 0.3, {**N, "el_text": "[gentle] But if it ever hurts, tell a grown-up."}),
    ("n12", "So Max waited. Exactly twenty minutes.", 0.4, {**N, "el_text": "[dry] So Max waited. Exactly... twenty minutes."}),
    ("m3", "Worth it.", 1.0, {**MAX, "el_text": "[satisfied sigh] Worth it."}),
    ("l2", "You waited twenty minutes for that?", 0.3, {**LILY, "el_text": "[unimpressed] You waited TWENTY minutes... for THAT?"}),
]

WHITE_WORDS = set()
VOICE = "boy"
TAIL_SECONDS = 2.2
EXTRA_WORDS = {}
CAPTION_MERGE = {}
