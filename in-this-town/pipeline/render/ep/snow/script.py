# Narration script for "In This Town - The Snowman".
# Each entry: (id, text, pause_before_seconds, options)

LINES = [
    ("l01", "In this town, if a snowman shows up in your yard overnight, you leave it alone.", 0.15, {}),
    ("l02", "You don't touch it. You never knock it down.", 0.35, {}),
    ("l03", "Last winter, one showed up in ours. Nobody built it.", 0.45, {}),
    ("l04", "It had coal eyes, a carrot nose, and a smile made of little black stones.", 0.35, {}),
    ("l05", "The next morning, it was closer to the house.", 0.45, {}),
    ("l06", "The morning after that, it was right under my window.", 0.35, {}),
    ("l07", "Dad said it was just the neighbor kids, playing a prank.", 0.40, {}),
    ("l08", "So he went outside, and kicked it down.", 0.30, {}),
    ("l09", "That night, I heard crunching in the snow.", 0.55, {}),
    ("l10", "Footsteps. Slowly circling the house.", 0.30, {"speed": 0.92}),
    ("l11", "Then something tapped on my window.", 0.40, {}),
    ("l12", "Tap. Tap. Tap.", 0.35, {"speed": 0.85}),
    ("l13", "I didn't look.", 0.40, {"speed": 0.92}),
    ("l14", "In the morning, there was a new snowman in the yard.", 0.55, {}),
    ("l15", "It was wearing Dad's glasses.", 0.35, {"speed": 0.92}),
    ("l16", "Mom says Dad left early for work.", 0.45, {}),
    ("l17", "But his car is still in the driveway.", 0.30, {}),
    ("l18", "And this morning, the snowman was closer to the house.", 0.45, {"speed": 0.94}),
]

# emphasis words get white captions
WHITE_WORDS = {"snowman", "alone", "alone.", "never", "nobody", "built", "it.", "stones", "stones.", "closer",
               "window", "window.", "prank", "prank.", "kicked", "crunching", "footsteps", "footsteps.", "circling",
               "tapped", "tap", "tap.", "look", "look.", "glasses", "glasses.", "car", "driveway", "driveway."}
VOICE = "af_heart"
TAIL_SECONDS = 2.8
EXTRA_WORDS = {}
CAPTION_MERGE = {}
