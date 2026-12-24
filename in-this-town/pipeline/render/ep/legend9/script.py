# Narration script for "Town Legends #9: The Paper Stars" (a snowy longest-night legend, on the same street as #2).
# The storyteller format: one warm adult narrator tells the legend; Sam (nine, new in town) and Lucy (nine, too sick to go
# out all winter) speak in their own voices. Each entry: (id, text, pause_before_seconds, options)

T = {"el_role": "storyteller"}
SAM = {"voice": "am_fenrir", "el_role": "kid_boy", "gain": 1.25}
LUCY = {"voice": "af_bella", "el_role": "kid_girl", "gain": 1.2}

LINES = [
    ("n01", "In this town, on the longest night of winter, a paper star appears on every front door.", 0.15,
     {**T, "el_text": "[mysteriously, like telling a legend] In this town, on the longest night of winter... a paper star appears on every front door."}),
    ("n02", "Inside each one is a note, written just for whoever lives there.", 0.4,
     {**T, "el_text": "Inside each one is a note... written just for whoever lives there."}),
    ("n03", "Mr. Gruber's said: best roses on the street. The baker's said: your cinnamon rolls make Mondays better.", 0.4,
     {**T, "el_text": "[amused] Mr. Gruber's said: best roses on the street. The baker's said: your cinnamon rolls make Mondays better."}),
    ("n04", "And nobody has ever caught who leaves them. Until this year.", 0.4,
     {**T, "el_text": "[hushed] And nobody has ever caught who leaves them... [dramatic] Until this year."}),
    ("n05", "Sam, who was nine, had just moved to town. He didn't think anyone here even knew his name.", 0.45,
     {**T, "el_text": "[softly] Sam, who was nine, had just moved to town. He didn't think anyone here even knew his name."}),
    ("n06", "So on the longest night, he stayed up to catch whoever it was.", 0.4,
     {**T, "el_text": "[determined] So on the longest night... he stayed up to catch whoever it was."}),
    ("n07", "At midnight, something came buzzing down the snow.", 0.45,
     {**T, "el_text": "[hushed, curious] At midnight... something came buzzing down the snow."}),
    ("n08", "A little toy car, with a paper star taped to its roof.", 0.35,
     {**T, "el_text": "[amused] A little toy car... with a paper star taped to its roof."}),
    ("n09", "It zipped from door to door, leaving a star at each one. Then it spotted Sam, and zoomed away!", 0.4,
     {**T, "el_text": "[quickening] It zipped from door to door, leaving a star at each one. [gasps] Then it spotted Sam... and zoomed away!"}),
    ("n10", "Sam grabbed his boots and chased it, all the way to the last house on the street.", 0.35,
     {**T, "el_text": "[excited] Sam grabbed his boots and chased it... all the way to the last house on the street!"}),
    ("n11", "In the window sat Lucy. She'd been too sick to go to school all winter. And her table was covered in paper stars.", 0.45,
     {**T, "el_text": "[gently] In the window sat Lucy. She'd been too sick to go to school all winter. [amazed, softly] And her table was covered in paper stars."}),
    ("s1", "You made all of them?", 0.4, {**SAM, "el_text": "[amazed] You made all of them?"}),
    ("l1", "I can't go outside. So I watch.", 0.35, {**LUCY, "el_text": "[shy] I can't go outside... so I watch."}),
    ("l2", "Mr. Gruber talks to his roses. The baker hums when she sweeps. And you forget your lunch every single morning.", 0.35,
     {**LUCY, "el_text": "[playfully] Mr. Gruber talks to his roses. The baker hums when she sweeps. [giggles] And you forget your lunch every single morning."}),
    ("s2", "How do you know that?", 0.3, {**SAM, "el_text": "[surprised] How do you know that?!"}),
    ("l3", "Your mom yells it down the whole street.", 0.3, {**LUCY, "el_text": "[laughing] Your mom yells it down the whole street!"}),
    ("n12", "Then Lucy handed him one last star. It said: want to be friends?", 0.45,
     {**T, "el_text": "[warmly] Then Lucy handed him one last star. It said... want to be friends?"}),
    ("n13", "The next morning, Sam told the whole street.", 0.45,
     {**T, "el_text": "The next morning, Sam told the whole street."}),
    ("n14", "And that night, a paper star appeared on Lucy's door. Then another. And another. Hundreds of them.", 0.4,
     {**T, "el_text": "And that night, a paper star appeared on Lucy's door. [building, amazed] Then another. And another. Hundreds of them."}),
    ("n15", "Now Sam drives the car, and Lucy writes the notes. Which is why the stars come in two kinds of handwriting.", 0.5,
     {**T, "el_text": "[warmly, a smile in the voice] Now Sam drives the car, and Lucy writes the notes. [amused] Which is why the stars come in two kinds of handwriting."}),
]

WHITE_WORDS = set()
VOICE = "boy"
TAIL_SECONDS = 2.4
EXTRA_WORDS = {}
CAPTION_MERGE = {}
