# Narration for the NEW scenes of "In This Town: The Movie" (long-form, landscape 1920x1080, about 11-12 minutes).
# The movie = these new scenes + four whole chapters rendered again in landscape from their own folders:
#   S0 cold open (a trailer: "a grandma who never gets surprised... until now"), the title, CHAPTER 1 card
#   ch1 = Part 15 "One Word" (oneword)            -> S1 bridge ("Some secrets, sweetie, you have to wait for."), CHAPTER 2 card
#   ch2 = Part 19 "The Hide-and-Seek Champion"    -> S2 bridge (the mayor: next year we find that man), CHAPTER 3 card
#   ch3 = Part 43 "Grandma Is the Seeker"         -> S3 bridge ("what else does Grandma know?"), CHAPTER 4 card
#   ch4 = Part 44 "Sir Shelly's One Word"         -> S4 CHAPTER 5 "The Surprise" (new), THE END
# Chapter 5: Grandma turns eighty and the town wants to surprise her, but she knows everything (blue balloons, the
# baker's note, she waters Mr. Ortiz the tree, "Hello, Sniffles"). The plan: on her birthday she HIDES (she never has)
# and Grandpa seeks, while the town sets up the party by the duck pond. Grandpa can't find her... until he looks at the
# willow (where she found Sir Shelly at seven). "Took you long enough." "Found you." "How long have you known?" "Since
# the very first year, dear." For the first time in eighty years, Grandma is surprised. (The party she knew about.)
# The slippers: last summer the folks at Sunny Hill couldn't come to the fair, so she and Pickles took the fair to
# them. The next morning the birthday cake is gone too: a trail of crumbs to Sunny Hill. The last line loops to the first.
# Each entry: (id, text, pause_before_seconds, options); "seg" marks the first line of a segment (for the assembly),
# "hold" is silence that is never scaled (a title or chapter card needs it).

GRANDPA = {"voice": "am_michael", "speed": 0.84, "fx": {"formant": 0.95, "median": 104, "range": 1.3}, "gain": 1.25}
GRANDMA = {"voice": "af_sarah", "el_role": "old_woman", "gain": 1.2}
MAYOR = {"voice": "am_fenrir", "speed": 1.0, "fx": {"formant": 1.0, "median": 118, "range": 1.5}, "post": "megaphone", "gain": 1.05,
         "el_role": "mayor"}
ORTIZ = {"voice": "am_eric", "el_role": "man", "gain": 1.1}

CARD = 3.0      # a chapter card on screen
TITLE = 4.2     # the movie's title

LINES = [
    # ---------- S0: cold open ----------
    ("n01", "In this town, my grandma knows everything.", 0.15, {"seg": 0, "el_text": "[warmly, a little mysterious] In this town... my grandma knows everything."}),
    ("n02", "Every secret. Every hiding place. Every single word.", 0.35, {"el_text": "[whispering, sly] Every secret. Every hiding place. Every single word."}),
    ("n03", "A dog with one word.", 0.5, {"el_text": "[playfully] A dog with one word."}),
    ("n04", "A grandpa nobody could find.", 0.3, {"el_text": "[proudly] A grandpa nobody could find."}),
    ("n05", "A tortoise who waited eighty years.", 0.3, {"el_text": "[softly, amazed] A tortoise who waited eighty years."}),
    ("n06", "And a grandma who has never, ever been surprised.", 0.4, {"el_text": "[playfully] And a grandma who has never, EVER been surprised."}),
    ("n07", "Until now.", 0.4, {"el_text": "[dramatic whisper] Until now."}),
    # ---------- S1: after Chapter 1 ----------
    ("n10", "I asked Grandma about those chocolate slippers. About a hundred times.", 0.2,
     {"seg": 1, "hold": TITLE + 0.5 + CARD + 0.6, "el_solo": True, "el_text": "[laughs] I asked Grandma about those chocolate slippers. About a hundred times!"}),
    ("gm01", "Some secrets, sweetie, you have to wait for.", 0.3, {**GRANDMA, "el_text": "[warm, a little sly] Some secrets, sweetie... you have to wait for."}),
    ("n11", "And that was all she would say.", 0.3, {"el_text": "[playfully, a little grumpy] And that was ALL she would say."}),
    ("n12", "Then summer ended. And it was the biggest day of the whole year.", 0.35, {"el_text": "[excited] Then summer ended. And it was the biggest day of the whole year!"}),
    ("n13", "Hide and seek day.", 0.25, {"el_text": "[excited, big] Hide and seek day!"}),
    # ---------- S2: after Chapter 2 ----------
    ("n20", "So Grandpa won again. Fifty years in a row.", 0.2,
     {"seg": 2, "hold": CARD + 0.6 + 0.6, "el_solo": True, "el_text": "[proudly] So Grandpa won again. Fifty years in a row!"}),
    ("n21", "And the mayor did not take it well.", 0.3, {"el_text": "[laughs] And the mayor did NOT take it well."}),
    ("m01", "Fifty years! Next year, we find that man. Whatever it takes!", 0.3, {**MAYOR, "el_text": "[shouting, furious] Fifty years! Next year, we find that man. WHATEVER it takes!"}),
    ("n22", "He practiced all year. He even practiced on his own cat.", 0.3, {"el_text": "[playfully] He practiced all year. [laughs] He even practiced on his own cat."}),
    ("n23", "The cat won.", 0.3, {"el_text": "[deadpan, then a giggle] The cat won."}),
    # ---------- S3: after Chapter 3 ----------
    ("n30", "Fifty years. Grandma knew where Grandpa was hiding for fifty years, and she never said a word.", 0.2,
     {"seg": 3, "hold": CARD + 0.6 + 0.6, "el_solo": True, "el_text": "[amazed] Fifty years. Grandma knew where Grandpa was hiding for fifty years... and she never said a word."}),
    ("n31", "Which made me wonder. What else does Grandma know?", 0.35, {"el_text": "[curious, a little sly] Which made me wonder... what ELSE does Grandma know?"}),
    ("n32", "I found out sooner than I thought. Because Sir Shelly's eightieth birthday was coming.", 0.35,
     {"el_text": "[excited] I found out sooner than I thought. Because Sir Shelly's eightieth birthday was coming!"}),
    # ---------- S4: Chapter 5, The Surprise ----------
    ("n40", "A week later, Grandma turned eighty too. Just like Sir Shelly.", 0.2,
     {"seg": 4, "hold": CARD + 0.6 + 0.4 + CARD + 0.4, "el_solo": True, "el_text": "[cheerfully] A week later, Grandma turned eighty too. Just like Sir Shelly!"}),
    ("n41", "And the whole town wanted to throw her a surprise party.", 0.3, {"el_text": "[excited] And the whole town wanted to throw her a surprise party!"}),
    ("n42", "There was just one problem. Nobody has ever surprised my grandma. Not once, in eighty years.", 0.35,
     {"el_text": "[playfully] There was just one problem. [whispering] Nobody has ever surprised my grandma. Not once, in eighty years."}),
    ("n43", "The mayor hid eighty balloons behind the stage.", 0.4, {"el_text": "[excited] The mayor hid eighty balloons behind the stage."}),
    ("gm10", "Ooh, blue. My favourite.", 0.3, {**GRANDMA, "el_text": "[delighted, sweet] Ooh, blue. My favourite."}),
    ("n44", "The baker made her a cake in secret, at midnight. The next morning, there was a note on the bakery door.", 0.4,
     {"el_text": "[whispering, sneaky] The baker made her a cake in secret, at midnight. [playfully] The next morning, there was a note on the bakery door."}),
    ("gm11", "Extra cherries, please.", 0.3, {**GRANDMA, "el_text": "[sweetly] Extra cherries, please."}),
    ("n45", "Mr. Ortiz dressed up as a tree outside her window, to keep watch.", 0.4, {"el_text": "[sly] Mister Ortiz dressed up as a tree outside her window, to keep watch."}),
    ("n46", "Grandma watered him. Every morning.", 0.3, {"el_text": "[laughing] Grandma watered him. Every morning!"}),
    ("o10", "I am... a wet tree.", 0.3, {**ORTIZ, "el_text": "[whispers, sad and dripping] I am... a wet tree."}),
    ("n47", "Even Sergeant Sniffles tried. He wore a disguise.", 0.4, {"el_text": "[playfully] Even Sergeant Sniffles tried. He wore a disguise!"}),
    ("gm12", "Hello, Sniffles.", 0.35, {**GRANDMA, "el_text": "[amused, not even looking up] Hello, Sniffles."}),
    ("m10", "It's impossible! Nobody can surprise that woman!", 0.4, {**MAYOR, "el_text": "[shouting, desperate] It's IMPOSSIBLE! Nobody can surprise that woman!"}),
    ("n48", "Then I remembered something. Grandma has been the seeker. But Grandma has never, ever hidden.", 0.4,
     {"el_solo": True, "el_text": "[slowly, an idea coming] Then I remembered something. Grandma has been the seeker... but Grandma has never, ever hidden."}),
    ("n49", "And when you're hiding, you can't see what everybody else is doing.", 0.3, {"el_text": "[sly, excited] And when you're hiding... you can't see what everybody ELSE is doing."}),
    ("n50", "So on her birthday, Grandma hides. Grandpa seeks. And while he looks for her, the whole town sets up the party, by the duck pond.", 0.35,
     {"el_text": "[excited, fast] So on her birthday, Grandma hides. Grandpa seeks. And while he looks for her, the whole town sets up the party, by the duck pond!"}),
    ("n51", "Grandma said yes. And she smiled a little bit too much.", 0.35, {"el_text": "[cheerfully, then suspicious] Grandma said yes. [whispering] And she smiled a little bit too much."}),
    ("g10", "Nine hundred and ninety nine. One thousand! Ready or not!", 0.4, {**GRANDPA, "el_text": "[slowly, then shouting happily] Nine hundred and ninety-nine... One thousand! Ready or not!"}),
    ("n52", "And the second he started looking, the whole town ran to the duck pond.", 0.3, {"el_text": "[excited, fast] And the second he started looking, the whole town ran to the duck pond!"}),
    ("n53", "Balloons. Lanterns. The cake, with extra cherries. Then everybody hid.", 0.3, {"el_text": "[excited] Balloons! Lanterns! The cake, with extra cherries! [whispering] Then everybody hid."}),
    ("n54", "All Grandpa had to do was find her, and bring her to the pond.", 0.35, {"el_text": "[hopeful] All Grandpa had to do was find her, and bring her to the pond."}),
    ("n55", "But Grandpa couldn't find her.", 0.4, {"el_text": "[worried] But Grandpa couldn't find her."}),
    ("n56", "Not on the porch. Not at the bakery. Not even on our bench.", 0.3, {"el_text": "[worried, faster] Not on the porch. Not at the bakery. Not even on our bench."}),
    ("g11", "She found me in three seconds. And I can't find her at all.", 0.4, {**GRANDPA, "el_text": "[sad, softly, a little laugh] She found me in three seconds. And I can't find her at all."}),
    ("n57", "The sun was going down. If the bell rang, the game was over. And so was the party.", 0.4,
     {"el_text": "[worried, tense] The sun was going down. If the bell rang, the game was over. And so was the party."}),
    ("n58", "Then Grandpa looked up. At the big willow, on the other side of the duck pond.", 0.45, {"el_text": "[slowly, softly] Then Grandpa looked up. At the big willow, on the other side of the duck pond."}),
    ("g12", "Of course.", 0.35, {**GRANDPA, "el_text": "[softly, a smile in his voice] Of course."}),
    ("n59", "He walked all the way around the pond. Pushed back the branches. And there she was.", 0.4,
     {"el_text": "[softly, building] He walked all the way around the pond. Pushed back the branches. And there she was."}),
    ("n60", "Right where she found Sir Shelly, seventy three years ago.", 0.3, {"el_text": "[softly, warm] Right where she found Sir Shelly, seventy-three years ago."}),
    ("gm13", "Took you long enough.", 0.4, {**GRANDMA, "el_text": "[warmly, amused] Took you long enough."}),
    ("g13", "Found you.", 0.35, {**GRANDPA, "el_text": "[warmly, softly] Found you."}),
    ("gm14", "How long have you known?", 0.45, {**GRANDMA, "el_text": "[surprised, softly] How long have you known?"}),
    ("g14", "Since the very first year, dear. Every hide and seek day, you sneak off to this willow. Just for a minute. I never told a soul.", 0.45,
     {**GRANDPA, "el_text": "[warm, chuckles] Since the very first year, dear. [tender] Every hide and seek day, you sneak off to this willow. Just for a minute. I never told a soul."}),
    ("n61", "And for the first time in eighty years, my grandma was surprised.", 0.5,
     {"el_solo": True, "el_text": "[softly, amazed] And for the first time in eighty years... my grandma was surprised."}),
    ("m11", "Surprise!", 0.6, {**MAYOR, "el_text": "[shouting, overjoyed] SURPRISE!"}),
    ("n62", "Okay. That part, she knew about.", 0.6, {"el_solo": True, "el_text": "[laughs] Okay. THAT part, she knew about."}),
    ("gm15", "Blue balloons. My favourite.", 0.3, {**GRANDMA, "el_text": "[laughing, delighted] Blue balloons! My favourite."}),
    ("n63", "Then the baker rolled out the cake. Two hundred pounds of chocolate. With extra cherries.", 0.4,
     {"el_text": "[excited] Then the baker rolled out the cake. Two hundred pounds of chocolate! With extra cherries!"}),
    ("n64", "And Grandma finally told me the secret of the chocolate slippers.", 0.35, {"el_text": "[whispering, excited] And Grandma finally told me the secret of the chocolate slippers."}),
    ("gm16", "Last summer, the folks at Sunny Hill couldn't come to the fair. So Pickles and I took the fair to them.", 0.35,
     {**GRANDMA, "el_text": "[whispering, warm] Last summer, the folks at Sunny Hill couldn't come to the fair. [a little laugh] So Pickles and I took the fair to them."}),
    ("n65", "The whole cake. Every last crumb. Pickles only had one slice.", 0.35, {"el_solo": True, "el_text": "[laughing] The whole cake. Every last crumb. Pickles only had one slice."}),
    ("n66", "Okay. Three.", 0.4, {"el_text": "[deadpan, then laughs] Okay. Three."}),
    ("n67", "So that's my grandma. She knows every secret. Every hiding place. Every single word.", 0.5,
     {"el_text": "[warm, proud] So that's my grandma. She knows every secret. Every hiding place. Every single word."}),
    ("n68", "Well. Almost.", 0.4, {"el_text": "[playfully] Well... almost."}),
    ("n69", "Oh, and the next morning? The birthday cake was gone. And there was a trail of crumbs, all the way to Sunny Hill.", 0.6,
     {"el_text": "[excited, playful] Oh, and the next morning? The birthday cake was GONE. [laughs] And there was a trail of crumbs, all the way to Sunny Hill!"}),
    ("n70", "Grandma just winked. And so did Pickles.", 0.45, {"el_text": "[laughs] Grandma just winked. And so did Pickles!"}),
]

WHITE_WORDS = set()
VOICE = "boy"
TAIL_SECONDS = 6.0     # THE END
EXTRA_WORDS = {"ortiz": "AO R T IY Z", "sniffles": "S N IH F AH L Z", "shelly": "SH EH L IY", "favourite": "F EY V R IH T"}
CAPTION_MERGE = {}
