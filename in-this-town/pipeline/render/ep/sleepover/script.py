# Narration script for "In This Town - The Fourth Sleeping Bag".
# Each entry: (id, text, pause_before_seconds, options)

LINES = [
    ("l01", "In this town, at a sleepover, you never count the sleeping bags after midnight.", 0.15, {}),
    ("l02", "You count everyone before the lights go out. Then you stop.", 0.35, {}),
    ("l03", "Last Friday, Lily and Jay slept over at my house.", 0.45, {}),
    ("l04", "Three kids. Three sleeping bags. Mom counted us, and turned off the lights.", 0.35, {}),
    ("l05", "At two in the morning, I woke up.", 0.5, {}),
    ("l06", "And without thinking, I counted.", 0.3, {"speed": 0.94}),
    ("l07", "One. Two. Three.", 0.3, {"speed": 0.82}),
    ("l08", "Four.", 0.55, {"speed": 0.85}),
    ("l09", "A fourth sleeping bag, right by the TV.", 0.5, {}),
    ("l10", "Zipped all the way up. Over its head.", 0.35, {"speed": 0.94}),
    ("l11", "And it was breathing.", 0.4, {"speed": 0.9}),
    ("l12", "I shut my eyes and counted again.", 0.5, {}),
    ("l13", "One. Two. Three.", 0.3, {"speed": 0.8}),
    ("l14", "And something in the dark whispered.", 0.4, {"speed": 0.94}),
    ("l15", "Four.", 0.45, {"speed": 0.8}),
    ("l16", "In the morning, it was gone.", 0.7, {}),
    ("l17", "Mom made pancakes. And she set out four plates.", 0.35, {}),
    ("l18", "She smiled and said, good morning, all four of you.", 0.45, {"speed": 0.94}),
]

# emphasis words get white captions
WHITE_WORDS = {"sleepover,", "never", "count", "midnight.", "stop.", "three", "two", "woke", "counted.", "one.", "two.",
               "three.", "four.", "fourth", "tv.", "head.", "breathing.", "again.", "whispered.", "gone.", "four", "plates.",
               "all", "you."}
VOICE = "af_heart"
TAIL_SECONDS = 2.8
EXTRA_WORDS = {}
CAPTION_MERGE = {}
