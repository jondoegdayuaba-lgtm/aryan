# Narration script for "Can You Beat It? #1: The Sky Obby" (a new gaming series: an original obby, our blocky look).
# A kid plays a sky obby that only 1% of players have ever beaten. Each level is quick and has a near-fail: the jumps, the
# spinning bar, the lava floor that turns on every three seconds, then Level 7, where 99% fall: the bridge is invisible.
# Fail after fail, until he notices the clue that was in plain sight: invisible blocks still cast shadows (the shadows are
# on the floor below in every Level 7 shot, and one odd shadow sits by the start of Level 1). He follows the shadows,
# makes it, slides through the ice level and presses the giant WIN button. "Congratulations! You are the 1%!" ...
# "Now try Hard Mode." The floor drops him back to Level 1 ("Level one... again."), which runs into the first line.
# Each entry: (id, text, pause_before_seconds, options)

GAME = {"voice": "am_michael", "el_role": "announcer", "gain": 1.1}

LINES = [
    ("l01", "Only one percent of players have ever beaten Level Ten of the Sky Obby. Today, I'm going to try.", 0.15,
     {"range": 1.3, "el_text": "[excited, whispering] Only one percent of players have ever beaten Level Ten of the Sky Obby. [determined] Today... I'm going to try."}),
    ("g0", "Welcome to the Sky Obby. Three. Two. One. Go!", 0.2,
     {**GAME, "el_text": "[booming game announcer] Welcome to the Sky Obby! Three... Two... One... GO!"}),
    ("l02", "Level one. Easy. Just jumping.", 0.2, {"range": 1.2, "el_text": "[confident] Level one. Easy. Just jumping."}),
    ("l03", "Level three. The spinning bar. You have to jump right when it passes. Not yet. Not yet. Now!", 0.3,
     {"range": 1.3, "el_text": "[focused] Level three. The spinning bar. You have to jump right when it passes. [tense] Not yet... not yet... [shouting] NOW!"}),
    ("l04", "Level five. The floor turns into lava every three seconds. Three, two, jump!", 0.3,
     {"range": 1.3, "el_text": "[nervous] Level five. The floor turns into lava every three seconds. [fast] Three, two... [shouting] JUMP!"}),
    ("l05", "Half the players are already gone.", 0.2, {"range": 1.15, "el_text": "[impressed, a little scared] Half the players are already gone."}),
    ("l06", "Level seven. This is where ninety nine percent of people fall. Because there's no bridge. It's invisible.", 0.4,
     {"range": 1.25, "el_text": "[serious, quiet] Level seven. This is where ninety-nine percent of people fall. [whispering] Because there's no bridge. It's invisible."}),
    ("l07", "I jumped. And I fell all the way down.", 0.3, {"range": 1.3, "el_text": "[brave] I jumped... [screaming, then deadpan] And I fell all the way down."}),
    ("l08", "Fail number two. Fail number five. Fail number twelve.", 0.3,
     {"range": 1.25, "el_text": "[frustrated] Fail number two. [annoyed] Fail number five. [groaning] Fail number twelve."}),
    ("l09", "And then I noticed something. Look at the ground.", 0.45, {"range": 1.2, "el_text": "[curious, slowly] And then I noticed something. [whispering] Look at the ground."}),
    ("l10", "Shadows! The invisible blocks still have shadows!", 0.25, {"range": 1.35, "el_text": "[gasps, excited] Shadows! The invisible blocks still have shadows!"}),
    ("l11", "So I followed the shadows, one jump at a time, and I made it!", 0.3,
     {"range": 1.3, "el_text": "[careful] So I followed the shadows, one jump at a time... [shouting, thrilled] and I made it!"}),
    ("l12", "Level nine. Ice. Everything is ice. No, no, no! I'm okay!", 0.35,
     {"range": 1.35, "el_text": "[laughing nervously] Level nine. Ice. Everything is ice. [panicking] No, no, no! [relieved laugh] I'm okay!"}),
    ("l13", "Level ten. Just one giant red button that says win.", 0.4, {"range": 1.25, "el_text": "[amazed, quiet] Level ten. Just one giant red button that says... win."}),
    ("l14", "I pressed it.", 0.35, {"range": 1.1, "el_text": "[holding breath] I pressed it."}),
    ("g1", "Congratulations! You are the one percent!", 0.3, {**GAME, "el_text": "[booming game announcer, triumphant] Congratulations! You are the ONE PERCENT!"}),
    ("l15", "I did it! I actually did it!", 0.15, {"range": 1.4, "el_text": "[screaming with joy] I did it! I actually did it!"}),
    ("g2", "Now try Hard Mode.", 0.4, {**GAME, "el_text": "[calm game announcer, cheerful] Now try... Hard Mode."}),
    ("l16", "Wait, what? Hard Mode?", 0.2, {"range": 1.3, "el_text": "[confused, alarmed] Wait, what? Hard Mode?"}),
    ("l17", "Level one, again.", 0.6, {"range": 1.1, "el_text": "[deadpan, tired] Level one... again."}),
]

WHITE_WORDS = set()
VOICE = "boy"
TAIL_SECONDS = 1.6
EXTRA_WORDS = {"obby": "AA B IY"}
CAPTION_MERGE = {}
