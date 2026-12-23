# Narration script for "In This Town - Biscuit Talks" (Part 35). Comedy, then heartfelt.
# The rule: on your birthday, your pet can talk. But only for one day.
# On my tenth birthday my dog Biscuit said his first words (hi! I love you! bacon! the ball!). Best birthday ever, so I
# took him to school for show and tell. Big mistake: he told the whole class about Mister Snuggles, my teddy bear, and
# that I practise saying hi to Lily in the mirror (Lily was sitting right there), and that I didn't finish my homework.
# I yelled the worst thing I've ever said: I wish you never learned to talk. His ears went flat; not one word all the
# way home. At 11:59 he climbed onto my bed: sorry, ten years of stuff to say and only one day. Like what? Like: you're
# my favourite person, even on bad days; thanks for picking me at the shelter. Then midnight: "I love y... woof."
# He can't talk any more, but I know what he's saying. Lily said hi first. And every night I tell him back.
# Boy narrator with voice acting.
# Each entry: (id, text, pause_before_seconds, options)

NARRATOR = {"range": 1.22}

def ch(voice, formant, median, speed=1.0, rng=1.6, gain=1.3, shaky=None):
    fx = {"formant": formant, "median": median, "range": rng}
    if shaky: fx["shaky"] = shaky
    return {"voice": voice, "speed": speed, "fx": fx, "gain": gain}

BISCUIT = ch("am_eric", 1.12, 215, 1.08, 2.6, 1.3)
BISCUIT_TATTLE = ch("am_eric", 1.12, 222, 1.1, 2.4, 1.3)
BISCUIT_SOFT = ch("am_eric", 1.12, 200, 0.9, 1.6, 1.4)
TEACHER = ch("af_sarah", 1.03, 234, 1.06, 2.0, 1.3)
LILY = ch("af_heart", 1.24, 345, 1.0, 1.9, 1.5)

LINES = [
    ("l01", "In this town, on your birthday, your pet can talk. But only for one day.", 0.15, {"range": 1.3, "pitch": 0.3}),
    ("l02", "On my tenth birthday, my dog Biscuit said his very first words.", 0.55, {"range": 1.3, "pitch": 0.2}),
    ("b0", "Hi! I love you! Is that bacon? I love bacon! Where's the ball?!", 0.3, {**BISCUIT}),
    ("l03", "Best birthday ever. So I took him to school for show and tell.", 0.5, {"range": 1.35, "pitch": 0.3}),
    ("l04", "Big mistake.", 0.4, {"range": 1.0, "speed": 0.9}),
    ("b1", "He still sleeps with a teddy bear! His name is Mister Snuggles!", 0.3, {**BISCUIT_TATTLE}),
    ("l05", "The whole class laughed.", 0.35, {"range": 1.2}),
    ("b2", "And every morning, he practices saying hi to Lily in the mirror! Hey, Lily. Hey, Lily!", 0.3, {**BISCUIT_TATTLE}),
    ("l06", "Lily was sitting right there.", 0.4, {"range": 1.05, "speed": 0.92}),
    ("t0", "Okay! Thank you, Biscuit!", 0.3, {**TEACHER}),
    ("b3", "Oh! And he didn't finish his homework. He told you I ate it. I didn't!", 0.2, {**BISCUIT_TATTLE}),
    ("l07", "My face was redder than a tomato. So I yelled the worst thing I've ever said.", 0.5, {"range": 1.3, "pitch": 0.2}),
    ("m0", "I wish you never learned to talk!", 0.35, {"range": 1.7, "pitch": 1.5, "speed": 1.04}),
    ("l08", "His ears went flat. And he didn't say one word the whole way home.", 0.7, {"range": 1.05, "speed": 0.92}),
    ("l09", "That night, at eleven fifty nine, he climbed onto my bed.", 0.7, {"range": 1.1, "speed": 0.95}),
    ("b4", "I'm sorry. I had ten years of stuff to say. And only one day to say it.", 0.45, {**BISCUIT_SOFT}),
    ("m1", "Like what?", 0.45, {"range": 1.0, "speed": 0.9, "pitch": -0.3}),
    ("b5", "Like... you're my favorite person. Even on bad days. Thanks for picking me at the shelter.", 0.4, {**BISCUIT_SOFT}),
    ("l10", "Then the clock hit midnight.", 0.6, {"range": 1.0, "speed": 0.92}),
    ("b6", "I love you... woof.", 0.45, {**BISCUIT_SOFT}),
    ("l11", "He can't talk anymore. But that's okay. I know what he's saying.", 0.8, {"range": 1.15, "speed": 0.96}),
    ("l12", "Oh, and Lily? The next day, she said hi first.", 0.55, {"range": 1.4, "pitch": 0.3}),
    ("y0", "Hi!", 0.25, {**LILY}),
    ("l13", "And every night, I tell him back. You're my favorite too.", 0.6, {"range": 1.2, "speed": 0.95}),
]

WHITE_WORDS = set()
VOICE = "boy"
TAIL_SECONDS = 2.6
EXTRA_WORDS = {"snuggles": "S N AH G AH L Z"}
CAPTION_MERGE = {}
