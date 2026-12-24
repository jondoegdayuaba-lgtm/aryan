# Narration script for "Explained #11: Why do you get goosebumps?".
# Our own original in the short 3D explainer format. One narrator; Max, his big sister Lily and their dad (the family from
# #4 to #10) speak in their own voices.
# The science: every hair grows out of a little pocket in the skin (a follicle), and each one has its own tiny muscle (the
# arrector pili). When you're cold, your nervous system tells those muscles to contract: each pulls its hair upright and
# the skin around the hair bunches up into a bump. In furry animals, fur standing up traps a thicker layer of warm air (it
# insulates, like a puffy jacket), and when an animal is frightened the same reflex fluffs it up so it looks bigger (a cat
# puffing up). Humans have lost most of their thick body hair, so the reflex barely helps any more: it's a leftover from our
# hairier ancestors. The same "fight or flight" signal (adrenaline) also fires with strong feelings, which is why a big
# surprise or a favourite song can give you goosebumps. The name comes from the bumpy skin of a plucked goose.
# Each entry: (id, text, pause_before_seconds, options)

N = {"el_role": "explainer"}
DAD = {"voice": "am_michael", "el_role": "dad", "gain": 1.15}
LILY = {"voice": "af_bella", "speed": 1.05, "el_role": "kid_girl", "gain": 1.3}
MAX = {"voice": "am_fenrir", "el_role": "kid_boy", "gain": 1.25}

LINES = [
    ("n01", "Goosebumps are your body trying to puff up fur you don't even have.", 0.1,
     {**N, "el_text": "[playfully] Goosebumps are your body trying to puff up fur... you don't even have."}),
    ("n02", "Max ran outside in just a T-shirt. In the snow.", 0.35, {**N, "el_text": "[amused] Max ran outside in just a T-shirt. [dry] In the snow."}),
    ("m1", "Brrr! Why is my arm all bumpy?", 0.25, {**MAX, "el_text": "[shivering] Brrr! Why is my arm all bumpy?"}),
    ("n03", "Let's zoom in.", 0.3, {**N, "el_text": "[curious] Let's zoom in."}),
    ("n04", "Every hair on your skin grows out of a tiny pocket.", 0.3, {**N, "el_text": "Every hair on your skin grows out of a tiny pocket."}),
    ("n05", "And every single hair has its own tiny muscle.", 0.3, {**N, "el_text": "And every single hair has its own... tiny... muscle."}),
    ("n06", "When you get cold, your brain sends a message, and they all squeeze at once.", 0.35,
     {**N, "el_text": "When you get cold, your brain sends a message... [excited] and they ALL squeeze at once."}),
    ("n07", "Each muscle pulls its hair straight up, and the skin around it bunches into a bump.", 0.3,
     {**N, "el_text": "Each muscle pulls its hair straight up, and the skin around it bunches into a bump."}),
    ("n08", "That's a goosebump. It looks just like the skin of a plucked goose.", 0.3,
     {**N, "el_text": "That's a goosebump. [amused] It looks just like the skin of a plucked goose."}),
    ("l1", "Ew!", 0.2, {**LILY, "el_text": "[disgusted, giggling] Ewww!"}),
    ("n09", "For a furry animal, this is a superpower.", 0.35, {**N, "el_text": "[impressed] For a furry animal, this is a superpower."}),
    ("n10", "Fluffed-up fur traps warm air next to the skin, like a puffy jacket.", 0.3,
     {**N, "el_text": "Fluffed-up fur traps warm air next to the skin... like a puffy jacket."}),
    ("n11", "And when a cat gets a fright, it puffs up to look twice as big.", 0.35,
     {**N, "el_text": "And when a cat gets a fright... [laughing] it puffs up to look twice as big!"}),
    ("n12", "But humans lost most of our fur. Our hairs are too thin to help.", 0.4,
     {**N, "el_text": "But humans lost most of our fur. Our hairs are too thin to help."}),
    ("n13", "So goosebumps are an old leftover, from when we were much, much hairier.", 0.3,
     {**N, "el_text": "So goosebumps are an old leftover... [amused] from when we were much, MUCH hairier."}),
    ("n14", "That's why a big surprise, or your favourite song, can give you goosebumps too.", 0.35,
     {**N, "el_text": "That's why a big surprise... or your favourite song... can give you goosebumps too."}),
    ("n15", "So next time you get them...", 0.4, {**N, "el_text": "[teasing] So next time you get them..."}),
    ("m2", "I'm puffing up my invisible fur!", 0.3, {**MAX, "el_text": "[proudly] I'm puffing up my invisible fur!"}),
]

WHITE_WORDS = set()
VOICE = "boy"
TAIL_SECONDS = 2.2
EXTRA_WORDS = {}
CAPTION_MERGE = {}
