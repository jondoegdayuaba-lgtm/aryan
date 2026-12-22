# Narration script for "In This Town - Don't Wave Back".
# Each entry: (id, text, pause_before_seconds, options)

LINES = [
    ("l01", "In this town, at nine o'clock every night, the lady across the street waves at you from her window.", 0.15, {}),
    ("l02", "There's only one rule. Never wave back.", 0.35, {}),
    ("l03", "Mom says if you wave back, she thinks you're inviting her in.", 0.35, {}),
    ("l04", "So every night, I just closed my curtains.", 0.35, {}),
    ("l05", "But tonight, my little brother Max got to the window first.", 0.45, {}),
    ("l06", "She waved at him.", 0.30, {}),
    ("l07", "And before I could stop him, he waved back.", 0.30, {}),
    ("l08", "She stopped. She smiled.", 0.45, {"speed": 0.92}),
    ("l09", "Then she stepped away from the window.", 0.25, {}),
    ("l10", "A second later, her front door opened.", 0.40, {}),
    ("l11", "She crossed the street. Slowly. Still smiling.", 0.35, {"speed": 0.94}),
    ("l12", "I locked the front door, and we hid in our room.", 0.35, {}),
    ("l13", "Knock. Knock. Knock.", 0.45, {"speed": 0.85}),
    ("l14", "Then the knocking stopped.", 0.40, {}),
    ("l15", "In the morning, Mom said the lady had moved away.", 0.55, {}),
    ("l16", "Her house was empty. Her window was dark.", 0.30, {}),
    ("l17", "I thought it was over.", 0.35, {}),
    ("l18", "That night, at nine o'clock, a light turned on across the street.", 0.45, {}),
    ("l19", "And someone waved at me from her window.", 0.30, {}),
    ("l20", "It was Max.", 0.40, {"speed": 0.9}),
    ("l21", "I spun around to Max's bed.", 0.40, {}),
    ("l22", "It wasn't empty.", 0.30, {"speed": 0.92}),
    ("l23", "She was in it. Waving.", 0.40, {"speed": 0.88}),
]

# emphasis words get white captions
WHITE_WORDS = {"nine", "waves", "never", "back", "back.", "inviting", "max", "first", "first.", "smiled", "smiled.",
               "opened", "opened.", "slowly", "slowly.", "smiling", "smiling.", "knock", "knock.", "stopped", "stopped.",
               "empty", "empty.", "dark", "dark.", "max.", "waving", "waving.", "her", "it.", "light"}
VOICE = "af_heart"
TAIL_SECONDS = 2.8
EXTRA_WORDS = {}
CAPTION_MERGE = {}
_UNUSED = {
    "l01": [(("o'clock",), "o'clock")],
}
