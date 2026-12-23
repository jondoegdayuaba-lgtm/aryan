# Narration script for "In This Town - Mr. Grumble's Garden" (Part 29).
# The rule: every time you say thank you, a flower grows right where you're standing.
# So the bakery is basically a jungle, the bus driver needs a lawnmower to get to work, and on Mother's Day you
# can't even see the houses. Every yard on our street is full of flowers. Except one: Mr. Grumble's. He has never
# said thank you, not once, not even to the mailman ("Hmph."). My little sister Lily thinks he's just lonely, so
# every day she brings him something: cookies, a drawing, her very best rock. Hmph. Door. Then she sees his
# birthday card, the only one, and he wrote it to himself. Nobody had remembered his birthday in a long time.
# Lily knocks on every door on the street. That night: SURPRISE. Cake, balloons, a hundred people singing very
# badly. A long silence... "Thank you." One tiny flower by his boot. "Thank you! THANK YOU!" And his whole yard
# explodes into flowers. Now he's the nicest man on the street; he says it so much, we haven't seen the mailman
# since Tuesday.
# Boy narrator (the big brother) with voice acting.
# Each entry: (id, text, pause_before_seconds, options)

NARRATOR = {"range": 1.22}

def ch(voice, formant, median, speed=1.0, rng=1.6, gain=1.3, shaky=None):
    fx = {"formant": formant, "median": median, "range": rng}
    if shaky: fx["shaky"] = shaky
    return {"voice": voice, "speed": speed, "fx": fx, "gain": gain}

LILY = ch("af_heart", 1.24, 345, 1.0, 1.7, 1.5)
LILY_SOFT = ch("af_heart", 1.22, 330, 0.9, 1.4, 1.55)
GRUMBLE = ch("am_onyx", 0.93, 96, 0.9, 1.4, 1.4)
GRUMBLE_SHAKY = ch("am_onyx", 0.93, 100, 0.78, 1.3, 1.5, 3.5)
GRUMBLE_HAPPY = ch("am_onyx", 0.94, 108, 1.0, 2.4, 1.4)
MAIL = ch("am_puck", 1.02, 150, 1.08, 1.9, 1.25)
CROWD = ch("am_michael", 1.0, 140, 1.0, 2.2, 1.3)

LINES = [
    ("l01", "In this town, every time you say thank you, a flower grows right where you're standing.", 0.15, {"range": 1.3, "pitch": 0.3, "el_text": "[cheerfully] In this town, every time you say thank you, a flower grows right where you're standing!"}),
    ("l02", "So the bakery is basically a jungle.", 0.45, {"range": 1.3, "pitch": 0.2, "el_text": "[laughs] So the bakery is basically a jungle."}),
    ("l03", "The bus driver needs a lawnmower to get to work.", 0.4, {"range": 1.25, "el_text": "[giggles] The bus driver needs a lawnmower to get to work!"}),
    ("l04", "And on Mother's Day, you can't even see the houses.", 0.4, {"range": 1.3, "el_text": "[amazed] And on Mother's Day, you can't even see the houses!"}),
    ("l05", "Every yard on our street was full of flowers. Except one.", 0.5, {"range": 1.2, "el_text": "[playfully] Every yard on our street was full of flowers. [mischievously] Except one."}),
    ("l06", "Mr. Grumble's.", 0.25, {"hold": 0.5, "range": 1.1, "speed": 0.92, "el_text": "[whispers] Mr. Grumble's."}),
    ("l07", "He had never said thank you. Not once. Not even to the mailman.", 0.45, {"range": 1.2, "el_text": "[deadpan] He had never said thank you. Not once. Not even to the mailman."}),
    ("m1", "Here's your mail, Mr. Grumble!", 0.3, {**MAIL, "el_text": "[cheerfully] Here's your mail, Mr. Grumble!", "el_role": "man"}),
    ("g1", "Hmph.", 0.25, {**GRUMBLE, "el_text": "[grumpy] Hmph."}),
    ("l08", "Everybody said he was the meanest man in town.", 0.45, {"range": 1.2, "el_text": "[nervously] Everybody said he was the meanest man in town."}),
    ("l09", "But my little sister Lily didn't think so.", 0.45, {"range": 1.2, "el_text": "[proudly] But my little sister Lily didn't think so."}),
    ("li1", "Maybe he's just lonely.", 0.3, {**LILY_SOFT, "el_text": "[softly] Maybe he's just lonely."}),
    ("l10", "So every day, she brought him something. Cookies. A drawing. Her very best rock.", 0.45, {"range": 1.25, "el_text": "[cheerfully] So every day, she brought him something. Cookies. A drawing. [giggles] Her very best rock."}),
    ("g2", "Hmph.", 0.3, {**GRUMBLE, "el_text": "[annoyed] Hmph."}),
    ("l11", "And every day, he shut the door.", 0.3, {"range": 1.15, "el_text": "[sighs] And every day, he shut the door."}),
    ("l12", "Then one day, Lily saw a birthday card on his table. Just one. He'd written it to himself.", 0.55, {"range": 1.1, "speed": 0.94, "el_text": "[softly] Then one day, Lily saw a birthday card on his table. Just one. He'd written it to himself."}),
    ("l13", "Nobody had remembered his birthday in a really long time.", 0.45, {"range": 1.05, "speed": 0.93, "el_text": "[sad] Nobody had remembered his birthday in a really long time."}),
    ("li2", "We have to do something.", 0.35, {**LILY, "el_text": "[determined] We have to do something."}),
    ("l14", "So Lily knocked on every single door on the street.", 0.4, {"range": 1.25, "el_text": "[excited] So Lily knocked on every single door on the street!"}),
    ("l15", "That night, Mr. Grumble opened his door... and the whole street was there.", 0.5, {"range": 1.2, "el_text": "[whispers] That night, Mr. Grumble opened his door... [excited] and the whole street was there!"}),
    ("s1", "SURPRISE!", 0.2, {**CROWD, "el_text": "[shouting] SURPRISE!"}),
    ("l16", "There was cake, and balloons, and a hundred people singing. Very badly.", 0.45, {"range": 1.3, "pitch": 0.2, "el_text": "[laughing] There was cake, and balloons, and a hundred people singing. Very badly."}),
    ("l17", "Mr. Grumble didn't say anything for a really long time.", 0.5, {"range": 1.05, "speed": 0.92, "el_text": "[softly] Mr. Grumble didn't say anything for a really long time."}),
    ("g3", "Thank you.", 0.6, {**GRUMBLE_SHAKY, "el_text": "[emotional] Thank you."}),
    ("l18", "One tiny flower popped up, right by his boot.", 0.45, {"range": 1.2, "el_text": "[amazed] One tiny flower popped up, right by his boot!"}),
    ("g4", "Thank you. Thank you! THANK YOU!", 0.35, {**GRUMBLE_HAPPY, "el_text": "[happily] Thank you. Thank you! [shouting] THANK YOU!", "el_role": "old_man"}),
    ("l19", "And then his whole yard exploded.", 0.35, {"range": 1.35, "pitch": 0.3, "el_text": "[excited] And then his whole yard exploded!"}),
    ("l20", "Now he's the nicest man on the street.", 0.55, {"range": 1.2, "el_text": "[proudly] Now he's the nicest man on the street."}),
    ("l21", "He says it so much, we haven't seen the mailman since Tuesday.", 0.45, {"range": 1.3, "pitch": 0.3, "el_text": "[laughs] He says it so much, we haven't seen the mailman since Tuesday!"}),
]

WHITE_WORDS = set()
VOICE = "boy"
TAIL_SECONDS = 2.6
EXTRA_WORDS = {"grumble": "G R AH M B AH L", "grumble's": "G R AH M B AH L Z", "hmph": "HH AH M F"}
CAPTION_MERGE = {}
