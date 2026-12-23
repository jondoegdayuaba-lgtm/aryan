"""Print what to post for one In This Town part on one platform.

Usage: python3 in-this-town/post_payload.py <tiktok|youtube|instagram> <part>
Prints JSON with the video url and the caption (or the YouTube title, description and tags),
built from in-this-town/episodes.json. Prints {"none": true} if the part isn't made yet.
"""
import json
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
platform, part = sys.argv[1], int(sys.argv[2])
d = json.load(open(os.path.join(HERE, 'episodes.json')))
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
