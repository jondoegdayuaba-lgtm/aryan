# Narration script for "Town Legends #1: The Umbrella Man".
# A new series in the storyteller format the user sent on Dec 23: one warm adult narrator tells the legend of one odd
# person in town, with a twist at the end. Mr. Bramble and the weatherman speak in their own voices.
# Each entry: (id, text, pause_before_seconds, options)

T = {"el_role": "storyteller"}
BRAMBLE = {"voice": "am_michael", "el_role": "shopkeeper", "gain": 1.2}
WEATHER = {"voice": "am_eric", "el_role": "dad", "gain": 1.2}

LINES = [
    ("n01", "Every time it rained in this town, somebody left a red umbrella on every single bench.", 0.15,
     {**T, "el_text": "[warmly, like telling a legend] Every time it rained in this town, somebody left a red umbrella on every single bench."}),
    ("n02", "Nobody ever saw who.", 0.35, {**T, "el_text": "[mysteriously] Nobody ever saw who."}),
    ("n03", "The newspaper called him the Umbrella Phantom.", 0.45, {**T, "el_text": "[amused] The newspaper called him... the Umbrella Phantom."}),
    ("n04", "People stopped buying umbrellas. Why would you? You just walked to the nearest bench.", 0.5,
     {**T, "el_text": "[amused] People stopped buying umbrellas. Why would you? You just walked to the nearest bench."}),
    ("n05", "Mr. Bramble, who ran the umbrella shop, did not think this was funny.", 0.5,
     {**T, "el_text": "[dryly] Mister Bramble, who ran the umbrella shop, did not think this was funny."}),
    ("n06", "He hadn't sold a single umbrella in six months.", 0.35, {**T, "el_text": "He hadn't sold a single umbrella in six months."}),
    ("n07", "So one stormy night, he hid behind the post box, and waited.", 0.55,
     {**T, "el_text": "[lowering voice] So one stormy night, he hid behind the post box... and waited."}),
    ("n08", "At three in the morning, a man in a long grey coat came down the street, pushing a cart full of red umbrellas.", 0.6,
     {**T, "el_text": "[suspenseful] At three in the morning, a man in a long grey coat came down the street... pushing a cart full of red umbrellas."}),
    ("n09", "Mr. Bramble jumped out.", 0.45, {**T, "el_text": "[quickly] Mister Bramble jumped out."}),
    ("b1", "Who are you?", 0.15, {**BRAMBLE, "el_text": "[shouting] Who ARE you?!"}),
    ("n10", "The man sighed, and took off his hat.", 0.5, {**T, "el_text": "[softly] The man sighed... and took off his hat."}),
    ("n11", "It was the weatherman.", 0.45, {**T, "el_text": "[delighted] It was the weatherman."}),
    ("n12", "For thirty years, every time he said sunny, and it rained, he bought one umbrella for every person he got wet.", 0.55,
     {**T, "el_text": "[warmly] For thirty years, every time he said 'sunny'... and it rained... he bought one umbrella for every person he got wet."}),
    ("w1", "That's twelve thousand umbrellas. I'm wrong a lot.", 0.3,
     {**WEATHER, "el_text": "[sheepish] That's twelve thousand umbrellas. [sighs] I'm wrong a lot."}),
    ("n13", "Mr. Bramble looked at the cart. Then at his empty shop.", 0.55,
     {**T, "el_text": "[thoughtfully] Mister Bramble looked at the cart. Then at his empty shop."}),
    ("n14", "The next morning, the shop had a new sign.", 0.5, {**T, "el_text": "[brightly] The next morning, the shop had a new sign."}),
    ("n15", "And that night, the forecast said:", 0.7, {**T, "el_text": "[amused] And that night, the forecast said:"}),
    ("w2", "Sunny. Bring an umbrella.", 0.25, {**WEATHER, "el_text": "[cheerful] Sunny! ... Bring an umbrella."}),
]

WHITE_WORDS = set()
VOICE = "boy"
TAIL_SECONDS = 2.4
EXTRA_WORDS = {"bramble": "B R AE M B AH L"}
CAPTION_MERGE = {}
