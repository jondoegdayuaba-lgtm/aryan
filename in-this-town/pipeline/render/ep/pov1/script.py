# Narration for "POV #1: The Pause Remote" (new series, Dec 23). First person: the camera is my eyes, my hands hold
# the remote. I find a remote under the couch that pauses real people. My big sister Chloe has been singing the same
# (terrible) song for three hours. Pause: she freezes mid-jump, mid-note. I draw a mustache on her. Play. Mom walks in.
# Then the mute button. Best day ever... until Chloe finds the other remote, and pauses ME.
# Build: PAUSE_SCALE=1 EL_BLOCKS= TTS_ENGINE=elevenlabs venv/bin/python tts_build.py render/ep/pov1
# Each entry: (id, text, pause_before_seconds, options)

CHLOE = {"voice": "af_bella", "speed": 1.05, "fx": {"formant": 1.08, "median": 265, "range": 1.6}, "gain": 1.35}
MOM = {"voice": "af_sarah", "speed": 1.02, "fx": {"formant": 1.02, "median": 218, "range": 1.55}, "gain": 1.3}

LINES = [
    ("p01", "POV: you find a remote under the couch.", 0.15, {"el_text": "[curious] POV: you find a remote under the couch."}),
    ("p02", "And it's not for the TV.", 0.15, {"el_text": "[mysteriously] And it's not for the TV."}),
    ("p03", "My big sister Chloe has been singing the same song for three hours.", 0.35, {"el_text": "[annoyed] My big sister Chloe has been singing the same song... for three hours."}),
    ("c01", "I'm a superstar, superstaaar!", 0.15, {**CHLOE, "el_text": "[singing loudly, off-key] I'm a superstar, superstaaar!", "el_role": "kid_girl"}),
    ("p04", "So I pressed pause.", 0.3, {"el_text": "[deadpan] So I pressed pause."}),
    ("p05", "She froze. Mid-note. Mid-jump.", 0.5, {"el_text": "[whispering, amazed] She froze. Mid-note. Mid-jump."}),
    ("p06", "And I had a marker.", 0.35, {"el_text": "[mischievously] And I had a marker."}),
    ("p07", "Then I pressed play.", 0.45, {"el_text": "[trying not to laugh] Then I pressed play."}),
    ("c02", "Superstaaar!", 0.1, {**CHLOE, "el_text": "[singing loudly, off-key] Superstaaar!", "el_role": "kid_girl"}),
    ("m01", "Chloe? What is on your face?", 0.2, {**MOM, "el_text": "[confused] Chloe? What is on your face?"}),
    ("p08", "Then I found the mute button.", 0.5, {"el_text": "[excited] Then I found the mute button."}),
    ("p09", "Best. Day. Ever.", 0.6, {"el_text": "[happy sigh] Best. Day. Ever."}),
    ("p10", "Until Chloe found the other remote.", 0.6, {"el_text": "[nervous] Until Chloe found... the other remote."}),
    ("c03", "Looking for this, little brother?", 0.3, {**CHLOE, "el_text": "[smugly] Looking for this, little brother?", "el_role": "kid_girl"}),
    ("p11", "Uh oh.", 0.35, {"el_text": "[nervous gulp] Uh oh."}),
]

WHITE_WORDS = set()
VOICE = "boy"
TAIL_SECONDS = 2.6
EXTRA_WORDS = {"POV": "P IY OW V IY", "superstaaar": "S UW P ER S T AA R", "Chloe": "K L OW IY"}
CAPTION_MERGE = {}
