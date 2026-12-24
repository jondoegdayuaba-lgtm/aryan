# Narration script for "Town Legends #7: The Kite That Flies at Four" (a bright, breezy winter-afternoon legend).
# The storyteller format: one warm adult narrator tells the legend; Nora (nine) and old Mr. Odell speak in their own
# voices. Each entry: (id, text, pause_before_seconds, options)

T = {"el_role": "storyteller"}
NORA = {"voice": "af_bella", "speed": 1.05, "el_role": "kid_girl", "gain": 1.3}
ODELL = {"voice": "am_michael", "el_role": "old_man", "gain": 1.2}

LINES = [
    ("n01", "In this town, a yellow kite flies over the rooftops every afternoon at four o'clock.", 0.15,
     {**T, "el_text": "[mysteriously, like telling a legend] In this town, a yellow kite flies over the rooftops every afternoon... at four o'clock."}),
    ("n02", "Rain or shine. Even when there's no wind at all.", 0.4,
     {**T, "el_text": "Rain or shine. [amused, slowly] Even when there's no wind at all."}),
    ("n03", "And nobody had ever seen who was holding the string.", 0.4,
     {**T, "el_text": "And nobody had ever seen who was holding the string."}),
    ("n04", "Nora, who was nine, decided to find out.", 0.45,
     {**T, "el_text": "[amused] Nora, who was nine, decided to find out."}),
    ("n05", "One Tuesday, she followed the string. Across the park, over the creek, past the old water tower,", 0.4,
     {**T, "el_text": "[playful, quickening] One Tuesday, she followed the string. Across the park, over the creek, past the old water tower..."}),
    ("n06", "all the way up Hill Street, to the very last house.", 0.2,
     {**T, "el_text": "[hushed] all the way up Hill Street... to the very last house."}),
    ("n07", "The string went in through an open window. So Nora knocked.", 0.45,
     {**T, "el_text": "The string went in through an open window. [softly] So Nora knocked."}),
    ("o1", "Come in, come in! Mind the cat.", 0.4, {**ODELL, "el_text": "[cheerful, warm] Come in, come in! [chuckles] Mind the cat."}),
    ("n08", "Inside sat old Mr. Odell, with the string on a fishing reel and a big electric fan pointed out of the window.", 0.4,
     {**T, "el_text": "Inside sat old Mr. Odell, with the string on a fishing reel... [amused] and a big electric fan pointed out of the window."}),
    ("r1", "Why do you fly it every day?", 0.35, {**NORA, "el_text": "[curious, shy] Why do you fly it every day?"}),
    ("o2", "My granddaughter lives on the other side of the valley. When she sees my kite, she knows I'm thinking of her.", 0.35,
     {**ODELL, "el_text": "[gently] My granddaughter lives on the other side of the valley. [tender] When she sees my kite... she knows I'm thinking of her."}),
    ("n09", "Then he pointed out of the window. Far away, over the valley, a little red kite went up.", 0.45,
     {**T, "el_text": "Then he pointed out of the window. [softly, warmly] Far away, over the valley... a little red kite went up."}),
    ("o3", "She flies one back.", 0.4, {**ODELL, "el_text": "[proudly, chuckles] She flies one back."}),
    ("n10", "Nora told her class. Her class told the whole town.", 0.5,
     {**T, "el_text": "Nora told her class. [amused] Her class told the whole town."}),
    ("n11", "Now, at four o'clock, the sky over the valley is full of kites.", 0.4,
     {**T, "el_text": "[delighted] Now, at four o'clock, the sky over the valley is full of kites."}),
    ("n12", "And right in the middle, there's always one yellow one and one little red one, flying side by side.", 0.45,
     {**T, "el_text": "And right in the middle, there's always one yellow one... and one little red one, [softly, warmly] flying side by side."}),
]

WHITE_WORDS = set()
VOICE = "boy"
TAIL_SECONDS = 2.4
EXTRA_WORDS = {}
CAPTION_MERGE = {}
