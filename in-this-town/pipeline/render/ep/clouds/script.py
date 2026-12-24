# Narration script for "In This Town - The Name in the Clouds" (Part 39). Comedy, then a heartwarming twist.
# The rule: in this town, on your birthday morning, the clouds write your name across the sky and the whole town looks
# up and waves. My sister's said LILY with a little heart; Jake's was so big they saw it in the next town. I'm Theo.
# On my eighth birthday the sky wrote... THEA. On my ninth: TOE ("Happy birthday, Toe!"), and for a whole year everyone
# called me Toe; even the dog looked at my feet. On my tenth I didn't look up, until Grandpa tapped me on the shoulder.
# The clouds weren't writing anything: they were drawing, a giant picture of me blowing out ten candles with everyone I
# love around me. Nobody had ever got a picture. Grandpa: "Names are easy, kiddo. The sky's been practising." Nobody
# calls me Toe any more. Except Jake. This year the sky spelled his name... JAEK.
# Boy narrator with voice acting.
# Each entry: (id, text, pause_before_seconds, options)

NARRATOR = {"range": 1.22}

def ch(voice, formant, median, speed=1.0, rng=1.6, gain=1.3, shaky=None):
    fx = {"formant": formant, "median": median, "range": rng}
    if shaky: fx["shaky"] = shaky
    return {"voice": voice, "speed": speed, "fx": fx, "gain": gain}

# Jake: the loud kid next door, teasing
KID = ch("am_puck", 1.12, 260, 1.05, 2.3, 1.25)
# Grandpa: warm, a bit amazed
GRANDPA = ch("bm_george", 0.96, 112, 0.92, 1.7, 1.2)

LINES = [
    ("l01", "In this town, on your birthday morning, the clouds write your name across the sky.", 0.15,
     {"range": 1.3, "pitch": 0.3, "el_text": "[cheerfully] In this town, on your birthday morning, [excited] the clouds write your name across the sky!"}),
    ("l02", "And the whole town looks up and waves.", 0.45, {"range": 1.15, "speed": 0.95, "el_text": "[happy] And the whole town looks up... and waves!"}),
    ("l03", "My sister's said Lily, with a little heart. Jake's was so big, they saw it in the next town.", 0.5,
     {"range": 1.3, "pitch": 0.2, "el_text": "[excited] My sister's said Lily, with a little heart! [laughs] Jake's was so big, they saw it in the next town!"}),
    ("l04", "My name is Theo. And on my eighth birthday, the sky wrote...", 0.5,
     {"range": 1.3, "pitch": 0.3, "el_text": "[proudly] My name is Theo. [excited, building] And on my eighth birthday, the sky wrote..."}),
    ("m0", "Thea.", 0.6, {"range": 1.0, "speed": 0.9, "el_text": "[deadpan] ...Thea."}),
    ("l05", "Everybody laughed.", 0.6, {"range": 1.1, "speed": 0.95, "el_text": "[sheepishly] Everybody laughed."}),
    ("l06", "On my ninth birthday, I ran outside, and the sky wrote...", 0.6,
     {"range": 1.35, "pitch": 0.3, "el_text": "[hopeful, excited] On my ninth birthday, I ran outside, and the sky wrote..."}),
    ("m1", "Toe.", 0.6, {"range": 1.0, "speed": 0.9, "el_text": "[deadpan, flat] ...Toe."}),
    ("k0", "Happy birthday, Toe!", 0.3, {**KID, "el_text": "[laughing, shouting] Happy birthday, TOE!", "el_role": "kid_boy"}),
    ("l07", "For a whole year, everybody called me Toe. Even the dog looked at my feet.", 0.5,
     {"range": 1.3, "pitch": 0.2, "el_text": "[sighs] For a whole year, everybody called me Toe. [laughs] Even the dog looked at my feet!"}),
    ("l08", "So on my tenth birthday, I didn't even look up.", 0.6, {"range": 1.05, "speed": 0.93, "el_text": "[quietly] So on my tenth birthday... I didn't even look up."}),
    ("l09", "Then Grandpa tapped me on the shoulder.", 0.6, {"range": 1.2, "speed": 0.95, "el_text": "[curious] Then Grandpa tapped me on the shoulder."}),
    ("g0", "Theo. You need to see this.", 0.35, {**GRANDPA, "el_text": "[whispering, amazed] Theo... you need to see this.", "el_role": "old_man"}),
    ("l10", "The clouds weren't writing anything. They were drawing.", 0.6,
     {"range": 1.4, "pitch": 0.4, "el_text": "[amazed] The clouds weren't writing anything... [excited] they were DRAWING!"}),
    ("l11", "A giant picture of me, blowing out ten candles, with everyone I love all around me.", 0.4,
     {"range": 1.35, "pitch": 0.3, "el_text": "[amazed, happy] A giant picture of me, blowing out ten candles... with everyone I love, all around me!"}),
    ("l12", "The whole town went quiet. Nobody had ever got a picture before.", 0.6,
     {"range": 1.2, "speed": 0.95, "el_text": "[softly] The whole town went quiet. [amazed] Nobody had ever got a picture before."}),
    ("g1", "Names are easy, kiddo. The sky's been practising.", 0.5, {**GRANDPA, "el_text": "[warm, chuckles] Names are easy, kiddo. The sky's been practising.", "el_role": "old_man"}),
    ("l13", "Nobody calls me Toe any more.", 0.8, {"range": 1.2, "speed": 0.95, "el_text": "[proudly] Nobody calls me Toe any more."}),
    ("l14", "Well, except Jake. And this year, the sky spelled his name...", 0.5,
     {"range": 1.3, "pitch": 0.2, "el_text": "[playfully] Well... except Jake. [mischievous] And this year, the sky spelled his name..."}),
    ("m2", "Jaek.", 0.6, {"range": 1.2, "speed": 0.95, "el_text": "[laughing] ...Jaek!"}),
]

WHITE_WORDS = set()
VOICE = "boy"
TAIL_SECONDS = 2.6
EXTRA_WORDS = {"theo": "TH IY OW", "thea": "TH IY AH", "jaek": "JH EY K", "practising": "P R AE K T IH S IH NG"}
CAPTION_MERGE = {}
