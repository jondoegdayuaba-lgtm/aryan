# Narration script for "Explained #4: Why do your fingers get wrinkly in the bath?".
# Our own original in the short 3D explainer format. One calm adult narrator; the girl and her little brother speak
# in their own voices.
# The science is real: the wrinkling isn't just skin soaking up water. It's controlled by the nerves: after about
# five minutes in warm water, nerve signals make the tiny blood vessels in the fingertip narrow, the pad loses a
# little volume and the skin on top puckers. Fingers with a cut nerve don't wrinkle, and doctors have used that as a
# simple nerve test. A leading idea is that the wrinkles help grip wet things, like the tread on a tyre; in a 2013
# study people moved wet marbles faster with wrinkled fingers (the idea is still debated, so the script says
# "scientists think"). The wrinkles go away once the hands are dry.
# Each entry: (id, text, pause_before_seconds, options)

N = {"el_role": "explainer"}
LILY = {"voice": "af_bella", "speed": 1.05, "el_role": "kid_girl", "gain": 1.3}
MAX = {"voice": "am_fenrir", "el_role": "kid_boy", "gain": 1.25}

LINES = [
    ("n01", "This girl has been in the bath for twenty minutes.", 0.1, {**N, "el_text": "[amused] This girl has been in the bath for twenty minutes."}),
    ("n02", "And now her fingers look like tiny raisins.", 0.3, {**N, "el_text": "And now her fingers look like... tiny raisins."}),
    ("l1", "Mom! My fingers are broken!", 0.2, {**LILY, "el_text": "[panicked] Mom! My fingers are broken!"}),
    ("n03", "They're not broken. Most people think the skin is just soaking up water like a sponge.", 0.4,
     {**N, "el_text": "[calmly] They're not broken. Most people think the skin is just soaking up water, like a sponge."}),
    ("n04", "But the real reason is way cooler.", 0.3, {**N, "el_text": "But the real reason is way cooler."}),
    ("n05", "After about five minutes in warm water, your nerves send a signal to your fingertips.", 0.35,
     {**N, "el_text": "After about five minutes in warm water, your nerves send a signal to your fingertips."}),
    ("n06", "The tiny blood vessels inside squeeze narrower, the fingertip shrinks a little, and the skin on top crinkles up.", 0.3,
     {**N, "el_text": "The tiny blood vessels inside squeeze narrower... the fingertip shrinks a little... and the skin on top crinkles up."}),
    ("n07", "That means your body is doing it on purpose.", 0.35, {**N, "el_text": "[intrigued] That means your body is doing it... on purpose."}),
    ("n08", "Doctors even use it as a test. If the nerve to a finger is damaged, that finger stays smooth.", 0.35,
     {**N, "el_text": "Doctors even use it as a test. If the nerve to a finger is damaged, that finger stays smooth."}),
    ("n09", "So why would your body want wrinkly fingers?", 0.4, {**N, "el_text": "So why would your body want wrinkly fingers?"}),
    ("n10", "Scientists think they work like the grooves on a tire. They push the water out of the way, so you can grip wet things.", 0.3,
     {**N, "el_text": "Scientists think they work like the grooves on a tire. They push the water out of the way... so you can grip wet things."}),
    ("n11", "In one experiment, people with wrinkly fingers moved wet marbles faster than people with smooth ones.", 0.35,
     {**N, "el_text": "In one experiment, people with wrinkly fingers moved wet marbles faster than people with smooth ones."}),
    ("n12", "And once you dry off, they go right back to normal.", 0.35, {**N, "el_text": "And once you dry off... they go right back to normal."}),
    ("n13", "So her fingers aren't broken. They just put on their rain tires.", 0.4,
     {**N, "el_text": "[warmly] So her fingers aren't broken. They just put on their rain tires."}),
    ("n14", "As for her little brother?", 0.5, {**N, "el_text": "[amused] As for her little brother?"}),
    ("m1", "I'm not getting out! I'm getting my rain tires!", 0.25, {**MAX, "el_text": "[determined, giggling] I'm not getting out! I'm getting my rain tires!"}),
    ("n15", "He's been in there for three hours.", 0.35, {**N, "el_text": "[dryly] He's been in there for three hours."}),
]

WHITE_WORDS = set()
VOICE = "boy"
TAIL_SECONDS = 2.2
EXTRA_WORDS = {}
CAPTION_MERGE = {}
