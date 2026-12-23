# Narration script for "In This Town - The Hide-and-Seek Champion" (Part 19).
# A comedy with two twists: Grandpa hides in plain sight, and I let him keep his streak.
# Boy narrator with voice acting (NARRATOR range + per-line pitch/range/speed); the hiders and
# Grandpa speak in their own voices. Each entry: (id, text, pause_before_seconds, options)

NARRATOR = {"range": 1.22}

GRANDPA = {"voice": "am_michael", "speed": 0.84, "fx": {"formant": 0.95, "median": 104, "range": 1.3}, "gain": 1.25}
BAKER = {"voice": "am_onyx", "speed": 1.0, "fx": {"formant": 1.0, "median": 118, "range": 1.4}, "post": "muffle", "gain": 1.45}
MRS_LEE = {"voice": "af_sarah", "speed": 1.02, "fx": {"formant": 1.0, "median": 215, "range": 1.4}, "post": "muffle", "gain": 1.45}
ORTIZ = {"voice": "am_eric", "speed": 0.82, "post": "whisper", "gain": 1.7}
MAYOR = {"voice": "am_fenrir", "speed": 1.0, "fx": {"formant": 1.0, "median": 118, "range": 1.5}, "post": "megaphone", "gain": 1.05}

LINES = [
    ("l01", "In this town, once a year, the whole town plays hide and seek. And nobody has ever found my grandpa.", 0.15, {"range": 1.3, "pitch": 0.4, "el_text": "[cheerfully] In this town, once a year, the whole town plays hide and seek. [proudly] And nobody has ever found my grandpa!"}),
    ("l02", "Forty nine years in a row.", 0.35, {"range": 1.3, "el_text": "[amazed] Forty nine years in a row!"}),
    ("l03", "Everybody plays. The mayor. The firefighters. Even the dogs.", 0.55, {"range": 1.3, "speed": 1.03, "el_text": "[excited] Everybody plays. The mayor. The firefighters. [giggles] Even the dogs!"}),
    ("l04", "The seeker counts to one thousand, and the game ends when the sunset bell rings.", 0.5, {"el_text": "[playfully] The seeker counts to one thousand, and the game ends when the sunset bell rings."}),
    ("l05", "People hide in some pretty crazy places.", 0.5, {"range": 1.3, "el_text": "[mischievously] People hide in some pretty crazy places."}),
    ("l06", "The baker hides inside a wedding cake. Mrs. Lee squeezes into her own mailbox.", 0.4, {"range": 1.3, "speed": 1.03, "el_text": "[giggles] The baker hides inside a wedding cake. [laughs] Mrs. Lee squeezes into her own mailbox!"}),
    ("l07", "And Mr. Ortiz has been dressed as a tree for six years. He's a really good tree.", 0.45, {"range": 1.3, "el_text": "[playfully] And Mr. Ortiz has been dressed as a tree for six years. [deadpan] He's a really good tree."}),
    ("l08", "This year, I got picked to be the seeker.", 0.6, {"range": 1.3, "pitch": 0.5, "el_text": "[excited] This year, I got picked to be the seeker!"}),
    ("g1", "Good luck, kiddo.", 0.3, {**GRANDPA, "el_text": "[warmly] Good luck, kiddo."}),
    ("l09", "Ready or not!", 0.5, {"range": 1.4, "pitch": 1.2, "speed": 1.05, "el_text": "[shouting] Ready or not!"}),
    ("l10", "I found the cake first.", 0.6, {"range": 1.3, "el_text": "[proudly] I found the cake first."}),
    ("b1", "Mmf! Don't cut me!", 0.3, {**BAKER, "el_text": "[muffled] Mmf! [panicked] Don't cut me!"}),
    ("l11", "Then the mailbox.", 0.4, {"el_text": "[playfully] Then the mailbox."}),
    ("e1", "Return to sender!", 0.25, {**MRS_LEE, "el_text": "[grumpy] Return to sender!"}),
    ("l12", "Then the tree.", 0.4, {"el_text": "[giggles] Then the tree."}),
    ("o1", "I am... a tree.", 0.25, {**ORTIZ, "el_text": "[whispers] I am... a tree."}),
    ("l13", "And a dog dressed up as a bigger dog.", 0.4, {"range": 1.3, "el_text": "[laughs] And a dog dressed up as a bigger dog!"}),
    ("l14", "By lunch, I had found everybody. Everybody except Grandpa.", 0.6, {"speed": 0.97, "el_text": "[proudly] By lunch, I had found everybody. [curious] Everybody except Grandpa."}),
    ("l15", "I looked under the bridge. Up in the bell tower. Inside the giant donut on the bakery roof.", 0.5, {"speed": 1.04, "range": 1.25, "el_text": "[excited] I looked under the bridge. Up in the bell tower. Inside the giant donut on the bakery roof!"}),
    ("l16", "Nothing.", 0.35, {"pitch": -0.8, "range": 1.0, "speed": 0.95, "el_text": "[deadpan] Nothing."}),
    ("l17", "Then the sun started going down. If the bell rang, Grandpa would win. Fifty years in a row.", 0.6, {"speed": 0.98, "pitch": -0.3, "el_text": "[nervously] Then the sun started going down. If the bell rang, Grandpa would win. Fifty years in a row!"}),
    ("l18", "I sat down on the bench by the duck pond. There was an old man at the other end, reading a newspaper.", 0.55, {"speed": 0.95, "range": 1.1, "el_text": "[sighs] I sat down on the bench by the duck pond. [curious] There was an old man at the other end, reading a newspaper."}),
    ("l19", "I had walked past him eleven times that day.", 0.45, {"range": 1.25, "el_text": "[playfully] I had walked past him eleven times that day."}),
    ("l20", "Then the newspaper came down.", 0.6, {"speed": 0.9, "pitch": -0.6, "range": 1.0, "el_text": "[whispers] Then the newspaper came down."}),
    ("g2", "Took you long enough.", 0.55, {**GRANDPA, "el_text": "[chuckles] Took you long enough."}),
    ("l21", "It was Grandpa. He hides on this bench every single year. Right out in the open.", 0.45, {"range": 1.3, "pitch": 0.3, "el_text": "[surprised] It was Grandpa! He hides on this bench every single year. [laughs] Right out in the open!"}),
    ("g3", "Nobody ever looks at an old man on a bench.", 0.55, {**GRANDPA, "speed": 0.8, "el_text": "[wistfully] Nobody ever looks at an old man on a bench."}),
    ("l22", "And nobody had ever sat down next to him.", 0.7, {"speed": 0.9, "pitch": -1.0, "range": 0.95, "el_text": "[softly] And nobody had ever sat down next to him."}),
    ("l23", "Then the bell started ringing. All I had to do was say, found you.", 0.6, {"speed": 0.97, "el_text": "[nervously] Then the bell started ringing. All I had to do was say, found you."}),
    ("l24", "I didn't.", 0.7, {"speed": 0.88, "pitch": -0.8, "range": 1.0, "el_text": "[whispers] I didn't."}),
    ("l25", "We just fed the ducks until the stars came out.", 0.6, {"speed": 0.94, "range": 1.15, "el_text": "[warmly] We just fed the ducks until the stars came out."}),
    ("m1", "Fifty years in a row! Unbelievable!", 0.55, {**MAYOR, "el_text": "[shouting] Fifty years in a row! Unbelievable!", "el_role": "mayor"}),
    ("l26", "Grandpa won again. But this year, he didn't have to hide alone.", 0.5, {"range": 1.2, "speed": 0.96, "el_text": "[cheerfully] Grandpa won again! But this year, he didn't have to hide alone."}),
    ("l27", "And now, every year, when the counting starts, I know exactly where to hide.", 0.6, {"range": 1.3, "pitch": 0.3, "el_text": "[mischievously] And now, every year, when the counting starts, I know exactly where to hide."}),
]

WHITE_WORDS = set()
VOICE = "boy"
TAIL_SECONDS = 2.8
EXTRA_WORDS = {"kiddo": "K IH D OW", "mmf": "M M F"}
CAPTION_MERGE = {}
