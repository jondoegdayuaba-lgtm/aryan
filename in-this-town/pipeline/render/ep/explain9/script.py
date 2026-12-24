# Narration script for "Explained #9: Why do we yawn?".
# Our own original in the short 3D explainer format. One calm adult narrator; Max, his big sister Lily and their dad (the
# family from #4 to #8) speak in their own voices.
# The science: nobody knows for sure why we yawn, so the script says "many scientists think". The old idea that a yawn
# brings in more oxygen did not hold up: in Robert Provine's experiments (1987), breathing extra oxygen did not make
# people yawn less. A leading idea today is brain cooling (Andrew Gallup and colleagues): the big jaw stretch and the deep
# breath of cool air speed up blood flow to the head, which may cool the brain and help it stay alert; we yawn when
# tired, bored, and also before big moments (athletes and performers often do). Yawns are contagious: seeing, hearing or
# even reading about a yawn can set one off (Provine), people catch yawns most from family, then friends (Norscia and
# Palagi, 2011), and dogs can catch yawns from people (Joly-Mascheroni and colleagues, 2008).
# Each entry: (id, text, pause_before_seconds, options)

N = {"el_role": "explainer"}
DAD = {"voice": "am_michael", "el_role": "dad", "gain": 1.15}
LILY = {"voice": "af_bella", "speed": 1.05, "el_role": "kid_girl", "gain": 1.3}
MAX = {"voice": "am_fenrir", "el_role": "kid_boy", "gain": 1.25}

LINES = [
    ("n01", "Try not to yawn while you watch this.", 0.1, {**N, "el_text": "[playfully] Try not to yawn while you watch this."}),
    ("n02", "Max yawned at breakfast.", 0.35, {**N, "el_text": "Max yawned at breakfast."}),
    ("m1", "Hhaaaaahhh...", 0.2, {**MAX, "el_text": "[yawns loudly] Hhaaaaahhh..."}),
    ("n03", "Two seconds later, Lily yawned. Then Dad. Then even the dog.", 0.3,
     {**N, "el_text": "Two seconds later, Lily yawned. Then Dad. [amused] Then even the dog."}),
    ("n04", "So why do we yawn?", 0.4, {**N, "el_text": "[curious] So... why do we yawn?"}),
    ("n05", "People used to think it was to get more oxygen.", 0.3, {**N, "el_text": "People used to think it was to get more oxygen."}),
    ("n06", "But when scientists gave people extra oxygen, they yawned just as much.", 0.3,
     {**N, "el_text": "But when scientists gave people extra oxygen... they yawned just as much."}),
    ("n07", "Now, many scientists think a yawn is like a fan for your brain.", 0.35,
     {**N, "el_text": "Now, many scientists think a yawn is like a fan... for your brain."}),
    ("n08", "Your jaw stretches wide, you gulp in cool air, and blood rushes through your head.", 0.3,
     {**N, "el_text": "Your jaw stretches wide, you gulp in cool air, and blood rushes through your head."}),
    ("n09", "That may cool your brain down and help it stay awake.", 0.25,
     {**N, "el_text": "That may cool your brain down, and help it stay awake."}),
    ("n10", "That's why you yawn when you're tired, bored, or right before something big.", 0.3,
     {**N, "el_text": "That's why you yawn when you're tired, bored... or right before something big."}),
    ("n11", "But here's the weird part. Yawns are contagious.", 0.4, {**N, "el_text": "[mysteriously] But here's the weird part. Yawns are contagious."}),
    ("n12", "Seeing a yawn, hearing one, or even reading the word yawn can set you off.", 0.3,
     {**N, "el_text": "Seeing a yawn, hearing one, or even reading the word yawn... can set you off."}),
    ("n13", "You catch them most from the people you love.", 0.3, {**N, "el_text": "[warmly] You catch them most from the people you love."}),
    ("n14", "And yes, dogs can catch a yawn from their humans.", 0.3, {**N, "el_text": "And yes... dogs can catch a yawn from their humans."}),
    ("n15", "So, did you yawn?", 0.4, {**N, "el_text": "[teasing] So... did you yawn?"}),
    ("m2", "Nope. Not even a little... hhaaahh.", 0.3, {**MAX, "el_text": "[proudly] Nope. Not even a little... [yawns] hhaaahh."}),
    ("n16", "Told you.", 0.3, {**N, "el_text": "[smug] Told you."}),
]

WHITE_WORDS = set()
VOICE = "boy"
TAIL_SECONDS = 2.2
EXTRA_WORDS = {}
CAPTION_MERGE = {}
