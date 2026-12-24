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
Prints the payload JSON (as post_payload.py does), or {"none": true, ...} if nothing is ready.
"""
import json
import os
import re
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
platform = sys.argv[1]
posted = json.load(sys.stdin) if not sys.stdin.isatty() else []
d = json.load(open(os.path.join(HERE, 'episodes.json')))

# Town Legends (storyteller mysteries) and Explained (3D 'why you should never...' explainers) joined on Dec 23
# Pick Your Racer (a pick-a-colour elimination race) joined on Dec 24
ORDER = ['itt', 'race', 'wyr', 'legend', 'pov']   # the main rotation
# Explained (Zack D. Films-style science and facts) gets a bigger share: the user, Dec 24: "Make also about like Zakti
# films type, like science and facts and stuff". After every EXP_EVERY posts from the main rotation comes an Explained.
EXP_EVERY = 2
SERIES = ORDER + ['explained']
PAT = {'itt': re.compile(r'part\s*0*(\d+)\)?', re.I),
       'wyr': re.compile(r'would you rather\s*#\s*(\d+)', re.I),
       'pov': re.compile(r'\bpov\s*#\s*(\d+)', re.I),
       'explained': re.compile(r'\bexplained\s*#\s*(\d+)', re.I),
       'legend': re.compile(r'town legends?\s*#\s*(\d+)', re.I),
       'race': re.compile(r'pick your racer\s*#\s*(\d+)', re.I)}


def series_of(text):
    for s in ('race', 'wyr', 'pov', 'explained', 'legend', 'itt'):   # the new series first: their captions never say "Part"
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
for text in posted:
    hit = series_of(text)
    if hit:
        have[hit[0]].add(hit[1])
        if hit in JUMPED:
            continue
        if hit[0] == 'explained':
            if since_exp is None:
                since_exp = n_main
        else:
            n_main += 1
            if last is None:
                last = hit[0]
if since_exp is None:
    since_exp = n_main

ready = {s: [] for s in SERIES}
start = 13 if platform == 'instagram' else 1
for e in d['episodes']:
    if e['part'] >= start and e['part'] not in have['itt'] and (e['part'] < 15 or e.get('voice') == 'elevenlabs'):
        ready['itt'].append(e['part'])
for e in d.get('shorts', []):
    if e['number'] not in have[e['series']] and e.get('url'):
        ready[e['series']].append(e['number'])

nxt = ORDER[(ORDER.index(last) + 1) % len(ORDER)] if last else 'itt'
exp_turn = since_exp >= EXP_EVERY
# a holiday video ("priority_until": an ISO UTC time) jumps the rotation until then, so it goes out while it's timely
import datetime as _dt
_now = _dt.datetime.now(_dt.timezone.utc)
for e in d.get('shorts', []):
    pu, pf = e.get('priority_until'), e.get('priority_from')
    if pf and _now < _dt.datetime.fromisoformat(pf.replace('Z', '+00:00')): continue
    if pu and e.get('url') and e['number'] not in have[e['series']] and _now < _dt.datetime.fromisoformat(pu.replace('Z', '+00:00')):
        out = subprocess.run([sys.executable, os.path.join(HERE, 'post_payload.py'), platform, f"{e['series']}{e['number']}"],
                             capture_output=True, text=True, check=True).stdout
        p = json.loads(out); p['series'] = e['series']; p['turn_was'] = nxt; p['priority'] = pu
        print(json.dumps(p, indent=1, ensure_ascii=False))
        sys.exit(0)
turns = [ORDER[(ORDER.index(nxt) + k) % len(ORDER)] for k in range(len(ORDER))]
turns = (['explained'] + turns) if exp_turn else (turns + ['explained'])
for s in turns:
    if ready[s]:
        n = min(ready[s])
        arg = str(n) if s == 'itt' else f'{s}{n}'
        out = subprocess.run([sys.executable, os.path.join(HERE, 'post_payload.py'), platform, arg],
                             capture_output=True, text=True, check=True).stdout
        p = json.loads(out)
        p['series'] = s
        p['turn_was'] = 'explained' if exp_turn else nxt
        print(json.dumps(p, indent=1, ensure_ascii=False))
        sys.exit(0)
held = [e['part'] for e in d['episodes'] if e['part'] >= 15 and e['part'] not in have['itt'] and e.get('voice') != 'elevenlabs']
print(json.dumps({'none': True, 'waiting_for_new_voice': held[:5]}))
