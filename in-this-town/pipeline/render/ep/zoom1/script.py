# Narration script for "Zoom Quiz #1" (a new series: guess what it is from a super zoomed-in picture, which slowly
# zooms out). One hyped quiz host. Five rounds, easy to hard: a donut (sprinkles), Pepper (her nose), a pizza
# (pepperoni), a game controller (its buttons), a rubber duck (its eye). Each round: "Number N", the zoom-out with a
# countdown (silence), then the answer. Ends asking viewers to comment their score out of five.
# Each entry: (id, text, pause_before_seconds, options)

A = {"el_role": "announcer", "el": {"tempo": 1.1}}

LINES = [
    ("h1", "Guess what it is! Every picture starts super zoomed in. Ready?", 0.1,
     {**A, "el_text": "[excited, fast] Guess what it is! Every picture starts SUPER zoomed in... [whispering] ready?"}),
    ("q1", "Number one.", 0.3, {**A, "el_text": "[playful] Number one."}),
    ("r1", "It's a donut!", 3.6, {**A, "el_text": "[excited] It's a DONUT!"}),
    ("q2", "Number two.", 0.4, {**A, "el_text": "[playful] Number two."}),
    ("r2", "It's Pepper's nose!", 3.6, {**A, "el_text": "[laughing] It's Pepper's NOSE!"}),
    ("q3", "Number three.", 0.4, {**A, "el_text": "[playful] Number three."}),
    ("r3", "Pizza!", 3.6, {**A, "el_text": "[excited, shouting] PIZZA!"}),
    ("q4", "Number four. This one's tricky.", 0.4, {**A, "el_text": "[suspense] Number four. This one's... tricky."}),
    ("r4", "A game controller!", 3.6, {**A, "el_text": "[excited] A game CONTROLLER!"}),
    ("q5", "Last one. Only real geniuses get this.", 0.4, {**A, "el_text": "[dramatic, slow] Last one. Only REAL geniuses get this."}),
    ("r5", "It's a rubber duck!", 3.6, {**A, "el_text": "[laughing] It's a rubber DUCK!"}),
    ("e1", "How many did you get? Comment your score out of five!", 0.5,
     {**A, "el_text": "[cheerful] How many did you get? Comment your score... out of FIVE!"}),
]

WHITE_WORDS = set()
VOICE = "boy"
TAIL_SECONDS = 2.2
EXTRA_WORDS = {}
CAPTION_MERGE = {}
