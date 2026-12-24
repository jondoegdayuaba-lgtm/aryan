# Narration script for "Town Legends #6: The Cat Who Rides the Bus" (a sunny winter-morning legend).
# The storyteller format: one warm adult narrator tells the legend; the bus driver, Leo and old Mrs. June speak
# in their own voices. Each entry: (id, text, pause_before_seconds, options)

T = {"el_role": "storyteller"}
DRV = {"voice": "am_adam", "el_role": "man", "gain": 1.15}
LEO = {"voice": "am_echo", "speed": 1.05, "el_role": "kid_boy", "gain": 1.3}
JUNE = {"voice": "af_nicole", "el_role": "old_woman", "gain": 1.2}

LINES = [
    ("n01", "In this town, a ginger cat rides the number nine bus. Every single morning.", 0.15,
     {**T, "el_text": "[mysteriously, like telling a legend] In this town, a ginger cat rides the number nine bus. [slowly] Every single morning."}),
    ("n02", "She gets on at Maple Street at eight o'clock sharp. Front seat. Window side.", 0.4,
     {**T, "el_text": "She gets on at Maple Street at eight o'clock sharp. [amused] Front seat. Window side."}),
    ("n03", "She rides all the way to the very last stop. And at five o'clock, she rides all the way back.", 0.4,
     {**T, "el_text": "She rides all the way to the very last stop. And at five o'clock... she rides all the way back."}),
    ("n04", "Nobody knew whose cat she was. The driver just called her Marmalade.", 0.45,
     {**T, "el_text": "Nobody knew whose cat she was. [warmly] The driver just called her Marmalade."}),
    ("d1", "Morning, Marmalade. The usual?", 0.3, {**DRV, "el_text": "[cheerful, friendly] Morning, Marmalade! The usual?"}),
    ("n05", "Leo, who was eight, decided to find out where she was going.", 0.5,
     {**T, "el_text": "[amused] Leo, who was eight, decided to find out where she was going."}),
    ("n06", "So one Saturday, he paid his fare, sat down right next to her, and rode all the way to the end of the line.", 0.4,
     {**T, "el_text": "So one Saturday, he paid his fare, sat down right next to her... and rode all the way to the end of the line."}),
    ("n07", "At the last stop, Marmalade hopped off, trotted past the bakery, squeezed under a fence, and crossed the garden of the Sunny Hill care home.", 0.45,
     {**T, "el_text": "[playful, quickening] At the last stop, Marmalade hopped off, trotted past the bakery, squeezed under a fence... and crossed the garden of the Sunny Hill care home."}),
    ("n08", "She jumped up onto one windowsill. And tapped the glass. Three times.", 0.4,
     {**T, "el_text": "She jumped up onto one windowsill. [hushed] And tapped the glass. Three times."}),
    ("n09", "The window opened. And an old lady smiled like it was her birthday.", 0.5,
     {**T, "el_text": "[softly] The window opened. [warmly] And an old lady smiled like it was her birthday."}),
    ("j1", "There's my girl. Right on time.", 0.3, {**JUNE, "el_text": "[delighted, tender] There's my girl! Right on time."}),
    ("l1", "Is she... your cat?", 0.35, {**LEO, "el_text": "[shy, curious] Is she... your cat?"}),
    ("j2", "She was. When I moved in here, she had to stay with my neighbour. So now she comes to see me. Every day. By bus.", 0.35,
     {**JUNE, "el_text": "[gently] She was. When I moved in here, she had to stay with my neighbour. [chuckles] So now she comes to see me. Every day. By bus."}),
    ("n10", "Leo told the driver. The driver told the whole town.", 0.5,
     {**T, "el_text": "Leo told the driver. [amused] The driver told the whole town."}),
    ("n11", "And the next Monday, the last stop had a brand new name.", 0.4,
     {**T, "el_text": "And the next Monday... the last stop had a brand new name."}),
    ("n12", "And Marmalade had her very own bus pass.", 0.35,
     {**T, "el_text": "[delighted] And Marmalade had her very own bus pass."}),
    ("n13", "Now the number nine always waits one extra minute at the end of the line. Just in case somebody is still saying goodbye.", 0.5,
     {**T, "el_text": "Now the number nine always waits one extra minute at the end of the line. [softly, warmly] Just in case somebody is still saying goodbye."}),
]

WHITE_WORDS = set()
VOICE = "boy"
TAIL_SECONDS = 2.4
EXTRA_WORDS = {}
CAPTION_MERGE = {}
