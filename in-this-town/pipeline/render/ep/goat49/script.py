# Narration script for "In This Town - The Goat Who Picked Me" (Part 49). Comedy/underdog.
# The rule: on your eighth birthday you don't pick a pet, the pets pick you. You walk down Main Street in the Pet Parade,
# past 312 pets, and the first one to follow you to the finish line is yours forever (Mr. Ortiz: a parrot that only says
# "Bravo!"; the mayor: a goose that has chased him every day for 41 years; Grandma: Sir Shelly, who took six hours to
# reach her). The underdog: Turnip, a three-legged goat behind the fire station fence for 30 years, who has eaten four
# mailboxes, the mayor's hat and a trumpet. Every year he picks one kid, and every year that kid runs.
# The real feeling: a dad who leaves for work at six every morning, before I'm awake. Today he promised to be at the
# finish line. I want Marshmallow, the fluffiest puppy; 47 dog biscuits in my pockets. Turnip crashes out of his fence and
# picks me; I run like everyone; a whole-town chase (wedding cake, the fountain, the parrot, the goose chasing the mayor
# chasing the goat). At the finish line Dad isn't there. I trip, the biscuits spill, Turnip stands over me... and lays his
# head on my knee. He wasn't chasing me, he was following me. Dad runs up with straw in his hair; Turnip runs to him like
# an old friend. The loop clue, in plain sight in the opening shots: straw in Dad's hair and a carrot in his coat pocket.
# Thirty years ago Turnip picked his very first kid, and that kid ran: Dad. Every morning since, Dad leaves at six to give
# Turnip a carrot through the fence; today he was late because Turnip wasn't there. Grandma: "Goats never forget a family."
# I don't run. Turnip eats a biscuit, and my birthday sash. Now there are two of us at the fence at six.
# The last line ("Because in this town...") runs into the first.
# Each entry: (id, text, pause_before_seconds, options)

DAD = {"voice": "am_eric", "el_role": "dad", "gain": 1.15}
GRANDMA = {"voice": "af_sarah", "el_role": "old_woman", "gain": 1.2}
LITTLE = {"voice": "af_sky", "el_role": "toddler", "gain": 1.2}
MAYOR = {"voice": "am_fenrir", "el_role": "mayor", "gain": 1.15, "fx": {"formant": 0.98, "median": 112, "range": 1.6}}
ORTIZ = {"voice": "am_eric", "el_role": "man", "gain": 1.1}
PARROT = {"voice": "af_bella", "el_role": "kid_girl", "gain": 1.15, "el": {"stability": 0.0, "style": 0.7}}

LINES = [
    ("h01", "This goat has picked one kid every year for thirty years. Every single one of them ran. Today, he picked me.", 0.15,
     {"range": 1.25, "el_text": "[whispers, nervous] This goat has picked one kid every year for thirty years. Every single one of them ran. [panicked] Today... he picked ME."}),
    ("l01", "In this town, on your eighth birthday, you don't pick a pet. The pets pick you.", 0.55,
     {"range": 1.3, "el_text": "[mysterious, excited] In this town, on your eighth birthday, you don't pick a pet. [amazed] The pets pick YOU."}),
    ("l02", "You walk down Main Street in the Pet Parade, past three hundred and twelve pets. The first one to follow you to the finish line is yours. Forever.", 0.3,
     {"range": 1.3, "el_text": "[excited] You walk down Main Street in the Pet Parade, past three hundred and twelve pets. The first one to follow you to the finish line is yours. [dramatic] Forever."}),
    ("l03", "Mr. Ortiz got picked by a parrot that only knows one word.", 0.4,
     {"range": 1.3, "el_text": "[giggles] Mr. Ortiz got picked by a parrot that only knows one word."}),
    ("pr0", "Bravo!", 0.1, {**PARROT, "el_text": "[squawking, like a parrot] BRAVO!"}),
    ("or0", "My biggest fan.", 0.1, {**ORTIZ, "el_text": "[proudly, dramatic] My biggest fan."}),
    ("l04", "The mayor got picked by a goose. Forty-one years later, it still chases him. Every single day.", 0.35,
     {"range": 1.3, "el_text": "[laughs] The mayor got picked by a goose. Forty-one years later, it still chases him. [playfully] Every single day."}),
    ("my0", "Every! Single! Day!", 0.1, {**MAYOR, "el_text": "[running, out of breath, outraged] Every! Single! DAY!"}),
    ("l05", "Grandma got picked by Sir Shelly. It took him six hours to walk to her.", 0.35,
     {"range": 1.25, "el_text": "[warmly] Grandma got picked by Sir Shelly. [laughs softly] It took him six hours to walk to her."}),
    ("gm0", "Best six hours of my life.", 0.1, {**GRANDMA, "el_text": "[warmly, proudly] Best six hours of my life."}),
    ("l06", "And then there's Turnip.", 0.5,
     {"range": 1.2, "el_text": "[dramatic, ominous but playful] And then... there's Turnip."}),
    ("l07", "Three legs. Thirty years behind the fire station fence. He has eaten four mailboxes, the mayor's hat, and one trumpet.", 0.3,
     {"range": 1.3, "el_text": "[mischievously] Three legs. Thirty years behind the fire station fence. [fast, giggling] He has eaten four mailboxes, the mayor's hat, and one trumpet."}),
    ("l08", "Every year, Turnip picks one kid. And every year, that kid runs.", 0.35,
     {"range": 1.25, "el_text": "[whispers, dramatic] Every year, Turnip picks one kid. [playfully] And every year... that kid runs."}),
    ("l09", "But today was my eighth birthday, and I had a plan. I wanted Marshmallow, the fluffiest puppy in town.", 0.5,
     {"range": 1.3, "el_text": "[excited] But today was my eighth birthday, and I had a plan. [dreamy] I wanted Marshmallow... the fluffiest puppy in town."}),
    ("l10", "So I filled my pockets with forty-seven dog biscuits.", 0.3,
     {"range": 1.3, "el_text": "[proudly, sneaky] So I filled my pockets with forty-seven dog biscuits."}),
    ("lt0", "You smell like a doggy biscuit!", 0.1, {**LITTLE, "el_text": "[giggles, sniffing] You smell like a doggy biscuit!"}),
    ("l11", "My dad leaves for work at six every morning, before I'm even awake. But today, he promised he'd be at the finish line.", 0.45,
     {"range": 1.15, "el_text": "[a little sad] My dad leaves for work at six every morning, before I'm even awake. [hopeful] But today, he promised he'd be at the finish line."}),
    ("dd0", "Wouldn't miss it, champ.", 0.1, {**DAD, "el_text": "[warmly, a bit rushed] Wouldn't miss it, champ."}),
    ("l12", "The drums started. The whole town lined Main Street. And Marshmallow saw me. She wagged her tail. She started running.", 0.5,
     {"range": 1.35, "el_text": "[excited, building] The drums started. The whole town lined Main Street. And Marshmallow saw me! She wagged her tail... she started running..."}),
    ("l13", "And then the fire station fence went crash.", 0.2,
     {"range": 1.4, "el_text": "[shocked] And then the fire station fence went... [shouting] CRASH!"}),
    ("l14", "Turnip. Hopping straight at me.", 0.15,
     {"range": 1.3, "el_text": "[gasps, terrified] Turnip. [panicked] Hopping straight at ME."}),
    ("my1", "Not again!", 0.1, {**MAYOR, "el_text": "[panicked, shouting] Not AGAIN!"}),
    ("l15", "Marshmallow ran. Every pet ran. So I did what every kid in this town has done for thirty years. I ran.", 0.25,
     {"range": 1.35, "el_text": "[fast, panicked] Marshmallow ran. Every pet ran. So I did what every kid in this town has done for thirty years. [shouting] I RAN!"}),
    ("l16", "Through the bakery. He ate a wedding cake. Around the fountain. Past Mr. Ortiz.", 0.2,
     {"range": 1.4, "el_text": "[fast, out of breath, laughing] Through the bakery! He ate a wedding cake! Around the fountain! Past Mr. Ortiz!"}),
    ("pr1", "Bravo!", 0.05, {**PARROT, "el_text": "[squawking, excited parrot] BRAVO! BRAVO!"}),
    ("l17", "The goose chased the mayor. The mayor chased Turnip. And the whole town chased all of us.", 0.2,
     {"range": 1.4, "el_text": "[laughing, fast] The goose chased the mayor. The mayor chased Turnip. [shouting, excited] And the whole town chased all of us!"}),
    ("l18", "I made it to the finish line. I looked for Dad. He wasn't there.", 0.45,
     {"range": 1.0, "el_text": "[out of breath, hopeful] I made it to the finish line. I looked for Dad. [sadly, quietly] He wasn't there."}),
    ("l19", "I tripped. Forty-seven biscuits went everywhere. And Turnip stood right over me.", 0.4,
     {"range": 1.25, "el_text": "[scared] I tripped. Forty-seven biscuits went everywhere. [whispers, terrified] And Turnip stood right over me."}),
    ("l20", "The whole town went quiet.", 0.35,
     {"range": 1.0, "el_text": "[whispers] The whole town went quiet."}),
    ("l21", "He didn't eat the biscuits. He just lay down, and put his head on my knee.", 0.5,
     {"range": 1.15, "el_text": "[surprised, softly] He didn't eat the biscuits. [amazed, gently] He just lay down... and put his head on my knee."}),
    ("l22", "He wasn't chasing me. He was following me.", 0.4,
     {"range": 1.15, "el_text": "[realizing, emotional] He wasn't chasing me. [softly] He was following me."}),
    ("l23", "Then somebody came running down Main Street. Out of breath. With straw in his hair.", 0.45,
     {"range": 1.3, "el_text": "[excited] Then somebody came running down Main Street. Out of breath. [amazed] With straw in his hair."}),
    ("l24", "Dad! And Turnip jumped up and ran to him, like they were old friends.", 0.25,
     {"range": 1.35, "el_text": "[happy, shouting] Dad! [amazed] And Turnip jumped up and ran to him... like they were old friends!"}),
    ("dd1", "Hey, old buddy. I brought your carrot.", 0.15, {**DAD, "el_text": "[laughing, out of breath, warmly] Hey, old buddy. I brought your carrot."}),
    ("l25", "Thirty years ago, Turnip picked his very first kid. And that kid ran too.", 0.45,
     {"range": 1.15, "el_text": "[mysterious, softly] Thirty years ago, Turnip picked his very first kid. [quietly] And that kid ran too."}),
    ("dd2", "It was me.", 0.3, {**DAD, "el_text": "[sheepish, softly] It was me."}),
    ("dd3", "I was scared, so I ran. I've been sorry ever since.", 0.2, {**DAD, "el_text": "[sincere, emotional] I was scared, so I ran. [softly] I've been sorry ever since."}),
    ("l26", "Every morning, Dad leaves at six. Not just for work. For Turnip. A carrot through the fence, every day for thirty years.", 0.45,
     {"range": 1.2, "el_text": "[amazed, softly] Every morning, Dad leaves at six. Not just for work. [warmly] For Turnip. A carrot through the fence, every day for thirty years."}),
    ("l27", "And today he was late, because he went to the fence, and for the first time ever, Turnip wasn't there.", 0.35,
     {"range": 1.25, "el_text": "[giggles] And today he was late, because he went to the fence... and for the first time ever, Turnip wasn't there."}),
    ("gm1", "Goats never forget a family.", 0.35, {**GRANDMA, "el_text": "[knowingly, warmly] Goats never forget a family."}),
    ("l28", "So I didn't run. I gave Turnip a biscuit. He ate it. And my birthday sash.", 0.45,
     {"range": 1.3, "el_text": "[warmly] So I didn't run. I gave Turnip a biscuit. He ate it. [laughs] And my birthday sash."}),
    ("l29", "Now, every morning at six, there are two of us at the fence.", 0.4,
     {"range": 1.2, "el_text": "[happy, warmly] Now, every morning at six... there are two of us at the fence."}),
    ("l30", "So if a three-legged goat ever chases you down Main Street, don't run. He's picking you. Because in this town,", 0.55,
     {"range": 1.25, "el_text": "[playfully] So if a three-legged goat ever chases you down Main Street, don't run. [warmly] He's picking you. [mysterious] Because in this town..."}),
]

WHITE_WORDS = set()
VOICE = "boy"
TAIL_SECONDS = 2.8
EXTRA_WORDS = {"ortiz": "AO R T IY Z", "turnip": "T ER N IH P", "marshmallow": "M AA R SH M EH L OW", "shelly": "SH EH L IY",
               "bravo": "B R AA V OW", "forty-seven": "F AO R T IY S EH V AH N", "forty-one": "F AO R T IY W AH N"}
CAPTION_MERGE = {}
