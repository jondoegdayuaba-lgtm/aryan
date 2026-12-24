# Narration script for "In This Town - Grandma Is the Seeker" (Part 43). Heartfelt comedy, the sequel to Part 19
# ("The Hide-and-Seek Champion", our second-best story so far).
# The rule: once a year the whole town plays hide and seek, and for fifty years nobody has ever found Grandpa. Last year
# I learned his secret: he hides on the bench by the duck pond, right out in the open, and now I hide there with him.
# This year the town wants him found: the mayor's drone with a magnifying glass, Sergeant Sniffles the detective dog,
# the baker's WANTED cake with Grandpa's face, and Mr. Ortiz, who quit being a tree to be a seeker. Then the seeker is
# picked: Grandma, who has never played. She counts to three, walks past all of them, straight to our bench: "Found you."
# Three seconds. She has known since the very first year, and every year she let him win: "You looked so happy on that
# bench." Three sandwiches. "Scoot over." Grandpa lost, and he has never looked happier. Now there are three of us on the
# bench. Four, if you count Sergeant Sniffles.
# Each entry: (id, text, pause_before_seconds, options)

GRANDPA = {"voice": "am_michael", "speed": 0.84, "fx": {"formant": 0.95, "median": 104, "range": 1.3}, "gain": 1.25}
GRANDMA = {"voice": "af_sarah", "el_role": "old_woman", "gain": 1.2}
MAYOR = {"voice": "am_fenrir", "speed": 1.0, "fx": {"formant": 1.0, "median": 118, "range": 1.5}, "post": "megaphone", "gain": 1.05,
         "el_role": "mayor"}
ORTIZ = {"voice": "am_eric", "speed": 0.82, "post": "whisper", "gain": 1.7}

LINES = [
    ("l01", "In this town, once a year, the whole town plays hide and seek. And for fifty years, nobody has ever found my grandpa.", 0.15,
     {"range": 1.3, "pitch": 0.3, "el_text": "[excited] In this town, once a year, the whole town plays hide and seek. [proudly] And for fifty years, nobody has ever found my grandpa!"}),
    ("l02", "Last year, I learned his secret.", 0.4, {"range": 1.25, "el_text": "[whispering, sly] Last year... I learned his secret."}),
    ("l03", "He hides on the bench by the duck pond. Right out in the open. Now I hide there with him.", 0.35,
     {"range": 1.25, "el_text": "[playfully] He hides on the bench by the duck pond. Right out in the open! [proudly] Now I hide there with him."}),
    ("l04", "But this year, the town wanted him found. Badly.", 0.5, {"range": 1.3, "el_text": "[dramatic] But this year, the town wanted him found. [ominous] Badly."}),
    ("m0", "Fifty one years? Not on my watch!", 0.3, {**MAYOR, "el_text": "[shouting] Fifty-one years? Not on MY watch!"}),
    ("l05", "The mayor bought a drone. With a magnifying glass taped to it.", 0.4, {"range": 1.3, "el_text": "[excited] The mayor bought a drone. [laughs] With a magnifying glass taped to it!"}),
    ("l06", "The police brought a detective dog. Sergeant Sniffles.", 0.3, {"range": 1.3, "el_text": "[playfully, serious voice] The police brought a detective dog. Sergeant Sniffles."}),
    ("l07", "The baker made a cake with Grandpa's face on it. It said, wanted.", 0.3, {"range": 1.3, "el_text": "[giggles] The baker made a cake with Grandpa's face on it. [laughing] It said, WANTED."}),
    ("l08", "And Mr. Ortiz quit being a tree. Now he's a seeker.", 0.35, {"range": 1.25, "el_text": "[amazed] And Mr. Ortiz quit being a tree. [deadpan] Now he's a seeker."}),
    ("o0", "I see... everything.", 0.25, {**ORTIZ, "el_text": "[whispers, mysterious] I see... everything."}),
    ("l09", "Then the mayor picked this year's seeker.", 0.5, {"range": 1.3, "el_text": "[excited, building] Then the mayor picked this year's seeker..."}),
    ("l10", "My grandma.", 0.45, {"range": 1.3, "pitch": 0.4, "el_text": "[surprised] My GRANDMA?!"}),
    ("g0", "Uh oh.", 0.3, {**GRANDPA, "el_text": "[nervous, gulps] Uh oh."}),
    ("l11", "Grandma has never played. Not once in fifty years. She just sits on the porch and knits.", 0.45,
     {"range": 1.25, "el_text": "[playfully] Grandma has never played. Not once in fifty years! [giggles] She just sits on the porch and knits."}),
    ("l12", "And she didn't count to one thousand.", 0.4, {"range": 1.2, "el_text": "[curious] And she didn't count to one thousand..."}),
    ("gm0", "One. Two. Three.", 0.3, {**GRANDMA, "el_text": "[calm, slow, a little smile] One. Two. Three."}),
    ("l13", "She walked right past the drone. Past Sergeant Sniffles. Past Mr. Ortiz.", 0.4,
     {"range": 1.3, "pitch": 0.2, "el_text": "[excited, fast] She walked right past the drone! Past Sergeant Sniffles! Past Mr. Ortiz!"}),
    ("l14", "Straight to our bench.", 0.3, {"range": 1.2, "el_text": "[whispering, tense] Straight... to our bench."}),
    ("gm1", "Found you.", 0.5, {**GRANDMA, "el_text": "[warmly, amused] Found you."}),
    ("l15", "Three seconds. Fifty years. Over.", 0.5, {"range": 1.3, "el_text": "[amazed, dramatic] Three seconds. Fifty years. [stunned] Over."}),
    ("l16", "The whole town gasped. Grandpa just stared at her.", 0.4, {"range": 1.2, "el_text": "[amazed] The whole town gasped. [softly] Grandpa just stared at her."}),
    ("g1", "How long have you known?", 0.35, {**GRANDPA, "el_text": "[stunned, softly] How long have you known?"}),
    ("gm2", "Since the very first year, dear.", 0.4, {**GRANDMA, "el_text": "[warm, chuckles] Since the very first year, dear."}),
    ("l17", "Every single year, Grandma knew. And every single year, she let him win.", 0.45,
     {"range": 1.1, "el_text": "[softly, touched] Every single year, Grandma knew. And every single year... she let him win."}),
    ("gm3", "You looked so happy on that bench.", 0.4, {**GRANDMA, "el_text": "[tender] You looked so happy on that bench."}),
    ("l18", "Then she opened her knitting bag. Three sandwiches.", 0.5, {"range": 1.25, "el_text": "[warmly] Then she opened her knitting bag. [delighted] Three sandwiches!"}),
    ("gm4", "Scoot over.", 0.3, {**GRANDMA, "el_text": "[playful] Scoot over."}),
    ("m1", "The winner, for the first time in fifty years, Grandma!", 0.45, {**MAYOR, "el_text": "[shouting, excited] The winner, for the first time in fifty years... GRANDMA!"}),
    ("l19", "Grandpa lost. And he's never looked happier.", 0.45, {"range": 1.2, "el_text": "[warmly] Grandpa lost. [happy] And he's never looked happier."}),
    ("l20", "Now there are three of us on the bench. Four, if you count Sergeant Sniffles.", 0.5,
     {"range": 1.3, "el_text": "[cheerfully] Now there are three of us on the bench. [laughs] Four, if you count Sergeant Sniffles!"}),
]

WHITE_WORDS = set()
VOICE = "boy"
TAIL_SECONDS = 2.6
EXTRA_WORDS = {"ortiz": "AO R T IY Z", "sniffles": "S N IH F AH L Z"}
CAPTION_MERGE = {}
