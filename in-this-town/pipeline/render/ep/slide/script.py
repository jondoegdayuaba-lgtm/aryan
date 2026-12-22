# Narration script for "In This Town - The Tube Slide".
# Each entry: (id, text, pause_before_seconds, options)

LINES = [
    ("l01", "In this town, you never go down the tube slide after the streetlights come on.", 0.15, {}),
    ("l02", "Not even once.", 0.35, {}),
    ("l03", "Last summer, I was the last kid at the park.", 0.45, {}),
    ("l04", "The streetlights flickered on, one by one.", 0.35, {}),
    ("l05", "Mom was waiting for me at the gate.", 0.35, {}),
    ("l06", "I just wanted one more turn.", 0.40, {}),
    ("l07", "So I climbed to the top, and I slid down.", 0.35, {}),
    ("l08", "The slide was longer than it should have been.", 0.40, {}),
    ("l09", "Way longer.", 0.30, {"speed": 0.9}),
    ("l10", "When I finally came out, the park was empty.", 0.50, {}),
    ("l11", "The streetlights were off. Every house was dark.", 0.40, {}),
    ("l12", "But Mom was still at the gate, smiling.", 0.40, {}),
    ("l13", "Come home, sweetie, she said.", 0.35, {"speed": 0.92}),
    ("l14", "Mom never calls me sweetie.", 0.45, {}),
    ("l15", "Then, from the top of the slide, I heard my name.", 0.50, {}),
    ("l16", "It was Mom's voice.", 0.35, {"speed": 0.92}),
    ("l17", "The real one.", 0.40, {"speed": 0.88}),
]

# emphasis words get white captions
WHITE_WORDS = {"never", "tube", "once.", "last", "flickered", "mom", "gate.", "one", "more", "slid", "longer",
               "way", "empty.", "off.", "dark.", "smiling.", "sweetie,", "sweetie.", "name.", "real", "voice."}
VOICE = "af_heart"
TAIL_SECONDS = 2.8
EXTRA_WORDS = {"streetlights": "S T R IY T L AY T S"}
CAPTION_MERGE = {}
