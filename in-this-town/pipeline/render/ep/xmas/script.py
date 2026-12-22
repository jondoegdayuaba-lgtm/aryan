# Narration script for "In This Town - The Second Plate".
# Each entry: (id, text, pause_before_seconds, options)

LINES = [
    ("l01", "In this town, on Christmas Eve, you leave out two plates of cookies.", 0.15, {}),
    ("l02", "One for Santa. And one for the thing that follows him.", 0.35, {}),
    ("l03", "This year, Dad said that was silly.", 0.45, {}),
    ("l04", "So we only left one.", 0.30, {}),
    ("l05", "At midnight, I heard sleigh bells on the roof.", 0.50, {}),
    ("l06", "Then the bells stopped.", 0.35, {}),
    ("l07", "And something else landed.", 0.35, {"speed": 0.92}),
    ("l08", "Heavy. Slow.", 0.35, {"speed": 0.85}),
    ("l09", "I crept to the top of the stairs.", 0.45, {}),
    ("l10", "Something was crouched by the tree, staring at the table.", 0.35, {}),
    ("l11", "At the spot where the second plate should have been.", 0.30, {}),
    ("l12", "Then it turned, and looked right up at me.", 0.45, {}),
    ("l13", "It smiled, and put one finger to its lips.", 0.40, {"speed": 0.92}),
    ("l14", "In the morning, there was one extra present under the tree.", 0.55, {}),
    ("l15", "It had Dad's name on it.", 0.35, {"speed": 0.92}),
    ("l16", "Nobody has opened it.", 0.45, {}),
    ("l17", "But at night, it scratches.", 0.40, {"speed": 0.88}),
]

# emphasis words get white captions
WHITE_WORDS = {"two", "plates", "santa.", "follows", "silly.", "one.", "midnight,", "bells", "stopped.", "else",
               "landed.", "heavy.", "slow.", "stairs.", "crouched", "tree,", "second", "plate", "turned,", "me.",
               "smiled,", "finger", "lips.", "extra", "present", "dad's", "name", "nobody", "opened", "scratches."}
VOICE = "af_heart"
TAIL_SECONDS = 2.8
EXTRA_WORDS = {}
CAPTION_MERGE = {}
