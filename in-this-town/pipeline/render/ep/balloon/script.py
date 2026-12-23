# Narration script for "In This Town - The Balloon Brother" (Part 21).
# The rule: every compliment you get turns into a real balloon; say something mean and one pops.
# My little brother Max is the cutest kid in town, so he keeps floating away. On picture day he goes up like a rocket,
# and the only way to bring him down is for me to say something nice, and then something true.
# Boy narrator with voice acting (NARRATOR range + per-line pitch/range/speed); the others speak in their own voices.
# Each entry: (id, text, pause_before_seconds, options)

NARRATOR = {"range": 1.22}

MAX = {"voice": "af_nova", "speed": 1.04, "fx": {"formant": 1.2, "median": 330, "range": 1.45}, "gain": 1.6}
LADY = {"voice": "af_nicole", "speed": 1.05, "fx": {"formant": 1.03, "median": 235, "range": 1.5}, "gain": 1.3}
AUNTY = {"voice": "af_sarah", "speed": 1.08, "fx": {"formant": 1.04, "median": 250, "range": 1.7}, "gain": 1.3}
GIRL = {"voice": "af_bella", "speed": 1.08, "fx": {"formant": 1.1, "median": 275, "range": 1.6}, "gain": 1.4}
PHOTO = {"voice": "am_adam", "speed": 1.0, "fx": {"formant": 1.0, "median": 135, "range": 1.6}, "gain": 1.2}
SCHOOL = {"voice": "af_sky", "speed": 0.8, "fx": {"formant": 1.12, "median": 290, "range": 1.4}, "gain": 1.4}
MAYOR = {"voice": "am_fenrir", "speed": 0.95, "fx": {"formant": 0.98, "median": 112, "range": 1.6}, "gain": 1.1}

LINES = [
    ("l01", "In this town, every compliment you get turns into a real balloon.", 0.15, {"range": 1.3, "pitch": 0.4, "el_text": "[cheerfully] In this town, every compliment you get turns into a real balloon!"}),
    ("w1", "Nice shoes!", 0.3, {**LADY, "el_text": "[cheerfully] Nice shoes!"}),
    ("l02", "Say something mean, and one pops.", 0.45, {"range": 1.25, "el_text": "[mischievously] Say something mean, and one pops."}),
    ("l03", "Most people have a few. The mayor has forty, so he wears really heavy boots.", 0.55, {"range": 1.3, "el_text": "[playfully] Most people have a few. [giggles] The mayor has forty, so he wears really heavy boots."}),
    ("l04", "My grandma has two hundred, because she bakes cookies for everyone.", 0.45, {"range": 1.3, "el_text": "[proudly] My grandma has two hundred, because she bakes cookies for everyone!"}),
    ("l05", "And me? I have one. It's from my mom. And she had to think about it.", 0.55, {"range": 1.3, "pitch": 0.2, "el_text": "[deadpan] And me? I have one. It's from my mom. [laughs] And she had to think about it."}),
    ("l06", "Then there's my little brother, Max. Max is five. And Max is the cutest kid in town.", 0.6, {"range": 1.25, "el_text": "[excited] Then there's my little brother, Max. Max is five. And Max is the cutest kid in town!"}),
    ("w2", "Aww! Cute hat!", 0.3, {**AUNTY, "el_text": "[delighted] Aww! Cute hat!"}),
    ("w3", "Look at his little shoes!", 0.15, {**GIRL, "el_text": "[giggles] Look at his little shoes!", "el_role": "kid_girl"}),
    ("l07", "Balloon. Balloon. Balloon.", 0.3, {"range": 1.0, "speed": 0.95, "pitch": -0.2, "el_text": "[deadpan] Balloon. Balloon. Balloon."}),
    ("l08", "Most days, by lunch, his feet don't even touch the ground.", 0.5, {"range": 1.3, "el_text": "[laughs] Most days, by lunch, his feet don't even touch the ground!"}),
    ("l09", "So we walk him like a kite. Mom fills his pockets with rocks. Grandma ties him to the mailbox.", 0.45, {"range": 1.35, "speed": 1.03, "el_text": "[playfully] So we walk him like a kite. Mom fills his pockets with rocks. [giggles] Grandma ties him to the mailbox!"}),
    ("mx1", "Bro! You never say anything nice to me!", 0.45, {**MAX, "el_text": "[whining] Bro! You never say anything nice to me!", "el_role": "kid_boy2"}),
    ("l10", "Because you'd float away, Max.", 0.35, {"range": 1.1, "pitch": -0.1, "el_text": "[mischievously] Because you'd float away, Max."}),
    ("l11", "Then came picture day.", 0.6, {"range": 1.3, "pitch": 0.3, "el_text": "[excited] Then came picture day!"}),
    ("ph1", "Okay, everybody... say cheese!", 0.35, {**PHOTO, "el_text": "[cheerfully] Okay, everybody... say cheese!"}),
    ("l12", "Max smiled. And the whole school went...", 0.45, {"range": 1.25, "el_text": "[playfully] Max smiled. And the whole school went..."}),
    ("c1", "Awwwww!", 0.2, {**SCHOOL, "el_text": "[delighted] Awwwww!"}),
    ("l13", "Three hundred balloons. At once.", 0.45, {"range": 1.35, "pitch": 0.4, "el_text": "[gasps] Three hundred balloons. At once!"}),
    ("l14", "He went up like a rocket.", 0.3, {"range": 1.4, "pitch": 0.5, "speed": 1.05, "el_text": "[excited] He went up like a rocket!"}),
    ("l15", "Everybody tried to say something mean, to bring him down. But nobody could.", 0.5, {"range": 1.3, "el_text": "[nervously] Everybody tried to say something mean, to bring him down. But nobody could."}),
    ("my1", "Your shoelaces are... very nicely tied!", 0.35, {**MAYOR, "el_text": "[sternly] Your shoelaces are... [cheerfully] very nicely tied!", "el_role": "mayor"}),
    ("l16", "Balloon.", 0.3, {"range": 1.0, "pitch": -0.3, "speed": 0.92, "el_text": "[deadpan] Balloon."}),
    ("l17", "So I climbed. The tree. The roof. The water tower. And I grabbed his foot.", 0.55, {"range": 1.35, "speed": 1.02, "el_text": "[excited] So I climbed. The tree. The roof. The water tower. And I grabbed his foot!"}),
    ("mx2", "Say it. Just once.", 0.4, {**MAX, "speed": 0.95, "fx": {"formant": 1.2, "median": 315, "range": 1.2}, "el_text": "[pleading] Say it. Just once.", "el_role": "kid_boy2"}),
    ("l18", "So I did. You're the best little brother in the whole world.", 0.55, {"speed": 0.92, "pitch": -0.3, "range": 1.1, "el_text": "[softly] So I did. You're the best little brother in the whole world."}),
    ("l19", "Balloon. Now we were both flying.", 0.5, {"range": 1.3, "pitch": 0.2, "el_text": "[surprised] Balloon. [laughs] Now we were both flying!"}),
    ("l20", "So I said the only other thing I knew was true.", 0.5, {"range": 1.2, "el_text": "[playfully] So I said the only other thing I knew was true."}),
    ("l21", "Your feet stink.", 0.35, {"range": 1.15, "pitch": 0.1, "el_text": "[deadpan] Your feet stink."}),
    ("l22", "Pop. Pop. Pop. Every single one. Except one.", 0.4, {"range": 1.35, "speed": 1.04, "el_text": "[laughing] Pop. Pop. Pop. Every single one. [softly] Except one."}),
    ("l23", "We fell right into Grandma's chair. Two hundred balloons. A very soft landing.", 0.5, {"range": 1.3, "el_text": "[giggles] We fell right into Grandma's chair. Two hundred balloons. A very soft landing!"}),
    ("l24", "Max still gets a balloon every time he smiles. But the only one he ties to his bed... is mine.", 0.6, {"speed": 0.92, "pitch": -0.4, "range": 1.05, "el_text": "[warmly] Max still gets a balloon every time he smiles. But the only one he ties to his bed... is mine."}),
    ("mx3", "Your feet stink too.", 0.5, {**MAX, "el_text": "[mischievously] Your feet stink too.", "el_role": "kid_boy2"}),
    ("l25", "Pop.", 0.35, {"range": 1.3, "pitch": 0.3, "el_text": "[laughs] Pop!"}),
]

WHITE_WORDS = set()
VOICE = "boy"
TAIL_SECONDS = 2.6
EXTRA_WORDS = {"aww": "AO", "awwwww": "AO"}
CAPTION_MERGE = {}
