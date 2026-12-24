# Narration script for "Town Legends #8: The Mitten Tree" (a snowy winter-dawn legend).
# The storyteller format: one warm adult narrator tells the legend; Theo (eight) and old Mrs. Pell, the school crossing
# guard, speak in their own voices. Each entry: (id, text, pause_before_seconds, options)

T = {"el_role": "storyteller"}
THEO = {"voice": "am_fenrir", "el_role": "kid_boy", "gain": 1.25}
PELL = {"voice": "af_sarah", "el_role": "old_woman", "gain": 1.2}

LINES = [
    ("n01", "In this town, there's a tree that grows mittens.", 0.15,
     {**T, "el_text": "[mysteriously, like telling a legend] In this town... there's a tree that grows mittens."}),
    ("n02", "Every winter morning, new ones appear on the old oak in the park. Always in pairs. Always warm and dry.", 0.4,
     {**T, "el_text": "Every winter morning, new ones appear on the old oak in the park. [amused] Always in pairs. Always warm and dry."}),
    ("n03", "And nobody has ever seen who hangs them there.", 0.4,
     {**T, "el_text": "[hushed] And nobody has ever seen who hangs them there."}),
    ("n04", "Theo, who was eight, had lost his left mitten three times that winter.", 0.45,
     {**T, "el_text": "[amused] Theo, who was eight, had lost his left mitten... three times that winter."}),
    ("n05", "So one night, he set his alarm for five o'clock and watched the park from his window with his dad's binoculars.", 0.4,
     {**T, "el_text": "So one night, he set his alarm for five o'clock... and watched the park from his window, with his dad's binoculars."}),
    ("n06", "At first, nothing. Just snow.", 0.4,
     {**T, "el_text": "[whispers] At first, nothing. Just snow."}),
    ("n07", "Then a little light came bobbing through the trees.", 0.45,
     {**T, "el_text": "[hushed, curious] Then... a little light came bobbing through the trees."}),
    ("n08", "Theo pulled on his boots, woke up his dad, and ran.", 0.4,
     {**T, "el_text": "[excited, quickening] Theo pulled on his boots, woke up his dad, and ran."}),
    ("n09", "Under the oak stood Mrs. Pell, the school crossing guard, with a lantern and a basket full of mittens.", 0.45,
     {**T, "el_text": "Under the oak stood Mrs. Pell, the school crossing guard... with a lantern, and a basket full of mittens."}),
    ("p1", "Oh! You caught me.", 0.4, {**PELL, "el_text": "[surprised, then chuckles] Oh! You caught me."}),
    ("n10", "Every day on her corner, she picks up the mittens kids drop. She washes them and dries them by her fire.", 0.4,
     {**T, "el_text": "Every day on her corner, she picks up the mittens kids drop. She washes them... and dries them by her fire."}),
    ("n11", "And if one has lost its partner, she knits it a new one.", 0.3,
     {**T, "el_text": "[warmly] And if one has lost its partner... she knits it a new one."}),
    ("t1", "Is that my mitten?", 0.4, {**THEO, "el_text": "[gasps, amazed] Is that my mitten?"}),
    ("p2", "Your left one. I knitted it a brother.", 0.35, {**PELL, "el_text": "[warmly, proud] Your left one. [chuckles] I knitted it a brother."}),
    ("n12", "They didn't match at all. Theo loved them.", 0.45,
     {**T, "el_text": "[amused] They didn't match at all. [warmly] Theo loved them."}),
    ("n13", "Now the whole town hangs spare mittens, hats and scarves on the old oak, for anyone who's cold.", 0.5,
     {**T, "el_text": "[delighted] Now the whole town hangs spare mittens, hats and scarves on the old oak... for anyone who's cold."}),
    ("n14", "And every morning, there's one new pair with a little yellow star on it.", 0.45,
     {**T, "el_text": "And every morning, there's one new pair... [softly, warmly] with a little yellow star on it."}),
]

WHITE_WORDS = set()
VOICE = "boy"
TAIL_SECONDS = 2.4
EXTRA_WORDS = {}
CAPTION_MERGE = {}
