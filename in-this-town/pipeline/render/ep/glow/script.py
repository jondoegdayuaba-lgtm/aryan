# Narration script for "In This Town - The Night-Light" (Part 14).
# Bright Roblox-style fantasy story, boy narrator. Each entry: (id, text, pause_before_seconds, options)

LINES = [
    ("l01", "In this town, on your twelfth birthday, the golden fountain gives you one power.", 0.15, {}),
    ("l02", "Just one. And you keep it forever.", 0.3, {}),
    ("l03", "My best friend Max got super speed.", 0.4, {}),
    ("l04", "Lily got wings.", 0.3, {}),
    ("l05", "And Brock, the biggest kid in school, got super strength.", 0.3, {}),
    ("l06", "Then it was my turn.", 0.4, {}),
    ("l07", "I threw my coin in, and the water turned gold.", 0.3, {}),
    ("l08", "My power was... glowing.", 0.35, {"speed": 0.92}),
    ("l09", "That's it. I can make things glow.", 0.35, {}),
    ("l10", "Everyone laughed. Brock called me the night light.", 0.4, {}),
    ("l11", "Then one night, a storm knocked out the power. The whole town went black.", 0.5, {}),
    ("l12", "And Lily was still up in the sky. She couldn't find the way down.", 0.35, {}),
    ("l13", "Max just ran in circles. Brock couldn't punch the dark.", 0.4, {}),
    ("l14", "So I closed my eyes, and made everything glow.", 0.45, {"speed": 0.95}),
    ("l15", "Every roof. Every window. Every street.", 0.25, {"speed": 0.95}),
    ("l16", "Lily followed the light, all the way home.", 0.4, {}),
    ("l17", "Nobody calls me the night light anymore.", 0.5, {}),
    ("l18", "But the next morning, the fountain was glowing too. And it was saying my name.", 0.5, {"speed": 0.95}),
]

# captions are all white in this style (see shots.js captionStyle); kept for the pipeline
WHITE_WORDS = set()
VOICE = "boy"
TAIL_SECONDS = 2.4
EXTRA_WORDS = {}
CAPTION_MERGE = {}
