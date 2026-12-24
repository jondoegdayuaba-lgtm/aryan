# Narration script for "Town Legends #2: The Snowman Who Walked" (a Christmas Eve legend).
# The storyteller format: one warm adult narrator tells the legend; Tom and old Mrs. Hollis speak in their own voices.
# Each entry: (id, text, pause_before_seconds, options)

T = {"el_role": "storyteller"}
TOM = {"voice": "am_fenrir", "el_role": "kid_boy", "gain": 1.25}
HOLLIS = {"voice": "af_sarah", "el_role": "old_woman", "gain": 1.2}

LINES = [
    ("n01", "Every winter in this town, the snowman in the square went for a walk.", 0.15,
     {**T, "el_text": "[warmly, like telling a legend] Every winter in this town, the snowman in the square... went for a walk."}),
    ("n02", "Every morning, he was standing somewhere new.", 0.4, {**T, "el_text": "[amused] Every morning, he was standing somewhere new."}),
    ("n03", "Outside the bakery. By the fire station. Once, on top of the bus stop.", 0.35,
     {**T, "el_text": "Outside the bakery. By the fire station. [chuckles] Once... on top of the bus stop."}),
    ("n04", "People said it was magic.", 0.45, {**T, "el_text": "[mysteriously] People said it was magic."}),
    ("n05", "Tom, who was eight, decided to find out.", 0.45, {**T, "el_text": "Tom, who was eight, decided to find out."}),
    ("n06", "On Christmas Eve, he crept to his window at midnight, and watched the street.", 0.5,
     {**T, "el_text": "[lowering voice] On Christmas Eve, he crept to his window at midnight... and watched the street."}),
    ("n07", "At first, nothing. Just snow.", 0.5, {**T, "el_text": "[softly] At first... nothing. Just snow."}),
    ("n08", "Then he heard it. Crunch. Crunch. Crunch.", 0.5, {**T, "el_text": "[whispering, suspenseful] Then he heard it. Crunch... crunch... crunch."}),
    ("n09", "Old Mrs. Hollis from number nine was pulling the snowman down the street on a sledge.", 0.5,
     {**T, "el_text": "[delighted] Old Missus Hollis from number nine was pulling the snowman down the street... on a sledge."}),
    ("t1", "Mrs. Hollis?", 0.3, {**TOM, "el_text": "[whispering, surprised] Missus Hollis?"}),
    ("n10", "She jumped. Then she smiled, and put a finger to her lips.", 0.35,
     {**T, "el_text": "She jumped. [softly] Then she smiled... and put a finger to her lips."}),
    ("h1", "Every winter I take him to someone who might be lonely. So they have somebody to wave to in the morning.", 0.3,
     {**HOLLIS, "el_text": "[gently, whispering] Every winter, I take him to someone who might be lonely. So they have somebody to wave to in the morning."}),
    ("n11", "Then she left him, right outside Tom's window.", 0.45, {**T, "el_text": "[softly] Then she left him... right outside Tom's window."}),
    ("n12", "Tom's dad had been working far away all winter.", 0.45, {**T, "el_text": "[gently] Tom's dad had been working far away all winter."}),
    ("n13", "Tom didn't sleep much that night.", 0.5, {**T, "el_text": "Tom didn't sleep much that night."}),
    ("n14", "And on Christmas morning, Mrs. Hollis opened her curtains, and found a brand new snowman outside her door, waving.", 0.55,
     {**T, "el_text": "[warmly] And on Christmas morning, Missus Hollis opened her curtains... and found a brand new snowman outside her door... waving."}),
    ("n15", "Around its neck was a note, in wobbly writing.", 0.45, {**T, "el_text": "Around its neck was a note, in wobbly writing."}),
    ("t2", "Now you have someone to wave to.", 0.3, {**TOM, "el_text": "[sweetly, proud] Now YOU have someone to wave to."}),
]

WHITE_WORDS = set()
VOICE = "boy"
TAIL_SECONDS = 2.4
EXTRA_WORDS = {"hollis": "HH AA L IH S"}
CAPTION_MERGE = {}
