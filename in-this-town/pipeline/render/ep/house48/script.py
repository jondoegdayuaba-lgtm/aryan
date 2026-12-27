# Narration script for "In This Town - The House That Wouldn't Let Go" (Part 48). Mystery/heartfelt.
# The rule: every house remembers everyone who has ever lived in it, and on moving day it gives you one memory back, in a
# little glowing marble (Mr. Ortiz got the day he played a tree in the school play; the mayor got the day he was stuck in
# the bathtub; Sergeant Sniffles got his very first bone; Grandma keeps hers, the day she met Grandpa, on her windowsill).
# The real feeling: your best friend is moving away, and you're so sad that you pretend you don't care.
# Finn has lived next door my whole life: six years, 2,190 days, a tin-can phone between our bedroom windows that rings
# every night at eight. His dad gets a job 300 miles away; I say "Fine. Go. I don't even care." Three days of silence.
# Moving day: Finn runs back in to say goodbye to his room, and the house slams every door and locks every window with him
# inside. The whole town tries (the mayor's 200 keys, the fire brigade's ladder, Mr. Ortiz talking "tree to wood"); in 112
# years no house has ever done this. The loop clue, in plain sight in the opening shots: the tin-can phone string between
# our windows hangs CUT, dangling from both cans. Grandma points at it: houses remember everything, even what we wish we
# hadn't said. The house isn't keeping Finn; it's waiting for us. I tie the string, say sorry through the can; "Me too";
# the door clicks open, and the house gives two marbles, one for each of us, with the same memory: Finn's moving-in day,
# a little kid crying on the steps, and little me climbing the fence with half a cookie. "I was the new kid once. You fixed
# it in one minute." Finn moves 300 miles away; no string is that long, but every night at eight my can still rings.
# The last line ("Because in this town...") runs into the first.
# Each entry: (id, text, pause_before_seconds, options)

GRANDMA = {"voice": "af_sarah", "el_role": "old_woman", "gain": 1.2}
FINN = {"voice": "am_liam", "el_role": "kid_boy", "gain": 1.25}
LITTLE = {"voice": "af_sky", "el_role": "toddler", "gain": 1.2}
MAYOR = {"voice": "am_fenrir", "el_role": "mayor", "gain": 1.15, "fx": {"formant": 0.98, "median": 112, "range": 1.6}}
ORTIZ = {"voice": "am_eric", "el_role": "man", "gain": 1.1}

LINES = [
    ("h01", "This is my best friend, Finn. His own house won't let him leave. And it's all my fault.", 0.15,
     {"range": 1.2, "el_text": "[whispers, guilty] This is my best friend, Finn. His own house won't let him leave... [sadly] and it's all my fault."}),
    ("l01", "In this town, every house remembers everyone who has ever lived in it.", 0.55,
     {"range": 1.3, "el_text": "[mysterious, excited] In this town, every house remembers everyone who has ever lived in it."}),
    ("l02", "And on moving day, it gives you one memory back. In a little glowing marble.", 0.3,
     {"range": 1.3, "el_text": "[amazed] And on moving day, it gives you one memory back... in a little glowing marble!"}),
    ("l03", "Mr. Ortiz's house gave him the day he played a tree in the school play.", 0.4,
     {"range": 1.3, "el_text": "[laughs] Mr. Ortiz's house gave him the day he played a tree in the school play."}),
    ("or0", "My finest role.", 0.1, {**ORTIZ, "el_text": "[proudly, dramatic] My finest role."}),
    ("l04", "The mayor's house gave him the day he got stuck in the bathtub.", 0.35,
     {"range": 1.3, "el_text": "[giggles] The mayor's house gave him the day he got stuck in the bathtub."}),
    ("my0", "I would like a different one!", 0.1, {**MAYOR, "el_text": "[pompous, outraged] I would like a DIFFERENT one!"}),
    ("l05", "Sergeant Sniffles got his very first bone. He buried it again. Immediately.", 0.35,
     {"range": 1.3, "el_text": "[playfully] Sergeant Sniffles got his very first bone. He buried it again. [deadpan] Immediately."}),
    ("l06", "And Grandma's old house gave her the day she met Grandpa. She keeps it on the kitchen windowsill.", 0.4,
     {"range": 1.2, "el_text": "[warmly] And Grandma's old house gave her the day she met Grandpa. She keeps it on the kitchen windowsill."}),
    ("l07", "Finn has lived next door my whole life. Six years. Two thousand one hundred and ninety days.", 0.5,
     {"range": 1.2, "el_text": "[happy] Finn has lived next door my whole life. Six years. [proudly] Two thousand, one hundred and ninety days."}),
    ("l08", "We have a tin-can phone between our bedroom windows. Every night at eight o'clock, it rings.", 0.35,
     {"range": 1.25, "el_text": "[excited] We have a tin-can phone between our bedroom windows. Every night at eight o'clock... it rings!"}),
    ("l09", "Then Finn's dad got a new job. Three hundred miles away.", 0.45,
     {"range": 1.0, "el_text": "[sadly] Then Finn's dad got a new job. [quietly] Three hundred miles away."}),
    ("l10", "And I said the worst thing I've ever said.", 0.4,
     {"range": 1.0, "el_text": "[ashamed, quietly] And I said the worst thing I've ever said."}),
    ("l11", "Fine. Go. I don't even care.", 0.25,
     {"range": 1.3, "el_text": "[angry, hurt, shouting] Fine. Go! I don't even CARE!"}),
    ("l12", "We didn't talk for three days.", 0.45,
     {"range": 0.95, "el_text": "[sadly, quietly] We didn't talk for three days."}),
    ("l13", "On Saturday, the moving truck came. Finn ran back inside, to say goodbye to his room.", 0.45,
     {"range": 1.15, "el_text": "[tense] On Saturday, the moving truck came. Finn ran back inside, to say goodbye to his room..."}),
    ("l14", "And the house slammed every door. Locked every window. With Finn still inside!", 0.2,
     {"range": 1.4, "el_text": "[dramatic, shocked] And the house SLAMMED every door. Locked every window. [shouting] With Finn still inside!"}),
    ("fn0", "Mom! The door won't open!", 0.1, {**FINN, "el_text": "[panicked, shouting] Mom! The door won't open!"}),
    ("l15", "The whole town came to help. The mayor brought every key in town. Two hundred keys. Not one worked.", 0.35,
     {"range": 1.35, "el_text": "[excited, fast] The whole town came to help! The mayor brought every key in town. Two hundred keys. [deadpan] Not one worked."}),
    ("l16", "The fire brigade tried the ladder. The window slammed in their faces.", 0.3,
     {"range": 1.35, "el_text": "[laughs] The fire brigade tried the ladder. The window slammed in their faces!"}),
    ("l17", "Mr. Ortiz tried talking to it. Tree to wood.", 0.3,
     {"range": 1.25, "el_text": "[playfully] Mr. Ortiz tried talking to it. [whispers] Tree to wood."}),
    ("or1", "Friend. Let the boy go.", 0.1, {**ORTIZ, "el_text": "[gently, very seriously] Friend... let the boy go."}),
    ("l18", "The house did not care what Mr. Ortiz thought.", 0.3,
     {"range": 1.1, "el_text": "[deadpan] The house did not care what Mr. Ortiz thought."}),
    ("l19", "In a hundred and twelve years, no house had ever done this.", 0.4,
     {"range": 1.2, "el_text": "[mysterious, worried] In a hundred and twelve years... no house had ever done this."}),
    ("gm0", "Houses remember everything, sweetheart. Even the things we wish we hadn't said.", 0.2,
     {**GRANDMA, "el_text": "[gently, warmly] Houses remember everything, sweetheart. [softly] Even the things we wish we hadn't said."}),
    ("l21", "And she pointed up. At our tin-can phone.", 0.35,
     {"range": 1.1, "el_text": "[curious, quiet] And she pointed up... at our tin-can phone."}),
    ("l22", "The string was cut. I cut it. The night Finn told me.", 0.35,
     {"range": 1.15, "el_text": "[gasps, whispers] The string was cut. [ashamed] I cut it. The night Finn told me."}),
    ("l23", "The house wasn't keeping Finn. It was waiting. For us.", 0.4,
     {"range": 1.2, "el_text": "[realizing, emotional] The house wasn't keeping Finn. It was waiting... [softly] for us."}),
    ("l24", "I ran up to my room, tied the string back together, and picked up the can.", 0.35,
     {"range": 1.35, "el_text": "[excited, fast] I ran up to my room, tied the string back together, and picked up the can!"}),
    ("l25", "Finn? I lied. I do care. I care a lot.", 0.4,
     {"range": 1.1, "el_text": "[nervous, softly] Finn? [sincere, emotional] I lied. I do care. I care a lot."}),
    ("fn1", "Me too.", 0.35, {**FINN, "el_text": "[sniffles, softly] Me too."}),
    ("l26", "Click. The front door swung open.", 0.4,
     {"range": 1.2, "el_text": "[amazed, whispers] Click. [amazed] The front door swung open."}),
    ("l27", "And the house gave a memory back. Not one marble. Two. One for Finn, and one for me.", 0.3,
     {"range": 1.3, "el_text": "[amazed] And the house gave a memory back. Not one marble... [excited] two! One for Finn... [softly] and one for me."}),
    ("l28", "It was the same memory. Finn's moving-in day, six years ago. A little kid crying on the front steps, because he didn't know anybody.", 0.4,
     {"range": 1.15, "el_text": "[warmly, softly] It was the same memory. Finn's moving-in day, six years ago. A little kid crying on the front steps, because he didn't know anybody."}),
    ("l29", "And another little kid, climbing over the fence with half a cookie.", 0.35,
     {"range": 1.2, "el_text": "[laughs softly] And another little kid... climbing over the fence with half a cookie."}),
    ("lt0", "Want to be best friends?", 0.15, {**LITTLE, "el_text": "[shy, sweetly] Want to be best friends?"}),
    ("fn2", "I was the new kid once. And you fixed it in one minute.", 0.45,
     {**FINN, "el_text": "[laughing, teary] I was the new kid once. [warmly] And you fixed it in one minute."}),
    ("l30", "So Finn moved, three hundred miles away. Grandma says no string is that long.", 0.5,
     {"range": 1.15, "el_text": "[warmly] So Finn moved, three hundred miles away. [playfully] Grandma says no string is that long."}),
    ("l31", "But every night at eight o'clock, my can still rings.", 0.35,
     {"range": 1.25, "el_text": "[whispers, happy] But every night at eight o'clock... [excited] my can still rings."}),
    ("l32", "So if your best friend is moving away, don't pretend you don't care. Houses remember everything. Because in this town,", 0.6,
     {"range": 1.25, "el_text": "[warmly, sincere] So if your best friend is moving away, don't pretend you don't care. Houses remember everything. [playfully, mysterious] Because in this town..."}),
]

WHITE_WORDS = set()
VOICE = "boy"
TAIL_SECONDS = 2.8
EXTRA_WORDS = {"ortiz": "AO R T IY Z", "ortiz's": "AO R T IY Z IH Z", "sniffles": "S N IH F AH L Z", "finn": "F IH N",
               "finn's": "F IH N Z", "windowsill": "W IH N D OW S IH L", "tin-can": "T IH N K AE N"}
CAPTION_MERGE = {}
