# Narration script for "In This Town - The Quiet Rule".
# Each entry: (id, text, pause_before_seconds, options)

LINES = [
    ("l01", "In this town, when the library lights flicker, you stop making noise.", 0.15, {}),
    ("l02", "Not a whisper. Not a sound.", 0.35, {"speed": 0.94}),
    ("l03", "Last week, I was there with my friend Leo.", 0.45, {}),
    ("l04", "The lights flickered.", 0.35, {"speed": 0.94}),
    ("l05", "Everyone froze, and the librarian put a finger to her lips.", 0.35, {}),
    ("l06", "Then Leo's phone started ringing.", 0.4, {}),
    ("l07", "Every head in the library turned to look at him.", 0.45, {}),
    ("l08", "The lights went out.", 0.4, {"speed": 0.92}),
    ("l09", "When they came back on, everyone was reading again.", 0.6, {}),
    ("l10", "Like nothing happened.", 0.3, {}),
    ("l11", "But Leo's chair was empty.", 0.4, {"speed": 0.94}),
    ("l12", "His backpack was still there.", 0.3, {}),
    ("l13", "The librarian walked over, and put a new book on the return cart.", 0.4, {}),
    ("l14", "On the spine, it said Leo.", 0.4, {"speed": 0.92}),
    ("l15", "I didn't scream. I didn't make a sound.", 0.45, {}),
    ("l16", "I just opened it to the last page.", 0.35, {}),
    ("l17", "And there was a drawing of me.", 0.45, {"speed": 0.9}),
]

# emphasis words get white captions
WHITE_WORDS = {"flicker,", "noise.", "whisper.", "sound.", "flickered.", "froze,", "lips.", "ringing.", "every", "him.",
               "out.", "nothing", "empty.", "still", "leo.", "scream.", "last", "drawing", "me."}
VOICE = "af_heart"
TAIL_SECONDS = 2.8
EXTRA_WORDS = {}
CAPTION_MERGE = {}
