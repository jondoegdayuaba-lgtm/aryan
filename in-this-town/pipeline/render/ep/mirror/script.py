# Narration script for "In This Town - One Second Late" (the mirror episode).
# Each entry: (id, text, pause_before_seconds, options)

LINES = [
    ("l01", "In this town, every mirror is one second late.", 0.15, {}),
    ("l02", "You wave, and your reflection waves back, one second later.", 0.30, {}),
    ("l03", "Nobody thinks it's weird.", 0.30, {}),
    ("l04", "There's only one rule.", 0.35, {}),
    ("l05", "If your reflection ever moves first, cover the mirror, and walk away.", 0.25, {"speed": 0.95}),
    ("l06", "Last night, I was brushing my teeth.", 0.45, {}),
    ("l07", "I looked up, and my reflection was already smiling.", 0.30, {}),
    ("l08", "I wasn't.", 0.35, {"speed": 0.88}),
    ("l09", "It put the toothbrush down, and leaned closer to the glass.", 0.40, {}),
    ("l10", "Then it knocked.", 0.35, {}),
    ("l11", "From the inside.", 0.25, {"speed": 0.9}),
    ("l12", "I ran to my mom's room.", 0.45, {}),
    ("l13", "She was standing in front of her mirror, not moving.", 0.30, {}),
    ("l14", "Her reflection turned its head, and looked right at me.", 0.35, {}),
    ("l15", "Mom didn't.", 0.35, {"speed": 0.88}),
    ("l16", "It whispered, it's your turn next.", 0.40, {"speed": 0.92}),
    ("l17", "So I covered every mirror in the house.", 0.45, {}),
    ("l18", "This morning, the blankets were all on the floor.", 0.60, {}),
    ("l19", "Mom was in the kitchen, making pancakes.", 0.30, {}),
    ("l20", "But when I said good morning, she smiled.", 0.35, {}),
    ("l21", "One second late.", 0.30, {"speed": 0.88}),
    ("l22", "Then I went to brush my teeth.", 0.45, {}),
    ("l23", "My mirror was empty.", 0.35, {"speed": 0.92}),
    ("l24", "So whatever was in there, is out here now.", 0.50, {"speed": 0.93}),
]

CAPTION_MERGE = {}
# emphasis words get white captions
WHITE_WORDS = {"late", "late.", "first", "rule", "rule.", "smiling", "smiling.", "wasn't", "wasn't.", "knocked", "knocked.",
               "inside", "inside.", "didn't", "didn't.", "next", "next.", "floor", "floor.", "empty", "empty.", "now", "now.",
               "mirror", "smiled", "smiled."}
VOICE = "af_heart"
TAIL_SECONDS = 2.6
EXTRA_WORDS = {}
