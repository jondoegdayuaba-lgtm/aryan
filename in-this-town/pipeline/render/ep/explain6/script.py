# Narration script for "Explained #6: Why does your foot fall asleep?".
# Our own original in the short 3D explainer format. One calm adult narrator; Max, his big sister Lily and their dad
# (the family from #4 and #5) speak in their own voices.
# The science is real: nerves carry signals between the foot and the brain, and they need a steady blood supply.
# Sitting on a leg presses on a nerve and on the small blood vessels that feed it, so the nerve stops sending signals
# properly and the foot goes numb. When the pressure comes off, the nerve starts firing again, all at once and out of
# order, which the brain feels as "pins and needles" (paresthesia). It's harmless and passes within a minute or two;
# moving and wiggling the toes helps it pass.
# Each entry: (id, text, pause_before_seconds, options)

N = {"el_role": "explainer"}
DAD = {"voice": "am_michael", "el_role": "dad", "gain": 1.15}
LILY = {"voice": "af_bella", "speed": 1.05, "el_role": "kid_girl", "gain": 1.3}
MAX = {"voice": "am_fenrir", "el_role": "kid_boy", "gain": 1.25}

LINES = [
    ("n01", "This kid has been playing video games for two hours.", 0.1, {**N, "el_text": "[amused] This kid has been playing video games... for two hours."}),
    ("n02", "Sitting on his foot.", 0.25, {**N, "el_text": "Sitting on his foot."}),
    ("d1", "Max! Dinner!", 0.3, {**DAD, "el_text": "[calling from the kitchen] Max! Dinner!"}),
    ("m1", "Coming!", 0.15, {**MAX, "el_text": "[cheerful] Coming!"}),
    ("n03", "But his foot had other plans.", 0.3, {**N, "el_text": "[dryly] But his foot... had other plans."}),
    ("m2", "My foot's gone! I can't feel it!", 0.2, {**MAX, "el_text": "[panicking] My foot's gone! I can't feel it!"}),
    ("n04", "His foot hasn't gone anywhere. It's just asleep.", 0.35, {**N, "el_text": "[calmly] His foot hasn't gone anywhere. It's just... asleep."}),
    ("n05", "Your body is full of nerves, like long wires that carry messages from your foot all the way up to your brain.", 0.35,
     {**N, "el_text": "Your body is full of nerves, like long wires that carry messages from your foot... all the way up to your brain."}),
    ("n06", "But when you sit on your foot, you squash them, like stepping on a garden hose.", 0.3,
     {**N, "el_text": "But when you sit on your foot, you squash them... like stepping on a garden hose."}),
    ("n07", "You also squeeze the tiny blood vessels that keep those nerves working.", 0.3,
     {**N, "el_text": "You also squeeze the tiny blood vessels that keep those nerves working."}),
    ("n08", "So the messages can't get through. Your brain stops hearing from your foot, and it goes numb.", 0.3,
     {**N, "el_text": "So the messages can't get through. Your brain stops hearing from your foot... and it goes numb."}),
    ("n09", "Then you stand up. The squeeze is gone, and every nerve wakes up at once, all shouting at your brain at the same time.", 0.4,
     {**N, "el_text": "Then you stand up. The squeeze is gone, and every nerve wakes up at once... all shouting at your brain at the same time!"}),
    ("n10", "That's the pins and needles. Like your foot is full of fizzy soda.", 0.3,
     {**N, "el_text": "[amused] That's the pins and needles. Like your foot is full of fizzy soda."}),
    ("l1", "Does this hurt?", 0.25, {**LILY, "el_text": "[mischievous] Does this hurt?"}),
    ("m3", "Don't touch it!", 0.1, {**MAX, "el_text": "[shrieking, laughing] Don't touch it!"}),
    ("n11", "Don't worry, it's harmless. It's just your body telling you to move. Wiggle your toes, walk it off, and it wakes right up.", 0.4,
     {**N, "el_text": "Don't worry, it's harmless. It's just your body telling you to move. Wiggle your toes, walk it off... and it wakes right up."}),
    ("n12", "Max learned his lesson. Now he takes a wiggle break every twenty minutes.", 0.4,
     {**N, "el_text": "Max learned his lesson. Now he takes a wiggle break every twenty minutes."}),
    ("n13", "Dad did not learn the lesson.", 0.45, {**N, "el_text": "[dryly] Dad... did not learn the lesson."}),
]

WHITE_WORDS = set()
VOICE = "boy"
TAIL_SECONDS = 2.2
EXTRA_WORDS = {}
CAPTION_MERGE = {}
