# Narration script for "Explained #2: Why ice cream gives you brain freeze".
# Our own original in the short 3D explainer format. One calm adult narrator; the kids speak in their own voices.
# The science is real: cold on the roof of the mouth makes its blood vessels squeeze shut and then swell open fast;
# that sets off a big facial nerve, and the brain reads the pain as coming from the forehead. Pressing the warm tongue
# to the roof of the mouth (or sipping warm water) warms it back up and the pain goes.
# Each entry: (id, text, pause_before_seconds, options)

N = {"el_role": "explainer"}
SIS = {"voice": "af_bella", "speed": 1.08, "fx": {"formant": 1.12, "median": 280, "range": 1.5}, "gain": 1.4, "el_role": "kid_girl"}
KID = {"voice": "am_fenrir", "el_role": "kid_boy", "gain": 1.25}

LINES = [
    ("n01", "This kid thinks he can eat a whole ice cream in ten seconds.", 0.1,
     {**N, "el_text": "[amused] This kid thinks he can eat a whole ice cream... in ten seconds."}),
    ("n02", "His little sister just bet him a dollar that he can't.", 0.3, {**N, "el_text": "His little sister just bet him a dollar that he can't."}),
    ("g1", "Ten seconds. Go!", 0.2, {**SIS, "el_text": "[excited] Ten seconds. Go!"}),
    ("n03", "Six seconds in, he's winning.", 0.3, {**N, "el_text": "[impressed] Six seconds in... he's winning."}),
    ("n04", "Nine seconds. Done.", 0.3, {**N, "el_text": "Nine seconds. Done."}),
    ("k1", "Ha! Pay up!", 0.15, {**KID, "el_text": "[triumphant] Ha! Pay up!"}),
    ("n05", "And then it hit him.", 0.45, {**N, "el_text": "[ominous] And then... it hit him."}),
    ("k2", "Aaah! My brain! My brain is freezing!", 0.15, {**KID, "el_text": "[shouting in pain] Aaah! My brain! My brain is freezing!"}),
    ("n06", "Relax. Your brain isn't actually freezing. Here's what's really going on.", 0.4,
     {**N, "el_text": "[calmly] Relax. Your brain isn't actually freezing. Here's what's really going on."}),
    ("n07", "The roof of your mouth is packed with tiny blood vessels.", 0.3, {**N, "el_text": "[explaining] The roof of your mouth is packed with tiny blood vessels."}),
    ("n08", "When something super cold touches it, they squeeze shut to keep the heat in.", 0.3,
     {**N, "el_text": "When something super cold touches it, they squeeze shut... to keep the heat in."}),
    ("n09", "Then a second later they swell back open, and that rush of blood sets off a big nerve that runs right up into your face.", 0.3,
     {**N, "el_text": "Then a second later they swell back open... and that rush of blood sets off a big nerve that runs right up into your face."}),
    ("n10", "Your brain gets confused, and thinks the pain is coming from your forehead.", 0.35,
     {**N, "el_text": "[amused] Your brain gets confused... and thinks the pain is coming from your forehead."}),
    ("n11", "So here's the fix. Press your tongue flat against the roof of your mouth.", 0.45,
     {**N, "el_text": "So here's the fix. Press your tongue flat against the roof of your mouth."}),
    ("n12", "Your warm tongue heats it back up, and the freeze is gone in seconds.", 0.3,
     {**N, "el_text": "[relieved] Your warm tongue heats it back up, and the freeze is gone in seconds."}),
    ("n13", "A sip of warm water works too.", 0.3, {**N, "el_text": "A sip of warm water works too."}),
    ("n14", "As for the dollar, his sister didn't mind losing.", 0.5, {**N, "el_text": "As for the dollar... his sister didn't mind losing."}),
    ("n15", "She'd bet Mom five dollars he'd get brain freeze.", 0.3, {**N, "el_text": "[amused] She'd bet Mom five dollars he'd get brain freeze."}),
    ("g2", "Pay up, Mom!", 0.2, {**SIS, "el_text": "[giggles, triumphant] Pay up, Mom!"}),
]

WHITE_WORDS = set()
VOICE = "boy"
TAIL_SECONDS = 2.2
EXTRA_WORDS = {}
CAPTION_MERGE = {}
