# Narration script for "Explained #10: Why does your stomach growl?".
# Our own original in the short 3D explainer format. One calm adult narrator; Max, his big sister Lily and their dad (the
# family from #4 to #9) speak in their own voices.
# The science: the rumble is called borborygmi (from the Greek borborygmos, a word that imitates the sound). The stomach
# and intestines are muscular tubes whose walls squeeze in waves (peristalsis), pushing food, digestive juices and swallowed
# air along; the sound comes from gas and liquid being squeezed. With food inside, the noise is muffled. Between meals,
# when the stomach is empty, a "migrating motor complex" sweeps through roughly every 90 to 120 minutes to clear out what's
# left, and with only gas and liquid inside it is much louder. An empty stomach also releases ghrelin, a hormone that tells
# the brain you're hungry, so the growl and the hunger often come together, but the growl itself is the gut's housekeeping.
# Each entry: (id, text, pause_before_seconds, options)

N = {"el_role": "explainer"}
DAD = {"voice": "am_michael", "el_role": "dad", "gain": 1.15}
LILY = {"voice": "af_bella", "speed": 1.05, "el_role": "kid_girl", "gain": 1.3}
MAX = {"voice": "am_fenrir", "el_role": "kid_boy", "gain": 1.25}

LINES = [
    ("n01", "Your stomach isn't growling because it's hungry.", 0.1, {**N, "el_text": "[playfully] Your stomach isn't growling because it's hungry."}),
    ("n02", "Max's stomach growled so loud, the dog barked at it.", 0.35, {**N, "el_text": "[amused] Max's stomach growled so loud, the dog barked at it."}),
    ("m1", "That wasn't me!", 0.25, {**MAX, "el_text": "[embarrassed] That wasn't me!"}),
    ("n03", "So what is that noise?", 0.35, {**N, "el_text": "[curious] So what is that noise?"}),
    ("n04", "It has a name. Borborygmi.", 0.3, {**N, "el_text": "It has a name. Borborygmi."}),
    ("l1", "Borbo-what?", 0.25, {**LILY, "el_text": "[confused] Borbo-what?"}),
    ("n05", "Your stomach and your gut are long, stretchy tubes of muscle.", 0.35, {**N, "el_text": "Your stomach and your gut are long, stretchy tubes of muscle."}),
    ("n06", "All day, they squeeze food, juice and air along, like toothpaste in a tube.", 0.3,
     {**N, "el_text": "All day, they squeeze food, juice and air along... like toothpaste in a tube."}),
    ("n07", "After you eat, the food muffles the sound.", 0.3, {**N, "el_text": "After you eat, the food muffles the sound."}),
    ("n08", "But when your stomach is empty, every couple of hours, a big cleaning wave sweeps through.", 0.35,
     {**N, "el_text": "But when your stomach is empty, every couple of hours, a big cleaning wave sweeps through."}),
    ("n09", "With nothing inside but air and juice, the squeeze echoes. Like a drum.", 0.3,
     {**N, "el_text": "With nothing inside but air and juice, the squeeze echoes. [dramatic] Like a drum."}),
    ("n10", "So your stomach isn't asking for food. It's doing the dishes.", 0.4,
     {**N, "el_text": "So your stomach isn't asking for food. [amused] It's doing the dishes."}),
    ("n11", "But an empty stomach does text your brain: time to eat.", 0.35,
     {**N, "el_text": "But an empty stomach does text your brain... time to eat."}),
    ("n12", "So next time it growls in a quiet room...", 0.4, {**N, "el_text": "[teasing] So next time it growls in a quiet room..."}),
    ("m2", "It's just doing the dishes!", 0.3, {**MAX, "el_text": "[proudly] It's just doing the dishes!"}),
]

WHITE_WORDS = set()
VOICE = "boy"
TAIL_SECONDS = 2.2
EXTRA_WORDS = {}
CAPTION_MERGE = {}
