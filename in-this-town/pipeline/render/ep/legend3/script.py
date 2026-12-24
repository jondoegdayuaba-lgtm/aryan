# Narration script for "Town Legends #3: The Mailbox on the Hill".
# The storyteller format: one warm adult narrator tells the legend; Maya and old Mr. Pemberton speak in their own voices.
# Each entry: (id, text, pause_before_seconds, options)

T = {"el_role": "storyteller"}
MAYA = {"voice": "af_bella", "speed": 1.05, "el_role": "kid_girl", "gain": 1.3}
PEM = {"voice": "am_michael", "el_role": "old_man", "gain": 1.2}

LINES = [
    ("n01", "In this town, there's an old red mailbox at the top of Windy Hill.", 0.15,
     {**T, "el_text": "[mysteriously, like telling a legend] In this town, there's an old red mailbox... at the top of Windy Hill."}),
    ("n02", "It isn't connected to anything. Nobody has emptied it in thirty years.", 0.4,
     {**T, "el_text": "It isn't connected to anything. Nobody has emptied it in thirty years."}),
    ("n03", "But if you leave a letter inside, someone writes back.", 0.45,
     {**T, "el_text": "[lowering voice] But if you leave a letter inside... [whispering] someone writes back."}),
    ("n04", "Always by the next morning. Always in blue ink. Never signed.", 0.45,
     {**T, "el_text": "Always by the next morning. Always in blue ink. [mysteriously] Never signed."}),
    ("n05", "Kids asked it about homework. About lost dogs. About monsters under the bed.", 0.45,
     {**T, "el_text": "[amused] Kids asked it about homework. About lost dogs. [chuckles] About monsters under the bed."}),
    ("n06", "And every answer was kind.", 0.4, {**T, "el_text": "[warmly] And every answer was kind."}),
    ("n07", "Maya, who was nine, wanted to know who was writing them.", 0.45,
     {**T, "el_text": "Maya, who was nine, wanted to know who was writing them."}),
    ("n08", "So one night, she posted a letter, and hid behind the old oak tree.", 0.4,
     {**T, "el_text": "So one night, she posted a letter... and hid behind the old oak tree."}),
    ("n09", "Just before midnight, a little light came bobbing up the hill.", 0.5,
     {**T, "el_text": "[whispering, suspenseful] Just before midnight... a little light came bobbing up the hill."}),
    ("n10", "It was Mr. Pemberton, the town's old mailman.", 0.5,
     {**T, "el_text": "[surprised, delighted] It was Mister Pemberton... the town's old mailman."}),
    ("m1", "Mr. Pemberton?", 0.3, {**MAYA, "el_text": "[surprised, whispering] Mister Pemberton?"}),
    ("n11", "He jumped so high he nearly dropped his flashlight.", 0.3,
     {**T, "el_text": "[chuckles] He jumped so high he nearly dropped his flashlight."}),
    ("p1", "I delivered letters for forty years. When I retired, I missed them terribly. So I kept answering yours.", 0.3,
     {**PEM, "el_text": "[gently, a little embarrassed] I delivered letters for forty years. When I retired... I missed them terribly. So I kept answering yours."}),
    ("n12", "Maya promised to keep his secret.", 0.45, {**T, "el_text": "[softly] Maya promised to keep his secret."}),
    ("n13", "But the next morning, there was a letter in his mailbox. The first one in years.", 0.45,
     {**T, "el_text": "But the next morning, there was a letter in HIS mailbox. [warmly] The first one in years."}),
    ("n14", "It had just one question.", 0.4, {**T, "el_text": "It had just one question."}),
    ("m2", "Who writes back to you?", 0.3, {**MAYA, "el_text": "[sweetly] Who writes back to YOU?"}),
    ("n15", "Now, every morning, there are two letters in the red mailbox. One for the kids, and one for him.", 0.5,
     {**T, "el_text": "[warmly] Now, every morning, there are two letters in the red mailbox. One for the kids... and one for him."}),
]

WHITE_WORDS = set()
VOICE = "boy"
TAIL_SECONDS = 2.4
EXTRA_WORDS = {"pemberton": "P EH M B ER T AH N"}
CAPTION_MERGE = {}
