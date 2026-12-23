# Narration script for "In This Town - One Inch Shorter" (Part 24).
# The rule: every time you complain, you shrink one inch. On Mondays, everybody's tiny.
# My big sister Zoe complains about everything, so she's the size of a cat and rides the dog to school. Grandpa Joe
# never complains (not even when he steps on a toy brick), and he's the tallest man in town by a lot. Zoe keeps
# shrinking until she's mouse-sized and might disappear. Grandpa's secret: every time he wants to complain, he finds
# something to say thank you for. She tries it, and she grows an inch: nobody knew that, which is why Grandpa is so
# tall. She thanks everyone, and by dinner she's taller than me. "That's not fair!" Grandpa says I'll grow out of it.
# Boy narrator with voice acting; Zoe's voice gets higher and squeakier the smaller she gets, and drops as she grows.
# Each entry: (id, text, pause_before_seconds, options)

NARRATOR = {"range": 1.22}

def zoe(formant, median, speed=1.04, gain=1.35):
    return {"voice": "af_bella", "speed": speed, "fx": {"formant": formant, "median": median, "range": 1.55}, "gain": gain}

ZOE = zoe(1.12, 245)            # a bit small already
ZOE_S1 = zoe(1.16, 262)
ZOE_S2 = zoe(1.22, 288)         # cat-sized
ZOE_S3 = zoe(1.28, 320, 1.06)
ZOE_MOUSE = zoe(1.36, 372, 1.08, 1.5)
ZOE_TALL = zoe(1.07, 228, 1.0)
GRANDPA = {"voice": "am_onyx", "speed": 0.93, "fx": {"formant": 0.96, "median": 100, "range": 1.7}, "gain": 1.3}
MOM = {"voice": "af_sarah", "speed": 1.02, "fx": {"formant": 1.02, "median": 218, "range": 1.55}, "gain": 1.3}
TRAFFIC = {"voice": "am_fenrir", "speed": 1.05, "fx": {"formant": 0.98, "median": 112, "range": 1.7}, "gain": 1.2}
LADY = {"voice": "af_nicole", "speed": 0.95, "fx": {"formant": 1.04, "median": 225, "range": 1.7}, "gain": 1.3}
KID = {"voice": "am_liam", "speed": 1.06, "fx": {"formant": 1.14, "median": 245, "range": 1.6}, "gain": 1.3}

LINES = [
    ("l01", "In this town, every time you complain, you shrink. One inch.", 0.15, {"range": 1.3, "pitch": 0.4, "el_text": "[cheerfully] In this town, every time you complain, you shrink. [playfully] One inch!"}),
    ("c1", "Ugh! This traffic!", 0.35, {**TRAFFIC, "el_text": "[grumpy] Ugh! This traffic!"}),
    ("c2", "It's sooo hot!", 0.3, {**LADY, "el_text": "[whining] It's sooo hot!"}),
    ("c3", "Broccoli? Again?", 0.3, {**KID, "el_text": "[disgusted] Broccoli? Again?"}),
    ("l02", "That's why on Mondays, everybody is tiny.", 0.5, {"range": 1.3, "pitch": 0.2, "el_text": "[laughs] That's why on Mondays, everybody is tiny!"}),
    ("l03", "My big sister Zoe complained about everything.", 0.5, {"range": 1.2, "el_text": "[playfully] My big sister Zoe complained about everything."}),
    ("z1", "My cereal is soggy!", 0.3, {**ZOE, "el_text": "[whining] My cereal is soggy!", "el_role": "kid_girl"}),
    ("z2", "This shirt is itchy!", 0.25, {**ZOE_S1, "el_text": "[annoyed] This shirt is itchy!", "el_role": "kid_girl"}),
    ("z3", "Why is it always Monday?", 0.25, {**ZOE_S2, "el_text": "[groans] Why is it always Monday?", "el_role": "kid_girl"}),
    ("l04", "By spring, she was the size of a cat.", 0.5, {"range": 1.25, "el_text": "[giggles] By spring, she was the size of a cat."}),
    ("l05", "She rode the dog to school.", 0.35, {"range": 1.2, "el_text": "[laughs] She rode the dog to school!"}),
    ("l06", "And then there was Grandpa Joe.", 0.55, {"range": 1.15, "speed": 0.95, "el_text": "[proudly] And then there was Grandpa Joe."}),
    ("l07", "Grandpa Joe never complained. Not once. Not even when he stepped on a toy brick.", 0.35, {"range": 1.25, "el_text": "[amazed] Grandpa Joe never complained. Not once. [giggles] Not even when he stepped on a toy brick."}),
    ("g1", "Ow! ... Well. At least I found it.", 0.3, {**GRANDPA, "el_text": "[yelps] Ow! ... [cheerfully] Well. At least I found it."}),
    ("l08", "He was the tallest man in town. By a lot.", 0.45, {"range": 1.25, "pitch": 0.2, "el_text": "[excited] He was the tallest man in town. By a lot!"}),
    ("l09", "But Zoe kept shrinking.", 0.55, {"range": 1.1, "speed": 0.95, "pitch": -0.2, "el_text": "[nervously] But Zoe kept shrinking."}),
    ("z4a", "The bus is too loud!", 0.3, {**zoe(1.24, 300), "el_text": "[whining] The bus is too loud!"}),
    ("z4b", "The sun is too bright!", 0.2, {**zoe(1.27, 312, 1.05), "el_text": "[annoyed] The sun is too bright!"}),
    ("z4c", "Everything is too big!", 0.2, {**ZOE_S3, "el_text": "[frustrated] Everything is too big!"}),
    ("l10", "One morning, she was so small, I almost stepped on her.", 0.45, {"range": 1.25, "el_text": "[playfully] One morning, she was so small, I almost stepped on her!"}),
    ("z5", "Hey! Watch it!", 0.25, {**ZOE_MOUSE, "el_text": "[shouting] Hey! Watch it!", "el_role": "toddler"}),
    ("l11", "Mom said if Zoe shrank any more, she might disappear.", 0.45, {"range": 1.1, "speed": 0.95, "pitch": -0.25, "el_text": "[worried] Mom said if Zoe shrank any more, she might disappear."}),
    ("l12", "So Zoe went to Grandpa.", 0.5, {"range": 1.15, "el_text": "[hopefully] So Zoe went to Grandpa."}),
    ("z6", "Grandpa, how do you never complain?", 0.3, {**ZOE_MOUSE, "el_text": "[curious] Grandpa, how do you never complain?", "el_role": "toddler"}),
    ("g2", "Easy. Every time I want to complain, I find something to say thank you for.", 0.35, {**GRANDPA, "el_text": "[warmly] Easy. Every time I want to complain, I find something to say thank you for."}),
    ("z7", "That's it?", 0.3, {**ZOE_MOUSE, "el_text": "[surprised] That's it?", "el_role": "toddler"}),
    ("g3", "Try it.", 0.3, {**GRANDPA, "el_text": "[chuckles] Try it."}),
    ("l13", "So she looked out the window, at the rain.", 0.45, {"range": 1.1, "speed": 0.95, "el_text": "[softly] So she looked out the window, at the rain."}),
    ("z8", "Um... thank you, rain... for watering the flowers?", 0.3, {**ZOE_MOUSE, "el_text": "[nervously] Um... thank you, rain... for watering the flowers?", "el_role": "toddler"}),
    ("l14", "And she grew. One inch.", 0.5, {"range": 1.3, "pitch": 0.3, "el_text": "[gasps] And she grew. One inch!"}),
    ("l15", "Nobody knew that. That's why Grandpa was so tall!", 0.35, {"range": 1.3, "pitch": 0.3, "el_text": "[amazed] Nobody knew that. [excited] That's why Grandpa was so tall!"}),
    ("l16", "So Zoe kept going.", 0.45, {"range": 1.2, "el_text": "[cheerfully] So Zoe kept going."}),
    ("z9", "Thank you, Mom, for breakfast!", 0.25, {**ZOE_S3, "el_text": "[excited] Thank you, Mom, for breakfast!"}),
    ("z10", "Thank you, bus driver!", 0.25, {**ZOE_S2, "el_text": "[cheerfully] Thank you, bus driver!", "el_role": "kid_girl"}),
    ("z11", "Thank you, Biscuit, for all the rides!", 0.25, {**ZOE_S1, "el_text": "[giggles] Thank you, Biscuit, for all the rides!", "el_role": "kid_girl"}),
    ("l17", "By lunch, she was back to normal.", 0.45, {"range": 1.2, "el_text": "[proudly] By lunch, she was back to normal!"}),
    ("l18", "By dinner, she was taller than me.", 0.4, {"range": 1.3, "pitch": 0.2, "el_text": "[surprised] By dinner, she was taller than me."}),
    ("z12", "Thank you, little brother.", 0.35, {**ZOE_TALL, "el_text": "[smugly] Thank you, little brother.", "el_role": "kid_girl"}),
    ("l19", "And I said the only thing I could think of.", 0.45, {"range": 1.1, "el_text": "[deadpan] And I said the only thing I could think of."}),
    ("me1", "That's not fair!", 0.3, {"pitch": 0.6, "range": 1.5, "speed": 1.05, "el_text": "[whining] That's not fair!"}),
    ("l20", "Grandpa says I'll grow out of it.", 0.7, {"range": 1.2, "speed": 0.95, "el_text": "[laughs] Grandpa says I'll grow out of it."}),
]

WHITE_WORDS = set()
VOICE = "boy"
TAIL_SECONDS = 2.6
EXTRA_WORDS = {}
CAPTION_MERGE = {}
