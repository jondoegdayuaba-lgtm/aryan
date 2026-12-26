# Narration script for "You Pick What Happens #3: A jellyfish stings Kai", the cartoon version (Dec 26: made the same
# way as the cartoon bee episode, pick2). Same checked facts as the realistic script (you-pick/ep3/lines.json), told in
# our bright blocky In This Town style with the approved ElevenLabs boy narrator.
# The viewers vote in the comments: A) splash it with fresh water from his bottle, B) rinse it with sea water.
# (Part 2 gives the answer; nothing in this part shows or hints which one is right.)
# Each entry: (id, text, pause_before_seconds, options)

LINES = [
    ("h01", "Kai was splashing in the sea, when something zapped his leg! Ow!", 0.1,
     {"range": 1.3, "el_text": "[gasps] Kai was splashing in the sea... when something zapped his leg! [shouts] Ow!"}),
    ("l01", "That was a jellyfish. And it didn't even mean to.", 0.25,
     {"range": 1.1, "el_text": "[serious] That was a jellyfish. And it didn't even mean to."}),
    ("l02", "Jellyfish don't have brains. Their tentacles are covered in thousands of tiny harpoons, coiled up like springs. Touch one, and they fire, in less than a millionth of a second!", 0.3,
     {"range": 1.25, "el_text": "[curious] Jellyfish don't have brains. Their tentacles are covered in thousands of tiny harpoons, coiled up like springs. Touch one... and they fire, in less than a millionth of a second!"}),
    ("l03", "And here's the sneaky part: lots of those harpoons are still stuck on Kai's skin, loaded, and ready to fire again.", 0.3,
     {"range": 1.3, "el_text": "[dramatic] And here's the sneaky part: lots of those harpoons are still stuck on Kai's skin... loaded, and ready to fire again."}),
    ("l04", "Good news? Most beach jellyfish are mild. It stings, it goes red, and then it fades.", 0.3,
     {"range": 1.3, "el_text": "[excited] Good news? Most beach jellyfish are mild. It stings, it goes red... and then it fades."}),
    ("l05", "But right now, it really, really hurts.", 0.2,
     {"range": 1.1, "el_text": "[nervous] But right now, it really, really hurts..."}),
    ("l06", "So what should Kai do? A: splash it with fresh water from his bottle! Or B: rinse it with sea water.", 0.35,
     {"range": 1.35, "el_text": "[excited] So what should Kai do? A: splash it with fresh water from his bottle! Or B: rinse it with sea water."}),
    ("l07", "Comment A or B. The top comment decides what Kai does next!", 0.3,
     {"range": 1.3, "el_text": "[playfully] Comment A or B. The top comment decides what Kai does next!"}),
]

WHITE_WORDS = set()
VOICE = "boy"
TAIL_SECONDS = 2.5
EXTRA_WORDS = {"kai": "K AY", "kai's": "K AY Z", "jellyfish": "JH EH L IY F IH SH"}
CAPTION_MERGE = {}
