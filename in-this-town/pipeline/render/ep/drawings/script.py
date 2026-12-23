# Narration script for "In This Town - Ruby's Drawings" (Part 31).
# The rule: everything you draw comes to life, until sunset.
# Tyler, the best artist in school, rides a rocket skateboard he drew himself. My little sister Ruby is six, and her
# drawings are... not good: a cat that's a circle with legs (it rolls), a dog with five legs (it can't decide which one
# to use), a bird that's just a scribble (it buzzes). Everybody laughs at Ruby's drawings. Even me.
# Then, at the Town Art Fair, Tyler draws his masterpiece: a giant, perfect T-rex. It roars and stomps into the fair:
# it eats the cotton candy, pops the bouncy castle, sits on the mayor's car. The grown-ups draw a cage; it eats the cage.
# Tyler draws a bigger cage; it eats Tyler's pencil. Then Ruby picks up a crayon and draws a mommy T-rex: pink, lumpy,
# one eye bigger than the other, and arms way too long. Long enough for a hug. The T-rex just wanted its mom.
# At sunset everything turns back into paper. That night Ruby draws me: noodle arms, giant head, a crown that says
# BEST BROTHER. It's a terrible drawing. I'm keeping it forever.
# Boy narrator (the big brother) with voice acting.
# Each entry: (id, text, pause_before_seconds, options)

NARRATOR = {"range": 1.22}

def ch(voice, formant, median, speed=1.0, rng=1.6, gain=1.3, shaky=None):
    fx = {"formant": formant, "median": median, "range": rng}
    if shaky: fx["shaky"] = shaky
    return {"voice": voice, "speed": speed, "fx": fx, "gain": gain}

TYLER = ch("am_liam", 1.12, 228, 1.06, 2.0, 1.3)
TYLER_SAD = ch("am_liam", 1.12, 236, 0.98, 2.4, 1.35)
TYLER_SOFT = ch("am_liam", 1.12, 220, 0.9, 1.5, 1.4)
RUBY = ch("af_heart", 1.26, 360, 0.98, 1.6, 1.5)

LINES = [
    ("l01", "In this town, everything you draw comes to life. Until sunset.", 0.15, {"range": 1.3, "pitch": 0.3, "el_text": "[cheerfully] In this town, everything you draw comes to life. [playfully] Until sunset!"}),
    ("l02", "So Tyler, the best artist in my school, rides a skateboard with rockets on it.", 0.45, {"range": 1.3, "pitch": 0.2, "el_text": "[amazed] So Tyler, the best artist in my school, rides a skateboard with rockets on it!"}),
    ("t0", "Later, losers!", 0.2, {**TYLER, "el_text": "[smugly] Later, losers!"}),
    ("l03", "My little sister Ruby is six. Her drawings look like... this.", 0.7, {"range": 1.25, "el_text": "[playfully] My little sister Ruby is six. [deadpan] Her drawings look like... this."}),
    ("l04", "Her cat is a circle with legs, so it just rolls everywhere.", 0.45, {"range": 1.3, "pitch": 0.2, "el_text": "[laughs] Her cat is a circle with legs, so it just rolls everywhere!"}),
    ("l05", "Her dog has five legs, and it can never decide which one to use.", 0.4, {"range": 1.3, "pitch": 0.2, "el_text": "[giggles] Her dog has five legs, and it can never decide which one to use."}),
    ("l06", "And her bird is just a scribble.", 0.4, {"range": 1.25, "el_text": "[laughing] And her bird is just a scribble."}),
    ("ru1", "It's a bird!", 0.9, {**RUBY, "el_text": "[proudly] It's a bird!"}),
    ("l07", "Everybody laughs at Ruby's drawings.", 0.45, {"range": 1.15, "el_text": "[sighs] Everybody laughs at Ruby's drawings."}),
    ("l08", "Even me.", 0.35, {"range": 1.05, "speed": 0.9, "el_text": "[softly] Even me."}),
    ("l09", "Then came the Town Art Fair, and Tyler drew his masterpiece.", 0.9, {"range": 1.25, "el_text": "[excited] Then came the Town Art Fair, and Tyler drew his masterpiece!"}),
    ("l10", "A T-rex. A giant, perfect T-rex.", 0.4, {"range": 1.35, "pitch": 0.2, "el_text": "[amazed] A T-rex. A giant, perfect T-rex!"}),
    ("l11", "Then it roared... and stomped right into the fair.", 1.1, {"range": 1.3, "speed": 1.02, "el_text": "[gasps] Then it roared... and stomped right into the fair!"}),
    ("l12", "It ate the cotton candy. It popped the bouncy castle. It sat on the mayor's car.", 0.35, {"range": 1.3, "pitch": 0.2, "el_text": "[laughs] It ate the cotton candy. It popped the bouncy castle. It sat on the mayor's car!"}),
    ("l13", "The grown-ups drew a cage. It ate the cage.", 0.45, {"range": 1.3, "pitch": 0.2, "el_text": "[playfully] The grown-ups drew a cage. [deadpan] It ate the cage."}),
    ("l14", "Tyler drew a bigger cage. It ate Tyler's pencil.", 0.4, {"range": 1.3, "pitch": 0.2, "el_text": "[giggles] Tyler drew a bigger cage. It ate Tyler's pencil!"}),
    ("t1", "My pencil!", 0.25, {**TYLER_SAD, "el_text": "[whining] My pencil!"}),
    ("l15", "Then Ruby picked up a crayon.", 0.7, {"range": 1.15, "speed": 0.95, "el_text": "[curious] Then Ruby picked up a crayon."}),
    ("t2", "Not you! You can't even draw!", 0.25, {**TYLER, "el_text": "[mocking] Not you! You can't even draw!"}),
    ("l16", "And she drew... a mommy T-rex.", 0.45, {"range": 1.2, "speed": 0.95, "el_text": "[whispers] And she drew... a mommy T-rex."}),
    ("l17", "A really bad one. Pink. Lumpy. One eye bigger than the other. And arms that were way too long.", 0.45, {"range": 1.3, "pitch": 0.2, "el_text": "[giggles] A really bad one. Pink. Lumpy. One eye bigger than the other. [laughs] And arms that were way too long."}),
    ("l18", "Long enough for a hug.", 0.45, {"range": 1.1, "speed": 0.92, "el_text": "[warmly] Long enough for a hug."}),
    ("l19", "The T-rex stopped. It didn't want to eat anything. It just wanted its mom.", 0.9, {"range": 1.15, "speed": 0.95, "el_text": "[softly] The T-rex stopped. It didn't want to eat anything. It just wanted its mom."}),
    ("t3", "That's... actually genius.", 0.4, {**TYLER_SOFT, "el_text": "[amazed] That's... actually genius."}),
    ("l20", "At sunset, every drawing in town turned back into paper.", 0.8, {"range": 1.2, "el_text": "[cheerfully] At sunset, every drawing in town turned back into paper."}),
    ("l21", "That night, Ruby drew me. Noodle arms. Giant head. And a crown that says: best brother.", 0.7, {"range": 1.2, "speed": 0.96, "el_text": "[giggles] That night, Ruby drew me. Noodle arms. Giant head. [proudly] And a crown that says: best brother."}),
    ("l22", "It's a terrible drawing. I'm keeping it forever.", 0.7, {"range": 1.1, "speed": 0.93, "el_text": "[laughs] It's a terrible drawing. [warmly] I'm keeping it forever."}),
]

WHITE_WORDS = set()
VOICE = "boy"
TAIL_SECONDS = 2.4
EXTRA_WORDS = {}
CAPTION_MERGE = {}
