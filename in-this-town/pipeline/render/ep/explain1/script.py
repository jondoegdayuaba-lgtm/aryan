# Narration script for "Explained #1: Why you should never lick a frozen pole".
# New series (Dec 23): short 3D explainers in the "why you should never..." format the user asked for, as our own
# originals. One calm adult narrator; the two kids speak in their own voices. Every fact here is real: metal pulls heat
# out of a wet tongue fast enough to freeze the spit, which glues the tongue on; warm (not hot) water frees it.
# Each entry: (id, text, pause_before_seconds, options)

N = {"el_role": "explainer"}
FRIEND = {"voice": "am_liam", "el_role": "kid_boy2", "gain": 1.25}
KID = {"voice": "am_fenrir", "el_role": "kid_boy", "gain": 1.25}

LINES = [
    ("n01", "This kid is about to make the worst mistake of his whole winter.", 0.1,
     {**N, "el_text": "[serious, a little amused] This kid is about to make the worst mistake of his whole winter."}),
    ("n02", "His best friend just dared him to lick a frozen metal pole.", 0.35, {**N, "el_text": "His best friend just dared him to lick a frozen metal pole."}),
    ("f1", "I double dare you!", 0.2, {**FRIEND, "el_text": "[teasing] I double dare you!"}),
    ("n03", "So he did.", 0.35, {**N, "el_text": "[deadpan] So he did."}),
    ("n04", "And now, he's stuck.", 0.6, {**N, "el_text": "[deadpan] And now... he's stuck."}),
    ("k1", "Hewp! Hewp me!", 0.2, {**KID, "el_text": "[panicking, mouth stuck open] Hewp! Hewp me!"}),
    ("n05", "Here's what just happened. Your tongue is always wet with spit.", 0.45,
     {**N, "el_text": "[explaining] Here's what just happened. Your tongue is always wet with spit."}),
    ("n06", "And metal is incredibly good at stealing heat.", 0.3, {**N, "el_text": "And metal is incredibly good at stealing heat."}),
    ("n07", "The second his tongue touched the pole, the metal pulled the warmth out so fast that the spit froze solid.", 0.35,
     {**N, "el_text": "The second his tongue touched the pole, the metal pulled the warmth out so fast... that the spit froze solid."}),
    ("n08", "Now that ice is glued to the pole, and to his tongue, at the same time.", 0.35,
     {**N, "el_text": "Now that ice is glued to the pole... and to his tongue... at the same time."}),
    ("n09", "If he yanks it off, he leaves a little bit of tongue behind.", 0.35, {**N, "el_text": "[wincing] If he yanks it off, he leaves a little bit of tongue behind."}),
    ("n10", "So don't pull. Pour warm water over it. Warm, not hot.", 0.45, {**N, "el_text": "[calmly] So don't pull. Pour warm water over it. Warm... not hot."}),
    ("n11", "The ice melts, and the tongue slides right off.", 0.35, {**N, "el_text": "[relieved] The ice melts, and the tongue slides right off."}),
    ("n12", "That's also why a frozen wooden bench won't grab you. Wood is terrible at stealing heat.", 0.5,
     {**N, "el_text": "That's also why a frozen wooden bench won't grab you. Wood is terrible at stealing heat."}),
    ("n13", "So if anyone ever dares you to lick a frozen pole,", 0.55, {**N, "el_text": "So if anyone ever dares you to lick a frozen pole..."}),
    ("n14", "dare them first.", 0.25, {**N, "el_text": "[amused] dare them first."}),
]

WHITE_WORDS = set()
VOICE = "boy"
TAIL_SECONDS = 2.2
EXTRA_WORDS = {"hewp": "HH EH W P"}
CAPTION_MERGE = {}
