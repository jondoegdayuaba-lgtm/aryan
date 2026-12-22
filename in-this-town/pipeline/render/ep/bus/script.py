# Narration script for "In This Town - The Saturday Bus".
# Each entry: (id, text, pause_before_seconds, options)

LINES = [
    ("l01", "In this town, if a school bus stops at your house on a Saturday, you don't get on.", 0.15, {}),
    ("l02", "You don't even look at it.", 0.35, {}),
    ("l03", "Last Saturday, I woke up to brakes squealing outside.", 0.45, {}),
    ("l04", "A yellow school bus was parked in front of our house.", 0.35, {}),
    ("l05", "It had no number. And every window was fogged up.", 0.40, {}),
    ("l06", "The door folded open, all by itself.", 0.40, {}),
    ("l07", "My little brother was already running down the driveway in his pajamas.", 0.35, {}),
    ("l08", "Mom caught his hood right before the first step.", 0.30, {}),
    ("l09", "The driver stopped smiling.", 0.40, {"speed": 0.92}),
    ("l10", "Then I saw them.", 0.50, {"speed": 0.92}),
    ("l11", "Kids. Pressed against the foggy windows.", 0.30, {}),
    ("l12", "Kids I knew. Kids who moved away.", 0.35, {}),
    ("l13", "One of them was my best friend, Lily.", 0.40, {}),
    ("l14", "She wrote one word in the fog.", 0.35, {}),
    ("l15", "Run.", 0.30, {"speed": 0.85}),
    ("l16", "The bus honked once. Then it drove away.", 0.50, {}),
    ("l17", "On Monday, Lily's desk was gone.", 0.50, {}),
    ("l18", "Nobody in my class remembers her.", 0.35, {}),
    ("l19", "And today is Saturday.", 0.55, {"speed": 0.94}),
    ("l20", "I can hear the brakes.", 0.35, {"speed": 0.9}),
]

# emphasis words get white captions
WHITE_WORDS = {"saturday", "saturday,", "saturday.", "don't", "squealing", "yellow", "number.", "fogged",
               "itself.", "pajamas.", "hood", "stopped", "smiling.", "them.", "kids.", "pressed", "away.",
               "lily.", "word", "run.", "honked", "gone.", "nobody", "remembers", "brakes.", "today"}
VOICE = "af_heart"
TAIL_SECONDS = 2.8
EXTRA_WORDS = {"honked": "HH AO NG K T", "fogged": "F AO G D"}
CAPTION_MERGE = {}
