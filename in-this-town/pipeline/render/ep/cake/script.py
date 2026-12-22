# Narration script for "In This Town - The Extra Candle".
# Each entry: (id, text, pause_before_seconds, options)

LINES = [
    ("l01", "In this town, if your birthday cake has one extra candle, you don't blow it out.", 0.15, {}),
    ("l02", "You just let it burn.", 0.35, {}),
    ("l03", "On my tenth birthday, Mom carried the cake in with the lights off.", 0.45, {}),
    ("l04", "Everyone sang. I counted the candles.", 0.35, {}),
    ("l05", "There were eleven.", 0.40, {"speed": 0.9}),
    ("l06", "Grandma stopped singing. She grabbed my hand.", 0.45, {}),
    ("l07", "Not that one, she whispered.", 0.35, {"speed": 0.9}),
    ("l08", "But my cousin Tyler leaned over the table,", 0.40, {}),
    ("l09", "and blew out every single candle.", 0.20, {}),
    ("l10", "Everyone laughed. Then the lights wouldn't turn back on.", 0.45, {}),
    ("l11", "In the dark, I heard someone else breathing at the table.", 0.45, {}),
    ("l12", "Someone who wasn't there before.", 0.30, {"speed": 0.92}),
    ("l13", "When the lights finally came on, Tyler's chair was empty.", 0.50, {}),
    ("l14", "Mom asked who Tyler was.", 0.40, {}),
    ("l15", "There's an extra chair at our table now.", 0.50, {}),
    ("l16", "And this year, my cake has twelve candles.", 0.45, {"speed": 0.94}),
]

# emphasis words get white captions
WHITE_WORDS = {"extra", "don't", "burn.", "tenth", "off.", "counted", "eleven.", "grandma", "grabbed", "not",
               "whispered.", "tyler", "blew", "every", "laughed.", "lights", "dark,", "breathing", "someone",
               "before.", "empty.", "who", "chair", "twelve"}
VOICE = "af_heart"
TAIL_SECONDS = 2.8
EXTRA_WORDS = {}
CAPTION_MERGE = {}
