# Narration script for "Pick Your Racer #2: Candy Obby" (the same six racers on a new course made of sweets, over a
# chocolate river). One hyped race announcer. Last time Sunny won; this time the nervous one, Pickle, wins.
# The course: lollipop spinners, wobbly jelly jumps, rolling giant donuts, the gumball cannon, the candy-cane bridge.
# Each entry: (id, text, pause_before_seconds, options)

A = {"el_role": "announcer", "el": {"tempo": 1.16}}   # a quicker read than #1: the hook has to land in the first seconds

LINES = [
    ("h1", "Pick your racer! Last time Sunny won. Who wins this time?", 0.1,
     {**A, "el_text": "[excited, fast] Pick your racer! Last time Sunny won... who wins THIS time?"}),
    ("h2", "Six racers. One candy obby. Fall in the chocolate river and you're out!", 0.25,
     {**A, "el_text": "[hyped sports announcer] Six racers. One CANDY obby. Fall in the chocolate river... and you're OUT!"}),
    ("c1", "Three, two, one, GO!", 0.3,
     {**A, "el_text": "[building] Three... two... one... [shouting] GO!"}),
    ("c2", "Pickle is so nervous, he's running with his eyes closed!", 0.15,
     {**A, "el_text": "[laughing] Pickle is so nervous... he's running with his eyes closed!"}),
    ("c3", "Lollipop spinners! Splash, watch out! Swept right into the chocolate!", 0.25,
     {**A, "el_text": "[urgent] Lollipop spinners! Splash, watch out! [shouting] Swept right into the chocolate!"}),
    ("c4", "Wobbly jelly! Tango bounces, and bounces, and splash! Tango is out!", 0.25,
     {**A, "el_text": "[fast, excited] Wobbly jelly! Tango bounces... and bounces... and SPLASH! [laughs] Tango is out!"}),
    ("c5", "Giant donuts rolling down! Blaze gets stuck in one! He's rolling away!", 0.25,
     {**A, "el_text": "[shouting] Giant donuts rolling down! [laughing] Blaze gets stuck in one! He's rolling AWAY!"}),
    ("c6", "The gumball cannon! Last winner Sunny, BOOM! Sunny is out!", 0.25,
     {**A, "el_text": "[urgent] The gumball cannon! Last winner Sunny... [shouting] BOOM! Sunny is out!"}),
    ("c7", "And Pickle still has his eyes closed. He hasn't touched a single thing!", 0.25,
     {**A, "el_text": "[amazed] And Pickle STILL has his eyes closed. He hasn't touched a single thing!"}),
    ("c8", "Grape and Pickle on the candy cane bridge! It's cracking!", 0.2,
     {**A, "el_text": "[very excited, fast] Grape and Pickle on the candy cane bridge! [urgent] It's cracking!"}),
    ("c9", "Pickle opens his eyes, and jumps!", 0.2,
     {**A, "el_text": "[suspense] Pickle opens his eyes... [shouting] and JUMPS!"}),
    ("c10", "Pickle wins! The scaredy racer wins the crown!", 0.4,
     {**A, "el_text": "[shouting, ecstatic] PICKLE WINS! [cheerful] The scaredy racer wins the crown!"}),
    ("c11", "Did your racer win? Comment your colour, and pick again next race!", 0.4,
     {**A, "el_text": "[cheerful] Did your racer win? Comment your colour, and pick again next race!"}),
]

WHITE_WORDS = set()
VOICE = "boy"
TAIL_SECONDS = 2.6
EXTRA_WORDS = {}
CAPTION_MERGE = {}
