# Narration script for "Explained #3: What happens if you swallow gum?".
# Our own original in the short 3D explainer format. One calm adult narrator; the brothers speak in their own voices.
# The science is real: gum's base doesn't break down in stomach acid, but it isn't stuck there for seven years; the
# stomach and intestines push it along with everything else and it leaves the body in a day or two. Swallowing a lot
# at once can, rarely, cause a blockage, so don't make a habit of it.
# Each entry: (id, text, pause_before_seconds, options)

N = {"el_role": "explainer"}
KID = {"voice": "am_fenrir", "el_role": "kid_boy", "gain": 1.25}
BRO = {"voice": "am_eric", "el_role": "teen", "gain": 1.2}

LINES = [
    ("n01", "This kid just swallowed his gum.", 0.1, {**N, "el_text": "[amused] This kid just swallowed his gum."}),
    ("n02", "And his big brother says it'll stay in his stomach for seven years.", 0.3,
     {**N, "el_text": "And his big brother says it'll stay in his stomach... for seven years."}),
    ("b1", "Seven years, dude! It'll still be in there when you're fifteen!", 0.2,
     {**BRO, "el_text": "[teasing] Seven years, dude! It'll still be in there when you're fifteen!"}),
    ("k1", "Nooo!", 0.15, {**KID, "el_text": "[horrified] Nooooo!"}),
    ("n03", "Relax. That's a myth. Here's what really happens.", 0.4, {**N, "el_text": "[calmly] Relax. That's a myth. Here's what really happens."}),
    ("n04", "First, the gum slides down into your stomach, just like food.", 0.3, {**N, "el_text": "First, the gum slides down into your stomach, just like food."}),
    ("n05", "Your stomach is full of acid that melts food into mush.", 0.3, {**N, "el_text": "Your stomach is full of acid that melts food into mush."}),
    ("n06", "But gum is made of a rubbery base that the acid can't break down.", 0.3,
     {**N, "el_text": "But gum is made of a rubbery base that the acid can't break down."}),
    ("n07", "So does it just stay there? Nope.", 0.35, {**N, "el_text": "So does it just stay there? [playfully] Nope."}),
    ("n08", "Your stomach squeezes everything along, gum included.", 0.3, {**N, "el_text": "Your stomach squeezes everything along... gum included."}),
    ("n09", "It rides through your intestines with everything else.", 0.3, {**N, "el_text": "It rides through your intestines with everything else."}),
    ("n10", "And a day or two later, it comes out the other end.", 0.35, {**N, "el_text": "[amused] And a day or two later... it comes out the other end."}),
    ("k2", "Ewww!", 0.15, {**KID, "el_text": "[grossed out, laughing] Ewwww!"}),
    ("n11", "A day or two. Not seven years.", 0.35, {**N, "el_text": "A day or two. Not seven years."}),
    ("n12", "Just don't swallow a whole pack at once. A giant ball of gum can get stuck, and that means a trip to the doctor.", 0.4,
     {**N, "el_text": "Just don't swallow a whole pack at once. A giant ball of gum can get stuck... and that means a trip to the doctor."}),
    ("n13", "As for his brother?", 0.5, {**N, "el_text": "[amused] As for his brother?"}),
    ("b2", "Wait. So the gum I swallowed in first grade is gone?", 0.25,
     {**BRO, "el_text": "[stunned, relieved] Wait. So the gum I swallowed in first grade... is gone?"}),
    ("n14", "He'd been worried about it for seven years.", 0.35, {**N, "el_text": "[dryly] He'd been worried about it for seven years."}),
]

WHITE_WORDS = set()
VOICE = "boy"
TAIL_SECONDS = 2.2
EXTRA_WORDS = {}
CAPTION_MERGE = {}
