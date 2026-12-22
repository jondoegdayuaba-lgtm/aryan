# Narration script for "In This Town - Never Say Zero".
# Each entry: (id, text, pause_before_seconds, options)

LINES = [
    ("l01", "In this town, when you count down to New Year's, you never say zero.", 0.15, {}),
    ("l02", "You stop at one. Everybody does.", 0.35, {}),
    ("l03", "Last year, my cousin Max said that rule was dumb.", 0.45, {}),
    ("l04", "So when the clock hit midnight, he yelled it.", 0.35, {}),
    ("l05", "Zero!", 0.25, {"speed": 0.95}),
    ("l06", "The fireworks stopped. Right in the sky.", 0.45, {}),
    ("l07", "Everyone froze, mid-cheer. Everyone except me and Max.", 0.40, {}),
    ("l08", "Then the TV started counting again.", 0.45, {}),
    ("l09", "Ten. Nine. Eight.", 0.30, {"speed": 0.9}),
    ("l10", "Max whispered, don't say it this time.", 0.40, {"speed": 0.94}),
    ("l11", "So we stopped at one.", 0.35, {}),
    ("l12", "The fireworks went off, and everyone cheered, like nothing happened.", 0.40, {}),
    ("l13", "Except Max.", 0.40, {"speed": 0.9}),
    ("l14", "Max was still frozen.", 0.30, {"speed": 0.92}),
    ("l15", "He's still standing in Grandma's living room, holding his party horn.", 0.45, {}),
    ("l16", "Every year, we count down right next to him.", 0.40, {}),
    ("l17", "And every year, when we get to one, his eyes move.", 0.40, {"speed": 0.9}),
]

# emphasis words get white captions
WHITE_WORDS = {"never", "zero.", "zero!", "one.", "dumb.", "midnight,", "yelled", "stopped.", "sky.", "froze,",
               "except", "max.", "again.", "ten.", "nine.", "eight.", "whispered,", "nothing", "frozen.", "still",
               "horn.", "next", "him.", "eyes", "move."}
VOICE = "af_heart"
TAIL_SECONDS = 2.8
EXTRA_WORDS = {}
CAPTION_MERGE = {}
