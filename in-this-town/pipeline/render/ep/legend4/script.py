# Narration script for "Town Legends #4: The Clock That's Always Early" (a New Year's Eve legend).
# The storyteller format: one warm adult narrator tells the legend; Leo and old Mrs. Hale speak in their own voices.
# Each entry: (id, text, pause_before_seconds, options)

T = {"el_role": "storyteller"}
LEO = {"voice": "am_puck", "speed": 1.05, "el_role": "kid_boy", "gain": 1.25}
HALE = {"voice": "af_heart", "el_role": "old_woman", "gain": 1.25}

LINES = [
    ("n01", "In this town, the clock tower is always exactly one minute fast.", 0.15,
     {**T, "el_text": "[mysteriously, like telling a legend] In this town, the clock tower is always... exactly one minute fast."}),
    ("n02", "Clock fixers came from three different cities to fix it. And every next morning, it was fast again.", 0.4,
     {**T, "el_text": "Clock fixers came from three different cities to fix it. [amused] And every next morning... it was fast again."}),
    ("n03", "The tower had been locked for years. So people said the clock was winding itself.", 0.45,
     {**T, "el_text": "The tower had been locked for years. [lowering voice] So people said... the clock was winding itself."}),
    ("n04", "Leo, who was ten, did not believe in clocks that wind themselves.", 0.45,
     {**T, "el_text": "[chuckles] Leo, who was ten, did NOT believe in clocks that wind themselves."}),
    ("n05", "So on New Year's Eve, while the whole town was in the square, he climbed the back stairs. All two hundred of them.", 0.4,
     {**T, "el_text": "So on New Year's Eve, while the whole town was in the square, he climbed the back stairs. [amused] All two hundred of them."}),
    ("n06", "At the very top, behind the giant glowing clock face, something went click.", 0.45,
     {**T, "el_text": "[whispering, suspenseful] At the very top, behind the giant glowing clock face... something went... click."}),
    ("n07", "It was Mrs. Hale, the old clockmaker's wife, pushing the big hand forward with her cane.", 0.5,
     {**T, "el_text": "[surprised, delighted] It was Missus Hale... the old clockmaker's wife, pushing the big hand forward with her cane."}),
    ("l1", "Mrs. Hale?!", 0.3, {**LEO, "el_text": "[shocked] Missus Hale?!"}),
    ("n08", "She didn't even look surprised. Just like she'd been waiting for someone to ask.", 0.3,
     {**T, "el_text": "[warmly] She didn't even look surprised. Just like she'd been waiting for someone to ask."}),
    ("h1", "My Arthur was late for everything. So he set this clock one minute fast, so he'd never miss midnight with me.", 0.3,
     {**HALE, "el_text": "[fondly, a little laugh] My Arthur was late for everything. So he set this clock one minute fast... so he'd never miss midnight with me."}),
    ("h2", "I still keep it fast. So nobody in this town misses midnight with the people they love.", 0.35,
     {**HALE, "el_text": "[softly] I still keep it fast. So nobody in this town misses midnight... with the people they love."}),
    ("n09", "Leo looked down. The whole town was in the square. And Mrs. Hale was up here, all by herself.", 0.45,
     {**T, "el_text": "Leo looked down. The whole town was in the square. [softly] And Missus Hale was up here... all by herself."}),
    ("l2", "Come on! We've still got one minute!", 0.3, {**LEO, "el_text": "[excited, determined] Come on! We've still got one minute!"}),
    ("n10", "They ran down all two hundred stairs, and burst into the square just as the bells rang.", 0.3,
     {**T, "el_text": "[excited] They ran down all two hundred stairs... and burst into the square just as the bells rang!"}),
    ("n11", "And for the first time in years, Mrs. Hale didn't watch midnight alone.", 0.45,
     {**T, "el_text": "[warmly] And for the first time in years, Missus Hale didn't watch midnight alone."}),
    ("n12", "Now Leo helps her wind it every New Year's Eve. Which is why the clock is now two minutes fast.", 0.5,
     {**T, "el_text": "Now, Leo helps her wind it every New Year's Eve. [chuckles] Which is why the clock... is now TWO minutes fast."}),
]

WHITE_WORDS = set()
VOICE = "boy"
TAIL_SECONDS = 2.4
EXTRA_WORDS = {}
CAPTION_MERGE = {}
