# Narration script for "In This Town - The Toaster Robot" (Part 16).
# Funny + heartfelt underdog story, boy narrator. Bolt the robot only ever says "Toast." (until the end).
# Each entry: (id, text, pause_before_seconds, options)

BOLT = {"voice": "am_echo", "speed": 0.82, "fx": {"formant": 1.0, "median": 118, "range": 0.05, "robot": 62}}

LINES = [
    ("l01", "In this town, every kid gets a robot on their tenth birthday.", 0.15, {"el_text": "[cheerfully] In this town, every kid gets a robot on their tenth birthday!"}),
    ("l02", "Jake's robot can fly.", 0.35, {"el_text": "[excited] Jake's robot can fly!"}),
    ("l03", "Emma's robot does all of her homework.", 0.3, {"el_text": "[playfully] Emma's robot does all of her homework."}),
    ("l04", "And Brad, the mayor's son, got a robot the size of a house.", 0.35, {"el_text": "[amazed] And Brad, the mayor's son, got a robot the size of a house!"}),
    ("l05", "But my family's broke. So for my birthday, Grandpa built me one. In his garage.", 0.6, {"el_text": "[deadpan] But my family's broke. [proudly] So for my birthday, Grandpa built me one. In his garage!"}),
    ("l06", "He was an old toaster, with two mops for arms, and tennis balls for eyes.", 0.4, {"el_text": "[giggles] He was an old toaster, with two mops for arms, and tennis balls for eyes!"}),
    ("l07", "His name was Bolt. And he could only do one thing.", 0.4, {"el_text": "[playfully] His name was Bolt. And he could only do one thing."}),
    ("b1", "Toast.", 0.45, {**BOLT, "el_text": "[deadpan] Toast."}),
    ("l08", "I asked him to carry my backpack.", 0.6, {"el_text": "[curious] I asked him to carry my backpack."}),
    ("b2", "Toast.", 0.3, {**BOLT, "el_text": "[deadpan] Toast."}),
    ("l09", "I asked him to help with my math homework.", 0.45, {"el_text": "[playfully] I asked him to help with my math homework."}),
    ("b3", "Toast.", 0.3, {**BOLT, "el_text": "[deadpan] Toast…"}),
    ("l10", "When Brad's robot stepped on my bike, Bolt rolled right up to it, and said,", 0.5, {"el_text": "[excited] When Brad's robot stepped on my bike, Bolt rolled right up to it, and said,"}),
    ("b4", "Toast.", 0.35, {**BOLT, "el_text": "[proudly] Toast!"}),
    ("l11", "Everyone laughed. Brad called him Junkbot. And the name stuck.", 0.55, {"el_text": "[nervously] Everyone laughed. [sighs] Brad called him Junkbot. And the name stuck."}),
    ("l12", "At the robot race, Bolt came last. By forty minutes.", 0.45, {"el_text": "[giggles] At the robot race, Bolt came last. [deadpan] By forty minutes."}),
    ("l13", "So one night, I said it. I wish I just had a normal robot.", 0.6, {"speed": 0.95, "el_text": "[sighs] So one night, I said it. [sad] I wish I just had a normal robot."}),
    ("l14", "The next morning, Bolt was gone. He left me one piece of toast. It said, sorry kid.", 0.7, {"speed": 0.95, "el_text": "[softly] The next morning, Bolt was gone. He left me one piece of toast. It said, sorry kid."}),
    ("l15", "I searched the whole town. And I found him at the junkyard,", 0.55, {"el_text": "[nervously] I searched the whole town. [gasps] And I found him at the junkyard,"}),
    ("l16", "taping a fan, an umbrella and a car horn to himself. Trying to be a normal robot. For me.", 0.2, {"speed": 0.95, "el_text": "[giggles] taping a fan, an umbrella and a car horn to himself. [softly] Trying to be a normal robot. For me."}),
    ("l17", "I told him I didn't want a normal robot. I wanted him.", 0.6, {"speed": 0.93, "el_text": "[softly] I told him I didn't want a normal robot. [proudly] I wanted him!"}),
    ("l18", "Then came the Robot Championship. The whole town was there.", 0.8, {"el_text": "[excited] Then came the Robot Championship! The whole town was there!"}),
    ("l19", "But when Brad's giant robot stepped into the arena, its eyes turned red.", 0.35, {"el_text": "[gasps] But when Brad's giant robot stepped into the arena, its eyes turned red!"}),
    ("l20", "It smashed the stage. It smashed the cotton candy stand. And it was heading for the crowd.", 0.35, {"speed": 1.04, "el_text": "[excited] It smashed the stage. It smashed the cotton candy stand! And it was heading for the crowd!"}),
    ("l21", "Jake's robot got swatted like a fly. Emma's robot tried to talk to it. It did not work.", 0.4, {"el_text": "[laughs] Jake's robot got swatted like a fly. [deadpan] Emma's robot tried to talk to it. It did not work."}),
    ("l22", "Its off switch was on top of its head. Forty feet up.", 0.45, {"el_text": "[nervously] Its off switch was on top of its head. Forty feet up!"}),
    ("l23", "Then Bolt rolled forward. He turned his toast dial all the way up to ten,", 0.6, {"speed": 0.95, "el_text": "[whispers] Then Bolt rolled forward. [excited] He turned his toast dial all the way up to ten,"}),
    ("l24", "and popped.", 0.35, {"speed": 0.95, "el_text": "[amazed] and popped!"}),
    ("l25", "He flew higher than any toast in history, and landed right on the switch.", 0.45, {"el_text": "[excited] He flew higher than any toast in history, and landed right on the switch!"}),
    ("l26", "The whole town went crazy.", 0.9, {"el_text": "[laughing] The whole town went crazy!"}),
    ("l27", "Bolt won the championship. Brad even asked if Bolt could teach his robot to make toast.", 0.4, {"el_text": "[proudly] Bolt won the championship! [giggles] Brad even asked if Bolt could teach his robot to make toast."}),
    ("l28", "And for the first time ever, Bolt said a different word.", 0.45, {"el_text": "[curious] And for the first time ever, Bolt said a different word."}),
    ("b5", "No.", 0.55, {**BOLT, "el_text": "[deadpan] No."}),
    ("l29", "Now every kid wants a toaster robot. But last night, I caught Bolt in the kitchen, teaching our microwave to walk.", 0.8, {"el_text": "[cheerfully] Now every kid wants a toaster robot! [mischievously] But last night, I caught Bolt in the kitchen, teaching our microwave to walk."}),
]

WHITE_WORDS = set()
VOICE = "boy"
TAIL_SECONDS = 2.6
EXTRA_WORDS = {"junkbot": "JH AH NG K B AA T"}
CAPTION_MERGE = {}
