# Narration script for "In This Town - The Midnight Ice Cream Truck".
# Each entry: (id, text, pause_before_seconds, options)

LINES = [
    ("l01", "In this town, the ice cream truck only comes at midnight.", 0.15, {}),
    ("l02", "Every kid knows the rules.", 0.30, {}),
    ("l03", "Never go alone.", 0.25, {}),
    ("l04", "Always pay with exact change.", 0.20, {}),
    ("l05", "And never, ever order the flavor that isn't on the menu.", 0.25, {"speed": 0.95}),
    ("l06", "Last night, my best friend Leo dared me to go.", 0.45, {}),
    ("l07", "At exactly midnight, we heard the music.", 0.35, {}),
    ("l08", "But it was playing backwards.", 0.30, {"speed": 0.92}),
    ("l09", "The man inside had a huge smile.", 0.45, {}),
    ("l10", "Way too huge.", 0.25, {"speed": 0.9}),
    ("l11", "Leo looked at the menu, and pointed at the very bottom.", 0.40, {}),
    ("l12", "There was a new flavor. It just said.", 0.30, {}),
    ("l13", "You.", 0.35, {"speed": 0.85}),
    ("l14", "Before I could stop him, Leo said, I'll have that one.", 0.60, {}),
    ("l15", "The man laughed, and handed him a cone.", 0.35, {}),
    ("l16", "It had Leo's face on it.", 0.30, {"speed": 0.95}),
    ("l17", "Leo took one lick.", 0.40, {}),
    ("l18", "And he started to melt.", 0.30, {"speed": 0.92}),
    ("l19", "Like ice cream on a hot day.", 0.25, {}),
    ("l20", "The man scooped him up, and put him in the freezer.", 0.40, {}),
    ("l21", "Then he looked at me, and said, and for you?", 0.40, {}),
    ("l22", "I ran. I didn't stop until I got home.", 0.45, {}),
    ("l23", "This morning, I found a menu in our mailbox.", 0.80, {}),
    ("l24", "There's a new flavor at the bottom.", 0.30, {}),
    ("l25", "It's called Leo.", 0.35, {"speed": 0.88}),
    ("l26", "And tonight, I can already hear the music.", 0.60, {"speed": 0.95}),
]

CAPTION_MERGE = {}
# emphasis words get white captions
WHITE_WORDS = {"midnight", "never", "ever", "backwards", "huge", "huge.", "you", "you.", "melt", "melt.",
               "freezer", "you?", "ran", "leo", "leo.", "music", "music.", "rules"}
VOICE = "af_heart"
TAIL_SECONDS = 3.2
EXTRA_WORDS = {}
