# Narration script for "In This Town - The Slowest Kid in Town" (Part 46). Action/underdog with a big heart.
# The rule: every time you help someone, you get a tiny bit faster, forever (Grandma is eighty and jogs past the bus;
# the mailman brings your letters before you've written them). I'm the slowest kid in town: every time someone needs
# help I run over as fast as I can, and someone faster always gets there first, so I never help anyone and never get
# faster. The real feeling: always being last, and nobody stopping for you when you fall. Once a year, the Town Dash:
# the winner rings the town bell. Brad has won five years running; he has never helped anyone, he just has really
# expensive gold shoes. The race: everyone is so busy racing that nobody helps anybody, so for the first time I get
# there first (a kid's balloon, Mrs. Lee's apples, the bakery's giant donut rolling down Main Street): whoosh, whoosh.
# Brad's shoelace (the clue, untied in his first shots) trips him in front of the finish line; every runner runs
# past him. I could finally win. I stop and tie his shoe (double knot), get the biggest whoosh of my life and take
# Brad over the line with me: a tie. Brad helps someone back for the first time. We ring the bell together, and next
# year's race takes six hours. The last line ("Because in this town...") runs into the first.
# Each entry: (id, text, pause_before_seconds, options)

GRANDMA = {"voice": "af_sarah", "el_role": "old_woman", "gain": 1.2}
LEE = {"voice": "af_nicole", "el_role": "woman", "gain": 1.15}
BRAD = {"voice": "am_liam", "el_role": "kid_boy2", "gain": 1.25}
ORTIZ = {"voice": "am_eric", "el_role": "man", "gain": 1.1}
KID = {"voice": "af_sky", "el_role": "toddler", "gain": 1.2}
BAKER = {"voice": "am_fenrir", "el_role": "shopkeeper", "gain": 1.15}

LINES = [
    ("l01", "In this town, every time you help someone, you get a tiny bit faster. Forever.", 0.15,
     {"range": 1.3, "el_text": "[excited] In this town, every time you help someone, you get a tiny bit faster. [playfully] Forever."}),
    ("l02", "My grandma has helped so many people, she's eighty, and she jogs past the bus.", 0.4,
     {"range": 1.3, "el_text": "[laughs] My grandma has helped so many people, she's eighty... and she jogs past the bus!"}),
    ("gm0", "Morning, driver!", 0.1, {**GRANDMA, "el_text": "[cheerful, a little out of breath] Morning, driver!"}),
    ("l03", "The mailman has helped so many people, he brings your letters before you've even written them.", 0.4,
     {"range": 1.3, "el_text": "[excited] The mailman has helped so many people, he brings your letters [laughs] before you've even written them!"}),
    ("le0", "But I haven't written it yet!", 0.1, {**LEE, "el_text": "[confused] But I haven't written it yet!"}),
    ("l04", "And me? I'm the slowest kid in this whole town.", 0.5,
     {"range": 1.15, "el_text": "[deadpan] And me? [sighs] I'm the slowest kid in this whole town."}),
    ("l05", "Every time somebody needs help, I run over as fast as I can, and somebody faster always gets there first.", 0.35,
     {"range": 1.25, "el_text": "[determined] Every time somebody needs help, I run over as fast as I can... [frustrated] and somebody faster always gets there first."}),
    ("l06", "So I never get to help anyone. And I never get any faster.", 0.4,
     {"range": 1.05, "el_text": "[sadly, softly] So I never get to help anyone. And I never get any faster."}),
    ("l07", "Once a year, the whole town has a race. The Town Dash. And the winner gets to ring the town bell.", 0.5,
     {"range": 1.3, "el_text": "[excited] Once a year, the whole town has a race. The Town Dash! [amazed] And the winner gets to ring the town bell."}),
    ("l08", "Brad has won it five years in a row. He's never helped anybody. He just has really, really expensive shoes.", 0.4,
     {"range": 1.25, "el_text": "[annoyed] Brad has won it five years in a row. He's never helped anybody. [deadpan] He just has really, really expensive shoes."}),
    ("b0", "Gold sneakers, slowpoke. Try to keep up.", 0.2, {**BRAD, "el_text": "[cocky, smug] Gold sneakers, slowpoke. Try to keep up."}),
    ("o0", "On your marks! Get set! Go!", 0.35, {**ORTIZ, "el_text": "[shouting into a megaphone] On your marks! Get set! [shouting] GO!"}),
    ("l09", "Everybody shot off like rockets. And me? Last. Like always.", 0.25,
     {"range": 1.2, "el_text": "[excited] Everybody shot off like rockets! [deadpan] And me? Last. Like always."}),
    ("l10", "But then I noticed something. Everybody was so busy racing, nobody was helping anybody.", 0.45,
     {"range": 1.25, "el_text": "[curious] But then I noticed something. [whispering, excited] Everybody was so busy racing... nobody was helping anybody."}),
    ("l11", "A little kid's balloon flew away. So I jumped, and I caught it.", 0.35,
     {"range": 1.3, "el_text": "[excited] A little kid's balloon flew away! So I jumped... [proud] and I caught it!"}),
    ("k0", "Thank you!", 0.15, {**KID, "el_text": "[happy, squeaky] Thank you!"}),
    ("l12", "And whoosh! I got a tiny bit faster.", 0.2, {"range": 1.3, "el_text": "[amazed] And WHOOSH! [excited] I got a tiny bit faster!"}),
    ("l13", "Mrs. Lee dropped all her apples. I picked up every single one. Whoosh! Faster!", 0.35,
     {"range": 1.3, "el_text": "[excited] Mrs. Lee dropped all her apples! I picked up every single one. [shouting, excited] Whoosh! Faster!"}),
    ("l14", "Then the giant donut rolled off the bakery roof!", 0.3, {"range": 1.3, "el_text": "[shouting] Then the giant donut rolled off the bakery roof!"}),
    ("bk0", "My donut!", 0.1, {**BAKER, "el_text": "[panicked, shouting] My donut!"}),
    ("l15", "I stopped it with both hands. Whoosh! Way faster!", 0.2,
     {"range": 1.3, "el_text": "[straining, then excited] I stopped it with both hands! [shouting, excited] Whoosh! Way faster!"}),
    ("l16", "I passed the bus. I passed the mailman. I passed Grandma!", 0.25,
     {"range": 1.3, "el_text": "[excited, fast] I passed the bus! I passed the mailman! [laughs] I passed Grandma!"}),
    ("gm1", "That's my boy!", 0.1, {**GRANDMA, "el_text": "[cheering, proud] That's my boy!"}),
    ("l17", "Until there was only Brad. And the finish line.", 0.35, {"range": 1.25, "el_text": "[determined, intense] Until there was only Brad. And the finish line."}),
    ("l18", "And then, Brad's shoelace.", 0.45, {"range": 1.2, "el_text": "[gasps] And then... Brad's shoelace."}),
    ("l19", "He went flat on his face. In front of the whole town. And every single runner ran right past him.", 0.3,
     {"range": 1.15, "el_text": "[shocked] He went flat on his face. In front of the whole town. [sadly] And every single runner ran right past him."}),
    ("l20", "Nobody had ever stopped for Brad. Not once.", 0.45, {"range": 1.0, "el_text": "[softly, sadly] Nobody had ever stopped for Brad. [whispers] Not once."}),
    ("l21", "The finish line was right there. I could finally win. For the first time in my whole life.", 0.45,
     {"range": 1.2, "el_text": "[intense, breathless] The finish line was right there. I could finally win. [emotional] For the first time in my whole life."}),
    ("l22", "But I stopped.", 0.6, {"range": 1.05, "el_text": "[softly] But I stopped."}),
    ("b1", "Why'd you stop?", 0.35, {**BRAD, "el_text": "[confused, hurt, quiet] Why'd you stop?"}),
    ("l23", "Because you needed help.", 0.35, {"range": 1.1, "el_text": "[warmly, kind] Because you needed help."}),
    ("l24", "I tied his shoe. Double knot. And I got the biggest whoosh of my whole life. So big, I took Brad with me!", 0.45,
     {"range": 1.3, "el_text": "[warmly] I tied his shoe. Double knot. [amazed] And I got the biggest whoosh of my whole life. [shouting, excited] So big, I took Brad with me!"}),
    ("o1", "It's a tie!", 0.15, {**ORTIZ, "el_text": "[shouting into a megaphone, amazed] It's a TIE!"}),
    ("l25", "And for the first time ever, Brad helped somebody back.", 0.45, {"range": 1.2, "el_text": "[warmly, amazed] And for the first time ever... Brad helped somebody back."}),
    ("b2", "Whoa. That feels good.", 0.3, {**BRAD, "el_text": "[amazed, quiet, smiling] Whoa. That feels good."}),
    ("l26", "That night, Brad and I rang the town bell together.", 0.45, {"range": 1.3, "el_text": "[happy, proud] That night, Brad and I rang the town bell together."}),
    ("l27", "And next year's race took six hours. Nobody finished. Everybody kept stopping to help everybody.", 0.5,
     {"range": 1.3, "el_text": "[laughs] And next year's race took six hours. Nobody finished! [playfully] Everybody kept stopping to help everybody."}),
    ("o2", "Is anyone going to finish?", 0.15, {**ORTIZ, "el_text": "[exasperated, shouting into a megaphone] Is ANYONE going to finish?!"}),
    ("l28", "Best race ever. Because in this town,", 0.4, {"range": 1.3, "el_text": "[happy] Best race ever. [playfully, mysterious] Because in this town..."}),
]

WHITE_WORDS = set()
VOICE = "boy"
TAIL_SECONDS = 2.8
EXTRA_WORDS = {"slowpoke": "S L OW P OW K", "whoosh": "W UW SH", "brad's": "B R AE D Z"}
CAPTION_MERGE = {}
