# Narration script for "In This Town - Ghost Boy" (Part 28).
# The rule: every time you get scared, you turn invisible (everything but your hat, your glasses and your shoes).
# One spider at the bakery and the whole line is just floating hats; haunted houses are just shoes running out the
# door. My little brother Theo is scared of everything, so most days he's just a backpack walking to school, and the
# kids call him Ghost Boy. The only one he isn't scared of is our old dog Biscuit. Then a storm: thunder, and Biscuit
# runs into the woods. The search party is so scared it's just floating flashlights, even Dad. Theo walks in anyway,
# and he comes back, shoes first, then his hands, then his face: brave isn't not being scared, it's going anyway.
# He finds Biscuit under the old bridge (Biscuit's gone invisible too) and brings him home. The next picture day:
# the biggest smile in the yearbook. And when the big kid says Boo... Theo says BOO back. Who's Ghost Boy now?
# Boy narrator (the big brother) with voice acting.
# Each entry: (id, text, pause_before_seconds, options)

NARRATOR = {"range": 1.22}

def ch(voice, formant, median, speed=1.0, rng=1.6, gain=1.3, shaky=None):
    fx = {"formant": formant, "median": median, "range": rng}
    if shaky: fx["shaky"] = shaky
    return {"voice": voice, "speed": speed, "fx": fx, "gain": gain}

THEO = ch("am_liam", 1.2, 285, 0.95, 1.5, 1.45)
THEO_SCARED = ch("am_liam", 1.2, 290, 0.82, 1.3, 1.5, 2.2)
THEO_SOFT = ch("am_liam", 1.2, 280, 0.88, 1.4, 1.5)
THEO_BOO = ch("am_liam", 1.2, 300, 1.0, 2.2, 1.45)
BULLY = ch("am_fenrir", 1.1, 170, 1.08, 2.0, 1.3)
DAD = ch("am_michael", 0.98, 118, 1.0, 2.0, 1.25)

LINES = [
    ("l01", "In this town, every time you get scared, you turn invisible.", 0.15, {"range": 1.3, "pitch": 0.4, "el_text": "[cheerfully] In this town, every time you get scared, you turn invisible!"}),
    ("l02", "One spider at the bakery... and the whole line was just floating hats.", 0.5, {"range": 1.25, "el_text": "[giggles] One spider at the bakery... and the whole line was just floating hats!"}),
    ("l03", "Haunted houses here are just shoes running out the door.", 0.45, {"range": 1.3, "pitch": 0.2, "el_text": "[laughs] Haunted houses here are just shoes running out the door!"}),
    ("l04", "And nobody has ever watched a scary movie. We think.", 0.45, {"range": 1.25, "el_text": "[playfully] And nobody has ever watched a scary movie. [mischievously] We think."}),
    ("l05", "But my little brother Theo was scared of everything.", 0.5, {"range": 1.2, "el_text": "[cheerfully] But my little brother Theo was scared of everything."}),
    ("l06", "Dogs. The dark. Haircuts. Even the slide.", 0.35, {"range": 1.25, "el_text": "[giggles] Dogs. The dark. Haircuts. Even the slide!"}),
    ("l07", "So most days, Theo was just a backpack walking to school.", 0.45, {"range": 1.2, "el_text": "[playfully] So most days, Theo was just a backpack walking to school."}),
    ("l08", "On picture day, his photo was just an empty chair.", 0.45, {"range": 1.25, "el_text": "[sighs] On picture day, his photo was just an empty chair."}),
    ("k1", "Boo! Ha ha! Ghost Boy!", 0.35, {**BULLY, "el_text": "[mocking] Boo! Ha ha! Ghost Boy!"}),
    ("l09", "After that, Theo didn't want to go anywhere.", 0.5, {"range": 1.1, "speed": 0.95, "el_text": "[sad] After that, Theo didn't want to go anywhere."}),
    ("l10", "The only one he wasn't scared of was our old dog, Biscuit.", 0.45, {"range": 1.15, "el_text": "[warmly] The only one he wasn't scared of was our old dog, Biscuit."}),
    ("th1", "You're my best friend, Biscuit.", 0.3, {**THEO, "el_text": "[happily] You're my best friend, Biscuit."}),
    ("l11", "Then one night, a giant storm hit.", 0.55, {"range": 1.2, "el_text": "[nervously] Then one night, a giant storm hit."}),
    ("l12", "Thunder cracked... and Biscuit ran into the woods.", 0.3, {"range": 1.3, "pitch": 0.2, "el_text": "[gasps] Thunder cracked... and Biscuit ran into the woods!"}),
    ("da1", "Biscuit! Biscuit, come back!", 0.3, {**DAD, "el_text": "[shouting] Biscuit! Biscuit, come back!", "el_role": "dad"}),
    ("l13", "Everybody went looking. But the woods were so scary, the search party was just floating flashlights.", 0.45, {"range": 1.25, "el_text": "[playfully] Everybody went looking. But the woods were so scary, the search party was just floating flashlights."}),
    ("l14", "Even Dad.", 0.25, {"range": 1.3, "pitch": 0.2, "el_text": "[laughs] Even Dad!"}),
    ("l15", "Theo was more scared than he'd ever been.", 0.55, {"range": 1.1, "speed": 0.93, "el_text": "[nervously] Theo was more scared than he'd ever been."}),
    ("th2", "Biscuit needs me.", 0.35, {**THEO_SCARED, "el_text": "[trembling] Biscuit needs me."}),
    ("l16", "So he walked in anyway.", 0.35, {"range": 1.15, "el_text": "[proudly] So he walked in anyway."}),
    ("l17", "And then something weird happened. First his shoes came back. Then his hands. Then his face.", 0.45, {"range": 1.25, "el_text": "[amazed] And then something weird happened. First his shoes came back. Then his hands. [excited] Then his face!"}),
    ("l18", "Being brave doesn't mean you're not scared. It means you're scared... and you go anyway.", 0.5, {"range": 1.15, "speed": 0.95, "el_text": "[warmly] Being brave doesn't mean you're not scared. It means you're scared... and you go anyway."}),
    ("l19", "He found Biscuit under the old bridge, shaking.", 0.5, {"range": 1.15, "el_text": "[softly] He found Biscuit under the old bridge, shaking."}),
    ("th3", "It's okay, buddy. I'm scared too.", 0.35, {**THEO_SOFT, "el_text": "[gently] It's okay, buddy. I'm scared too."}),
    ("l20", "When they walked out of the woods... everybody could see him.", 0.5, {"range": 1.2, "el_text": "[excited] When they walked out of the woods... everybody could see him!"}),
    ("l21", "On the next picture day, Theo had the biggest smile in the whole yearbook.", 0.55, {"range": 1.3, "pitch": 0.2, "el_text": "[proudly] On the next picture day, Theo had the biggest smile in the whole yearbook!"}),
    ("l22", "And when the big kid tried to scare him again...", 0.45, {"range": 1.2, "el_text": "[mischievously] And when the big kid tried to scare him again..."}),
    ("k2", "Boo!", 0.2, {**BULLY, "el_text": "[smugly] Boo!"}),
    ("th4", "BOO!", 0.25, {"hold": 0.45, **THEO_BOO, "el_text": "[shouting] BOO!"}),
    ("l23", "Who's Ghost Boy now?", 0.5, {"range": 1.4, "pitch": 0.4, "el_text": "[laughing] Who's Ghost Boy now?"}),
]

WHITE_WORDS = set()
VOICE = "boy"
TAIL_SECONDS = 2.6
EXTRA_WORDS = {"theo": "TH IY OW", "boo": "B UW"}
CAPTION_MERGE = {}
