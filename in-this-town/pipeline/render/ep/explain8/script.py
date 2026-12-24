# Narration script for "Explained #8: Why you should never hold in a sneeze".
# Our own original in the short 3D explainer format. One calm adult narrator; Max, his big sister Lily and their dad (the
# family from #4 to #7) speak in their own voices.
# The science is real: a sneeze is a reflex. Something like dust or pollen irritates the lining of the nose, the nerves
# there signal the brainstem's "sneeze centre", and it runs the sequence: a deep breath in, the eyes close, then the chest
# and belly muscles squeeze hard and the air blasts out of the nose and mouth, carrying the irritant out. Studies with
# high-speed cameras found the cloud of droplets from a sneeze can travel up to about 7 to 8 metres. Pinching the nose
# and closing the mouth to stop one traps that pressure: in 2018, doctors in the UK (BMJ Case Reports) described a
# 34-year-old man who tore the back of his throat doing exactly that; they also warned it can hurt the ears. Such
# injuries are very rare. And the heart does not stop during a sneeze; that is a myth. Best advice: let it out, into a
# tissue or the crook of your elbow.
# Each entry: (id, text, pause_before_seconds, options)

N = {"el_role": "explainer"}
DAD = {"voice": "am_michael", "el_role": "dad", "gain": 1.15}
LILY = {"voice": "af_bella", "speed": 1.05, "el_role": "kid_girl", "gain": 1.3}
MAX = {"voice": "am_fenrir", "el_role": "kid_boy", "gain": 1.25}

LINES = [
    ("n01", "Max was about to win hide-and-seek.", 0.1, {**N, "el_text": "[whispers] Max was about to win hide-and-seek."}),
    ("n02", "Then his nose started to tickle.", 0.3, {**N, "el_text": "Then... his nose started to tickle."}),
    ("m1", "Ah... ahh...", 0.25, {**MAX, "el_text": "[about to sneeze] Ah... ahh..."}),
    ("n03", "So he pinched his nose, shut his mouth, and held it in.", 0.3, {**N, "el_text": "So he pinched his nose, shut his mouth... and held it in."}),
    ("n04", "Stop. Never do that. Here's why.", 0.35, {**N, "el_text": "[firmly] Stop. Never do that. Here's why."}),
    ("n05", "A sneeze starts when dust or pollen tickles the inside of your nose.", 0.35,
     {**N, "el_text": "A sneeze starts when dust or pollen tickles the inside of your nose."}),
    ("n06", "Your nose sends a signal to your brain, and your brain hits the sneeze button.", 0.3,
     {**N, "el_text": "Your nose sends a signal to your brain... and your brain hits the sneeze button."}),
    ("n07", "You suck in a big breath. Your eyes squeeze shut. Then your chest and belly squeeze, hard.", 0.3,
     {**N, "el_text": "You suck in a big breath. Your eyes squeeze shut. Then your chest and belly squeeze... hard."}),
    ("n08", "Achoo! The air shoots out so fast, tiny droplets can fly all the way across a room.", 0.3,
     {**N, "el_text": "[excited] Achoo! The air shoots out so fast, tiny droplets can fly all the way across a room."}),
    ("n09", "That's how your body blasts the tickle out.", 0.25, {**N, "el_text": "That's how your body blasts the tickle out."}),
    ("n10", "But if you block your nose and mouth, all that push has nowhere to go.", 0.35,
     {**N, "el_text": "But if you block your nose and mouth... all that push has nowhere to go."}),
    ("n11", "So it shoves back into your throat and your ears.", 0.25, {**N, "el_text": "So it shoves back... into your throat and your ears."}),
    ("n12", "Doctors once treated a man who held in a sneeze so hard, he tore the back of his throat.", 0.35,
     {**N, "el_text": "[seriously] Doctors once treated a man who held in a sneeze so hard... he tore the back of his throat."}),
    ("n13", "That's super rare. But it's not worth it.", 0.3, {**N, "el_text": "That's super rare. But it's not worth it."}),
    ("n14", "Oh, and your heart doesn't stop when you sneeze. That's a myth.", 0.35, {**N, "el_text": "[amused] Oh, and your heart doesn't stop when you sneeze. That's a myth."}),
    ("n15", "So let it out. Into your elbow.", 0.35, {**N, "el_text": "So let it out. Into your elbow."}),
    ("m2", "Ah... CHOO!", 0.3, {**MAX, "el_text": "[sneezes loudly] Ah... CHOO!"}),
    ("l1", "Found you!", 0.35, {**LILY, "el_text": "[triumphant] Found you!"}),
    ("n16", "Max lost hide-and-seek.", 0.35, {**N, "el_text": "[dryly] Max lost hide-and-seek."}),
    ("d1", "Bless you!", 0.3, {**DAD, "el_text": "[calling from another room] Bless you!"}),
]

WHITE_WORDS = set()
VOICE = "boy"
TAIL_SECONDS = 2.2
EXTRA_WORDS = {}
CAPTION_MERGE = {}
