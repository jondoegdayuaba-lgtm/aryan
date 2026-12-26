# Narration script for "You Pick What Happens #2: A bee lands on Kai's arm", the cartoon version (Dec 26: the user said
# "stop the realisic and make it like before", then "Make cartoon version"). Same facts as the realistic script
# (you-pick/ep2/lines.json), told in our bright blocky In This Town style with the approved narrator.
# The viewers vote in the comments: A) swat it away fast, B) freeze, stay calm and let it fly off. (B is right: a honeybee
# only stings when she feels attacked; her barbed stinger stays in skin and she dies; the sting releases a banana-like
# alarm smell that calls other bees. Part 2 shows the winning choice first, then the right answer.)
# Each entry: (id, text, pause_before_seconds, options)

LINES = [
    ("h01", "Kai was eating his jam sandwich, when a bee landed right on his arm!", 0.1,
     {"range": 1.3, "el_text": "[gasps] Kai was eating his jam sandwich... when a bee landed right on his arm!"}),
    ("l01", "Don't panic. Here's what's really going on.", 0.3,
     {"range": 1.1, "el_text": "[whispers] Don't panic. Here's what's really going on."}),
    ("l02", "A honeybee doesn't want to sting you. Her stinger has tiny hooks, so it gets stuck in your skin, and the bee dies. It's her very last move.", 0.35,
     {"range": 1.2, "el_text": "[curious] A honeybee doesn't want to sting you. Her stinger has tiny hooks, so it gets stuck in your skin... and the bee dies. [softly] It's her very last move."}),
    ("l03", "She only stings if she thinks she's being attacked. And when she does, she lets out a smell, like bananas, that tells the other bees: come help!", 0.35,
     {"range": 1.3, "el_text": "[dramatic] She only stings if she thinks she's being attacked. And when she does, she lets out a smell, like bananas, that tells the other bees: [shouting] come help!"}),
    ("l04", "Most of the time, she's just looking for flowers. Or she smelled Kai's jam sandwich.", 0.35,
     {"range": 1.3, "el_text": "[excited] Most of the time, she's just looking for flowers. [giggles] Or she smelled Kai's jam sandwich."}),
    ("l05", "But right now, she's walking up his arm.", 0.3,
     {"range": 1.1, "el_text": "[nervous, whispering] But right now... she's walking up his arm..."}),
    ("l06", "So what should Kai do? A: swat it away, fast! Or B: freeze, stay calm, and let it fly off.", 0.4,
     {"range": 1.35, "el_text": "[excited] So what should Kai do? A: swat it away, fast! Or B: freeze, stay calm, and let it fly off."}),
    ("l07", "Comment A or B. The top comment decides what Kai does next!", 0.35,
     {"range": 1.3, "el_text": "[playfully] Comment A or B. The top comment decides what Kai does next!"}),
]

WHITE_WORDS = set()
VOICE = "boy"
TAIL_SECONDS = 2.5
EXTRA_WORDS = {"kai": "K AY", "kai's": "K AY Z", "honeybee": "HH AH N IY B IY"}
CAPTION_MERGE = {}
