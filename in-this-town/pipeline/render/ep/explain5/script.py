# Narration script for "Explained #5: Why do onions make you cry?".
# Our own original in the short 3D explainer format. One calm adult narrator; the dad, the girl and her little brother
# (the bath kids from #4) speak in their own voices.
# The science is real: an onion keeps an enzyme and sulfur compounds apart inside its cells. Cutting breaks the cells,
# they mix, and a second enzyme turns the product into a gas (syn-propanethial-S-oxide). The gas reaches the eyes and
# stimulates the sensory nerves there, and the eyes make tears to wash it away. It's thought to be the onion's defence
# against animals eating it. Chilling the onion slows the reaction and keeps the gas from rising as much; a sharp knife
# crushes fewer cells; sealed goggles keep the gas out of the eyes.
# Each entry: (id, text, pause_before_seconds, options)

N = {"el_role": "explainer"}
DAD = {"voice": "am_michael", "el_role": "dad", "gain": 1.15}
LILY = {"voice": "af_bella", "speed": 1.05, "el_role": "kid_girl", "gain": 1.3}
MAX = {"voice": "am_fenrir", "el_role": "kid_boy", "gain": 1.25}

LINES = [
    ("n01", "This dad is chopping one onion.", 0.1, {**N, "el_text": "[amused] This dad is chopping... one onion."}),
    ("n02", "And the whole family is crying.", 0.3, {**N, "el_text": "And the whole family is crying."}),
    ("d1", "Why is dinner so sad?!", 0.2, {**DAD, "el_text": "[sobbing, half laughing] Why is dinner so sad?!"}),
    ("n03", "Nobody's sad. The onion is fighting back.", 0.4, {**N, "el_text": "[calmly] Nobody's sad. The onion... is fighting back."}),
    ("n04", "An onion is made of millions of tiny cells, like little water balloons.", 0.35,
     {**N, "el_text": "An onion is made of millions of tiny cells, like little water balloons."}),
    ("n05", "Inside, it keeps two chemicals apart, like two kids who can't sit together.", 0.3,
     {**N, "el_text": "Inside, it keeps two chemicals apart... like two kids who can't sit together."}),
    ("n06", "But when the knife slices the cells open, the two chemicals mix.", 0.35,
     {**N, "el_text": "But when the knife slices the cells open... the two chemicals mix."}),
    ("n07", "And they turn into a gas that floats up into the air.", 0.3, {**N, "el_text": "And they turn into a gas that floats up... into the air."}),
    ("l1", "I didn't even touch it!", 0.25, {**LILY, "el_text": "[crying, outraged] I didn't even touch it!"}),
    ("n08", "When that gas reaches your eyes, it bugs the nerves there.", 0.35, {**N, "el_text": "When that gas reaches your eyes, it bugs the nerves there."}),
    ("n09", "So your eyes do the only thing they can. They flood with tears to wash it away.", 0.3,
     {**N, "el_text": "So your eyes do the only thing they can. They flood with tears, to wash it away."}),
    ("n10", "It's the onion's secret weapon. In the wild, it stops animals from eating it.", 0.4,
     {**N, "el_text": "[intrigued] It's the onion's secret weapon. In the wild, it stops animals from eating it."}),
    ("n11", "Want to cry less? Put the onion in the fridge first. Cold slows the whole thing down.", 0.4,
     {**N, "el_text": "Want to cry less? Put the onion in the fridge first. Cold slows the whole thing down."}),
    ("n12", "And use a sharp knife. It cuts the cells cleanly, so fewer of them burst.", 0.3,
     {**N, "el_text": "And use a sharp knife. It cuts the cells cleanly, so fewer of them burst."}),
    ("n13", "Or you could do what her little brother does.", 0.45, {**N, "el_text": "[amused] Or... you could do what her little brother does."}),
    ("m1", "Can't get me, onion!", 0.25, {**MAX, "el_text": "[triumphant, giggling] Can't get me, onion!"}),
    ("n14", "He's not even helping. He just likes wearing the goggles.", 0.35, {**N, "el_text": "[dryly] He's not even helping. He just likes wearing the goggles."}),
]

WHITE_WORDS = set()
VOICE = "boy"
TAIL_SECONDS = 2.2
EXTRA_WORDS = {}
CAPTION_MERGE = {}
