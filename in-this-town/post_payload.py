"""Print what to post for one In This Town part on one platform.

Usage: python3 in-this-town/post_payload.py <tiktok|youtube|instagram> <part | wyrN | povN | explainedN | legendN | raceN | oddN | zoomN | giftN | spotN | gtsN>
Prints JSON with the video url and the caption (or the YouTube title, description and tags),
built from in-this-town/episodes.json. Prints {"none": true} if the part isn't made yet.
"""
import json
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
platform, arg = sys.argv[1], sys.argv[2]
d = json.load(open(os.path.join(HERE, 'episodes.json')))

# the other two series ("wyr3" = Would You Rather #3, "pov2" = POV #2) live in d['shorts']
m = re.fullmatch(r'(wyr|pov|explained|legend|race|glowup|odd|zoom|gift|spot|gts|pick)(\d+)', arg)
if m:
    hit = [e for e in d.get('shorts', []) if e['series'] == m.group(1) and e['number'] == int(m.group(2))]
    if not hit:
        print(json.dumps({'none': True}))
        sys.exit(0)
    e = hit[0]
    text = e['description']
    if platform == 'youtube':
        out = {'video_url': e['url'], 'title': e['yt_title'][:100], 'description': text + '\n\n' + e['yt_tags'],
               'tags': e['tags'], 'category_id': '1', 'made_for_kids': False, 'privacy_status': 'public'}
    elif platform in ('tiktok', 'instagram'):
        tags = e['tiktok_tags'] if platform == 'tiktok' else e['ig_tags']
        out = {'video_url': e['url'], 'caption': e['headline'] + '\n\n' + text + '\n\n' + tags}
    else:
        sys.exit('platform must be tiktok, youtube or instagram')
    out['id'] = arg
    out['title_of_part'] = e['title']
    if e.get('ai_generated') and platform in ('tiktok', 'instagram'):
        out['is_ai_generated'] = True   # realistic AI video: TikTok and Instagram want the AI label
    print(json.dumps(out, indent=1, ensure_ascii=False))
    sys.exit(0)

part = int(arg)
eps = {e['part']: e for e in d['episodes']}
if part not in eps:
    print(json.dumps({'none': True, 'last_part_made': max(eps)}))
    sys.exit(0)
e = eps[part]

# the story text without hashtags, and the episode's own hashtags
text = re.sub(r'\s*(#\w+\s*)+$', '', e['description']).strip()
tags = (e.get('hashtags') or d['hashtags']).split()
headline = re.sub(r'\s*(#\w+\s*)+$', '', e['yt_title']).strip()   # "In This Town: ... (Part N)"


def tagline(drop=(), add=()):
    out = [t for t in tags if t not in drop]
    for t in add:
        if t not in out:
            out.append(t)
    return ' '.join(out)


if platform == 'youtube':
    out = {'video_url': e['url'], 'title': e['yt_title'][:100],
           'description': text + '\n\n' + tagline(),
           'tags': ['in this town', 'roblox', 'story', 'animation', 'shorts'],
           'category_id': '1', 'made_for_kids': False, 'privacy_status': 'public'}
elif platform == 'tiktok':
    out = {'video_url': e['url'],
           'caption': headline + '\n\n' + text + '\n\n' + tagline(drop=('#shorts',), add=('#fyp', '#viral'))}
elif platform == 'instagram':
    out = {'video_url': e['url'],
           'caption': headline + '\n\n' + text + '\n\n' + tagline(drop=('#shorts',), add=('#reels', '#viral'))}
else:
    sys.exit('platform must be tiktok, youtube or instagram')
out['part'] = part
out['title_of_part'] = e['title']
print(json.dumps(out, indent=1, ensure_ascii=False))
