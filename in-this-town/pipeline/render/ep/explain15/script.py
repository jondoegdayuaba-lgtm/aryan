# Narration script for "Explained #15: Why does your voice sound weird in recordings?".
# Our own original in the short 3D explainer format. One narrator; Max and his big sister Lily (the family from #4 to #14)
# speak in their own voices. The phone playback of Max's line is his own recorded line, played back thinner and a little
# higher (made in the mix), the way a recording sounds to the person who spoke.
# The science: when you talk, you hear your voice two ways. By air conduction: sound waves leave your mouth and travel
# through the air into your ears. By bone conduction: the vibrations of your voice also travel through the bones of your
# skull straight to your inner ear (the cochlea). The skull passes the low, deep frequencies best, so the voice you hear in
# your own head sounds deeper and fuller than it really is. A microphone only picks up the sound in the air, so a recording
# is (close to) how your voice sounds to everyone else.
# Each entry: (id, text, pause_before_seconds, options)

N = {"el_role": "explainer"}
LILY = {"voice": "af_bella", "speed": 1.05, "el_role": "kid_girl", "gain": 1.3}
MAX = {"voice": "am_fenrir", "el_role": "kid_boy", "gain": 1.25}

LINES = [
    ("n01", "The voice you hear when you talk is not the voice everyone else hears.", 0.1,
     {**N, "el_text": "[intrigued] The voice you hear when you talk... is NOT the voice everyone else hears."}),
    ("n02", "Max was making his very first video.", 0.35, {**N, "el_text": "Max was making his very first video."}),
    ("m1", "What's up everybody, it's Max!", 0.2, {**MAX, "el_text": "[confident, cool] What's up everybody... it's MAX!"}),
    ("n03", "Then he played it back.", 0.4, {**N, "el_text": "Then he played it back."}),
    ("m2", "That's not what I sound like!", 2.9, {**MAX, "el_text": "[horrified] That's NOT what I sound like!"}),
    ("l1", "Yes it is.", 0.35, {**LILY, "el_text": "[deadpan] Yes it is."}),
    ("n04", "Here's why. When you talk, your voice reaches your ears two ways.", 0.4,
     {**N, "el_text": "[curious] Here's why. When you talk, your voice reaches your ears... two ways."}),
    ("n05", "One way is through the air: out of your mouth, and into your ears.", 0.3,
     {**N, "el_text": "One way is through the air... out of your mouth, and into your ears."}),
    ("n06", "The other way is through your head. Your voice shakes the bones in your skull, all the way to your inner ear.", 0.3,
     {**N, "el_text": "The other way is through your HEAD. Your voice shakes the bones in your skull... all the way to your inner ear."}),
    ("n07", "And those bones add the deep, low sounds. So to you, your voice sounds deeper.", 0.3,
     {**N, "el_text": "And those bones add the deep, low sounds. [impressed] So to you... your voice sounds deeper."}),
    ("n08", "But a microphone only catches the sound in the air.", 0.35,
     {**N, "el_text": "But a microphone only catches the sound in the air."}),
    ("n09", "So the recording is the voice everyone else hears. Every single day.", 0.3,
     {**N, "el_text": "So the recording... is the voice everyone else hears. [dry] Every. Single. Day."}),
    ("m3", "So I've always sounded like this?", 0.4, {**MAX, "el_text": "[devastated] So I've ALWAYS sounded like this?"}),
    ("l2", "Yep.", 0.3, {**LILY, "el_text": "[cheerful] Yep!"}),
    ("n10", "So Max tried a deeper voice.", 0.4, {**N, "el_text": "[dry] So Max tried a deeper voice."}),
    ("m4", "Hello. I am Max.", 0.4, {**MAX, "el_text": "[in a ridiculous fake deep voice, slow] Hello. I... am... Max."}),
    ("l3", "Ha! Do it again!", 0.5, {**LILY, "el_text": "[laughing] Ha ha! Do it again!"}),
]

WHITE_WORDS = set()
VOICE = "boy"
TAIL_SECONDS = 2.4
EXTRA_WORDS = {}
CAPTION_MERGE = {}
