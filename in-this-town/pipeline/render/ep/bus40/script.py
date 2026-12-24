# Narration script for "In This Town - The Flying School Bus" (Part 40). Action / comedy, then a twist.
# The rule: in this town the school bus flies, but only if every single kid on it is happy; one frown and it starts to
# sink. Every morning we tell jokes, sing and pass round cookies, and we fly over the whole town. Then the new kid got
# on: Oliver, who hadn't smiled in a whole year. The bus dropped, right over the lake. Jokes, songs, every cookie on
# the bus ("I don't like cookies."). We were falling faster. Then I remembered my backpack: my hamster, in a tiny pilot
# hat. Oliver laughed the loudest laugh I've ever heard, and the bus shot up through a cloud. Now Oliver's the happiest
# kid on the bus, which is a problem: the bus won't come down. We've been up here since Tuesday.
# Boy narrator with voice acting.
# Each entry: (id, text, pause_before_seconds, options)

NARRATOR = {"range": 1.22}

def ch(voice, formant, median, speed=1.0, rng=1.6, gain=1.3, shaky=None):
    fx = {"formant": formant, "median": median, "range": rng}
    if shaky: fx["shaky"] = shaky
    return {"voice": voice, "speed": speed, "fx": fx, "gain": gain}

# Ms. Rosa, the bus driver: cheerful, then not
DRIVER = ch("af_bella", 1.0, 200, 1.0, 1.9, 1.2)
# Oliver, the new kid: flat, then laughing
OLIVER = ch("am_puck", 1.12, 250, 0.95, 1.2, 1.25)

LINES = [
    ("l01", "In this town, the school bus flies.", 0.15, {"range": 1.35, "pitch": 0.3, "el_text": "[excited] In this town, the school bus FLIES!"}),
    ("l02", "But only if every single kid on it is happy.", 0.45, {"range": 1.2, "speed": 0.95, "el_text": "[playfully] But only if every single kid on it is happy."}),
    ("l03", "One frown, and it starts to sink.", 0.45, {"range": 1.2, "speed": 0.95, "el_text": "[mischievous, warning] One frown... and it starts to sink."}),
    ("l04", "So every morning, we tell jokes, we sing, we pass around cookies.", 0.5,
     {"range": 1.3, "pitch": 0.2, "el_text": "[cheerfully] So every morning, we tell jokes, we sing, we pass around cookies!"}),
    ("l05", "And we fly over the whole town.", 0.35, {"range": 1.4, "pitch": 0.4, "el_text": "[excited] And we fly over the WHOLE town!"}),
    ("l06", "Then the new kid got on.", 0.7, {"range": 1.1, "speed": 0.93, "el_text": "[curious] Then the new kid got on."}),
    ("l07", "His name was Oliver. And he had not smiled in a whole year.", 0.45,
     {"range": 1.2, "speed": 0.95, "el_text": "[nervously] His name was Oliver. And he had not smiled... in a whole year."}),
    ("d0", "Uh oh. Everybody, hold on!", 0.5, {**DRIVER, "el_text": "[nervous, then shouting] Uh oh. Everybody, HOLD ON!", "el_role": "woman"}),
    ("l08", "The bus dropped. Right over the lake.", 0.35, {"range": 1.4, "pitch": 0.4, "el_text": "[gasps, panicked] The bus dropped! Right over the lake!"}),
    ("l09", "We told jokes. We sang. We gave him every cookie on the bus.", 0.45,
     {"range": 1.35, "pitch": 0.3, "speed": 1.08, "el_text": "[panicked, fast] We told jokes! We sang! We gave him every cookie on the bus!"}),
    ("o0", "I don't like cookies.", 0.4, {**OLIVER, "el_text": "[flat, bored] I don't like cookies.", "el_role": "kid_boy"}),
    ("l10", "We were falling faster.", 0.45, {"range": 1.4, "pitch": 0.4, "el_text": "[panicked, shouting] We were falling FASTER!"}),
    ("l11", "Then I remembered what was in my backpack.", 0.5, {"range": 1.25, "pitch": 0.2, "el_text": "[gasps, excited] Then I remembered what was in my backpack."}),
    ("l12", "My hamster. Wearing a tiny pilot hat.", 0.45, {"range": 1.3, "pitch": 0.3, "el_text": "[proudly] My hamster. [giggles] Wearing a tiny pilot hat."}),
    ("l13", "Oliver looked at him. And then he laughed. The loudest laugh I have ever heard.", 0.6,
     {"range": 1.35, "pitch": 0.3, "el_text": "[amazed] Oliver looked at him. And then he laughed! [laughs] The loudest laugh I have ever heard!"}),
    ("l14", "The bus shot up so fast, we went right through a cloud.", 0.4,
     {"range": 1.45, "pitch": 0.45, "el_text": "[excited, shouting] The bus shot up so fast, we went right through a cloud!"}),
    ("l15", "Now Oliver is the happiest kid on the bus.", 0.8, {"range": 1.25, "pitch": 0.2, "el_text": "[proudly] Now Oliver is the happiest kid on the bus."}),
    ("l16", "Which is a problem. Because the bus won't come down.", 0.45,
     {"range": 1.25, "pitch": 0.2, "el_text": "[playfully] Which is a problem. [laughing] Because the bus won't come down."}),
    ("l17", "We've been up here since Tuesday.", 0.45, {"range": 1.3, "pitch": 0.3, "el_text": "[deadpan, then giggles] We've been up here since Tuesday."}),
]

WHITE_WORDS = set()
VOICE = "boy"
TAIL_SECONDS = 2.6
EXTRA_WORDS = {"oliver": "AA L IH V ER"}
CAPTION_MERGE = {}
