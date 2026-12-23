# Narration script for "In This Town - One Word" (Part 15).
# Funny story, boy narrator; the pets' one words are spoken in their own voices.
# Each entry: (id, text, pause_before_seconds, options)

CAT = {"voice": "bm_george", "speed": 0.78}
HAMSTER = {"voice": "af_sky", "speed": 0.95, "fx": {"formant": 1.18, "median": 430, "range": 1.4}}
MAYORDOG = {"voice": "am_onyx", "speed": 0.72}
FISH = {"voice": "af_bella", "speed": 0.8, "fx": {"formant": 1.1, "median": 300, "range": 1.3}}
PICKLES = {"voice": "am_fenrir", "speed": 0.66, "fx": {"formant": 0.9, "median": 82, "range": 1.2}, "gain": 1.0}

LINES = [
    ("l01", "In this town, every pet can talk. But only once in its whole life.", 0.15, {"el_text": '[cheerfully] In this town, every pet can talk. [playfully] But only once in its whole life!'}),
    ("l02", "One word. That's it. So they wait for the perfect moment.", 0.35, {"el_text": "[excited] One word. That's it! [playfully] So they wait for the perfect moment."}),
    ("l03", "Mister Henderson's cat waited fifteen years. Then he looked at Mister Henderson's dinner, and said,", 0.45, {"el_text": "[cheerfully] Mister Henderson's cat waited fifteen years. [playfully] Then he looked at Mister Henderson's dinner, and said,"}),
    ("c1", "Diet.", 0.35, {**CAT, "el_text": '[deadpan] Diet.', "el_role": "mayor"}),
    ("l04", "Mia's hamster used his on the wheel.", 0.7, {"el_text": "[laughs] Mia's hamster used his on the wheel!"}),
    ("c2", "Wheee!", 0.25, {**HAMSTER, "el_text": '[excited] Wheee!', "el_role": "toddler"}),
    ("l04b", "My teacher's goldfish said,", 0.6, {"el_text": "[cheerfully] My teacher's goldfish said,"}),
    ("c5", "Glub.", 0.3, {**FISH, "el_text": '[curious] Glub.', "el_role": "kid_girl"}),
    ("l04c", "We still don't know what it means.", 0.35, {"el_text": "[laughing] We still don't know what it means!"}),
    ("l05", "And the mayor's dog waited for the big speech, on live TV, and said,", 0.6, {"el_text": "[excited] And the mayor's dog waited for the big speech, on live TV, and said,", "el": {"seed": 7}}),
    ("c3", "Boring.", 0.35, {**MAYORDOG, "el_text": '[bored] Boring.', "el_role": "man"}),
    ("l06", "But my dog Pickles? Nine years old. Not one single word.", 0.7, {"el_text": '[playfully] But my dog Pickles? Nine years old. Not one single word!'}),
    ("l07", "So the whole town started betting on what it would be.", 0.35, {"el_text": '[excited] So the whole town started betting on what it would be!'}),
    ("l08a", "Ball?", 0.3, {"speed": 0.9, "el_text": '[excited] Ball?'}),
    ("l08b", "Food?", 0.18, {"speed": 0.9, "el_text": '[excited] Food?'}),
    ("l08c", "Squirrel?", 0.18, {"speed": 0.9, "el_text": '[excited] Squirrel?'}),
    ("l08", "The librarian put fifty dollars on I love you.", 0.3, {"el_text": '[laughs] The librarian put fifty dollars on I love you!'}),
    ("l09", "Kids followed him to school. A news van parked outside our house.", 0.45, {"el_text": '[excited] Kids followed him to school. A news van parked outside our house!'}),
    ("l09b", "A reporter followed him everywhere with a microphone.", 0.35, {"el_text": '[cheerfully] A reporter followed him everywhere with a microphone.'}),
    ("l10", "And every time he opened his mouth, the whole street went silent.", 0.35, {"el_text": '[playfully] And every time he opened his mouth, the whole street went silent.'}),
    ("l11", "He yawned.", 0.55, {"speed": 0.95, "el_text": '[laughs] He yawned.'}),
    ("l12", "Then the mayor baked the biggest chocolate cake in history, for the summer fair. Two hundred pounds.", 0.7, {"el_text": '[excited] Then the mayor baked the biggest chocolate cake in history, for the summer fair. Two hundred pounds!'}),
    ("l13", "But the next morning, it was gone.", 0.45, {"el_text": '[surprised] But the next morning, it was gone!'}),
    ("l14", "There was a trail of crumbs from the stage, all the way to my front door.", 0.35, {"el_text": '[playfully] There was a trail of crumbs from the stage, all the way to my front door.'}),
    ("l15", "And I had chocolate all over my face.", 0.35, {"el_text": '[laughs] And I had chocolate all over my face!'}),
    ("l16", "From a donut! I had a donut for breakfast!", 0.2, {"speed": 1.08, "el_text": '[excited] From a donut! I had a donut for breakfast!'}),
    ("l17", "Nobody believed me. The mayor said I was banned from the fair. Forever.", 0.45, {"el_text": '[playfully] Nobody believed me. The mayor said I was banned from the fair. Forever!'}),
    ("l18", "Then Pickles stood up.", 0.65, {"speed": 0.95, "el_text": '[excited] Then Pickles stood up!'}),
    ("l19", "The cameras turned. The crowd went quiet. Nine years of silence.", 0.45, {"speed": 0.95, "el_text": '[excited] The cameras turned. The crowd went quiet. Nine years of silence!'}),
    ("l20", "He walked right up to the mayor, looked him in the eye, and said,", 0.4, {"el_text": '[excited] He walked right up to the mayor, looked him in the eye, and said,'}),
    ("c4", "Delicious.", 0.55, {**PICKLES, "el_text": '[slowly, in a deep voice] Delicious.', "el_role": "old_man"}),
    ("l21", "Then he burped. A big, chocolate burp.", 0.65, {"el_text": '[laughs] Then he burped. A big, chocolate burp!'}),
    ("l22", "Nobody had bet on delicious. Nobody, except my grandma.", 0.65, {"el_text": '[laughing] Nobody had bet on delicious. Nobody, except my grandma!'}),
    ("l23", "She won six hundred dollars.", 0.3, {"el_text": '[excited] She won six hundred dollars!'}),
    ("l24", "Which is weird. Because why were her slippers covered in chocolate?", 0.55, {"el_text": '[playfully] Which is weird. Because why were her slippers covered in chocolate?'}),
    ("l25", "Grandma just winked. And so did Pickles.", 0.7, {"el_text": '[laughs] Grandma just winked. And so did Pickles!'}),
]

WHITE_WORDS = set()
VOICE = "boy"
TAIL_SECONDS = 2.6
EXTRA_WORDS = {"wheee": "W IY", "glub": "G L AH B", "henderson's": "HH EH N D ER S AH N Z", "mia's": "M IY AH Z", "burped": "B ER P T"}
CAPTION_MERGE = {"l08": [(("I", "love", "you"), "I love you")]}
