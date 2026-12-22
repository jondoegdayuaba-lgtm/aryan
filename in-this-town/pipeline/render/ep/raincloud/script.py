# Narration script for "In This Town - The Rain Cloud" (Part 17).
# Funny, then heartfelt. Boy narrator; Grandma, a cookie kid and Leo speak in their own voices.
# Each entry: (id, text, pause_before_seconds, options)

KID = {"voice": "af_nova", "speed": 1.05, "fx": {"formant": 1.12, "median": 285, "range": 1.25}, "gain": 1.65}
GRANDMA = {"voice": "bf_emma", "speed": 0.84, "fx": {"formant": 0.97, "median": 178, "range": 1.05}, "gain": 1.15}
LEO = {"voice": "am_liam", "speed": 0.86, "fx": {"formant": 1.16, "median": 215, "range": 0.85}, "gain": 1.3}

LINES = [
    ("l01", "In this town, every time you tell a lie, a little rain cloud pops up over your head.", 0.15, {}),
    ("k1", "I didn't eat the cookie!", 0.3, KID),
    ("l02", "Small lies get a drizzle. Big lies get a thunderstorm.", 0.55, {}),
    ("l03", "My dad tells my mom he loves her meatloaf. So he brings an umbrella to dinner. Every Tuesday.", 0.45, {}),
    ("l04", "Our weatherman says it'll be sunny tomorrow. Every single day. He's always soaking wet.", 0.45, {}),
    ("l05", "And the mayor gives all of his speeches from inside a tent.", 0.4, {}),
    ("l06", "But my grandma has never had a single cloud. Not once, in seventy years. She just tells the truth.", 0.6, {}),
    ("l07", "When I showed her my drawing of a horse, she said,", 0.45, {}),
    ("g1", "It looks like a potato.", 0.25, GRANDMA),
    ("l08", "Sunny.", 0.4, {}),
    ("l09", "When I lost the spelling bee, she said,", 0.4, {}),
    ("g2", "You spelled cat with a K.", 0.25, GRANDMA),
    ("l10", "Also sunny.", 0.4, {}),
    ("l11", "Then a new kid moved in next door. His name was Leo.", 0.7, {}),
    ("l12", "And Leo had a cloud over his head. All the time. Even when he wasn't talking.", 0.4, {"speed": 0.96}),
    ("l13", "The kids at school called him Storm Boy. Everyone thought he was the biggest liar in town.", 0.45, {}),
    ("l14", "I asked Grandma how someone could lie without saying anything.", 0.55, {"speed": 0.96}),
    ("g3", "Some lies, we only tell ourselves.", 0.3, GRANDMA),
    ("l15", "So I went next door. I sat down next to Leo, right in his rain, and I asked him what lie he was telling.", 0.7, {"speed": 0.95}),
    ("l16", "He didn't look up. He just said,", 0.45, {"speed": 0.94}),
    ("k2", "That nobody here is ever going to like me.", 0.3, LEO),
    ("l17", "I told him, I like you.", 0.6, {"speed": 0.93}),
    ("l18", "And the sun came out. Just a little.", 0.45, {"speed": 0.93}),
    ("l19", "Leo looked at me. Then he looked up at his cloud. It was getting smaller.", 0.5, {"speed": 0.95}),
    ("l20", "By the end of summer, it was gone. And Leo was my best friend.", 0.6, {}),
    ("l21", "Yesterday, he got a haircut. A really bad one. He asked me if I liked it.", 0.6, {}),
    ("l22", "I said yes.", 0.45, {}),
    ("l23", "Some lies are worth getting wet for.", 0.9, {"speed": 0.95}),
]

WHITE_WORDS = set()
VOICE = "boy"
TAIL_SECONDS = 2.6
EXTRA_WORDS = {"meatloaf": "M IY T L OW F"}
CAPTION_MERGE = {}
