# Narration script for "In This Town - The Snow Ghost" (Part 47). Heist/comedy with a big heart.
# The rule: on the first snowy night of the year you're allowed to steal snowmen; whoever has the most in their yard at
# sunrise wins the Golden Carrot (Mr. Ortiz chains his to a lamppost, the mayor keeps hers in the bank vault, Sergeant
# Sniffles the police dog guards the station's). For forty years the Golden Carrot has gone to the same mystery thief: the
# Snow Ghost, whom nobody has ever seen; every sunrise a giant pile of snowmen appears in the town square with a note,
# "Better luck next year". And one snowman has never been stolen in forty years: Grandma's (Humphrey).
# The real feeling: being the smallest kid, always picked last, and wanting so badly to be on a team that you do the wrong
# thing; then being dropped the moment they've used you.
# Brad's team, the Snow Bandits, picks me first for once, because I'm Grandma's grandson: get us Humphrey. The heist is
# too easy (Pickles snores, a squeaky toy, no alarm). 46 snowmen in Brad's yard; "Thanks, shrimp, you can go home now."
# The twist (the loop clue, in plain sight in the opening porch shots: Grandma's black beanie, her big old sled and a
# notepad in her apron pocket): Grandma is the Snow Ghost. She was the smallest kid in town too, always picked last, so
# she made her own team. "A team of one?" "Two. If you want." At four in the morning the two smallest people in town take
# all 46 snowmen while the Snow Bandits sleep; at sunrise the note says "the Snow Ghosts". Humphrey is back home in a tiny
# black hat. The last line ("Because in this town...") runs into the first.
# Each entry: (id, text, pause_before_seconds, options)

GRANDMA = {"voice": "af_sarah", "el_role": "old_woman", "gain": 1.2}
BRAD = {"voice": "am_liam", "el_role": "kid_boy2", "gain": 1.25}
MAYOR = {"voice": "am_fenrir", "el_role": "mayor", "gain": 1.15, "fx": {"formant": 0.98, "median": 112, "range": 1.6}}

LINES = [
    ("h01", "This is me, stealing my own grandma's snowman.", 0.15,
     {"range": 1.2, "el_text": "[whispers, nervous] This is me... stealing my own grandma's snowman."}),
    ("l01", "In this town, on the first snowy night of the year, you're allowed to steal snowmen.", 0.55,
     {"range": 1.3, "el_text": "[excited] In this town, on the first snowy night of the year, you're allowed to steal snowmen!"}),
    ("l02", "Whoever has the most in their yard at sunrise wins the Golden Carrot.", 0.3,
     {"range": 1.3, "el_text": "[playfully] Whoever has the most in their yard at sunrise... wins the Golden Carrot."}),
    # l03 was first spoken with "hers"; the town's mayor is a man, so "The mayor keeps his in the bank vault." was re-recorded
    # on its own (Dec 26) and spliced into build/narration.wav and build/timeline.json in place of that sentence.
    ("l03", "Mr. Ortiz chains his to a lamppost. The mayor keeps his in the bank vault.", 0.4,
     {"range": 1.3, "el_text": "[laughs] Mr. Ortiz chains his to a lamppost. The mayor keeps his in the bank vault."}),
    ("my0", "Nobody touches Lady Snowington!", 0.1, {**MAYOR, "el_text": "[pompous, outraged] Nobody touches Lady Snowington!"}),
    ("l04", "And the one at the police station is guarded by Sergeant Sniffles. He's a dog. He takes it very seriously.", 0.35,
     {"range": 1.3, "el_text": "[giggles] And the one at the police station is guarded by Sergeant Sniffles. He's a dog. [deadpan] He takes it very seriously."}),
    ("l05", "But for forty years, the Golden Carrot has gone to the same thief. The Snow Ghost.", 0.5,
     {"range": 1.25, "el_text": "[mysterious] But for forty years, the Golden Carrot has gone to the same thief. [whispers] The Snow Ghost."}),
    ("l06", "Nobody has ever seen her. Every sunrise, a giant pile of snowmen just appears in the town square, with a note. Better luck next year.", 0.4,
     {"range": 1.25, "el_text": "[whispers, mysterious] Nobody has ever seen her. Every sunrise, a giant pile of snowmen just appears in the town square, with a note. [playfully] Better luck next year."}),
    ("l07", "And one snowman has never been stolen. Not once, in forty years. My grandma's.", 0.45,
     {"range": 1.2, "el_text": "[curious] And one snowman has never been stolen. Not once, in forty years. [whispers] My grandma's."}),
    ("gm0", "Goodnight, Humphrey.", 0.1, {**GRANDMA, "el_text": "[sweetly] Goodnight, Humphrey."}),
    ("l08", "Me? I'm the smallest kid in town. I always get picked last. Usually, I don't get picked at all.", 0.5,
     {"range": 1.1, "el_text": "[sighs] Me? I'm the smallest kid in town. I always get picked last. [deadpan] Usually, I don't get picked at all."}),
    ("l09", "But this year, Brad's team, the Snow Bandits, picked me first. For the first time ever!", 0.4,
     {"range": 1.3, "el_text": "[excited] But this year, Brad's team, the Snow Bandits, picked me first! [amazed] For the first time ever!"}),
    ("b0", "You're her grandson, shrimp. Get us Grandma's snowman, and you're in.", 0.2,
     {**BRAD, "el_text": "[smug, cocky] You're her grandson, shrimp. Get us Grandma's snowman... and you're in."}),
    ("l10", "I knew it was wrong. But I really, really wanted to be on a team.", 0.4,
     {"range": 1.05, "el_text": "[nervous, quietly] I knew it was wrong. [sadly] But I really, really wanted to be on a team."}),
    ("l11", "Midnight. We crept into Grandma's yard. Pickles was snoring on the porch. Then Brad stepped on a squeaky toy.", 0.5,
     {"range": 1.2, "el_text": "[whispers, excited] Midnight. We crept into Grandma's yard. Pickles was snoring on the porch. [whispers, panicked] Then Brad stepped on a squeaky toy."}),
    ("l12", "Nobody breathed. But no alarm went off. No lights came on. It was easy. Way too easy.", 0.55,
     {"range": 1.15, "el_text": "[whispers] Nobody breathed... [confused] But no alarm went off. No lights came on. It was easy. [suspicious] Way too easy."}),
    ("l13", "We put Humphrey on the sled, and we ran!", 0.3,
     {"range": 1.35, "el_text": "[excited, fast] We put Humphrey on the sled, and we RAN!"}),
    ("l14", "Back in Brad's yard, we had forty-six snowmen. The most ever. We were finally going to beat the Snow Ghost!", 0.4,
     {"range": 1.3, "el_text": "[excited] Back in Brad's yard, we had forty-six snowmen. The most ever! [shouting, excited] We were finally going to beat the Snow Ghost!"}),
    ("b1", "Thanks, shrimp. You can go home now.", 0.3, {**BRAD, "el_text": "[dismissive, smug] Thanks, shrimp. You can go home now."}),
    ("l15", "And just like that, I wasn't on the team anymore.", 0.45,
     {"range": 1.0, "el_text": "[softly, hurt] And just like that... I wasn't on the team anymore."}),
    ("l16", "I walked home through the snow. I'd stolen Grandma's snowman, for a team that didn't even want me.", 0.4,
     {"range": 1.0, "el_text": "[sadly, quietly] I walked home through the snow. I'd stolen Grandma's snowman... for a team that didn't even want me."}),
    ("l17", "But Grandma was sitting on the porch. In her black hat. With her big old sled.", 0.5,
     {"range": 1.15, "el_text": "[surprised, quiet] But Grandma was sitting on the porch. In her black hat. [curious] With her big old sled."}),
    ("gm1", "Rough night, sweetheart?", 0.15, {**GRANDMA, "el_text": "[warmly, amused] Rough night, sweetheart?"}),
    ("l18", "Then I saw the notepad in her pocket. Better luck next year.", 0.4,
     {"range": 1.2, "el_text": "[gasps] Then I saw the notepad in her pocket. [whispers] Better luck next year."}),
    ("l19", "My grandma is the Snow Ghost.", 0.4,
     {"range": 1.3, "el_text": "[shocked, whispering] My grandma... is the Snow Ghost."}),
    ("gm2", "Forty years ago, I was the smallest kid in town too. Always picked last. So I made my own team.", 0.35,
     {**GRANDMA, "el_text": "[warmly, a little mischievous] Forty years ago, I was the smallest kid in town too. Always picked last. [proudly] So I made my own team."}),
    ("l20", "A team of one?", 0.3, {"range": 1.05, "el_text": "[quietly, hopeful] A team of one?"}),
    ("gm3", "Two. If you want.", 0.3, {**GRANDMA, "el_text": "[smiling, warmly] Two. If you want."}),
    ("l21", "So at four in the morning, the two smallest people in town went to work.", 0.5,
     {"range": 1.3, "el_text": "[excited, whispering] So at four in the morning... the two smallest people in town went to work."}),
    ("l22", "The Snow Bandits were fast asleep. Twenty minutes. Forty-six snowmen. Not one sound.", 0.3,
     {"range": 1.3, "el_text": "[whispers, excited] The Snow Bandits were fast asleep. Twenty minutes. Forty-six snowmen. [proudly] Not one sound."}),
    ("l23", "And at sunrise, the whole town found them in the square. Better luck next year. Signed, the Snow Ghosts.", 0.45,
     {"range": 1.3, "el_text": "[excited] And at sunrise, the whole town found them in the square. [playfully] Better luck next year. Signed... the Snow GhostS."}),
    ("my1", "Ghosts? There are two of them now?", 0.15, {**MAYOR, "el_text": "[shocked, shouting] GhostS?! There are TWO of them now?!"}),
    ("l24", "Brad looked at me. I just looked at the sky.", 0.4,
     {"range": 1.25, "el_text": "[playfully, innocent] Brad looked at me. [whistles innocently] I just looked at the sky."}),
    ("l25", "And Humphrey was back in Grandma's yard, in a tiny black hat. Just like mine.", 0.45,
     {"range": 1.2, "el_text": "[warmly] And Humphrey was back in Grandma's yard, in a tiny black hat. [happy] Just like mine."}),
    ("l26", "So if you're the smallest kid in town, good. Nobody ever sees you coming. Because in this town,", 0.45,
     {"range": 1.25, "el_text": "[warmly, proud] So if you're the smallest kid in town... good. Nobody ever sees you coming. [playfully, mysterious] Because in this town..."}),
]

WHITE_WORDS = set()
VOICE = "boy"
TAIL_SECONDS = 2.8
EXTRA_WORDS = {"snowington": "S N OW IH NG T AH N", "humphrey": "HH AH M F R IY", "shrimp": "SH R IH M P", "brad's": "B R AE D Z",
               "lamppost": "L AE M P P OW S T", "notepad": "N OW T P AE D"}
CAPTION_MERGE = {}
