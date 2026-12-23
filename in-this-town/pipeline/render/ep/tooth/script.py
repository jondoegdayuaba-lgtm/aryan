# Narration script for "In This Town - The Tooth Garden" (Part 38). Fantasy / comedy, then heartwarming.
# The rule: in this town you don't put your tooth under your pillow, you plant it, and by morning it grows into whatever
# you wished for. My best friend got a puppy; the twins got a trampoline. I wished for a dragon: a big one. By morning
# there was a dragon... the size of a hamster. He couldn't fly or roar, and every time he hiccuped something caught fire.
# At show-and-tell everybody laughed ("That's a lizard with hiccups!"). I named him Sparky and took him everywhere
# anyway. At the Winter Lights, the whole town around one giant tree, the power went out right before the countdown.
# Sparky looked at me; I looked at Sparky; he hiccuped the biggest hiccup of his life and lit the whole tree. Nobody
# laughed after that. Last night I lost another tooth: I'm wishing for a friend for Sparky. A small one.
# Boy narrator with voice acting.
# Each entry: (id, text, pause_before_seconds, options)

NARRATOR = {"range": 1.22}

def ch(voice, formant, median, speed=1.0, rng=1.6, gain=1.3, shaky=None):
    fx = {"formant": formant, "median": median, "range": rng}
    if shaky: fx["shaky"] = shaky
    return {"voice": voice, "speed": speed, "fx": fx, "gain": gain}

# Bella at show-and-tell: a know-it-all kid, teasing
KID = ch("af_sky", 1.1, 290, 1.05, 2.4, 1.25)
# the Mayor: a big friendly man, nervous in the dark
MAYOR = ch("bm_george", 0.98, 118, 0.95, 1.9, 1.2)

LINES = [
    ("l01", "In this town, you don't put your tooth under your pillow. You plant it.", 0.15, {"range": 1.3, "pitch": 0.3, "el_text": "[cheerfully] In this town, you don't put your tooth under your pillow. [excited] You plant it!"}),
    ("l02", "And by morning, it grows into whatever you wished for.", 0.45, {"range": 1.15, "speed": 0.95, "el_text": '[playfully] And by morning, it grows into whatever you wished for!'}),
    ("l03", "My best friend got a puppy. The twins got a trampoline.", 0.5, {"range": 1.3, "pitch": 0.2, "el_text": '[excited] My best friend got a puppy! [laughs] The twins got a trampoline!'}),
    ("l04", "So when my first tooth fell out, I knew exactly what to wish for.", 0.5, {"range": 1.3, "pitch": 0.3, "el_text": '[cheerfully] So when my first tooth fell out, I knew exactly what to wish for.'}),
    ("m0", "A dragon. A big one. A really, really big one!", 0.3, {"range": 1.5, "pitch": 0.6, "speed": 1.05, "el_text": '[excited] A dragon! A big one! [shouting] A really, really big one!'}),
    ("l05", "The next morning, there was a dragon.", 0.7, {"range": 1.3, "pitch": 0.3, "el_text": '[excited] The next morning, there was a dragon!'}),
    ("l06", "He was the size of a hamster.", 0.6, {"range": 1.0, "speed": 0.9, "el_text": '[laughs] He was the size of a hamster.'}),
    ("l07", "He couldn't fly. He couldn't roar. And every time he hiccuped...", 0.6, {"range": 1.3, "pitch": 0.2, "el_text": "[playfully] He couldn't fly. He couldn't roar. And every time he hiccuped..."}),
    ("l08", "something caught fire.", 0.3, {"range": 1.2, "speed": 0.95, "el_text": '[laughing] something caught fire!'}),
    ("l09", "At show-and-tell, everybody laughed.", 0.6, {"range": 1.1, "speed": 0.95, "el_text": '[sheepishly] At show-and-tell, everybody laughed.'}),
    ("k0", "That's not a dragon! That's a lizard with hiccups!", 0.25, {**KID, "el_text": "[laughs] That's not a dragon! That's a lizard with hiccups!", "el_role": "kid_girl"}),
    ("l10", "I named him Sparky. And I took him everywhere anyway.", 0.5, {"range": 1.2, "speed": 0.95, "el_text": '[proudly] I named him Sparky. And I took him everywhere anyway!'}),
    ("l11", "Then came the Winter Lights. The whole town, around one giant tree.", 0.6, {"range": 1.35, "pitch": 0.3, "el_text": '[excited] Then came the Winter Lights! The whole town, around one giant tree!'}),
    ("l12", "And right before the countdown... the power went out.", 0.45, {"range": 1.3, "pitch": 0.2, "el_text": '[excited] And right before the countdown... [gasps] the power went out!'}),
    ("y0", "Uh... does anybody have a match?", 0.4, {**MAYOR, "el_text": '[nervously] Uh... does anybody have a match?', "el_role": "mayor"}),
    ("l13", "Sparky looked at me. I looked at Sparky.", 0.6, {"range": 1.1, "speed": 0.95, "el_text": '[playfully] Sparky looked at me. I looked at Sparky.'}),
    ("l14", "And then he hiccuped. The biggest hiccup of his life.", 0.5, {"range": 1.4, "pitch": 0.4, "el_text": '[excited] And then he hiccuped! [shouting] The biggest hiccup of his life!'}),
    ("l15", "Nobody laughed after that.", 0.9, {"range": 1.15, "speed": 0.92, "el_text": '[proudly] Nobody laughed after that.'}),
    ("l16", "Last night, I lost another tooth.", 0.7, {"range": 1.1, "speed": 0.95, "el_text": '[cheerfully] Last night, I lost another tooth!'}),
    ("l17", "I'm wishing for a friend for Sparky. A small one.", 0.45, {"range": 1.3, "pitch": 0.3, "el_text": "[excited] I'm wishing for a friend for Sparky! [giggles] A small one."}),
]

WHITE_WORDS = set()
VOICE = "boy"
TAIL_SECONDS = 2.6
EXTRA_WORDS = {"hiccuped": "HH IH K AH P T", "hiccup": "HH IH K AH P", "hiccups": "HH IH K AH P S", "sparky": "S P AA R K IY"}
CAPTION_MERGE = {}
