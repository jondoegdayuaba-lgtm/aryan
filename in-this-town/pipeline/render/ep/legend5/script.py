# Narration script for "Town Legends #5: The Lost and Found" (a snowy winter legend).
# The storyteller format: one warm adult narrator tells the legend; Mia and old Mr. Pip speak in their own voices.
# Each entry: (id, text, pause_before_seconds, options)

T = {"el_role": "storyteller"}
MIA = {"voice": "af_bella", "speed": 1.05, "el_role": "kid_girl", "gain": 1.3}
PIP = {"voice": "am_michael", "el_role": "old_man", "gain": 1.2}

LINES = [
    ("n01", "In this town, the Lost and Found at the train station always has the thing you lost.", 0.15,
     {**T, "el_text": "[mysteriously, like telling a legend] In this town, the Lost and Found at the train station... always has the thing you lost."}),
    ("n02", "Even if you lost it on the other side of town. Even if you only lost it last night.", 0.4,
     {**T, "el_text": "Even if you lost it on the other side of town. [lowering voice] Even if you only lost it... last night."}),
    ("n03", "When Mia lost her lucky red mitten at the frozen pond, it was in the box by morning. Folded. And still warm.", 0.45,
     {**T, "el_text": "When Mia lost her lucky red mitten at the frozen pond, it was in the box by morning. [slowly] Folded. And still warm."}),
    ("n04", "Mia, who was nine, decided to find out who was putting it there.", 0.45,
     {**T, "el_text": "[amused] Mia, who was nine, decided to find out who was putting it there."}),
    ("n05", "So one snowy night, she hid behind the ticket booth, and waited.", 0.4,
     {**T, "el_text": "So one snowy night, she hid behind the ticket booth... and waited."}),
    ("n06", "At midnight, a little flashlight came bobbing down the empty platform.", 0.45,
     {**T, "el_text": "[whispering, suspenseful] At midnight... a little flashlight came bobbing down the empty platform."}),
    ("n07", "It was old Mr. Pip, the station master, with a sack full of lost mittens, keys and teddy bears.", 0.5,
     {**T, "el_text": "[surprised, delighted] It was old Mister Pip, the station master... with a sack full of lost mittens, keys and teddy bears!"}),
    ("m1", "Mr. Pip?! You find all of them?", 0.3, {**MIA, "el_text": "[gasps, amazed] Mister Pip?! You find ALL of them?"}),
    ("p1", "Every single night. I walk the whole town, end to end.", 0.3,
     {**PIP, "el_text": "[chuckles warmly] Every single night. I walk the whole town, end to end."}),
    ("p2", "When I was your age, I lost my dad's watch on this platform. Never found it. So nobody in this town should ever lose anything again.", 0.35,
     {**PIP, "el_text": "[softly] When I was your age, I lost my dad's watch on this platform. Never found it. [gently] So nobody in this town should ever lose anything again."}),
    ("n08", "Mia thought about that the whole way home.", 0.45,
     {**T, "el_text": "[thoughtfully] Mia thought about that... the whole way home."}),
    ("n09", "The next night, when Mr. Pip came back to the station, the whole town was waiting on the platform. With flashlights.", 0.4,
     {**T, "el_text": "The next night, when Mister Pip came back to the station... the whole town was waiting on the platform. [warmly] With flashlights."}),
    ("m2", "Your turn to find something!", 0.3, {**MIA, "el_text": "[excited, beaming] Your turn to find something!"}),
    ("n10", "They searched every bench, every corner, every crack. And under the very last board, something glinted.", 0.3,
     {**T, "el_text": "[excited] They searched every bench, every corner, every crack. [hushed] And under the very last board... something glinted."}),
    ("n11", "A little silver watch. Lost for sixty years. And somebody had finally found his thing.", 0.45,
     {**T, "el_text": "[warmly, moved] A little silver watch. Lost for sixty years. And somebody had finally found HIS thing."}),
    ("n12", "Now Mia helps him on his walk every night. Which is why the Lost and Found also has things nobody lost. Like her brother's homework.", 0.5,
     {**T, "el_text": "Now Mia helps him on his walk every night. [chuckles] Which is why the Lost and Found also has things nobody lost... Like her brother's homework."}),
]

WHITE_WORDS = set()
VOICE = "boy"
TAIL_SECONDS = 2.4
EXTRA_WORDS = {}
CAPTION_MERGE = {}
