# Narration script for "In This Town - Old Goldie's Secret" (Part 45). Adventure with a warm ending.
# The rule: every fish you catch has to tell you one secret, then you let it go (the librarian's trout: the mayor
# wears a wig; Mr. Ortiz's catfish: spinach in his teeth for three weeks; Pickles's: the cat next door is scared of him).
# Grandpa has fished on the same old pier every Saturday for forty years, so he must know every secret in town, and he
# has never told one; the newspaper offers money, the mayor a statue. The real feeling: a parent who is always busy.
# Dad fished with Grandpa every Saturday when he was my age; now he's always at work, always on the phone, and every
# Saturday he says "next Saturday" (for three years). So it's me and Grandpa, and we go after Old Goldie, the biggest
# fish in the lake, a hundred years old, who knows the biggest secret in town. She pulls our rowboat across the lake
# (through Mr. Ortiz's swimming lesson, under the bridge); the line is about to snap when Dad, on the bridge in his
# work suit on his way to work, drops his phone and jumps in. Three of us, one rod: Goldie comes flying out of the
# water, and the whole town comes running to hear her secret. She looks at me: Grandpa has never caught a single fish.
# Forty years, and never even a hook. "I never came here for the fish." He came every Saturday hoping his fishing
# buddy would come back. Dad: "Next Saturday." And this time he meant it. The loop clue: Grandpa's line, in the first
# shots, ends in a red bobber and nothing else (my line has a big shiny hook), and the last line sends viewers back.
# Each entry: (id, text, pause_before_seconds, options)

GRANDPA = {"voice": "am_michael", "speed": 0.84, "fx": {"formant": 0.95, "median": 104, "range": 1.3}, "gain": 1.25}
DAD = {"voice": "am_adam", "el_role": "dad", "gain": 1.15}
ORTIZ = {"voice": "am_eric", "el_role": "man", "gain": 1.1}
TROUT = {"voice": "af_sky", "el_role": "toddler", "gain": 1.2}
GOLDIE = {"voice": "af_nicole", "el_role": "woman", "el": {"stability": 0.45, "fx": {"formant": 0.9, "median": 150, "range": 1.0},
          "tempo": 0.92}, "gain": 1.3}

LINES = [
    ("l01", "In this town, every fish you catch has to tell you one secret. Then you let it go.", 0.15,
     {"range": 1.3, "el_text": "[excited] In this town, every fish you catch has to tell you one secret. [playfully] Then you let it go!"}),
    ("l02", "The librarian caught a trout that told her,", 0.4, {"range": 1.3, "el_text": "[giggles] The librarian caught a trout that told her..."}),
    ("tr0", "The mayor wears a wig.", 0.15, {**TROUT, "el_text": "[whispers, sneaky] The mayor wears a wig."}),
    ("l03", "Mr. Ortiz caught a catfish that told him he'd had spinach in his teeth. For three weeks.", 0.4,
     {"range": 1.3, "el_text": "[laughs] Mr. Ortiz caught a catfish that told him he'd had spinach in his teeth. [deadpan] For three weeks."}),
    ("l04", "And Pickles caught one with his mouth. It told him the cat next door is scared of him.", 0.4,
     {"range": 1.3, "el_text": "[playfully] And Pickles caught one with his mouth. [laughs] It told him the cat next door is scared of him!"}),
    ("l05", "But my grandpa has fished on the same old pier every single Saturday for forty years.", 0.5,
     {"range": 1.3, "el_text": "[amazed] But my grandpa has fished on the same old pier, every single Saturday, for forty years."}),
    ("l06", "So he must know every secret in this whole town. And he has never told anyone. Not one.", 0.3,
     {"range": 1.3, "el_text": "[excited] So he must know every secret in this whole town! [whispering, dramatic] And he has never told anyone. Not one."}),
    ("l07", "The newspaper offered him a thousand dollars. The mayor offered him a statue.", 0.4,
     {"range": 1.3, "el_text": "[excited] The newspaper offered him a thousand dollars! [laughs] The mayor offered him a statue!"}),
    ("g0", "My lips are sealed.", 0.25, {**GRANDPA, "el_text": "[sly, a little smile] My lips are sealed."}),
    ("l08", "My dad used to fish with Grandpa every Saturday, when he was my age. Now he's always at work. Always on the phone.", 0.55,
     {"range": 1.1, "el_text": "[softly] My dad used to fish with Grandpa every Saturday, when he was my age. [sadly] Now he's always at work. Always on the phone."}),
    ("d0", "Next Saturday, buddy. I promise.", 0.25, {**DAD, "el_text": "[distracted, rushed] Next Saturday, buddy. I promise."}),
    ("l09", "He's said that for three years.", 0.3, {"range": 1.05, "el_text": "[sadly, softly] He's said that for three years."}),
    ("l10", "So it's just me and Grandpa. And Grandpa says there's one fish nobody has ever caught.", 0.5,
     {"range": 1.25, "el_text": "[curious] So it's just me and Grandpa. [whispering, mysterious] And Grandpa says there's one fish nobody has ever caught."}),
    ("l11", "Old Goldie. The biggest fish in the lake. She's a hundred years old, and she knows the biggest secret in town.", 0.3,
     {"range": 1.3, "el_text": "[dramatic] Old Goldie. The biggest fish in the lake. [amazed] She's a hundred years old... and she knows the biggest secret in town."}),
    ("l12", "This Saturday, we were going to catch her.", 0.35, {"range": 1.3, "el_text": "[determined, excited] This Saturday, we were going to catch her!"}),
    ("l13", "At six in the morning, my line went crazy.", 0.55, {"range": 1.3, "el_text": "[excited] At six in the morning... [shouting] my line went crazy!"}),
    ("l14", "Old Goldie didn't just pull the line. She pulled the whole boat!", 0.2,
     {"range": 1.3, "el_text": "[shouting, excited] Old Goldie didn't just pull the line. She pulled the whole boat!"}),
    ("l15", "Across the lake. Right through Mr. Ortiz's swimming lesson.", 0.2,
     {"range": 1.3, "el_text": "[excited, fast] Across the lake! [laughs] Right through Mr. Ortiz's swimming lesson!"}),
    ("o0", "Not again!", 0.1, {**ORTIZ, "el_text": "[shouting, annoyed] Not again!"}),
    ("l16", "Under the bridge! Grandpa held the rod. I held Grandpa.", 0.2,
     {"range": 1.3, "el_text": "[shouting] Under the bridge! [laughs] Grandpa held the rod. I held Grandpa!"}),
    ("l17", "And the line was about to snap.", 0.3, {"range": 1.25, "el_text": "[scared] And the line... was about to snap."}),
    ("l18", "Then someone grabbed the rod. Dad! In his work suit.", 0.45,
     {"range": 1.3, "el_text": "[gasps] Then someone grabbed the rod. [amazed] Dad! In his work suit!"}),
    ("l19", "He'd seen us from the bridge on his way to work. He dropped his phone, and he jumped.", 0.2,
     {"range": 1.3, "el_text": "[excited, fast] He'd seen us from the bridge on his way to work. He dropped his phone... [laughs] and he jumped!"}),
    ("d1", "Pull!", 0.15, {**DAD, "el_text": "[shouting] Pull!"}),
    ("l20", "Three of us. One rod. And Old Goldie came flying out of the water.", 0.2,
     {"range": 1.3, "el_text": "[shouting] Three of us. One rod! [amazed] And Old Goldie came flying out of the water!"}),
    ("l21", "The whole town came running. A hundred years, and nobody had ever caught her.", 0.5,
     {"range": 1.3, "el_text": "[excited] The whole town came running! [amazed] A hundred years, and nobody had ever caught her."}),
    ("l22", "Everybody wanted to hear the biggest secret in town. Goldie looked right at me, and said,", 0.4,
     {"range": 1.2, "el_text": "[whispering, excited] Everybody wanted to hear the biggest secret in town. Goldie looked right at me... and said..."}),
    ("gd0", "Your grandpa has never caught a single fish.", 0.55, {**GOLDIE, "el_text": "[slowly, wise, amused] Your grandpa has never caught a single fish."}),
    ("l23", "What?", 0.35, {"range": 1.3, "el_text": "[shocked] What?!"}),
    ("gd1", "Forty years. He's never even used a hook.", 0.3, {**GOLDIE, "el_text": "[warmly, a little laugh] Forty years. He's never even used a hook."}),
    ("l24", "We all looked at Grandpa's line. There was no hook. There never was.", 0.45,
     {"range": 1.15, "el_text": "[softly, amazed] We all looked at Grandpa's line. There was no hook. [whispers] There never was."}),
    ("g1", "I never came here for the fish.", 0.5, {**GRANDPA, "el_text": "[warmly, softly] I never came here for the fish."}),
    ("g2", "I came every Saturday, in case my fishing buddy came back.", 0.35,
     {**GRANDPA, "el_text": "[softly, a little emotional] I came every Saturday... in case my fishing buddy came back."}),
    ("l25", "Dad didn't say anything for a long time. Then he said,", 0.55, {"range": 1.05, "el_text": "[softly] Dad didn't say anything for a long time. Then he said..."}),
    ("d2", "Next Saturday.", 0.45, {**DAD, "el_text": "[teary, warm, smiling] Next Saturday."}),
    ("l26", "And this time, he meant it.", 0.35, {"range": 1.2, "el_text": "[warmly, happy] And this time... he meant it."}),
    ("l27", "So we let Old Goldie go. And now every Saturday, there are three of us on the pier.", 0.5,
     {"range": 1.3, "el_text": "[happy] So we let Old Goldie go. [excited] And now every Saturday, there are three of us on the pier!"}),
    ("l28", "And Grandpa's line? Go back and look. There's never been a hook on it. Not once.", 0.5,
     {"range": 1.25, "el_text": "[playfully, mysterious] And Grandpa's line? Go back and look. [whispers] There's never been a hook on it. Not once."}),
]

WHITE_WORDS = set()
VOICE = "boy"
TAIL_SECONDS = 2.8
EXTRA_WORDS = {"ortiz": "AO R T IY Z", "ortiz's": "AO R T IY Z IH Z", "goldie": "G OW L D IY", "pickles": "P IH K AH L Z"}
CAPTION_MERGE = {}
