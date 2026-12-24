# Narration script for "Town Legends #10: The Lantern Sled" (a New Year's Eve legend: a race, a countdown and a twist).
# The storyteller format: one warm adult narrator tells the legend; Ava (ten, lost the race four years running) and her
# grandma (the lantern rider) speak in their own voices. Each entry: (id, text, pause_before_seconds, options)

T = {"el_role": "storyteller"}
AVA = {"voice": "af_bella", "speed": 1.05, "el_role": "kid_girl", "gain": 1.3}
ROSE = {"voice": "af_nicole", "el_role": "old_woman", "gain": 1.2}

LINES = [
    ("n01", "In this town, at ten seconds to midnight on New Year's Eve, a sled with a glowing lantern races down Pine Hill.", 0.15,
     {**T, "el_text": "[mysteriously, like telling a legend] In this town, at ten seconds to midnight on New Year's Eve... a sled with a glowing lantern races down Pine Hill."}),
    ("n02", "Nobody knows who rides it. And nobody has ever beaten it to the bottom.", 0.4,
     {**T, "el_text": "[hushed] Nobody knows who rides it. [dramatic] And nobody has ever beaten it to the bottom."}),
    ("n03", "They say if you do, you get one wish for the new year.", 0.4,
     {**T, "el_text": "They say if you do... you get one wish for the new year."}),
    ("n04", "Ava had raced it four years in a row. And lost. Four years in a row.", 0.45,
     {**T, "el_text": "[amused] Ava had raced it four years in a row. And lost. [dryly] Four years in a row."}),
    ("a1", "Not this year.", 0.35, {**AVA, "el_text": "[determined, fierce] Not this year."}),
    ("n05", "So she trained all year. She waxed her sled. She timed every run. She practiced her start until her mittens wore out.", 0.4,
     {**T, "el_text": "[building, excited] So she trained all year. She waxed her sled. She timed every run. She practiced her start until her mittens wore out!"}),
    ("n06", "On New Year's Eve, the whole town lined the hill.", 0.45,
     {**T, "el_text": "On New Year's Eve, the whole town lined the hill."}),
    ("n07", "Ten seconds to midnight, a lantern lit up at the top. Right beside her.", 0.4,
     {**T, "el_text": "[hushed, tense] Ten seconds to midnight... a lantern lit up at the top. [whispering] Right beside her."}),
    ("n08", "Ten! They pushed off together!", 0.35,
     {**T, "el_text": "[excited, loud] Ten! They pushed off together!"}),
    ("n09", "Seven! Neck and neck, past the old pine!", 0.2,
     {**T, "el_text": "[urgent, fast] Seven! Neck and neck, past the old pine!"}),
    ("n10", "Four! The lantern sled pulled ahead!", 0.2,
     {**T, "el_text": "[urgent, worried] Four! The lantern sled pulled ahead!"}),
    ("a2", "Come on, come on, come on!", 0.15, {**AVA, "el_text": "[straining, urgent] Come on, come on, come on!"}),
    ("n11", "Two! Ava leaned low, hit the big bump, and flew!", 0.2,
     {**T, "el_text": "[excited, fast] Two! Ava leaned low, hit the big bump... and flew!"}),
    ("n12", "One! And at the very last second, the lantern sled slowed down. Just a little.", 0.3,
     {**T, "el_text": "[excited] One! [suddenly hushed] And at the very last second... the lantern sled slowed down. Just a little."}),
    ("n13", "Ava crossed the line first. And the sky exploded with fireworks.", 0.4,
     {**T, "el_text": "[triumphant] Ava crossed the line first! And the sky exploded with fireworks!"}),
    ("a3", "Wait. Who are you?", 0.45, {**AVA, "el_text": "[breathless, curious] Wait... who are you?"}),
    ("n14", "The rider pulled down her scarf.", 0.35,
     {**T, "el_text": "[softly] The rider pulled down her scarf."}),
    ("a4", "Grandma?!", 0.35, {**AVA, "el_text": "[shocked] Grandma?!"}),
    ("g1", "Fifty years ago, I beat it too. And whoever beats it, rides it next.", 0.4,
     {**ROSE, "el_text": "[warmly, with a twinkle] Fifty years ago, I beat it too. And whoever beats it... rides it next."}),
    ("a5", "So what did you wish for?", 0.4, {**AVA, "el_text": "[curious] So what did you wish for?"}),
    ("g2", "That somebody would finally beat me.", 0.35, {**ROSE, "el_text": "[chuckles] That somebody would finally beat me."}),
    ("n15", "Now Ava rides the lantern sled. And every year, at the very last second, she slows down. Just a little.", 0.5,
     {**T, "el_text": "[warmly, a smile in the voice] Now Ava rides the lantern sled. And every year, at the very last second... she slows down. [softly] Just a little."}),
]

WHITE_WORDS = set()
VOICE = "boy"
TAIL_SECONDS = 2.4
EXTRA_WORDS = {}
CAPTION_MERGE = {}
