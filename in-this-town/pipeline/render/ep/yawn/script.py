# Narration script for "In This Town - Sleepy Leo" (Part 27).
# The rule: every time you yawn, everyone around you falls asleep. One yawn on the bus and the whole bus snores, the
# driver too; one yawn at a wedding and the bride nods off in the middle of "I do". That's why everybody here drinks a
# LOT of coffee. My little brother Leo is the sleepiest kid in the world: he yawns in math class (the teacher too), at
# the soccer game (both teams and the ref), at the dentist (that one he didn't mind). Soon nobody wants to be near
# him, so he holds in every yawn. But at home there's a bigger problem: baby Rosie cries all night, and Mom hasn't
# slept in a month. One night Leo hears Mom crying too. He tiptoes into Rosie's room and does the biggest yawn of his
# life: Rosie, Mom, Dad, the dog, the street, the whole town. Now Leo has a job: every night at eight he yawns once,
# on the radio. "Wait... are you yawning right now?"
# Boy narrator (the big brother) with voice acting.
# Each entry: (id, text, pause_before_seconds, options)

NARRATOR = {"range": 1.22}

def ch(voice, formant, median, speed=1.0, rng=1.6, gain=1.3, shaky=None):
    fx = {"formant": formant, "median": median, "range": rng}
    if shaky: fx["shaky"] = shaky
    return {"voice": voice, "speed": speed, "fx": fx, "gain": gain}

LEO = ch("am_liam", 1.16, 258, 1.0, 1.6, 1.4)
LEO_WHISPER = ch("am_liam", 1.16, 252, 0.9, 1.3, 1.45)
YAWN = ch("am_liam", 1.14, 240, 0.62, 2.2, 1.4)
KID = ch("af_sky", 1.12, 300, 1.08, 1.8, 1.3)
MOM_TIRED = ch("af_sarah", 1.0, 205, 0.86, 1.3, 1.4, 3.0)

LINES = [
    ("l01", "In this town, every time you yawn, everyone around you falls asleep.", 0.15, {"range": 1.3, "pitch": 0.4, "el_text": "[cheerfully] In this town, every time you yawn, everyone around you falls asleep!"}),
    ("l02", "One yawn on the bus... and the whole bus was snoring. Even the driver.", 0.5, {"range": 1.25, "el_text": "[playfully] One yawn on the bus... and the whole bus was snoring. [giggles] Even the driver!"}),
    ("l03", "One yawn at a wedding... and the bride fell asleep in the middle of I do.", 0.45, {"range": 1.25, "el_text": "[laughs] One yawn at a wedding... and the bride fell asleep in the middle of I do!"}),
    ("l04", "That's why everybody here drinks a lot of coffee.", 0.5, {"range": 1.3, "pitch": 0.2, "el_text": "[mischievously] That's why everybody here drinks a lot of coffee."}),
    ("l05", "But my little brother Leo was the sleepiest kid in the whole world.", 0.5, {"range": 1.2, "el_text": "[cheerfully] But my little brother Leo was the sleepiest kid in the whole world!"}),
    ("l06", "He yawned in math class.", 0.45, {"range": 1.2, "el_text": "[playfully] He yawned in math class."}),
    ("y1", "Haaaah... mmm.", 0.25, {**YAWN, "el_text": "[yawns] Haaaah... mmm."}),
    ("l07", "The whole class fell asleep. Even the teacher.", 0.3, {"range": 1.25, "el_text": "[giggles] The whole class fell asleep. Even the teacher!"}),
    ("l08", "He yawned at the soccer game. Both teams. And the ref.", 0.45, {"range": 1.25, "el_text": "[excited] He yawned at the soccer game. Both teams. [laughs] And the ref!"}),
    ("l09", "He yawned at the dentist. That one, he didn't mind.", 0.45, {"range": 1.3, "pitch": 0.2, "el_text": "[playfully] He yawned at the dentist. [mischievously] That one, he didn't mind."}),
    ("l10", "But soon, nobody wanted to be anywhere near Leo.", 0.55, {"range": 1.1, "speed": 0.95, "el_text": "[sighs] But soon, nobody wanted to be anywhere near Leo."}),
    ("k1", "Don't let him yawn!", 0.3, {**KID, "el_text": "[shouting] Don't let him yawn!"}),
    ("l11", "So Leo held in every single yawn.", 0.45, {"range": 1.2, "el_text": "[softly] So Leo held in every single yawn."}),
    ("l12", "Because at home, we had a bigger problem.", 0.55, {"range": 1.15, "el_text": "[curious] Because at home, we had a bigger problem."}),
    ("l13", "Our baby sister Rosie. She cried all night long.", 0.35, {"range": 1.2, "el_text": "[sighs] Our baby sister Rosie. She cried all night long."}),
    ("mo1", "Shh, shh... please, sweetie. Just ten minutes.", 0.35, {**MOM_TIRED, "el_text": "[exhausted] Shh, shh... please, sweetie. Just ten minutes.", "el_role": "woman"}),
    ("l14", "Mom hadn't slept in a month.", 0.4, {"range": 1.1, "speed": 0.95, "el_text": "[softly] Mom hadn't slept in a month."}),
    ("l15", "One night, Leo heard Mom crying too.", 0.55, {"range": 1.1, "speed": 0.93, "pitch": -0.2, "el_text": "[sad] One night, Leo heard Mom crying too."}),
    ("l16", "So he tiptoed into Rosie's room.", 0.45, {"range": 1.15, "el_text": "[whispers] So he tiptoed into Rosie's room."}),
    ("le1", "Hey, Rosie. Watch this.", 0.35, {**LEO_WHISPER, "el_text": "[whispers] Hey, Rosie. Watch this."}),
    ("l17", "And he did the biggest yawn of his life.", 0.4, {"range": 1.3, "pitch": 0.2, "el_text": "[excited] And he did the biggest yawn of his life!"}),
    ("y2", "Haaaaaaah... mmm.", 0.3, {**YAWN, "speed": 0.55, "el_text": "[yawns] Haaaaaaah... mmm."}),
    ("l18", "Rosie fell asleep. Then Mom. Then Dad. Then the dog.", 0.45, {"range": 1.25, "el_text": "[giggles] Rosie fell asleep. Then Mom. Then Dad. [laughs] Then the dog!"}),
    ("l19", "Then the whole street. Then the whole town.", 0.35, {"range": 1.3, "pitch": 0.2, "el_text": "[amazed] Then the whole street. Then the whole town!"}),
    ("l20", "For the first time in a month, everybody slept.", 0.5, {"range": 1.1, "speed": 0.95, "el_text": "[warmly] For the first time in a month, everybody slept."}),
    ("l21", "Now Leo has a job. Every night at eight, he yawns once. On the radio.", 0.6, {"range": 1.25, "el_text": "[proudly] Now Leo has a job. Every night at eight, he yawns once. [cheerfully] On the radio!"}),
    ("le2", "Goodnight, everybody.", 0.35, {**LEO, "el_text": "[sleepily] Goodnight, everybody."}),
    ("l22", "Wait... are you yawning right now?", 0.7, {"range": 1.4, "pitch": 0.4, "el_text": "[mischievously] Wait... are you yawning right now?"}),
]

WHITE_WORDS = set()
VOICE = "boy"
TAIL_SECONDS = 2.8
EXTRA_WORDS = {"haaaah": "HH AA", "haaaaaaah": "HH AA", "mmm": "M", "shh": "SH", "leo": "L IY OW", "rosie": "R OW Z IY", "sleepiest": "S L IY P IY AH S T"}
CAPTION_MERGE = {}
