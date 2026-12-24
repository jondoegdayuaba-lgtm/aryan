# Narration script for "Explained #16: Why do you get dizzy after spinning?".
# Our own original in the short 3D explainer format. One narrator; Max and his big sister Lily (the family from #4 to #15)
# speak in their own voices.
# The science: deep inside each inner ear are three semicircular canals, little loops filled with fluid (endolymph). When
# your head turns, the fluid lags behind and bends tiny hair cells (in the cupula), which tell your brain you're turning.
# If you keep spinning, the fluid catches up and moves with you, so the hairs straighten. When you stop, the fluid keeps
# moving for a few seconds and bends the hairs the other way, so your ears say you're still spinning while your eyes say
# you've stopped: that mismatch is dizziness. (The cup of water is the classic demonstration.) Dancers and skaters "spot":
# they keep their eyes on one point and whip the head round, and with practice the brain learns to listen to it less.
# Each entry: (id, text, pause_before_seconds, options)

N = {"el_role": "explainer"}
LILY = {"voice": "af_bella", "speed": 1.05, "el_role": "kid_girl", "gain": 1.3}
MAX = {"voice": "am_fenrir", "el_role": "kid_boy", "gain": 1.25}

LINES = [
    ("n01", "When you spin and suddenly stop, the room keeps spinning. But it's not the room. It's your ears.", 0.1,
     {**N, "el_text": "[intrigued] When you spin and suddenly stop... the room keeps spinning. But it's not the room. It's your EARS."}),
    ("n02", "Max and Lily were having a spinning contest.", 0.35, {**N, "el_text": "Max and Lily were having a spinning contest."}),
    ("l1", "Ready, set, spin!", 0.2, {**LILY, "el_text": "[excited] Ready... set... SPIN!"}),
    ("m1", "I'm the spinning champion!", 0.6, {**MAX, "el_text": "[laughing, excited, out of breath] I'm the spinning CHAMPION!"}),
    ("n03", "Then they stopped.", 0.3, {**N, "el_text": "[dry] Then they stopped."}),
    ("m2", "Whoa, whoa! Why is the kitchen moving?", 0.4, {**MAX, "el_text": "[dizzy, confused] Whoa... whoa! Why is the kitchen MOVING?"}),
    ("n04", "Here's why. Deep inside each ear are three tiny loops, filled with liquid.", 0.4,
     {**N, "el_text": "[curious] Here's why. Deep inside each ear are three tiny loops... filled with liquid."}),
    ("n05", "When you turn, the liquid sloshes and bends tiny hairs. That's how your brain knows you're spinning.", 0.3,
     {**N, "el_text": "When you turn, the liquid sloshes... and bends tiny hairs. That's how your brain knows you're spinning."}),
    ("n06", "But spin for long enough, and the liquid starts spinning with you.", 0.3,
     {**N, "el_text": "But spin for long enough... and the liquid starts spinning WITH you."}),
    ("n07", "So when you stop, the liquid keeps going. Just like water in a cup.", 0.3,
     {**N, "el_text": "So when you stop... the liquid keeps going. [playful] Just like water in a cup."}),
    ("n08", "Your ears tell your brain you're still spinning. Your eyes say you've stopped. And your brain goes, what?", 0.3,
     {**N, "el_text": "Your ears tell your brain you're still spinning. Your eyes say you've stopped. [comedic] And your brain goes... WHAT?"}),
    ("n09", "That's the dizzy feeling.", 0.25, {**N, "el_text": "That's the dizzy feeling."}),
    ("m3", "I'm fine! Totally fine!", 0.4, {**MAX, "el_text": "[dizzy, overconfident] I'm fine! Totally fine!"}),
    ("n10", "He was not fine.", 0.6, {**N, "el_text": "[dry] He was not fine."}),
    ("n11", "Then Pepper wanted a turn.", 0.4, {**N, "el_text": "Then Pepper wanted a turn."}),
    ("l2", "Pepper wins!", 1.6, {**LILY, "el_text": "[laughing, cheering] Pepper WINS!"}),
]

WHITE_WORDS = set()
VOICE = "boy"
TAIL_SECONDS = 2.4
EXTRA_WORDS = {}
CAPTION_MERGE = {}
