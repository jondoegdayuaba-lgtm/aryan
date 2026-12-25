# Narration script for "In This Town - Sir Shelly's One Word" (Part 44). Mystery comedy with a warm ending: the sequel to
# Part 15 ("One Word", our best story so far: every pet gets to say exactly one word in its whole life; Pickles said
# "Delicious").
# The rule again, with three quick examples: the librarian's bunny ("Shhh."), Sergeant Sniffles on his first case
# ("Guilty.", the mayor with donut crumbs), and Pickles ("Delicious."). But Grandma's tortoise, Sir Shelly, is eighty and
# has never said his. Grandma found him when she was seven; in 73 years they have never spent one night apart (the real
# feeling: being afraid to lose someone who has always been there). The town bets on his word; Grandpa puts one dollar on
# a secret. On his birthday Sir Shelly is gone; Grandma waits by the door all day; the town searches (the drone finds a
# rock, Sniffles a helmet and a pineapple, Mr. Ortiz dresses as a lettuce). At sunset I see the old photo on the porch
# (it is in the opening shots): little Grandma holding a baby tortoise under the willow by the duck pond. He is there.
# He has walked two blocks in twelve hours. His one word, after eighty years: "Ruthie." Grandma's name. It is the spot
# where she found him, 73 years ago today. Grandpa had bet on it. The loop clue: the faded R on his shell, visible from
# the first shot, painted by Grandma when she was seven.
# Each entry: (id, text, pause_before_seconds, options)

GRANDPA = {"voice": "am_michael", "speed": 0.84, "fx": {"formant": 0.95, "median": 104, "range": 1.3}, "gain": 1.25}
GRANDMA = {"voice": "af_sarah", "el_role": "old_woman", "gain": 1.2}
ORTIZ = {"voice": "am_eric", "el_role": "man", "gain": 1.1}
BUNNY = {"voice": "af_sky", "el_role": "toddler", "gain": 1.2}
SNIFFLES = {"voice": "am_onyx", "el_role": "dad", "el": {"fx": {"formant": 0.9, "median": 88, "range": 1.1}}, "gain": 1.15}
PICKLES = {"voice": "am_fenrir", "el_role": "old_man", "gain": 1.2}   # exactly as in Part 15
SHELLY = {"voice": "am_fenrir", "el_role": "mayor", "el": {"stability": 0.6, "fx": {"formant": 0.86, "median": 72, "range": 0.9}, "tempo": 0.85},
          "gain": 1.3}

LINES = [
    ("l01", "In this town, every pet gets to say one word. Just one, in its whole life.", 0.15,
     {"range": 1.3, "pitch": 0.3, "el_text": "[excited] In this town, every pet gets to say one word. [playfully] Just one, in its whole life!"}),
    ("l02", "My grandma's tortoise is eighty years old. And he still hasn't said his.", 0.3,
     {"range": 1.3, "el_text": "[amazed] My grandma's tortoise is eighty years old. [whispering, dramatic] And he still hasn't said his."}),
    ("l03", "The librarian's bunny used hers on the very first day.", 0.4, {"range": 1.3, "el_text": "[giggles] The librarian's bunny used hers on the very first day."}),
    ("bn0", "Shhh.", 0.2, {**BUNNY, "el_text": "[whispers, strict] Shhh."}),
    ("l04", "Sergeant Sniffles used his on his very first case.", 0.4, {"range": 1.3, "el_text": "[playfully, serious voice] Sergeant Sniffles used his on his very first case."}),
    ("sn0", "Guilty.", 0.25, {**SNIFFLES, "el_text": "[deep, serious, slowly] Guilty."}),
    ("l05", "And my dog Pickles? You already know what Pickles said.", 0.45, {"range": 1.3, "el_text": "[laughs] And my dog Pickles? [playfully] You already know what Pickles said."}),
    ("pk0", "Delicious.", 0.25, {**PICKLES, "el_text": "[slowly, in a deep voice] Delicious."}),
    ("l06", "But Sir Shelly? Eighty years. Not one single word.", 0.5, {"range": 1.3, "el_text": "[playfully] But Sir Shelly? Eighty years. [amazed] Not one single word!"}),
    ("l07", "Grandma found him when she was seven. And in seventy three years, they have never spent one single night apart.", 0.4,
     {"range": 1.15, "el_text": "[warmly] Grandma found him when she was seven. [softly] And in seventy-three years, they have never spent one single night apart."}),
    ("l08", "So for his eightieth birthday, the whole town bet on his word.", 0.45, {"range": 1.3, "el_text": "[excited] So for his eightieth birthday, the whole town bet on his word!"}),
    ("l08a", "Lettuce?", 0.2, {"range": 1.3, "el_text": "[excited] Lettuce?"}),
    ("l08b", "Slow?", 0.12, {"range": 1.3, "el_text": "[excited] Slow?"}),
    ("l08c", "Nap?", 0.12, {"range": 1.3, "el_text": "[excited] Nap?"}),
    ("l09", "The librarian put fifty dollars on I love you. Again.", 0.3, {"range": 1.3, "el_text": "[laughs] The librarian put fifty dollars on I love you. [deadpan] Again."}),
    ("l10", "And Grandpa put one dollar on a word he wouldn't tell anyone.", 0.35, {"range": 1.25, "el_text": "[curious] And Grandpa put one dollar on a word he wouldn't tell anyone."}),
    ("g0", "It's a secret.", 0.25, {**GRANDPA, "el_text": "[sly, a little smile] It's a secret."}),
    ("l11", "But on the morning of his birthday, Sir Shelly was gone.", 0.6, {"range": 1.3, "el_text": "[dramatic] But on the morning of his birthday... [shocked] Sir Shelly was gone."}),
    ("l12", "His lettuce? Not touched. His little bed? Empty.", 0.35, {"range": 1.25, "el_text": "[worried] His lettuce? Not touched. His little bed? Empty."}),
    ("l13", "And Grandma didn't say a word. She just sat by the door. All day.", 0.45, {"range": 1.05, "el_text": "[sadly, softly] And Grandma didn't say a word. She just sat by the door. All day."}),
    ("l14", "So the whole town searched.", 0.5, {"range": 1.3, "el_text": "[determined] So the whole town searched!"}),
    ("l15", "The mayor's drone found a rock.", 0.25, {"range": 1.3, "el_text": "[excited] The mayor's drone found... [deadpan] a rock."}),
    ("l16", "Sergeant Sniffles found a helmet. And a pineapple.", 0.25, {"range": 1.3, "el_text": "[playfully] Sergeant Sniffles found a helmet. [laughs] And a pineapple!"}),
    ("l17", "And Mr. Ortiz dressed up as a giant lettuce.", 0.25, {"range": 1.3, "el_text": "[giggles] And Mr. Ortiz dressed up as a giant lettuce."}),
    ("o0", "Here, Shelly Shelly Shelly!", 0.2, {**ORTIZ, "el_text": "[calling out, hopeful] Here, Shelly Shelly Shelly!"}),
    ("l18", "Nothing. The sun went down. And the whole town gave up.", 0.5, {"range": 1.1, "el_text": "[sadly] Nothing. The sun went down. [softly] And the whole town gave up."}),
    ("l19", "Then I saw the old photo on Grandma's porch.", 0.6, {"range": 1.3, "el_text": "[gasps, realizing] Then I saw the old photo on Grandma's porch."}),
    ("l20", "Grandma, seven years old. Holding a tiny tortoise. Under the big willow by the duck pond.", 0.3,
     {"range": 1.25, "el_text": "[excited, fast] Grandma, seven years old. Holding a tiny tortoise. Under the big willow by the duck pond!"}),
    ("l21", "I ran.", 0.25, {"range": 1.3, "el_text": "[determined] I ran!"}),
    ("l22", "And there he was. Right under the willow. Two blocks. It took him twelve hours.", 0.45,
     {"range": 1.3, "el_text": "[amazed, out of breath] And there he was. Right under the willow! [laughs] Two blocks. It took him twelve hours."}),
    ("l23", "The whole town came running. And Grandma got there last.", 0.4, {"range": 1.25, "el_text": "[excited] The whole town came running. [softly] And Grandma got there last."}),
    ("l24", "Sir Shelly looked up at her. Eighty years of silence. And he said,", 0.45,
     {"range": 1.15, "el_text": "[whispering, excited] Sir Shelly looked up at her. Eighty years of silence. And he said..."}),
    ("ss0", "Ruthie.", 0.6, {**SHELLY, "el_text": "[very slowly, softly, warm] Ruthie."}),
    ("l25", "Grandma's name. This is the spot where she found him. Seventy three years ago. Today.", 0.7,
     {"range": 1.1, "el_text": "[softly, amazed] Grandma's name. This is the spot where she found him. Seventy-three years ago. [whispers] Today."}),
    ("gm0", "You remembered.", 0.35, {**GRANDMA, "el_text": "[teary, laughing softly] You remembered."}),
    ("l26", "Nobody had bet on Ruthie. Nobody, except Grandpa.", 0.5, {"range": 1.3, "el_text": "[playfully] Nobody had bet on Ruthie. [amazed] Nobody... except Grandpa."}),
    ("g1", "If I only had one word, I'd pick the same one.", 0.3, {**GRANDPA, "el_text": "[warmly, softly] If I only had one word... I'd pick the same one."}),
    ("l27", "Grandpa won twelve hundred dollars. He spent all of it on lettuce.", 0.5, {"range": 1.3, "el_text": "[excited] Grandpa won twelve hundred dollars! [laughs] He spent all of it on lettuce."}),
    ("l28", "And that R on Sir Shelly's shell? Grandma painted it when she was seven. It's been there the whole time.", 0.5,
     {"range": 1.25, "el_text": "[playfully, mysterious] And that R on Sir Shelly's shell? Grandma painted it when she was seven. [whispers] It's been there the whole time."}),
]

WHITE_WORDS = set()
VOICE = "boy"
TAIL_SECONDS = 2.8
EXTRA_WORDS = {"ortiz": "AO R T IY Z", "sniffles": "S N IH F AH L Z", "shhh": "SH", "ruthie": "R UW TH IY", "shelly": "SH EH L IY",
               "shelly's": "SH EH L IY Z"}
CAPTION_MERGE = {"l09": [(("I", "love", "you"), "I love you")]}
