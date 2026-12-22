# Narration script for "In This Town - The Grey Door".
# Each entry: (id, text, pause_before_seconds, options)
# kind "sfx" lines are not spoken: their words become captions timed to sound effects.

LINES = [
    ("l01", "In this town, every house has two front doors.", 0.15, {}),
    ("l02", "One is normal.", 0.30, {}),
    ("l03", "The other one is grey, and it has no handle.", 0.20, {}),
    ("l04", "Nobody knows who built them.", 0.35, {}),
    ("l05", "And there's only one rule.", 0.30, {}),
    ("l06", "Never, ever knock on the grey door.", 0.25, {"speed": 0.95}),
    ("l07", "My parents made me promise when I was five.", 0.40, {}),
    ("l08", "But last night, at exactly three in the morning, I heard knocking.", 0.45, {}),
    ("l09", "Not on our door.", 0.30, {}),
    ("l10", "From inside the grey one.", 0.20, {"speed": 0.92}),
    ("k01", "KNOCK. KNOCK. KNOCK.", 0.35, {"kind": "sfx", "knocks": 3, "gap": 0.62}),
    ("l11", "I crept downstairs. My parents were fast asleep.", 0.45, {}),
    ("l12", "And I did the one thing you never do.", 0.35, {}),
    ("l13", "I knocked back.", 0.25, {"speed": 0.92}),
    ("k02", "knock knock", 0.10, {"kind": "sfx", "knocks": 2, "gap": 0.42, "soft": True}),
    ("l14", "The grey door slowly opened.", 0.55, {"speed": 0.92}),
    ("l15", "And standing there was me.", 0.60, {"speed": 0.9}),
    ("l16", "Same hair. Same hoodie. Same face.", 0.55, {}),
    ("l17", "But her eyes were glowing.", 0.35, {"speed": 0.93}),
    ("l18", "She smiled and whispered, thanks. I've been waiting so long.", 0.40, {}),
    ("l19", "Then she pulled me inside, and the door slammed shut.", 0.35, {}),
    ("l20", "This morning, my mom made breakfast for her.", 0.90, {}),
    ("l21", "She didn't even notice.", 0.30, {}),
    ("l22", "And now, I'm the one knocking.", 0.55, {"speed": 0.93}),
    ("l23", "So if you ever hear knocking from a grey door,", 0.50, {}),
    ("l24", "don't answer.", 0.15, {"speed": 0.88}),
]

# Caption overrides: spoken text -> what the caption shows (e.g. "three A M" -> "3AM").
CAPTION_MERGE = {}

# Words shown in white instead of yellow (emphasis), lower-case match.
WHITE_WORDS = {"never,", "ever", "grey", "knock", "knocking.", "knocking", "3am", "inside",
               "me.", "glowing.", "shut.", "notice.", "don't", "answer.", "knocked", "back."}

VOICE = "af_heart"
TAIL_SECONDS = 2.2  # music/sfx tail after the last word
