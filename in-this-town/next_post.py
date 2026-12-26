"""Pick what to post next on one platform, rotating the three series, and print its payload.

Usage: python3 in-this-town/next_post.py <tiktok|youtube|instagram> < posted.json
posted.json: a JSON list of the captions / titles already on that account (and its successful posts from the action
history), NEWEST FIRST. Only items with a marker count:
  "(Part 12)" -> In This Town part 12;  "(Would You Rather #3)" -> wyr 3;  "(POV #2)" -> pov 2.
Rotation (the user, Dec 23: "make a equal amount of each"): after In This Town comes Would You Rather, then POV, then
In This Town again. If the series whose turn it is has nothing ready, the next one in that order goes instead.
A short with "priority_until" (a holiday video) goes first, whatever the turn, until that time (and, if it has
"priority_from", only from that time on).
Within a series, the lowest number not posted yet goes first (In This Town on Instagram counts from Part 13).
An In This Town part from 15 up waits until it has its ElevenLabs voice ("voice": "elevenlabs").
Back to the story (the user, Dec 24: "stop thr games and bring it back to the story and in this town"; the finished
games stay queued: "Keep them queued"). The mix (Dec 25-26): a story post (In This Town, else Town Legends) every other
post; in between, You Pick What Happens in our cartoon style, else the other series in their order, with an Explained
every other time.
Prints the payload JSON (as post_payload.py does), or {"none": true, ...} if nothing is ready.

One video for every platform (the user, Dec 24: "u need to post the same vid for all 3 platforms not a dif one for
each"): python3 in-this-town/next_post.py all < posted.json, where posted.json is an object with one newest-first list
per platform posted this slot, e.g. {"tiktok": [...], "instagram": [...]} (add "youtube": [...] in the YouTube slot),
and optionally "order": the newest-first list that drives the rotation (default: the Instagram list). It picks one item
that is on none of those platforms yet and prints {"id", "series", "turn_was", "payloads": {platform: payload}}.
"""
import json
import os
import re
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
platform = sys.argv[1]
raw = json.load(sys.stdin) if not sys.stdin.isatty() else []
if platform == 'all':
    targets = [q for q in ('tiktok', 'instagram', 'youtube') if q in raw]
    posted = raw.get('order') or raw.get('instagram') or raw.get('tiktok') or []
    elsewhere = [t for q in targets for t in raw[q]]    # an item on any of the platforms doesn't go again
else:
    targets, posted, elsewhere = [platform], raw, []
d = json.load(open(os.path.join(HERE, 'episodes.json')))

# Town Legends (storyteller mysteries) and Explained (3D 'why you should never...' explainers) joined on Dec 23
# Pick Your Racer (a pick-a-colour elimination race) joined on Dec 24
# Odd One Out (spot the different one), Zoom Quiz (guess the zoomed-in picture) and Pick a Present joined on Dec 24
ORDER = ['itt', 'race', 'spot', 'wyr', 'odd', 'legend', 'zoom', 'gift', 'gts', 'pov']   # the main rotation
# Explained (Zack D. Films-style science and facts) gets a bigger share: the user, Dec 24: "Make also about like Zakti
# films type, like science and facts and stuff". After every EXP_EVERY posts from the main rotation comes an Explained.
EXP_EVERY = 2
SERIES = ORDER + ['explained', 'pick']
PAT = {'itt': re.compile(r'part\s*0*(\d+)\)?', re.I),
       'wyr': re.compile(r'would you rather\s*#\s*(\d+)', re.I),
       'pov': re.compile(r'\bpov\s*#\s*(\d+)', re.I),
       'explained': re.compile(r'\bexplained\s*#\s*(\d+)', re.I),
       'legend': re.compile(r'town legends?\s*#\s*(\d+)', re.I),
       'race': re.compile(r'pick your racer\s*#\s*(\d+)', re.I),
       'odd': re.compile(r'odd one out\s*#\s*(\d+)', re.I),
       'zoom': re.compile(r'zoom quiz\s*#\s*(\d+)', re.I),
       'gift': re.compile(r'pick a present\s*#\s*(\d+)', re.I),
       'spot': re.compile(r'spot the difference\s*#\s*(\d+)', re.I),
       'gts': re.compile(r'guess the shadow\s*#\s*(\d+)', re.I),
       'pick': re.compile(r'you pick what happens\s*#\s*(\d+)', re.I)}


def series_of(text):
    for s in ('pick', 'gts', 'spot', 'gift', 'zoom', 'odd', 'race', 'wyr', 'pov', 'explained', 'legend', 'itt'):   # the new series first: their captions never say "Part"
        m = PAT[s].search(text or '')
        if m:
            return s, int(m.group(1))
    return None


have = {s: set() for s in SERIES}
last = None          # the newest post from the main rotation
since_exp = None     # main-rotation posts since the newest Explained
# a holiday video that jumped the queue doesn't take a turn: the rotation goes on from the post before it
JUMPED = {(e['series'], e['number']) for e in d.get('shorts', []) if e.get('priority_until')}
n_main = 0
newest = None        # the newest post that took a turn (any series)
last_other = None    # the newest post from the main rotation other than In This Town
n_other = 0          # such posts since the newest Explained
since_exp_o = None
for text in posted:
    hit = series_of(text)
    if hit:
        have[hit[0]].add(hit[1])
        if hit in JUMPED:
            continue
        if newest is None:
            newest = hit[0]
        if hit[0] == 'pick':   # You Pick What Happens, the other half of the mix: outside the old rotation's counts
            continue
        if hit[0] == 'explained':
            if since_exp_o is None:
                since_exp_o = n_other
        elif hit[0] != 'itt':
            n_other += 1
            if last_other is None:
                last_other = hit[0]
        if hit[0] == 'explained':
            if since_exp is None:
                since_exp = n_main
        else:
            n_main += 1
            if last is None:
                last = hit[0]
if since_exp is None:
    since_exp = n_main
for text in elsewhere:
    hit = series_of(text)
    if hit:
        have[hit[0]].add(hit[1])

ready = {s: [] for s in SERIES}
start = 13 if platform in ('instagram', 'all') else 1
for e in d['episodes']:
    if e['part'] >= start and e['part'] not in have['itt'] and (e['part'] < 15 or e.get('voice') == 'elevenlabs'):
        ready['itt'].append(e['part'])
for e in d.get('shorts', []):
    if e['series'] not in ready: continue          # a series outside the rotation (the daily glow-up) posts on its own schedule
    if e['series'] == 'pick' and e.get('style') != 'cartoon':
        continue                                   # You Pick: only the cartoon versions post (Dec 26)
    if e['number'] not in have[e['series']] and e.get('url'):
        ready[e['series']].append(e['number'])

nxt = ORDER[(ORDER.index(last) + 1) % len(ORDER)] if last else 'itt'
exp_turn = since_exp >= EXP_EVERY
# a holiday video ("priority_until": an ISO UTC time) jumps the rotation until then, so it goes out while it's timely
import datetime as _dt
_now = _dt.datetime.now(_dt.timezone.utc)
priority_item = None
for e in d.get('shorts', []):
    pu, pf = e.get('priority_until'), e.get('priority_from')
    if e['series'] not in ready: continue
    if pf and _now < _dt.datetime.fromisoformat(pf.replace('Z', '+00:00')): continue
    if pu and e.get('url') and e['number'] not in have[e['series']] and _now < _dt.datetime.fromisoformat(pu.replace('Z', '+00:00')):
        priority_item = (f"{e['series']}{e['number']}", e['series'], pu)
        break
def emit(arg, series, turn, extra=None):
    pl = {}
    for q in targets:
        pl[q] = json.loads(subprocess.run([sys.executable, os.path.join(HERE, 'post_payload.py'), q, arg],
                                          capture_output=True, text=True, check=True).stdout)
    if platform == 'all':
        out = {'id': arg, 'series': series, 'turn_was': turn, 'payloads': pl}
    else:
        out = pl[platform]; out['series'] = series; out['turn_was'] = turn
    out.update(extra or {})
    print(json.dumps(out, indent=1, ensure_ascii=False))
    sys.exit(0)


if priority_item:
    emit(priority_item[0], priority_item[1], nxt, {'priority': priority_item[2]})

# Half and half (the user, Dec 25: "do a mix half in this town and story vids and half thr other and post them
# friquently"; Dec 26: "stop the realisic and make it like before", then "Make cartoon version" and "Add to the mix"):
# the story half is In This Town (then Town Legends); the other half is You Pick What Happens in our cartoon style
# (realistic episodes are never picked, see ready above), with the old rotation (Explained first) when no cartoon
# You Pick episode is ready.
STORY = ('itt', 'legend')
if newest not in STORY:
    for s in STORY:
        if ready[s]:
            emit(str(min(ready[s])) if s == 'itt' else f'{s}{min(ready[s])}', s, 'story')
elif ready['pick']:
    emit(f"pick{min(ready['pick'])}", 'pick', 'other')
OTHERS = [x for x in ORDER if x != 'itt']
if since_exp_o is None:
    since_exp_o = n_other
nxt = OTHERS[(OTHERS.index(last_other) + 1) % len(OTHERS)] if last_other else OTHERS[0]
exp_turn = since_exp_o >= 1
turns = [OTHERS[(OTHERS.index(nxt) + k) % len(OTHERS)] for k in range(len(OTHERS))]
turns = (['explained'] + turns) if exp_turn else (turns + ['explained'])
turns += ['itt']
for s in turns:
    if ready[s]:
        n = min(ready[s])
        emit(str(n) if s == 'itt' else f'{s}{n}', s, 'explained' if exp_turn else nxt)
held = [e['part'] for e in d['episodes'] if e['part'] >= 15 and e['part'] not in have['itt'] and e.get('voice') != 'elevenlabs']
print(json.dumps({'none': True, 'waiting_for_new_voice': held[:5]}))
