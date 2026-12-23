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
    ("l01", "In this town, everything you draw comes to life. Until sunset.", 0.15, {"range": 1.3, "pitch": 0.3}),
    ("l02", "So Tyler, the best artist in my school, rides a skateboard with rockets on it.", 0.45, {"range": 1.3, "pitch": 0.2}),
    ("t0", "Later, losers!", 0.2, {**TYLER}),
    ("l03", "My little sister Ruby is six. Her drawings look like... this.", 0.7, {"range": 1.25}),
    ("l04", "Her cat is a circle with legs, so it just rolls everywhere.", 0.45, {"range": 1.3, "pitch": 0.2}),
    ("l05", "Her dog has five legs, and it can never decide which one to use.", 0.4, {"range": 1.3, "pitch": 0.2}),
    ("l06", "And her bird is just a scribble.", 0.4, {"range": 1.25}),
    ("ru1", "It's a bird!", 0.9, {**RUBY}),
    ("l07", "Everybody laughs at Ruby's drawings.", 0.45, {"range": 1.15}),
    ("l08", "Even me.", 0.35, {"range": 1.05, "speed": 0.9}),
    ("l09", "Then came the Town Art Fair, and Tyler drew his masterpiece.", 0.9, {"range": 1.25}),
    ("l10", "A T-rex. A giant, perfect T-rex.", 0.4, {"range": 1.35, "pitch": 0.2}),
    ("l11", "Then it roared... and stomped right into the fair.", 1.1, {"range": 1.3, "speed": 1.02}),
    ("l12", "It ate the cotton candy. It popped the bouncy castle. It sat on the mayor's car.", 0.35, {"range": 1.3, "pitch": 0.2}),
    ("l13", "The grown-ups drew a cage. It ate the cage.", 0.45, {"range": 1.3, "pitch": 0.2}),
    ("l14", "Tyler drew a bigger cage. It ate Tyler's pencil.", 0.4, {"range": 1.3, "pitch": 0.2}),
    ("t1", "My pencil!", 0.25, {**TYLER_SAD}),
    ("l15", "Then Ruby picked up a crayon.", 0.7, {"range": 1.15, "speed": 0.95}),
    ("t2", "Not you! You can't even draw!", 0.25, {**TYLER}),
    ("l16", "And she drew... a mommy T-rex.", 0.45, {"range": 1.2, "speed": 0.95}),
    ("l17", "A really bad one. Pink. Lumpy. One eye bigger than the other. And arms that were way too long.", 0.45, {"range": 1.3, "pitch": 0.2}),
    ("l18", "Long enough for a hug.", 0.45, {"range": 1.1, "speed": 0.92}),
    ("l19", "The T-rex stopped. It didn't want to eat anything. It just wanted its mom.", 0.9, {"range": 1.15, "speed": 0.95}),
    ("t3", "That's... actually genius.", 0.4, {**TYLER_SOFT}),
    ("l20", "At sunset, every drawing in town turned back into paper.", 0.8, {"range": 1.2}),
    ("l21", "That night, Ruby drew me. Noodle arms. Giant head. And a crown that says: best brother.", 0.7, {"range": 1.2, "speed": 0.96}),
    ("l22", "It's a terrible drawing. I'm keeping it forever.", 0.7, {"range": 1.1, "speed": 0.93}),
]

WHITE_WORDS = set()
VOICE = "boy"
TAIL_SECONDS = 2.4
EXTRA_WORDS = {}
CAPTION_MERGE = {}
