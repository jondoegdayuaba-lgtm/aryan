# Narration for "I Survived 100 Days on a Floating Island" (In This Town long-form, landscape 1920x1080, about 7 min).
# The user (Dec 25): make the 100 Days long-form, "drmatic and fun just like mr beast". Our own story and characters;
# only the general style is borrowed: the end result and the stakes in the first seconds, a contest with a prize,
# on-screen counters (DAY X/100, ISLAND blocks, +1 WOOD pop-ups), a new problem every few days, cliffhangers before the
# big moments, a huge final reveal.
# The story: in this town, on your tenth birthday, you get one wish. Sam and his twin sister Mia share EVERYTHING, so Sam
# wishes for his own island, far away from Mia. He wakes up on one block of dirt in the sky... and so does Mia. The
# announcer (the wish itself) gives the rule: 100 days; leave early and the wish is gone forever. They punch trees (Mia
# just pulls a branch), Mom sends up toothbrushes by balloon (in this town wishes are normal), a grumpy storm cloud turns
# their box house into a bathtub, the rainbow after it leads to a second island (a sheep, Cotton, and a chicken, Nugget,
# who thinks she's the boss). The contest: whoever builds the best half by Day 50 gets the bigger bedroom back home; a
# rope line down the middle. Towers, a scarecrow that looks like Sam, frogs in the pool. Day 33: the carrot fight; Sam
# pulls out the middle block and the island cracks in two; his half floats away (cliffhanger). A week alone with Nugget:
# everything he wished for, and the worst week of his life (the real feeling: you can fight with your sibling every day
# and still not want to lose them). Mia builds a bridge from every block of her half, even her tower and the slide.
# Day 50: nobody wins, because there are no halves any more. Days 60-90, together: a treehouse above the clouds, a
# castle, a waterfall slide, ten thousand blocks, a HI MOM flower sign. Day 99: neither wants to go home. Day 100: the
# island floats down to the backyard; Mom has cake. The twist (the loop clue, in the opening: two candle smoke trails
# curling into one little cloud island, and Mia's eyes squeezed shut, wishing too): Mia made the exact same wish. So the
# wish gave them ONE island, together. The end: the island floats over the backyard; this year they made the same wish
# again, on purpose... and the last shot is the Day 100 island from the first shot.
# Each entry: (id, text, pause_before_seconds, options); "hold" is silence that is never scaled (a wordless shot).

NAR = {"el": {"stability": 0.25, "style": 0.55}}           # the approved boy narrator, a bit more acted
MIA = {"voice": "af_bella", "speed": 1.05, "el_role": "kid_girl", "gain": 1.3, "el": {"stability": 0.0, "style": 0.6}}
ANN = {"voice": "am_michael", "el_role": "announcer", "gain": 1.1, "el": {"stability": 0.3}}   # the wish's booming voice
MOM = {"voice": "af_nicole", "el_role": "woman", "gain": 1.15, "el": {"stability": 0.2}}

TITLE = 3.0     # the title card after the cold open

LINES = [
    # ---------- cold open: the end result, then Day 1, then the stakes ----------
    ("n001", "This is my island on Day one hundred.", 0.2, {**NAR, "el_text": "[proudly, excited] This is my island... on Day one hundred!"}),
    ("n002", "It has a castle. A waterfall. A farm with forty seven carrots.", 0.25,
     {**NAR, "el_text": "[fast, bragging] It has a castle! A waterfall! A farm with forty seven carrots!"}),
    ("n003", "And a chicken named Nugget who thinks she's the boss.", 0.2, {**NAR, "el_text": "[giggles] And a chicken named Nugget... who thinks she's the boss."}),
    ("n004", "But on Day one, it looked like this.", 0.7, {**NAR, "el_text": "[dramatic pause, serious] But on Day one... it looked like this."}),
    ("n005", "One block. One tree. And one really big problem.", 1.0, {**NAR, "el_text": "[deadpan] One block. One tree. [sighs] And one really big problem."}),
    ("m01", "Sam! You're on my side!", 0.3, {**MIA, "el_text": "[shouting, annoyed] SAM! You're on MY side!"}),
    ("n006", "My twin sister.", 0.2, {**NAR, "el_text": "[flatly, annoyed] My twin sister."}),
    ("a01", "One hundred days. Leave the island early, and the wish is gone. Forever.", 0.6,
     {**ANN, "el_text": "[booming, epic] One hundred days. [dramatic] Leave the island early... and the wish is gone. [slowly] FOREVER."}),

    # ---------- the wish ----------
    ("n010", "In this town, on your tenth birthday, you get one wish. Any wish you want.", 0.4,
     {**NAR, "hold": TITLE, "el_text": "[warm, storytelling] In this town, on your tenth birthday, you get one wish. [excited] Any wish you want!"}),
    ("n011", "My sister Mia and I are twins. So we share everything.", 0.3, {**NAR, "el_text": "[sighs] My sister Mia and I are twins. So we share... everything."}),
    ("n012", "A room. A bike. A birthday. Even the last cookie.", 0.2, {**NAR, "el_text": "[listing, fed up] A room. A bike. A birthday. [annoyed] Even the last cookie."}),
    ("m02", "Mine.", 0.2, {**MIA, "el_text": "[sing-song, smug] Mine!"}),
    ("n013", "So when I blew out my candles, I wished for my own island. Far, far away from Mia.", 0.5,
     {**NAR, "el_text": "[sneaky, whispering] So when I blew out my candles, I wished for my own island. [grinning] Far, far away from Mia."}),
    ("n014", "The next morning, I woke up in the sky.", 0.8, {**NAR, "el_text": "[amazed] The next morning... I woke up in the SKY!"}),
    ("n015", "And Mia was sleeping right next to me.", 0.4, {**NAR, "el_text": "[horrified, slowly] And Mia... was sleeping... right next to me."}),
    ("m03", "Sam! What did you do?!", 0.3, {**MIA, "el_text": "[screaming] SAM! What did you DO?!"}),

    # ---------- days 1-10 ----------
    ("a02", "Day one.", 0.5, {**ANN, "el_text": "[booming] Day one!"}),
    ("n020", "Rule number one: everything you need, you have to build yourself.", 0.3, {**NAR, "el_text": "[serious, game-like] Rule number one: everything you need... you have to build yourself."}),
    ("n021", "So I punched the tree. Forty two punches. For one block of wood.", 0.3,
     {**NAR, "el_text": "[determined, grunting] So I punched the tree. [out of breath] Forty two punches. [exhausted] For ONE block of wood."}),
    ("m04", "Or, you could just pull the branch.", 0.3, {**MIA, "el_text": "[smug, casual] Or... you could just pull the branch."}),
    ("n022", "She got ten.", 0.3, {**NAR, "el_text": "[defeated, deadpan] She got ten."}),
    ("n023", "Don't worry. In this town, wishes are totally normal. That night, Mom sent up our toothbrushes. By balloon.", 0.6,
     {**NAR, "el_text": "[reassuring] Don't worry. In this town, wishes are totally normal. [laughs] That night, Mom sent up our toothbrushes. By balloon!"}),
    ("mo1", "Brush your teeth! I love you!", 0.2, {**MOM, "el_text": "[calling from far below, cheerful] Brush your teeth! I love you!"}),
    ("a03", "Day two.", 0.6, {**ANN, "el_text": "[booming] Day two!"}),
    ("n024", "The tree had exactly two apples. Mia ate both of them.", 0.3, {**NAR, "el_text": "[outraged] The tree had exactly two apples. Mia ate BOTH of them."}),
    ("m05", "You snooze, you lose.", 0.2, {**MIA, "el_text": "[mouth full, giggling] You snooze, you lose!"}),
    ("a04", "Day five.", 0.6, {**ANN, "el_text": "[booming] Day five!"}),
    ("n025", "We built our first house. Okay, it was a box. With a leaf for a door.", 0.3,
     {**NAR, "el_text": "[proud] We built our first house! [embarrassed] Okay, it was a box. With a leaf for a door."}),
    ("m06", "It's perfect.", 0.2, {**MIA, "el_text": "[dreamy, proud] It's perfect."}),
    ("n026", "Then the wind blew the door away.", 0.3, {**NAR, "el_text": "[deadpan] Then the wind blew the door away."}),
    ("a05", "Day ten.", 0.7, {**ANN, "el_text": "[ominous, booming] Day ten."}),
    ("n027", "That's when the storm cloud came.", 0.3, {**NAR, "el_text": "[nervous, whispering] That's when the storm cloud came."}),
    ("n028", "It rained for three days straight. Our house turned into a bathtub.", 0.4,
     {**NAR, "el_text": "[dramatic] It rained for three days straight. [panicking] Our house turned into a BATHTUB!"}),
    ("m07", "Sam! Bail! Bail!", 0.2, {**MIA, "el_text": "[panicked shouting] Sam! BAIL! BAIL!"}),
    ("n029", "But when the storm finally left, it left us a present.", 0.6, {**NAR, "el_text": "[relieved, then curious] But when the storm finally left... it left us a present."}),
    ("n030", "A rainbow. And at the end of the rainbow, another island!", 0.3,
     {**NAR, "el_text": "[amazed, building excitement] A rainbow. And at the end of the rainbow... [shouting with joy] ANOTHER ISLAND!"}),

    # ---------- day 20: the second island, the contest ----------
    ("a06", "Day twenty.", 0.6, {**ANN, "el_text": "[booming] Day twenty!"}),
    ("n031", "The new island had a sheep, a chicken, and a whole field of carrots.", 0.3,
     {**NAR, "el_text": "[excited, fast] The new island had a sheep, a chicken, and a whole field of carrots!"}),
    ("n032", "We named the sheep Cotton. The chicken named herself Nugget.", 0.3, {**NAR, "el_text": "[happy] We named the sheep Cotton. [laughing] The chicken named herself Nugget."}),
    ("n033", "We only had enough wood for one bridge. And we both wanted to build it.", 0.4,
     {**NAR, "el_text": "[serious] We only had enough wood for one bridge. [annoyed] And we BOTH wanted to build it."}),
    ("m08", "I'll build it.", 0.2, {**MIA, "el_text": "[stubborn] I'LL build it."}),
    ("n034", "No, I'll build it.", 0.1, {**NAR, "el_text": "[stubborn, louder] No, I'LL build it!"}),
    ("a07", "New challenge. Whoever builds the best half of the island by Day fifty, wins the bigger bedroom. Back home.", 0.6,
     {**ANN, "el_text": "[booming, game show host] NEW CHALLENGE! Whoever builds the best half of the island by Day fifty... [epic] wins the BIGGER BEDROOM. [dramatic] Back home."}),
    ("n035", "The bigger bedroom. The one with the window seat.", 0.3, {**NAR, "el_text": "[gasps, whispering, longing] The bigger bedroom. The one with the window seat."}),
    ("n036", "So we tied a rope down the middle of the island. My side. Her side.", 0.4,
     {**NAR, "el_text": "[determined] So we tied a rope down the middle of the island. [firmly] My side. Her side."}),
    ("m09", "Don't. Touch. My. Side.", 0.2, {**MIA, "el_text": "[slowly, threatening, playful] Don't. Touch. My. Side."}),

    # ---------- the build-off ----------
    ("n037", "I built a tower. She built a tower with a slide.", 0.6, {**NAR, "el_text": "[proud] I built a tower. [annoyed] She built a tower... with a slide."}),
    ("n038", "I built a farm. She built a farm with a scarecrow that looks exactly like me.", 0.3,
     {**NAR, "el_text": "[proud] I built a farm. [offended] She built a farm with a scarecrow that looks EXACTLY like me."}),
    ("m10", "It's a really good likeness.", 0.2, {**MIA, "el_text": "[giggling] It's a really good likeness."}),
    ("n039", "I built a pool. She built a waterfall, right into my pool. Full of frogs.", 0.3,
     {**NAR, "el_text": "[proud] I built a pool. [suspicious] She built a waterfall, right into my pool. [shouting] Full of FROGS!"}),
    ("n040", "By Day thirty, the island had five thousand blocks. And we hadn't said one nice word to each other in ten days.", 0.5,
     {**NAR, "el_text": "[impressed] By Day thirty, the island had five THOUSAND blocks. [quietly, a little sad] And we hadn't said one nice word to each other in ten days."}),

    # ---------- day 33: the fight, the crack ----------
    ("a08", "Day thirty three.", 0.7, {**ANN, "el_text": "[ominous, booming] Day thirty three."}),
    ("m11", "You ate my last carrot!", 0.3, {**MIA, "el_text": "[furious, shouting] You ate my LAST carrot!"}),
    ("n041", "It was on my side!", 0.1, {**NAR, "el_text": "[shouting back] It was on MY side!"}),
    ("n042", "So I did something really, really dumb. I pulled out the middle block.", 0.5,
     {**NAR, "el_text": "[regretful, slowly] So I did something really, really dumb. [whispering] I pulled out the middle block."}),
    ("a09", "Warning.", 0.4, {**ANN, "el_text": "[alarm, urgent] WARNING!"}),
    ("n043", "The whole island started to crack. Right down the rope.", 0.3, {**NAR, "el_text": "[gasps, panicking] The whole island started to crack! Right down the rope!"}),
    ("n044", "Her half stayed. And my half started floating away.", 0.5,
     {**NAR, "el_text": "[terrified, fast] Her half stayed. [slowly, scared] And my half... started floating away."}),
    ("m12", "Sam!", 0.3, {**MIA, "el_text": "[screaming, scared] SAM!"}),

    # ---------- days 40-47: alone ----------
    ("a10", "Day forty.", 1.0, {**ANN, "el_text": "[quiet, serious] Day forty."}),
    ("n045", "For a whole week, I floated all alone. Just me, and Nugget.", 0.3, {**NAR, "el_text": "[quiet, lonely] For a whole week, I floated all alone. [sighs] Just me... and Nugget."}),
    ("n046", "No Mia. No fighting. Nobody eating my apples. I had everything I wished for.", 0.4,
     {**NAR, "el_text": "[trying to sound happy] No Mia. No fighting. Nobody eating my apples. [unsure] I had everything I wished for."}),
    ("n047", "And it was the worst week of my whole life.", 0.6, {**NAR, "el_text": "[sad, voice cracking] And it was the worst week of my whole life."}),
    ("n048", "Then, on Day forty seven, I heard something.", 0.9, {**NAR, "el_text": "[whispering, hopeful] Then, on Day forty seven... I heard something."}),
    ("m13", "Sam! Hold on!", 0.4, {**MIA, "el_text": "[shouting from far away, determined] SAAAM! Hold on!"}),
    ("n049", "Mia had built a bridge. A giant one. Out of every single block on her half. Even her tower. Even the slide.", 0.4,
     {**NAR, "el_text": "[amazed] Mia had built a bridge. [awed] A GIANT one. Out of every single block on her half. [emotional] Even her tower. Even the slide."}),
    ("m14", "You can't float away. Who else am I going to fight with?", 0.4,
     {**MIA, "el_text": "[out of breath, emotional, trying not to cry] You can't float away. [sniffles, laughing] Who else am I going to fight with?"}),
    ("n050", "She gave up her whole half. For me.", 0.6, {**NAR, "el_text": "[softly, touched] She gave up her whole half. For me."}),

    # ---------- day 50: the judging ----------
    ("a11", "Day fifty. The judging.", 0.8, {**ANN, "el_text": "[booming, game show] Day fifty! [drumroll voice] The judging!"}),
    ("n051", "So who won the bigger bedroom? Nobody.", 0.3, {**NAR, "el_text": "[playful] So who won the bigger bedroom? [beat] Nobody."}),
    ("n052", "Because we didn't have two halves any more. We had one island. So we built it together.", 0.4,
     {**NAR, "el_text": "[warm] Because we didn't have two halves any more. We had one island. [happy] So we built it... together."}),
    ("n053", "Turns out, Mia and I are really good at fighting. But we're even better at building.", 0.4,
     {**NAR, "el_text": "[laughs] Turns out, Mia and I are really good at fighting. [excited] But we're even BETTER at building!"}),

    # ---------- days 60-90: the mega build ----------
    ("a12", "Day sixty.", 0.6, {**ANN, "el_text": "[hyped] Day sixty!"}),
    ("n054", "A treehouse taller than the clouds.", 0.2, {**NAR, "el_text": "[excited] A treehouse... taller than the CLOUDS!"}),
    ("a13", "Day seventy.", 0.4, {**ANN, "el_text": "[hyped] Day seventy!"}),
    ("n055", "A castle with a moat. Cotton got her very own tower.", 0.2, {**NAR, "el_text": "[excited, fast] A castle with a moat! [laughs] Cotton got her very own tower!"}),
    ("a14", "Day eighty.", 0.4, {**ANN, "el_text": "[hyped] Day eighty!"}),
    ("n056", "A waterfall slide that goes all the way around the island. Twice.", 0.2,
     {**NAR, "el_text": "[thrilled] A waterfall slide that goes all the way around the island. [screaming with joy] TWICE!"}),
    ("m15", "Again! Again!", 0.2, {**MIA, "el_text": "[screaming happily] AGAIN! AGAIN!"}),
    ("a15", "Day ninety.", 0.5, {**ANN, "el_text": "[epic, booming] Day ninety!"}),
    ("n057", "Ten thousand blocks. Forty seven carrots. And one chicken who thinks she runs the place.", 0.3,
     {**NAR, "el_text": "[amazed, counting] Ten THOUSAND blocks. Forty seven carrots. [giggles] And one chicken who thinks she runs the place."}),
    ("n058", "And then we built the most important thing of all. A giant sign, made of flowers, so Mom could see it from all the way down there.", 0.5,
     {**NAR, "el_text": "[warm, building] And then we built the most important thing of all. [sweetly] A giant sign, made of flowers, so Mom could see it from all the way down there."}),
    ("mo2", "Hi, sweethearts! Dinner's at six!", 0.4, {**MOM, "el_text": "[calling up, laughing, waving] Hi, sweethearts! Dinner's at six!"}),

    # ---------- days 99-100 ----------
    ("a16", "Day ninety nine.", 0.9, {**ANN, "el_text": "[softly, warm] Day ninety nine."}),
    ("n059", "On the last night, we sat on the very first block. The one where it all started.", 0.3,
     {**NAR, "el_text": "[quiet, thoughtful] On the last night, we sat on the very first block. The one where it all started."}),
    ("n060", "And I realized something. I didn't want to go home.", 0.5, {**NAR, "el_text": "[softly, surprised at himself] And I realized something. [whispering] I didn't want to go home."}),
    ("m16", "Me neither.", 0.4, {**MIA, "el_text": "[softly, smiling] Me neither."}),
    ("a17", "Day one hundred.", 1.0, {**ANN, "el_text": "[epic, triumphant, booming] DAY ONE HUNDRED!"}),
    ("n061", "We did it. And the whole island started floating down. Through the clouds, all the way down to our backyard.", 0.4,
     {**NAR, "el_text": "[cheering] We did it! [amazed] And the whole island started floating down. Through the clouds... all the way down to our backyard!"}),
    ("mo3", "Welcome home! Who wants cake?", 0.4, {**MOM, "el_text": "[overjoyed] Welcome home! [laughing] Who wants cake?"}),

    # ---------- the twist ----------
    ("n062", "And that's when Mia told me her secret.", 0.8, {**NAR, "el_text": "[mysterious] And that's when Mia told me her secret."}),
    ("m17", "On our birthday, I made a wish too.", 0.3, {**MIA, "el_text": "[shy, guilty giggle] On our birthday... I made a wish too."}),
    ("n063", "She wished for her own island. Far, far away from her brother.", 0.4, {**NAR, "el_text": "[gasps, then laughing] She wished for her own island. Far, far away from her BROTHER!"}),
    ("n064", "We made the exact same wish. So the wish gave us one island. Together.", 0.5,
     {**NAR, "el_text": "[amazed, slowly] We made the exact same wish. [softly, warm] So the wish gave us one island. [beat] Together."}),
    ("n065", "Now it floats right over our backyard. And every summer, we go back up.", 0.6,
     {**NAR, "el_text": "[happy] Now it floats right over our backyard. [excited] And every summer, we go back up!"}),
    ("n066", "And this year, on our birthday, we made the same wish again. On purpose.", 0.5,
     {**NAR, "el_text": "[sly, grinning] And this year, on our birthday... we made the same wish again. [whispering, excited] On purpose."}),
    ("m18", "A bigger island.", 0.3, {**MIA, "el_text": "[whispering, excited] A BIGGER island."}),
]

WHITE_WORDS = set()
VOICE = "boy"
TAIL_SECONDS = 5.0     # the last shot: the Day 100 island, as in the first shot
EXTRA_WORDS = {"mia": "M IY AH", "mia's": "M IY AH Z", "nugget": "N AH G AH T"}
CAPTION_MERGE = {}

# The long-form breathes more than a Short: the gaps between lines at 0.45 of their written length (the Shorts use 0.2),
# and silence held for the wordless shots (reveals, the crack, the drift, the bridge, the slide ride, the descent).
import os as _os
_os.environ["PAUSE_SCALE"] = "0.45"
HOLDS = {
    "n001": 0.5, "n005": 1.0, "a01": 0.5, "n014": 0.6, "a02": 0.7, "n022": 0.4, "mo1": 0.4, "a03": 0.4, "a04": 0.4,
    "a05": 0.9, "n028": 0.8, "n030": 0.6, "a06": 0.6, "a07": 0.6, "m09": 0.3, "n040": 0.3, "a08": 0.7, "a09": 0.6,
    "n043": 0.5, "m12": 0.4, "a10": 1.6, "n047": 0.5, "n048": 0.8, "n049": 1.2, "m14": 0.3, "n050": 0.4, "a11": 1.2,
    "a12": 0.6, "a13": 0.6, "a14": 0.6, "m15": 1.6, "a15": 0.6, "mo2": 0.5, "a16": 1.0, "m16": 0.6, "a17": 1.0,
    "n061": 0.4, "mo3": 1.6, "n062": 0.8, "n065": 0.8, "m18": 0.5,
}
for _i, (_id, _t, _p, _o) in enumerate(LINES):
    if _id in HOLDS:
        LINES[_i] = (_id, _t, _p, {**_o, "hold": _o.get("hold", 0.0) + HOLDS[_id]})
