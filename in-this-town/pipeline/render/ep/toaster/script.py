# Narration script for "In This Town - The Toaster Robot" (Part 16).
# Funny + heartfelt underdog story, boy narrator. Bolt the robot only ever says "Toast." (until the end).
# Each entry: (id, text, pause_before_seconds, options)

BOLT = {"voice": "am_echo", "speed": 0.82, "fx": {"formant": 1.0, "median": 118, "range": 0.05, "robot": 62}}

LINES = [
    ("l01", "In this town, every kid gets a robot on their tenth birthday.", 0.15, {}),
    ("l02", "Jake's robot can fly.", 0.35, {}),
    ("l03", "Emma's robot does all of her homework.", 0.3, {}),
    ("l04", "And Brad, the mayor's son, got a robot the size of a house.", 0.35, {}),
    ("l05", "But my family's broke. So for my birthday, Grandpa built me one. In his garage.", 0.6, {}),
    ("l06", "He was an old toaster, with two mops for arms, and tennis balls for eyes.", 0.4, {}),
    ("l07", "His name was Bolt. And he could only do one thing.", 0.4, {}),
    ("b1", "Toast.", 0.45, BOLT),
    ("l08", "I asked him to carry my backpack.", 0.6, {}),
    ("b2", "Toast.", 0.3, BOLT),
    ("l09", "I asked him to help with my math homework.", 0.45, {}),
    ("b3", "Toast.", 0.3, BOLT),
    ("l10", "When Brad's robot stepped on my bike, Bolt rolled right up to it, and said,", 0.5, {}),
    ("b4", "Toast.", 0.35, BOLT),
    ("l11", "Everyone laughed. Brad called him Junkbot. And the name stuck.", 0.55, {}),
    ("l12", "At the robot race, Bolt came last. By forty minutes.", 0.45, {}),
    ("l13", "So one night, I said it. I wish I just had a normal robot.", 0.6, {"speed": 0.95}),
    ("l14", "The next morning, Bolt was gone. He left me one piece of toast. It said, sorry kid.", 0.7, {"speed": 0.95}),
    ("l15", "I searched the whole town. And I found him at the junkyard,", 0.55, {}),
    ("l16", "taping a fan, an umbrella and a car horn to himself. Trying to be a normal robot. For me.", 0.2, {"speed": 0.95}),
    ("l17", "I told him I didn't want a normal robot. I wanted him.", 0.6, {"speed": 0.93}),
    ("l18", "Then came the Robot Championship. The whole town was there.", 0.8, {}),
    ("l19", "But when Brad's giant robot stepped into the arena, its eyes turned red.", 0.35, {}),
    ("l20", "It smashed the stage. It smashed the cotton candy stand. And it was heading for the crowd.", 0.35, {"speed": 1.04}),
    ("l21", "Jake's robot got swatted like a fly. Emma's robot tried to talk to it. It did not work.", 0.4, {}),
    ("l22", "Its off switch was on top of its head. Forty feet up.", 0.45, {}),
    ("l23", "Then Bolt rolled forward. He turned his toast dial all the way up to ten,", 0.6, {"speed": 0.95}),
    ("l24", "and popped.", 0.35, {"speed": 0.95}),
    ("l25", "He flew higher than any toast in history, and landed right on the switch.", 0.45, {}),
    ("l26", "The whole town went crazy.", 0.9, {}),
    ("l27", "Bolt won the championship. Brad even asked if Bolt could teach his robot to make toast.", 0.4, {}),
    ("l28", "And for the first time ever, Bolt said a different word.", 0.45, {}),
    ("b5", "No.", 0.55, BOLT),
    ("l29", "Now every kid wants a toaster robot. But last night, I caught Bolt in the kitchen, teaching our microwave to walk.", 0.8, {}),
]

WHITE_WORDS = set()
VOICE = "boy"
TAIL_SECONDS = 2.6
EXTRA_WORDS = {"junkbot": "JH AH NG K B AA T"}
CAPTION_MERGE = {}
