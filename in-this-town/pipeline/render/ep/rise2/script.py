# Narration script for "Can You Beat It? #2: Rising Water" (the gaming series, genre 2: survival; an original game,
# our blocky look). Twenty players on a tower in the sea; the water rises one floor every ten seconds, and if it touches
# you, you turn into a rubber duck (nobody drowns: you float, quack, and go back to the lobby). A tiny kid, lil_bean,
# keeps following me; I leave him behind. Floor nine: the last door needs two players, and everyone else is a duck...
# except lil_bean, two floors down. I go back for him; we press both buttons and the door opens. Then his name tag
# changes: GAME DEV. The water can't touch him (the clue: in the early shots the water reaches his feet and nothing
# happens, and a small wrench sits by his name). He made the game to see if anyone would ever come back for him.
# Nobody had. "Ready for round two? Remember..." runs into the first line.
# Each entry: (id, text, pause_before_seconds, options)

GAME = {"voice": "am_michael", "el_role": "announcer", "gain": 1.1}
BEAN = {"voice": "af_sky", "el_role": "toddler", "gain": 1.2}

LINES = [
    ("l01", "The water rises every ten seconds. Twenty players. Only one way out. The top.", 0.15,
     {"range": 1.3, "el_text": "[excited, whispering] The water rises every ten seconds. Twenty players. [serious] Only one way out... the top."}),
    ("g0", "Welcome to Rising Water! Climb, or get ducked! Go!", 0.2,
     {**GAME, "el_text": "[booming game announcer] Welcome to Rising Water! Climb... or get DUCKED! GO!"}),
    ("l02", "If the water touches you, you turn into a rubber duck.", 0.25,
     {"range": 1.3, "el_text": "[fast, amused] If the water touches you... [laughing] you turn into a rubber duck."}),
    ("l03", "And this tiny kid would not stop following me.", 0.3,
     {"range": 1.2, "el_text": "[annoyed] And this tiny kid would NOT stop following me."}),
    ("b1", "Wait for me!", 0.1, {**BEAN, "el_text": "[little kid, out of breath, calling] Wait for meee!"}),
    ("l04", "Sorry, lil bean! I'm not getting ducked!", 0.15,
     {"range": 1.3, "el_text": "[running, shouting back] Sorry, lil bean! I'm not getting ducked!"}),
    ("l05", "Floor three. The stairs are falling. Jump, jump, jump!", 0.3,
     {"range": 1.35, "el_text": "[panicking] Floor three. The stairs are falling! [fast] Jump, jump, JUMP!"}),
    ("l06", "Floor six. Twelve players left. Seven. Four. Then just me.", 0.3,
     {"range": 1.25, "el_text": "[tense, fast] Floor six. Twelve players left. Seven. Four. [quiet] Then just me."}),
    ("l07", "Floor nine. The last door. And it needs two players.", 0.4,
     {"range": 1.25, "el_text": "[out of breath] Floor nine. The last door. [shocked] And it needs... two players."}),
    ("l08", "Everyone else was a duck. Everyone except", 0.3,
     {"range": 1.2, "el_text": "[worried, slow] Everyone else was a duck. Everyone except..."}),
    ("l09", "Lil bean. Two floors down. And the water was right under him.", 0.2,
     {"range": 1.3, "el_text": "[gasps] Lil bean. Two floors down. [scared] And the water was right under him."}),
    ("l10", "So I jumped back down.", 0.4, {"range": 1.2, "el_text": "[determined] So I jumped back down."}),
    ("b2", "You came back?", 0.2, {**BEAN, "el_text": "[little kid, surprised, quiet] You came back?"}),
    ("l11", "Grab on! Three, two, one, up!", 0.15,
     {"range": 1.4, "el_text": "[shouting, straining] Grab on! Three, two, one... UP!"}),
    ("l12", "We hit both buttons at the same time.", 0.3, {"range": 1.2, "el_text": "[breathless] We hit both buttons... at the same time."}),
    ("g1", "Door open! Survivors: two!", 0.2, {**GAME, "el_text": "[booming game announcer, triumphant] Door open! Survivors... TWO!"}),
    ("l13", "And then his name changed.", 0.4, {"range": 1.15, "el_text": "[confused, quiet] And then... his name changed."}),
    ("b3", "I made this game. The water can't touch me. I just wanted to see if anyone would come back for me.", 0.3,
     {**BEAN, "el_text": "[little kid, shy, sweet] I made this game. The water can't touch me. [softly] I just wanted to see if anyone would come back for me."}),
    ("l14", "Wait. Nobody ever came back?", 0.25, {"range": 1.2, "el_text": "[surprised, gentle] Wait... nobody ever came back?"}),
    ("b4", "Nobody. Until you. Ready for round two? Remember", 0.25,
     {**BEAN, "el_text": "[little kid, sad, then happy] Nobody. [brightening] Until you. [excited, giggling] Ready for round two? Remember..."}),
]

WHITE_WORDS = set()
VOICE = "boy"
TAIL_SECONDS = 1.4
EXTRA_WORDS = {"ducked": "D AH K T"}
CAPTION_MERGE = {}
