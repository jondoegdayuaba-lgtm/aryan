# Narration script for "In This Town - The Floor Is Lava" (Part 18).
# Action comedy with a kind heart. Boy narrator; Maya (my best friend) and Sam (a little new kid) speak in their own voices.
# Each entry: (id, text, pause_before_seconds, options)

MAYA = {"voice": "af_bella", "speed": 1.1, "fx": {"formant": 1.14, "median": 265, "range": 1.3}, "gain": 1.6}
SAM = {"voice": "af_nova", "speed": 1.08, "fx": {"formant": 1.16, "median": 300, "range": 1.3}, "gain": 1.65}

LINES = [
    ("l01", "In this town, every Friday at three o'clock, the floor is lava.", 0.15, {}),
    ("l02", "For one whole hour.", 0.35, {}),
    ("l03", "Not real lava. If you touch it, you turn into a garden gnome. Until four.", 0.5, {}),
    ("l04", "So everybody's ready. Our mailman hasn't touched the ground in eleven years.", 0.5, {}),
    ("l05", "He has a pogo stick.", 0.3, {}),
    ("l06", "The bakery delivers by zipline.", 0.45, {}),
    ("l07", "And Mr. Peterson forgets. Every single Friday.", 0.45, {}),
    ("l08", "Every Friday, my best friend Maya and I race home. Over the benches, across the cars, along the fences.", 0.6, {}),
    ("l09", "Loser buys the ice cream.", 0.35, {}),
    ("l10", "I have bought the ice cream forty one Fridays in a row.", 0.45, {}),
    ("l11", "But last Friday, I was finally winning. I was two whole cars ahead.", 0.6, {}),
    ("m1", "No way!", 0.25, MAYA),
    ("l12", "And then I heard somebody crying.", 0.6, {"speed": 0.96}),
    ("l13", "It was a little kid, all alone on top of the slide. And the whole playground was lava.", 0.5, {}),
    ("s1", "I just moved here! Nobody told me!", 0.3, SAM),
    ("l14", "Maya flew right past me.", 0.5, {}),
    ("m2", "What are you doing? Go!", 0.25, MAYA),
    ("l15", "I looked at the finish line. Then I looked at the kid.", 0.5, {"speed": 0.96}),
    ("l16", "I threw my backpack onto the lava. Then my lunchbox. My skateboard. Both of my shoes.", 0.55, {}),
    ("l17", "It made a path, almost all the way to the slide.", 0.45, {}),
    ("l18", "Almost.", 0.35, {}),
    ("l19", "The last gap was way too big for his little legs.", 0.45, {"speed": 0.96}),
    ("l20", "So I stepped down.", 0.6, {"speed": 0.94}),
    ("l21", "And he used me as the last stepping stone.", 0.7, {}),
    ("l22", "Maya won, of course. Forty two in a row.", 0.6, {}),
    ("l23", "But at four o'clock, when I turned back into me, there was a double scoop waiting on the bench.", 0.55, {}),
    ("l24", "Maya bought it. For the first time ever.", 0.4, {}),
    ("l25", "The kid's name is Sam. Now he races with us every Friday.", 0.6, {}),
    ("l26", "And guess who's still buying the ice cream.", 0.45, {}),
]

WHITE_WORDS = set()
VOICE = "boy"
TAIL_SECONDS = 2.6
EXTRA_WORDS = {"zipline": "Z IH P L AY N", "lunchbox": "L AH N CH B AA K S"}
CAPTION_MERGE = {}
