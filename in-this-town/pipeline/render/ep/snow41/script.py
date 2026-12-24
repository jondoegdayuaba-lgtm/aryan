# Narration script for "In This Town - The Great Snowball War" (Part 41). Action comedy with a warm twist.
# The rule: on the first snow of the year, our side of the street fights the other side; the losers shovel everybody's
# driveway all winter. We've lost twelve years in a row. This year I had a plan (forts, a catapult, three hundred
# snowballs); it lasted four minutes. Down to me, behind a snowman, one snowball left. Then Grandma comes out: she
# hasn't thrown a snowball since 1962. She rolls one the size of a car and wipes out their whole fort. We win. Their
# captain crawls out of the snow: Grandpa. They've been on opposite sides since 1962; that's how they met. Grandpa
# shoveled our driveway all winter. He says he let her win. He did not.
# Each entry: (id, text, pause_before_seconds, options)

def ch(voice, formant, median, speed=1.0, rng=1.6, gain=1.3):
    return {"voice": voice, "speed": speed, "fx": {"formant": formant, "median": median, "range": rng}, "gain": gain}

GRANDMA = {"voice": "af_sarah", "el_role": "old_woman", "gain": 1.2}
GRANDPA = ch("bm_george", 0.96, 112, 0.92, 1.7, 1.2)

LINES = [
    ("l01", "In this town, on the first snow of the year, there's a war.", 0.15,
     {"range": 1.35, "pitch": 0.3, "el_text": "[excited] In this town, on the first snow of the year... there's a WAR."}),
    ("l02", "Our side of the street, against the other side.", 0.4, {"range": 1.25, "pitch": 0.2, "el_text": "[dramatic] Our side of the street... against the other side."}),
    ("l03", "The losers shovel everybody's driveway. All winter.", 0.4,
     {"range": 1.2, "speed": 0.96, "el_text": "[serious, dramatic] The losers shovel everybody's driveway. All. Winter."}),
    ("l04", "And for twelve years in a row, we lost.", 0.45, {"range": 1.1, "speed": 0.95, "el_text": "[sighs, deadpan] And for twelve years in a row... we lost."}),
    ("l05", "This year, I had a plan. Forts. A catapult. Three hundred snowballs.", 0.55,
     {"range": 1.35, "pitch": 0.3, "el_text": "[proudly, building up] This year, I had a plan. Forts! A catapult! Three hundred snowballs!"}),
    ("l06", "It lasted four minutes.", 0.45, {"range": 1.05, "speed": 0.95, "el_text": "[deadpan] It lasted four minutes."}),
    ("l07", "They came over the fence like an avalanche. Jake went down. Lily went down.", 0.45,
     {"range": 1.45, "pitch": 0.4, "speed": 1.08, "el_text": "[panicked, fast] They came over the fence like an avalanche! Jake went down! Lily went down!"}),
    ("l08", "It was just me. Behind a snowman. With one snowball left.", 0.45,
     {"range": 1.2, "speed": 0.95, "el_text": "[nervous, whispering] It was just me. Behind a snowman. With one snowball left."}),
    ("l09", "Then our front door opened.", 0.6, {"range": 1.2, "el_text": "[suspenseful] Then our front door opened."}),
    ("l10", "Grandma.", 0.4, {"range": 1.3, "pitch": 0.2, "el_text": "[amazed] Grandma."}),
    ("g0", "Stand back, sweetheart.", 0.45, {**GRANDMA, "el_text": "[calm, confident, a little smile] Stand back, sweetheart."}),
    ("l11", "She hasn't thrown a snowball since nineteen sixty two.", 0.4,
     {"range": 1.2, "el_text": "[whispering, impressed] She hasn't thrown a snowball since nineteen sixty-two."}),
    ("l12", "She rolled one. And it got bigger. And bigger. Until it was the size of a car.", 0.45,
     {"range": 1.4, "pitch": 0.35, "el_text": "[building excitement] She rolled one. And it got bigger. And BIGGER. Until it was the size of a CAR!"}),
    ("l13", "One push. It took out their whole fort.", 0.4,
     {"range": 1.5, "pitch": 0.45, "el_text": "[excited, shouting] One push! It took out their WHOLE fort!"}),
    ("l14", "We won. For the first time in twelve years.", 0.4,
     {"range": 1.45, "pitch": 0.4, "el_text": "[cheering, overjoyed] We WON! For the first time in twelve years!"}),
    ("l15", "Then their captain crawled out of the snow. It was Grandpa.", 0.7,
     {"range": 1.25, "pitch": 0.2, "el_text": "[surprised] Then their captain crawled out of the snow... It was Grandpa."}),
    ("p0", "Not bad, Margaret. Not bad at all.", 0.45, {**GRANDPA, "el_text": "[impressed, chuckles] Not bad, Margaret. Not bad at all.", "el_role": "old_man"}),
    ("l16", "They've been on opposite sides since nineteen sixty two. That's how they met.", 0.55,
     {"range": 1.15, "speed": 0.95, "el_text": "[warmly] They've been on opposite sides since nineteen sixty-two. That's how they met."}),
    ("l17", "Grandpa shoveled our driveway all winter. He says he let her win.", 0.55,
     {"range": 1.25, "pitch": 0.2, "el_text": "[playfully] Grandpa shoveled our driveway all winter. He says he let her win."}),
    ("l18", "He did not.", 0.45, {"range": 1.2, "pitch": 0.2, "el_text": "[deadpan, then giggles] He did not."}),
]

WHITE_WORDS = set()
VOICE = "boy"
TAIL_SECONDS = 2.6
EXTRA_WORDS = {"margaret": "M AA R G R AH T"}
CAPTION_MERGE = {}
