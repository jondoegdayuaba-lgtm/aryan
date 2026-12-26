# You Pick What Happens (realistic 3D, the top comment decides)

> **Realistic stopped, cartoon in the mix (Dec 26, 2026).** The user said "stop the realisic and make it like before", then "Make cartoon version" and "Add to the mix". No new realistic (Higgsfield) videos are made, and the realistic Eps 2-4 are never posted (Ep 1 stays up). You Pick What Happens is now made in our bright blocky cartoon style (pipeline/render/ep/pick2 onward, ElevenLabs boy narrator) and takes every other post, alternating with In This Town. Only episodes with "style": "cartoon" in episodes.json post.

- Hero: Kai, 12, explorer (reference: kai_reference.jpg; Higgsfield image job b0b8c36e-b3d7-4b62-b61d-e1263822befb,
  pass it as an image reference to every Seedance clip so he stays the same).
- Video: Higgsfield Seedance 2.6 (model auto), 9:16, 720p, about 7 credits a second. Stills: 1.5 credits each.
- Look: natural and not glossy (ordinary daylight, real textures); stills as real documentary photos where no Kai is in shot.
- Narration: tools/tts_ep.py, the approved ElevenLabs narrator role from pipeline/el_voices.json.
- Edit: tools/ypwh.py epN/spec.json (segments, captions, A/B cards, sound). Output under 100 MB.
- Post with the AI label on TikTok and Instagram.

Episodes
- Ep 1 "Kai steps into quicksand": A) yank your legs out fast, B) lean back and wiggle slowly (B is right: slow
  movement lets water back in and loosens the sand; you float, since quicksand is denser than you).
- Ep 2 "A bee lands on Kai's arm": A) swat it away fast, B) freeze, stay calm and let it fly off (B is right: a honeybee
  only stings when she feels attacked; her barbed stinger stays in the skin and she dies, and the sting releases a
  banana-like alarm smell that calls other bees). Clip: Higgsfield job 38556ef1-323b-471d-85e0-287719f2b187.
- Ep 3 "A jellyfish stings Kai": A) splash it with fresh water from his bottle, B) rinse it with sea water (B is right:
  fresh water makes the unfired stinging cells left on the skin fire; rinse with sea water and lift off any tentacle bits
  with a card or tweezers). Clip: Higgsfield job a5ecc244-2388-4015-a890-587ca3ed7b24.
- Ep 4 "Kai gets lost in the woods": A) keep walking until he finds the trail, B) stay put and hug a tree (B is right:
  without the sun people walk in circles (a real forest experiment), searchers look where you were last seen, and three
  whistle blasts carry further than a shout). Clip: Higgsfield job ee9246f2-3690-4fde-b8af-83bf9101d29f. The circling
  track (track.mp4) is drawn over the aerial still by a small PIL script, not by AI.
