# Narration script for "Explained #14: Why can't you tickle yourself?".
# Our own original in the short 3D explainer format. One narrator; Max and his big sister Lily (the family from #4 to #13)
# speak in their own voices.
# The science: whenever you move, your brain (the cerebellum, at the back of the brain) predicts what the movement will
# feel like and turns that expected feeling down ("sensory attenuation"), so your own touch feels weaker than someone
# else's. Tickling depends on that surprise: the brain can't predict another person's fingers, so their touch arrives at
# full strength. In experiments at University College London (Blakemore, Wolpert and Frith, 1998-2000), people moved a
# handle on one robot and a second robot stroked their other palm with soft foam. With no delay it felt the least
# ticklish; delays of 100 to 300 milliseconds made it feel more and more ticklish, because the prediction no longer
# matched (at 200 ms, about a fifth of a second, it was clearly more ticklish).
# Each entry: (id, text, pause_before_seconds, options)

N = {"el_role": "explainer"}
LILY = {"voice": "af_bella", "speed": 1.05, "el_role": "kid_girl", "gain": 1.3}
MAX = {"voice": "am_fenrir", "el_role": "kid_boy", "gain": 1.25}

LINES = [
    ("n01", "You can't tickle yourself, because your brain always knows what's coming.", 0.1,
     {**N, "el_text": "[intrigued] You can't tickle yourself... because your brain ALWAYS knows what's coming."}),
    ("n02", "Max said he was the most ticklish kid alive.", 0.35, {**N, "el_text": "Max said he was the most ticklish kid alive."}),
    ("m1", "Watch! I'm super ticklish!", 0.15, {**MAX, "el_text": "[proud, excited] Watch! I'm SUPER ticklish!"}),
    ("m2", "Huh? Nothing.", 1.4, {**MAX, "el_text": "[confused] ...Huh? [disappointed] Nothing."}),
    ("l1", "Let me try.", 0.35, {**LILY, "el_text": "[mischievous] Let me try."}),
    ("m3", "Ha ha ha! Stop! Stop!", 0.3, {**MAX, "el_text": "[laughing hysterically] Ha ha ha ha! STOP! [laughing] Stop!"}),
    ("n03", "So what's going on? Let's look inside his head.", 0.35,
     {**N, "el_text": "[curious] So what's going on? Let's look inside his head."}),
    ("n04", "Every time you move, the back of your brain makes a guess: what will this feel like?", 0.3,
     {**N, "el_text": "Every time you move, the back of your brain makes a guess... what will this feel like?"}),
    ("n05", "Then it turns that feeling way down, so you don't jump at your own fingers.", 0.25,
     {**N, "el_text": "Then it turns that feeling WAY down... so you don't jump at your own fingers."}),
    ("n06", "But it can't guess what someone else's fingers will do.", 0.3,
     {**N, "el_text": "But it can't guess what someone ELSE's fingers will do."}),
    ("n07", "So the feeling comes through at full blast!", 0.1,
     {**N, "el_text": "[building up] So the feeling comes through... [excited] at FULL blast!"}),
    ("n08", "Scientists even built a tickle robot. You move a handle, and the robot tickles your other hand.", 0.45,
     {**N, "el_text": "[amused] Scientists even built a tickle robot. You move a handle... and the robot tickles your other hand."}),
    ("n09", "With no delay, it barely tickled. But add a delay of just a fifth of a second, and it tickled way more.", 0.3,
     {**N, "el_text": "With no delay... it barely tickled. [intrigued] But add a delay of just a fifth of a second... and it tickled WAY more."}),
    ("n10", "Because now, the brain's guess comes too late.", 0.25, {**N, "el_text": "Because now... the brain's guess comes too late."}),
    ("n11", "So Max built his own.", 0.4, {**N, "el_text": "[dry] So Max built his own."}),
    ("m4", "Tickle-Tron, activate!", 0.3, {**MAX, "el_text": "[dramatic, excited] Tickle-Tron... ACTIVATE!"}),
    ("m5", "Ha ha ha! It works! Okay, turn it off! Turn it off!", 1.0,
     {**MAX, "el_text": "[laughing] Ha ha ha! It works! It WORKS! [laughing, panicked] Okay, turn it off! TURN IT OFF!"}),
    ("l2", "Nope.", 0.4, {**LILY, "el_text": "[smug] Nope."}),
]

WHITE_WORDS = set()
VOICE = "boy"
TAIL_SECONDS = 2.4
EXTRA_WORDS = {}
CAPTION_MERGE = {}
