# Narration script for "Explained #7: Why do you get hiccups?".
# Our own original in the short 3D explainer format. One calm adult narrator; Lily, her little brother Max and their
# dad (the family from #4 to #6) speak in their own voices.
# The science is real: the diaphragm is the dome-shaped breathing muscle under the lungs. A hiccup is a sudden,
# involuntary spasm of the diaphragm that pulls in a quick breath; about a split second later the vocal cords (the
# glottis) snap shut and stop the air, which makes the "hic". Gulping food or a fizzy drink can stretch the stomach,
# which sits right under the diaphragm, and irritate the nerves that control it. Most hiccups stop on their own within
# minutes. Cures like a fright have no real proof behind them; slow sips of cold water or holding your breath might
# help. Nobody knows for sure why we hiccup at all; babies even hiccup before they are born.
# Each entry: (id, text, pause_before_seconds, options)

N = {"el_role": "explainer"}
DAD = {"voice": "am_michael", "el_role": "dad", "gain": 1.15}
LILY = {"voice": "af_bella", "speed": 1.05, "el_role": "kid_girl", "gain": 1.3}
MAX = {"voice": "am_fenrir", "el_role": "kid_boy", "gain": 1.25}

LINES = [
    ("n01", "Lily just drank a whole can of fizzy lemonade in five seconds.", 0.1, {**N, "el_text": "[amused] Lily just drank a whole can of fizzy lemonade... in five seconds."}),
    ("m1", "No way! You did it!", 0.25, {**MAX, "el_text": "[amazed] No way! You did it!"}),
    ("l1", "Told you. Hic!", 0.15, {**LILY, "el_text": "[proudly] Told you. [hiccups] Hic!"}),
    ("n02", "And now she has the hiccups.", 0.3, {**N, "el_text": "[dryly] And now... she has the hiccups."}),
    ("l2", "Make it stop! Hic!", 0.2, {**LILY, "el_text": "[annoyed] Make it stop! [hiccups] Hic!"}),
    ("n03", "Hiccups start with a muscle called the diaphragm. It's a big dome right under your lungs.", 0.35,
     {**N, "el_text": "Hiccups start with a muscle called the diaphragm. It's a big dome... right under your lungs."}),
    ("n04", "When you breathe in, it pulls down like a plunger, and air rushes into your lungs.", 0.3,
     {**N, "el_text": "When you breathe in, it pulls down like a plunger... and air rushes into your lungs."}),
    ("n05", "But gulping a fizzy drink blows up your stomach like a balloon, and your stomach is right underneath it.", 0.3,
     {**N, "el_text": "But gulping a fizzy drink blows up your stomach like a balloon... and your stomach is right underneath it."}),
    ("n06", "That bugs the nerves that control the diaphragm, so it twitches. A sudden little jump that yanks in a gulp of air.", 0.3,
     {**N, "el_text": "That bugs the nerves that control the diaphragm, so it twitches. A sudden little jump... that yanks in a gulp of air."}),
    ("n07", "A split second later, your vocal cords snap shut to stop the air.", 0.3,
     {**N, "el_text": "A split second later, your vocal cords snap shut... to stop the air."}),
    ("n08", "That snap is the hic.", 0.25, {**N, "el_text": "That snap... is the hic."}),
    ("n09", "Max had a cure.", 0.4, {**N, "el_text": "[amused] Max had a cure."}),
    ("m2", "Boo!", 0.25, {**MAX, "el_text": "[shouting] BOO!"}),
    ("l3", "Hic.", 0.45, {**LILY, "el_text": "[flatly] [hiccups] Hic."}),
    ("n10", "There's no proof that a scare works. But hiccups almost always stop on their own in a few minutes, and slow sips of cold water might help.", 0.4,
     {**N, "el_text": "There's no proof that a scare works. But hiccups almost always stop on their own in a few minutes... and slow sips of cold water might help."}),
    ("n11", "The weirdest part? Scientists still aren't sure why we get hiccups at all. Babies even get them before they're born.", 0.35,
     {**N, "el_text": "The weirdest part? Scientists still aren't sure why we get hiccups at all. Babies even get them... before they're born."}),
    ("n12", "Lily's hiccups stopped after six minutes.", 0.4, {**N, "el_text": "Lily's hiccups stopped after six minutes."}),
    ("n13", "Then Dad said he could do it in three seconds.", 0.35, {**N, "el_text": "[dryly] Then Dad said he could do it... in three seconds."}),
    ("d1", "HIC!", 0.5, {**DAD, "el_text": "[hiccups loudly] HIC!"}),
]

WHITE_WORDS = set()
VOICE = "boy"
TAIL_SECONDS = 2.2
EXTRA_WORDS = {}
CAPTION_MERGE = {}
