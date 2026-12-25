# In This Town: The Movie (long-form, YouTube)

**Format.** Landscape 1920x1080, 30 fps, about 10 minutes. The Shorts' shots render well in landscape: the vertical
field of view is kept, so the frame is the Short plus more of the set on both sides. In landscape the captions sit low
(main.js: `W > H` puts CAP.y at 0.86, 80% size; labels near the top).

**Story.** "My grandma knows everything." Four whole chapters, in story order, joined by new scenes, then a new final chapter.

| Segment | What | Source |
|---|---|---|
| S0 | Cold open, a trailer: a dog with one word, a grandpa nobody could find, a tortoise who waited eighty years, a grandma who has never been surprised... "Until now." Title card, CHAPTER 1 card | ep/movie |
| ch1 | Part 15 "One Word" (Pickles, the cake, the chocolate slippers) | ep/oneword |
| S1 | "Some secrets, sweetie, you have to wait for." Hide and seek day. CHAPTER 2 card | ep/movie |
| ch2 | Part 19 "The Hide-and-Seek Champion" | ep/hide |
| S2 | The mayor: "Next year, we find that man!" (he practised on his cat; the cat won). CHAPTER 3 card | ep/movie |
| ch3 | Part 43 "Grandma Is the Seeker" | ep/seek43 |
| S3 | "What else does Grandma know?" Sir Shelly's 80th is coming. CHAPTER 4 card | ep/movie |
| ch4 | Part 44 "Sir Shelly's One Word" | ep/shelly44 |
| S4 | CHAPTER 5 "The Surprise" (new): Grandma turns 80; the town can't surprise her (blue balloons, "Extra cherries, please", she waters Mr. Ortiz, "Hello, Sniffles"); she hides for the first time and Grandpa seeks while the town sets up the party; he finds her under the willow: "How long have you known?" "Since the very first year, dear." Surprised for the first time. The slippers: she and Pickles took last summer's cake to Sunny Hill. The next morning the birthday cake is gone: crumbs to Sunny Hill. Wink. THE END | ep/movie |

**Build.** ep/movie holds the new scenes in ONE timeline (script.py marks each segment's first line with `seg`; `hold`
gives the cards their silence). The chapters are rendered again from their own folders with `--size 1920x1080` and their
own mix.wav (no hook). The assembly cuts the movie timeline at the segment starts and puts the chapters between.
