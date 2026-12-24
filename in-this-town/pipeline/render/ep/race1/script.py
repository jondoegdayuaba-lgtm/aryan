# Narration script for "Pick Your Racer #1: Sky Obby" (a new format: pick a racer in the first second, then watch an
# obstacle-course elimination race in the sky; comment your colour). One hyped race announcer.
# Six racers: BLAZE (red, show-off), SPLASH (blue, fast), PICKLE (green), SUNNY (yellow, still tying her shoe at GO),
# GRAPE (purple), TANGO (orange). Each entry: (id, text, pause_before_seconds, options)

A = {"el_role": "announcer"}

LINES = [
    ("h1", "Pick your racer! Quick, before they start!", 0.1,
     {**A, "el_text": "[excited, fast] Pick your racer! Quick, before they start!"}),
    ("h2", "Six racers. One sky obby. Only one wins the golden crown.", 0.25,
     {**A, "el_text": "[hyped sports announcer] Six racers. One sky obby. Only ONE wins the golden crown!"}),
    ("c1", "Three, two, one, GO!", 0.3,
     {**A, "el_text": "[building] Three... two... one... [shouting] GO!"}),
    ("c2", "Wait, Sunny is still tying her shoe!", 0.15,
     {**A, "el_text": "[laughing, surprised] Wait... Sunny is still tying her shoe!"}),
    ("c3", "Blaze takes the lead, showing off! Here comes the spinning bar!", 0.25,
     {**A, "el_text": "[fast, excited] Blaze takes the lead, showing off! Here comes the spinning bar!"}),
    ("c4", "BONK! Blaze is out!", 0.1,
     {**A, "el_text": "[shouting] BONK! [laughs] Blaze is OUT!"}),
    ("c5", "The tiles are falling! Pickle, jump! Oh no, Pickle is out!", 0.25,
     {**A, "el_text": "[urgent] The tiles are falling! Pickle, jump! [groans] Oh no, Pickle is out!"}),
    ("c6", "Giant hammer! Grape gets launched into space!", 0.25,
     {**A, "el_text": "[excited] Giant hammer! [shouting] Grape gets launched into SPACE!"}),
    ("c7", "Bounce pads! Tango bounces way too high, and lands in the slime!", 0.25,
     {**A, "el_text": "[fast] Bounce pads! Tango bounces way too high... [laughing] and lands in the slime!"}),
    ("c8", "But look who's flying up the course. It's Sunny!", 0.25,
     {**A, "el_text": "[amazed] But look who's flying up the course... [shouting] it's SUNNY!"}),
    ("c9", "Splash and Sunny, neck and neck! Final jump!", 0.2,
     {**A, "el_text": "[very excited, fast] Splash and Sunny, neck and neck! Final jump!"}),
    ("c10", "It's a photo finish!", 0.2,
     {**A, "el_text": "[shouting] It's a PHOTO FINISH!"}),
    ("c11", "And the winner is... Sunny!", 0.5,
     {**A, "el_text": "[suspense] And the winner is... [shouting, ecstatic] SUNNY!"}),
    ("c12", "Did your racer win? Comment your colour, and pick again next race!", 0.4,
     {**A, "el_text": "[cheerful] Did your racer win? Comment your colour, and pick again next race!"}),
]

WHITE_WORDS = set()
VOICE = "boy"
TAIL_SECONDS = 2.6
EXTRA_WORDS = {}
CAPTION_MERGE = {}
