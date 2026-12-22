# Narration script for "In This Town - The 3 AM Call".
# Each entry: (id, text, pause_before_seconds, options)

LINES = [
    ("l01", "In this town, nobody answers the phone at three A M.", 0.15, {}),
    ("l02", "Not the house phone. Not your cell. Nobody.", 0.30, {}),
    ("l03", "Because at three A M, it's never a wrong number.", 0.35, {}),
    ("l04", "Last night, my phone woke me up.", 0.45, {}),
    ("l05", "It was exactly three A M.", 0.25, {}),
    ("l06", "And the caller I D just said, home.", 0.30, {}),
    ("l07", "But I was home.", 0.35, {"speed": 0.9}),
    ("l08", "It kept ringing, and ringing.", 0.40, {}),
    ("l09", "So I answered.", 0.30, {}),
    ("l10", "And I heard my own voice.", 0.35, {}),
    ("l11", "It whispered, don't let it in.", 0.35, {"speed": 0.9}),
    ("l12", "Then the line went dead.", 0.35, {}),
    ("l13", "That's when the stairs started to creak.", 0.50, {}),
    ("l14", "Someone was coming up. Slowly.", 0.30, {"speed": 0.92}),
    ("l15", "The footsteps stopped right outside my door.", 0.40, {}),
    ("l16", "And the doorknob started to turn.", 0.30, {"speed": 0.94}),
    ("l17", "I hid under my blanket, and held my breath.", 0.40, {}),
    ("l18", "Then, the house phone rang downstairs.", 0.55, {}),
    ("l19", "The footsteps went back down to answer it.", 0.35, {}),
    ("l20", "I heard it pick up.", 0.35, {}),
    ("l21", "And in my voice, it said,", 0.30, {"speed": 0.94}),
    ("l22", "Hello?", 0.40, {"speed": 0.9}),
]

CAPTION_MERGE = {}
# emphasis words get white captions
WHITE_WORDS = {"three", "home", "home.", "voice", "voice.", "dead", "dead.", "creak", "creak.", "slowly", "slowly.",
               "door", "door.", "turn", "turn.", "breath", "breath.", "downstairs", "downstairs.", "hello", "hello?",
               "nobody", "nobody.", "in", "in."}
VOICE = "af_heart"
TAIL_SECONDS = 2.8
EXTRA_WORDS = {}
CAPTION_MERGE = {
    "l01": [(("three", "A", "M"), "3AM")],
    "l03": [(("three", "A", "M"), "3AM")],
    "l05": [(("three", "A", "M"), "3AM")],
    "l06": [(("I", "D"), "ID")],
}
