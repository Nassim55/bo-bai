# Bộ Bài — design log

## 2026-12-10 · A separate app, copied from Il Mazzo

**Decision.** Nassim chose to make the English course a separate app rather than a second language inside Il Mazzo, because the Vietnamese → English version would never ship with Il Mazzo. Its name is Bộ Bài ("the deck"). The repo is `bo-bai` and it is served at `/bo-bai/`. It is British English only.

**How it was built.** It is a copy of Il Mazzo at commit `e9c5441`. The Italian content was replaced by English content, written in `content/*.json` and built into `data.js` by `tools/build-data.js`:
- Nouns, verbs, adjectives and small words map Il Mazzo's words to their English equivalents, so they keep its topics and frequency order. Duplicates were merged (e.g. *bene*, *beh* and *ebbene* all → well).
- The grammar sections are new English drills. They don't port Il Mazzo's Italian ones:
  - Articles (in Al contrario's slot)
  - Possessives
  - Pronouns
  - Prepositions
  - Say it with be (in Si dice così's slot)

**Shared origin.** Bộ Bài lives on the same origin as Il Mazzo, so it shares localStorage, Cache Storage and the sync server. Every key is prefixed `bo-bai:`, both on the device and on the server. Its service worker only touches `bo-bai-` caches.

**Answers.**
- Nouns accept an optional a/an/the, but the wrong one is marked: *a apple*, or *an information* (uncountable nouns carry `count: 'u'`).
- Verbs take he/she/it for the third person.
- Contractions are written out before comparing.
- Vietnamese answers count without their tone marks.

**Ported and changed.**

| Section | What it is now | How it works |
|---|---|---|
| Participi | Past simple: *tôi đã nói* → *I spoke* | Phrase cards built from each verb's `past`/`pp`, grouped as regular -ed, never changes, past = participle, three forms. Verbs with one Vietnamese meaning (start, begin) are one card, and either past counts. |
| Grammar sections | Phrase decks with a map | Each topic's rule (in Vietnamese) shows on its panel, and on the back of cards that have no note of their own. |
| Numbers | British style | *one hundred and five*, *two thousand and twenty-six*; versions without *and* are also accepted. |

**Left out for now.**

| Feature | Why |
|---|---|
| Racconti (stories) | No English stories yet. |
| Il percorso (the path) | Its lessons are Italian verb groups. Hidden with CSS. |
| Le regole (the charts) | Italian grammar tables. `chartKey()` returns null. |

**UI language.** The general UI text is in English. Labels are English, with Vietnamese glosses (`GLOSS`). A fully Vietnamese UI would be a later step.

**Dead code.** Il Mazzo's Italian engines (sentences, stories, the syllabifier, the Italian section data in `app.js`) are still in the file, unused. Removing them is a cleanup for later.

## 2026-12-10 · Where each word comes from

**Decision.** Nassim asked for the word etymologies, the way Il Mazzo shows them. The same origin line now sits on the back of every noun, verb, adjective and small-word card. It shows one or two seals (where the word began, and the language that brought it into English), a label, and the word it began as.

**Data.** The origins live in `content/origins-*.json`, one object per word: `{ kind, key, marks, label, word, vi }`. `tools/build-data.js` writes them into `ORIGINS_TEXT` in Il Mazzo's line format. `validateOrigins` checks every line at start-up.

**Marks.**
- Native words use `english` with the label *Old English*. Compounds use `english` with *Made in English* and their parts (`rail + way`).
- Norse and Dutch words use `germanic`, with the label naming which.
- New: `italian`, a tricolour shield, for English's Italian loans (piano, balcony).

**The two roads.** Il Mazzo's two roads read **English** (the word itself, with its route) and **Vietnamese**. The Vietnamese road lists Vietnamese words from the same source, mostly French loans (cà phê, xà phòng) and Chinese ones (trà). It only appears when the link is certain; most words have none.

**How they were written.** Five agents wrote them from the standard etymologies (OED, Etymonline), with *perhaps* or *Nobody knows* where the origin is disputed, and never folk etymology. A native speaker should still check the Vietnamese relatives.

## 2026-12-10 · Every origin reviewed, and a note on every word

**Decision.** Nassim asked for every origin to be checked and every note to be right and good. He chose (on a question with two previews) the seals Il Mazzo actually uses: **where the word began, then the language it came into English through**, with the steps between in the label. For example, *chair* reads Greek → French, *Greek · via Latin and French*, *kathedra*. He also chose **a note on every word**, not only on the ~300 that had one.

**Origins.** The rules, which `validateOrigins` checks at start-up:
- Latin may be the second seal (*school*, Greek via Latin). This differs from Il Mazzo, where nothing reaches Italian *via* Latin.
- English is never a route. `english`, `unknown`, `sound`, `named` and `roundtrip` stand alone.
- A word built in English follows the word it was built on (*happiness* → Old Norse *happ*).
- A word coined from foreign parts takes the first part's language (*television*, Greek).
- The origins now live in one file per kind: `content/origins-{nouns,verbs,adjs,small}.json`.

**Notes.** Every noun, verb, adjective and small word has a note, in Vietnamese, in Il Mazzo's plain style:
- One to three short sentences, with English cited in `<b>`.
- No quote marks, no colons, no `<br>`: the sentences run on, the tip too (Dec 2026, as Il Mazzo). Only the adjectives' forms line (*big → bigger → biggest*), which the build adds, keeps a line of its own.
- They give the trap that matters: countability, an irregular plural, a confusable pair, the preposition, a silent letter, British versus American, or an everyday phrase.
- They never repeat the origin line, the example or the adjective's forms.
- An irregular plural is now written in the note itself, rather than added by the build as *Số nhiều: …*.
- `tests/bobai.test.js` checks that every word has a note and that the style holds.

- **A phrase follows its main word**, as Il Mazzo's *di solito* follows *solitus*: *of course* is Latin *cursus* via French; *look for* is Old English *lōcian*. Phrases of native function words only (*at last*, *so far*) are *Made in English*.
- **The root comes first**, as Il Mazzo's *facciata* → Latin *faciēs*: *million*, *façade* and *panettone* start at Latin, *bank* and *balcony* at Germanic. Where the root is uncertain (*pizza*, *rabbit*, *noise*), the first clear stage stands.

**How.** Nine agents reviewed the words in batches of about 240, against a checker (style, plurals, no origin words in notes). They marked what they were unsure of, and I settled each. Five fresh agents then read the finished lines cold, looking only for errors, and found 20, all fixed. For example: *coffee*'s route is disputed (Dutch or Italian), *badly* and *well* after *feel* and *look*, *teach yourself* for tự học, and *the* with *century*.

## 2026-12-10 · The route's word, under its own seal

**Decision.** Nassim chose design 2 on the canvas *Il Mazzo and Bộ Bài — a caption under each seal* (L3Q2UvEqDXXRaR8PXLMNDq) and had it passed here from Il Mazzo (its commit f44e6fb). A short band (two seals, no Vietnamese relatives) can now name the word the route's language had. Each word sits under its own seal, and the label sits under both. For example, *decade* shows *dekas* under the Greek seal and *décade* under the French seal. Without a route word, the band is as before.

**Data.** The route word is a `route` field in `content/origins-*.json`. The build writes it as the line's 7th field, `routeWord`. `validateOrigins` flags one on a line without exactly two seals and no relatives.

**Which form.** The form English took, as the dictionaries cite it:
- Old French or Anglo-French for Middle English loans: *verai*, *chaiere*, *cité*.
- Modern French for modern loans: *décade*.
- Latin for Greek via Latin: *schola*.
- A word built in English takes its base's form: *finally* → *final*.

A wrong word is worse than none. Of the 877 two-seal lines, about 630 have a route word. The rest stay empty where the sources disagree, the form is only reconstructed, or the route is uncertain. Four agents wrote the route words and two more checked them independently. No note named its route word, so no note needed changing. Along the way, a dozen origins were corrected (*line*, *pine*, *title*, *offer* are Latin borrowed into Old English; *connection*, *attention* and *secret* come straight from Latin; *shop* and *shopping* are alike).

## 2026-12-11 · The round as dots

**Decision.** Passed here from Il Mazzo at Nassim's ask (its commits 62a3542, 9e76f83 and 4a85af5; canvas *Il Mazzo — the progress line as dots*, 83vvM3zSj5ar9ppWEi5fZs). The gold progress line is a dot a card: olive right, red missed (the map squares' colours), gold a free look, a ring for the card you're on. A done dot opens that card's back again, read-only, until the dot again, your card's ring, Esc, typing or the next card. On a phone every dot is drawn, bigger, in a row you swipe. A round past the edge gets a thin rail under the dots with the whole round in the dots' colours; click or drag along it to move there, and a computer adds arrows. No box on the rail and no Torna button: Nassim dropped both in Il Mazzo. Il Mazzo's `docs/decisions.md` (*The round as dots*) has the details. Tests: `tests/round-dots.test.js`.

## 2026-12-11 · The journey on one road, and every origin audited

**Decision.** Passed here from Il Mazzo at Nassim's ask (its commits 5e2bf49 and 79f0d5f; canvas *Il Mazzo — the route's word on the fork*, U4L1BL3AJcQguak3UKkmFd, design G1). The origin is one road of seals the same size: source → route → ENGLISH, each stop with its word under it. The Vietnamese relatives sit under a dashed rule, as chips. Each chip wears the seal of its way in. The Il Mazzo entry *The journey on one road* has the details.

**Seals.**
- Italian words (*pasta*, *cannolo*) wear Il Mazzo's tricolour banner.
- Dutch has its own windmill seal (`dutch`): *boss*, *snack*, *luck*, *lucky*, *sprinkler*, *lack*. *Brick*, *screen* and *rabbit* take Dutch via French, and *tea* and *coffee* take it as the route.
- A named line (*marathon*, *coach*) reads *Named after*, with the name as its word.

**The audit, as Il Mazzo's.** Ten agents checked all 2,253 lines against Wiktionary, with Etymonline and Merriam-Webster where they could reach them. Three fresh agents then read the 441 changed lines cold and found 23 errors. 17 are fixed. The other six were derivatives or Vietnamese compounds that are true relatives.
- **Every line has a word** except *Nobody knows* and sounds. Every two-seal line (951) has its route word. Tests check both.
- **Latin is plain**, with no macrons (*mille*, not *mīlle*). No reconstructed form carries an asterisk.
- **About 100 facts corrected.** For example:
  - *change* is Gaulish *cambion* via Latin and Old French.
  - *plate*, *bracelet* and *tournament* start at Greek.
  - *promise*, *because* and *around* came through Old French.
  - *stop* is probably Greek *styppē* via Latin *stuppare*.
  - *aubergine* starts at Sanskrit.
  - *pride*, *trust*, *knife* and *breeze* are now hedged where the sources disagree.
  - The noun and the verb *stop* match, and so do *shop* and *shopping*.
- **Vietnamese relatives.** Only true descendants of the source word count (*cà phê*, *xi nhan*, *mít tinh*, *tua*, *séc*, *rau bina*), each one checked on Wiktionary.
  - Dropped, because they are only cousins or because they share only part of a compound: *bia*, *phô-tô*, *mô tô*, *gôn* (for *goalkeeper*), *tắc xi* (for *tax*), and *nhà băng* (for *banknote*).
  - Dropped, because no dictionary lists them: *sô pha*, *pi-gia-ma*, *ray*, *tuy-nen*, *ô-pê-ra*.
  - Dropped, because they only repeat the English word: *game*, *ship*, *video*, *tulip*.
- **Phrases** keep the rule above. *At least*, *that is* and *so that* stay *Made in English*.

## 2026-12-11 · No gloss slip on the round's working parts

As Il Mazzo (b2ad088, 540ca08; Nassim: the pointer rests on the card's hint, Check or Skip after a click, and the slip came up). The card's hint (every wording in that spot: *+ a / an / the*, *+ adjective*, *→ in Vietnamese*…; no `glossMark(hintEl)`), the check button (*Check* / *Next* / *Write it again*: `#submit` and the stories' `#rcw-go`) and *Skip* (`#skip-btn`, `#skip-top`) carry no `data-gloss`, and their `GLOSS` entries went with them. Their titles stay. `tests/bobai.test.js` checks they stay unmarked and that every mark in a round has its entry.

## For the native speaker to check

The translators flagged these as uncertain:

**Nouns**
- datum → data
- expressway → dual carriageway
- high school → secondary school
- uphill → climb
- municipality → council
- *rate* (lãi suất)
- large street bin
- *thợ đồng sơn ô tô*
- *sự tiếp quản*
- the floor-construction terms

**Verbs**
- mancare → lack (*thiếu*)
- *học* (study) vs *học được* (learn)
- *đề nghị* (offer)
- be sorry (*lấy làm tiếc*)
- *gây hứng thú* (interest)

**Adjectives**
- giusto → fair
- preciso → punctual
- solare → sunny (the cheerful sense)
- the ordinals (*thứ ba* also means Tuesday)

**Small words**
- in case (*phòng khi*)
- such
- apparently (*nghe nói*)
- if anything (*nếu có thì*)
- last night
- well then
- I'm not sure
- unlikely
- just

**Prompts reworded so none repeats**
- kind (*loại (thứ, kiểu)*)
- region (*vùng (miền)*)
- zone (*vùng (khu, đới)*)
- rock (*đá (tảng đá, vách đá)*)
- boulder (*tảng đá lớn*)
- entry (*sự vào (lối vào)*)

**Scenes (Dec 12): the 32 new nouns' prompts, and the labels**
- len chân tường (skirting board), gạch men (ốp lát) (tile), máy hút mùi (cooker hood), cối và chày (để giã) (pestle and mortar), cái muôi (múc canh) (ladle), cây đánh trứng (whisk), cái nạo (bào) (grater), núm vặn (knob), giá úp bát (dish rack), cái bình (rót nước) (jug), nút chai (bằng bần) (cork), thùng gỗ (đựng hàng) (crate), tủ bếp (tủ chạn) (cupboard), cái rổ (để ráo nước) (colander), đồng hồ (treo tường) (clock)
- the pepper in the picture is shown as *hạt tiêu* (peppercorns), not the card's prompt
- the glosses *các cảnh* (Scenes), *ngay lần đầu* (first time), *cần ôn lại* (to review), *làm lại từ đầu* (Start again)

**Not yet working: Vietnamese voice in Hands-free.** It asks Il Mazzo's Worker for a `vi` voice, and the Worker has only `it` and `en`. The device's own Vietnamese voice is used meanwhile.

## 2026-12-11 · The chips name their way in

**Decision.** Passed here from Il Mazzo at Nassim's ask (its commit 9d981c0; canvas *Il Mazzo — naming the language on the English chips*, 16oPg5ZxP4qHhFfBybED8t, design B3). The seal alone was too small to tell which language it stood for. Each Vietnamese chip now shows its seal, then a small VIA stacked over the language's name in mono capitals, the two lines no taller than the seal (`originWayHTML`). Nassim: "just say via for all of them", so a relative straight from the source would say *via Latin* too. Every Vietnamese relative here has a route today (French, Chinese, English), so every chip reads *via French*, *via Chinese* or *via English*.
- The words are English inside a Vietnamese chip, so `.origin-way` carries `lang="en-GB"`. A chip reads as one phrase: *ma-ra-tông via French*.
- The seals lost their tooltips and hidden read-outs, since the words are in sight.
- On a phone VIETNAMESE sits over the chips, so two fit a line.
- `validateOrigins` now warns when a relative comes straight from a source that is no language (*Nobody knows*, a sound, a round trip), or from a *Named after* line with no name.

## 2026-12-11 · ↻ Review lights its fading words

**Decision.** Passed here from Il Mazzo at Nassim's ask (its commit 0b6cc96; canvas *Il Mazzo — Ripassa lights its fading words*, Cpq6m5TkjGrvwu8VWReuGG, design A). Pointing at a map row's ↻ Review card rings each fading square of that row in the card's gold, the squares' fade left as it is, so you see which words the round holds and how far each has gone. Tabbing onto the card does the same; on a touch screen there is no hover, so a tap only starts the round. CSS only (`.map-line:has(.map-ripassa:hover) .map-cell.fading` inside `(hover: hover)`, and the same with `:focus-visible`). Dropped on the canvas: the squares filled gold, the rest of the row dimmed, the squares back to green. Tests: `tests/map-ripassa.test.js`.

## 2026-12-12 · My hand

**Decision.** Passed here from Il Mazzo at Nassim's ask (*La tua mano* should be *la mia mano*). The hand's label is in the learner's own voice, as *My English* already was: **My hand**, not *Your hand*.
- Everywhere the label shows: the heading (`.hand-title`), the hand bar on a phone, a mixed round's title and the tab's, the aria-labels.
- The gloss key is `my hand` → *bài trên tay tôi* (the old *bài trên tay* with *tôi*, as *tiếng Anh của tôi*). For the Vietnamese reviewer: is *bài trên tay tôi* natural here, or would *bài của tôi* read better?
- English prose still speaks to the learner (*Add whole topics … to your hand*).

## 2026-12-12 · A line on each total, and By kind to one scale

**Decision.** Passed here from Il Mazzo at Nassim's ask (its commits 4c9933a and afdd877). Understood and You can say each carry a line like This week's, and the panel's By kind bars are drawn to one scale.
- The line is each total over the twelve weeks of the panel's chart (`italianoSeries`' `u` and `s`), in olive like This week's (Nassim: the same colour for all three). This week keeps its eight weeks of `u`.
- It is `flex: 0 1 64px` with a 32px floor, and drops out by container query when that won't fit: ≤130px for up to three figures, ≤150px for `.it-long` (1,000 or more). Phones keep it at 44×17, as This week's.
- By kind (`itKindRows`): each bar's track is as long as its kind is big (its total over the largest total), filled by the words known, so lengths compare across rows. Before, each was a share of its own kind, so a big kind drew shorter than a small one. The milestones and grammar patterns stay shares, as there the share is the point.
- Tests: `italiano` (new here; the engine's counts are tested in Il Mazzo).

## 2026-12-12 · My English on a phone, two rows

**Decision.** Passed here from Il Mazzo (its commit 31fbee0). Nassim chose A of the canvas *Il Mazzo and Bộ Bài — the figures on a phone* (SA8Wo6hZwQM6vbRLNJLzS3). On a phone the strip was one row you swiped, with two of the five figures in sight and nothing saying three more waited off the edge. It also sat flush on the card's foot.
- At 600px and under, the strip is a 6-column grid. Understood and You can say span 3 each, with their lines. Everyday, This week and Grammar span 2, numbers only, under short captions (`.it-cap-more` holds the rest and is hidden there).
- The band gets 14px under the strip, so it is about 214px tall at 390px (was 143).
- The totals' line drops out at ≤116px (≤132px for four figures): it shows at 390px for any total, at 360px for up to three figures, at 320px not at all.
- The desktop container queries now sit inside `@media (min-width: 601px)`. The path door stays hidden (`#path-door` is `display: none !important`), so it takes no cell.
- Tests: `italiano` reads the phone's rules.

## 2026-12-12 · Everyday English, weighed in English

**Decision.** Nassim: the Everyday figure said *Everyday Italian*; fix it. The figure was still computed from Il Mazzo's Italian table (`IT_WEIGHTS`). Only 78 of Bộ Bài's 2,202 words matched it, by sharing a spelling (*pizza*, *idea*), so every word in Bộ Bài came to 2% and *Worth learning next* offered *two*, *no* and *fine*. Nassim chose to rebuild it from English word counts, not just reword it.
- `IT_WEIGHTS` (data.js) now holds English weights. The source is wordfreq 3.1.1, English, per million words. Each word is weighed by its English; the number words' ids are Italian, so their card's English is used. A verb counts its present forms (*am*, *are*, *is*). Forms two words share are split between them. `IT_EVERYDAY` (app.js) is the 10,000 most common English forms: 472,424.8 per million.
- Left out of both sides, as Il Mazzo leaves out *il*, *di*, *che* and its little adverbs:
  - articles, determiners, pronouns, prepositions and conjunctions;
  - *will*, *would*, *shall*, *should*, *could*, *may* and *might*;
  - contractions (*it's*, *don't*), and *when*, *where*, *why* and *how*;
  - the English of Il Mazzo's unweighed adverbs (*always*, *very*, *more*, *only*, *also*, *not*…).
  The full list is in the note beside the table. *can* and *must* stay, as Il Mazzo counts *potere* and *dovere*.
- Phrases of more than one word weigh nothing, unlike Il Mazzo. wordfreq can only guess a phrase from its words, and for English its guesses were far too high: *that is* came out at 5,470 per million, *look for* at 831. The view says so.
- Result: 1,937 words weighed. Every word in Bộ Bài would take you to 46% (Il Mazzo's Italian: 57%). For a learner who knows nothing, Worth learning next starts with *be*, *have*, *one*, *do*, *like*.
- Wording: the tile reads *Everyday English* (*Everyday* on a phone), and so do the tab, the view (*of everyday English*, how often English speakers use a word, *be* against *breadcrumbs*, *the*, *of* and *that*) and the *+n%* titles.
- Limits: wordfreq counts spellings, not senses, so *fine* (the noun, a penalty) takes the adjective's uses too, as Il Mazzo's words do. *piadina*, *cannolo* and *sfogliatella* have no English count. Regenerate the table if words are added.
- Tests: `italiano` checks that every weight is a Bộ Bài word, that little words and phrases weigh nothing, that the ceiling is 40–55%, and that the tile and view never say Italian.

## 2026-12-12 · Scenes: a kitchen full of things to name in English, as Il Mazzo

**Decision.** Passed here from Il Mazzo (its commit c1ebaad, *Le scene*; Nassim chose A, Cartellini, of the canvas *Il Mazzo — Le scene, name everything in the picture*, LLPeKLng2ui6qdRhnNd8pT). The kitchen is Il Mazzo's 1600 × 1000 drawing with 133 things. Click one and name it in English; it keeps a little tag, gold if right first time, terracotta after a miss or Skip.
- Every thing is a deck noun, and naming it is a review of its Nouns card (Vietnamese → English). A miss or Skip counts wrong once, then the word is typed before the card closes, and the card is back in tomorrow's daily review.
- Checked as the deck checks a noun (`checkAnswer`): *a*, *an*, *the* or *some* may come first or not, but *a* or *an* has to fit (*an apple*, not *a apple*) and never comes before an uncountable noun (*a bread*) or a plural (*an apples*). Those are misses, with *mind a and an* or *no a or an: it can't be counted*. Il Mazzo's missing-article hint has no place here, as the deck never asks for an article.
- The picture's other names count (*a swallow* for the bird, *a gas ring* for the hob), as do its plurals where it shows several (*the clouds*). The other names can be counted unless the picture says not (`mass`: *olive oil*, *spaghetti*).
- On the menu, Scenes sits in Words after Nouns. It is a page, not a section. Addresses: `#/scenes`, `#/scenes/kitchen`. On a phone the card is a sheet over Bộ Bài's own keyboard, and the picture scrolls sideways. There are no accent keys.
- Labels are English with Vietnamese glosses: *Scenes*, *Names: on/off*, *Start again*, *first time*, *to review*, *Exit*. The card asks *What's this?*; a thing's screen-reader name is its card's Vietnamese.
- Saved in `mazzo-scene-v1`, Il Mazzo's name, under the `bo-bai:` prefix, as every store here keeps Il Mazzo's name. It is backed up and synced (`syncMergeScenes`): the later Start again of a picture wins, and anything named since on either device is kept as first named.
- `scenes.js` is plain data loaded between data.js and app.js. It is stamped, cached offline (service worker cache `bo-bai-v2`) and published. `tools/scenes/build.js` builds it from Il Mazzo's drawings (`lib.js`, `cucina.js`, copied byte for byte) and `names.js`, which names each of the drawing's Italian ids by a Bộ Bài noun. The build fails on an unnamed thing, a noun not in the deck, or two things on one noun. `tools/build-data.js` runs it after building data.js, so the picture's Vietnamese always matches the cards'.
- **32 new nouns** (1,428 → 1,460): skirting board, vineyard, curtain, geranium, doormat, tile, cooker hood, chilli, pestle and mortar, ladle, whisk, grater, knob, dish rack, chopping board, lid, steam, scales, rolling pin, drawing, magnet, jug, cork, fruit bowl, saucer, crate, clock, vase, basket, cupboard, colander, coat rack.
  - Each has a Vietnamese note, an origin line, Il Mazzo's topics (`topics` in the content) and a frequency place. The place is `after`, the noun it ranks just after, as Il Mazzo placed its Italian. *colander* and *coat rack* are Il Mazzo's *scolapasta* and *attaccapanni*, ranked where those were.
  - The 24 single words have wordfreq weights (`IT_WEIGHTS`, as on Dec 12). The phrases weigh nothing.
  - No existing word changed. Checked against data.js before the change: every old noun, note, origin line and weight is the same, the old order is kept, and topics only gained words. The one sentence that contains a new noun is *o'clock*, in a Small words example, and nothing resolves example words to nouns.
- **Judgement calls in the mapping** (`tools/scenes/names.js`):
  - Four things are new nouns because the deck's word for Il Mazzo's Italian means something else here. *orologio* is a wall clock (the deck's is the watch), *vaso* a vase (the deck's is the plant pot), *cestino* a bread basket (the deck's is the wastepaper bin), and *sportello* a cupboard door (the deck's is a counter). They became clock, vase, basket and cupboard.
  - Two of Il Mazzo's new Italian nouns are plain English words already in the deck: *mensola* is shelf and *ciotola* is bowl.
  - *mortaio* is the pestle and mortar (with *mortar*), as the deck's mortar is the builder's.
  - *caraffa* is a jug (with *carafe*), *fornello* the hob (with *burner*, *gas ring*), *caffettiera* a coffee pot (with *moka pot*, *coffee maker*), *scatola* a box (with *tin*) and *fruttiera* the fruit bowl (with *bowl*).
  - *pepe* is the deck's pepper, shown as *hạt tiêu*.
- Tests: `tests/scene.test.js` (new) and `csp` (three scripts).

## 2026-12-12 · The bottle is a plain bottle, as Il Mazzo

**Decision.** Passed here from Il Mazzo at Nassim's ask (its commit 7a9618b). In the kitchen, the bottle was dark green with a cream label and a wine-stained cork, so it read as a bottle of wine: Nassim named it *il vino* in Il Mazzo. It is now an empty bottle of clear glass with no label (the water jug's `gGlass`), with a pale glass lip and highlights, and the cork beside it is plain (`#b08a56`, not wine red). The unused `gWine` gradient is gone from the drawing's defs.
- Rather than accept *wine* for it, the thing should look like its own word. No answers changed: the bottle is still only *bottle* (the oil keeps *a bottle* as another name, as Il Mazzo's olio keeps *la bottiglia*).
- `tools/scenes/cucina.js` is Il Mazzo's 7a9618b copy, byte for byte; `scenes.js` rebuilt from it.
- Tests: `tests/scene.test.js` checks the bottle stays plain (it uses `sc-gGlass`, has no wine or label colours, and the defs have no `sc-gWine`).

## 2026-12-13 · Biochemistry: 200 nouns of plant-active R&D

**Decision.** Nassim asked for a nouns section for biochemistry, for work that develops an active from a plant and then the active into a product (antibacterial, anti-inflammatory, anti-ageing). He saw a first list of 200, said it was too basic and asked for specialist words only, then approved the second list. It is a section of its own, **Biochemistry**, in Words after Nouns and Scenes, so the everyday Nouns deck, its map and My English stay as they were.
- **The words**, 25 per topic, in the order the work runs: Sourcing and plant science (chemotype, voucher specimen, elicitor), Extraction and processing (percolation, macroporous resin, lyophilisation), Phytochemistry (secondary metabolite, aglycone, lipophilicity), Biochemical mechanisms (bioavailability, transcription factor, senescence), Bioactivities (minimum inhibitory concentration, inflammaging, melanogenesis), Skin science (stratum corneum, transepidermal water loss, acid mantle), Formulation and delivery (humectant, rheology modifier, penetration enhancer), Analysis, testing and regulation (calibration curve, challenge test, product information file). None is a Nouns card (`validateEnglish` warns otherwise). Words Nouns already has (skin, laboratory, analysis, cream, allergy) stay there.
- **Data.** `content/biochem.json` (answer, Vietnamese prompt, `count`, `also`, note, topic) and `content/biochem-themes.json`. `tools/build-data.js` writes `BIOCHEM_ITEMS`, `BIOCHEM_THEMES` (keys `bio-…`) and `BIOCHEM_ORDER` (the content's order).
- **Cards.** Noun cards (`kind: 'noun'`), checked by `checkAnswer` as Nouns are: *a*, *an* or *the* may come first, but it must fit. `count` is `c`, `u`, `both` or the new `pl`, a plural-only term (*aerial parts*, *intercellular lipids*), which takes no *a* or *an* and says so (*is plural*). An initialism said letter by letter (*MIC*, *TEWL*, *NMF*) takes *a* or *an*: *an MIC* is how it's said, *a MIC* how some read it. Nouns' initialisms (*TV*, *ATM*) don't start with such a letter, so Nouns is unchanged.
- **Other answers.** Abbreviations (MIC, ROS, TEWL, NMF, MMP, ECM, DEJ, LOD, CoA, GMP, PIF, AMR, MoA), the *-ize* spellings (Oxford British too) and the American ones the literature uses (*edema*, *photoaging*, *signaling*, *fiber*) are accepted; the card always shows the British form. Other names: *freeze-drying* for lyophilisation, *standard curve*, *permeation enhancer*, *wildcrafting* and so on.
- **Notes.** Every term has a Vietnamese note in the house style: the stress (with IPA where it trips people, as *apoptosis*' silent *p*), an irregular plural (*herbaria*, *calli*, *matrices*), the abbreviation, a collocation or the term's pair (*upregulation*/*downregulation*). They may name a prefix's meaning (*phyto-*, *hyper-*, *-itis*), since the section has no origin line. 11 terms are spelt the same in Vietnamese (polyphenol, flavonoid, anthocyanin, terpenoid, saponin, phytosterol, carotenoid, cytokine, prostaglandin, tyrosinase, liposome): for those the card tests spelling, and listening teaches the stress.
- **Stores.** `biochem-stats-v1`, `-iten-v1`, `-listen-v1`, their `:srs` and `:hist`, and `biochem-assoc-v1`, under `bo-bai:`. `storageKeys()` and `syncedKeys()` read them from `SUBJECTS`, so they are backed up and synced with the usual merge rules. In the daily review (`RIPASSO_SECTIONS`, *biochemistry term*). Not in My English (`IT_WORD_SECTIONS`), which counts everyday English. No origin lines yet.
- **Where.** Address `#/biochemistry` (a topic: `#/biochemistry/bio-chiet`). Menu line *Hóa sinh: từ dược liệu đến sản phẩm*; the heading's gloss *hóa sinh*.
- Tests: `tests/biochem.test.js` (new); `scene` now lists Biochemistry after Scenes in the menu.

**For the native speaker to check:** all 200 prompts are new, so all want a read. The ones I was least sure of: *chất kích kháng* (elicitor), *kiểu hóa học (hóa kiểu)* (chemotype), *phương pháp ngấm kiệt* (percolation), *nhựa hấp phụ đại lỗ* (macroporous resin), *cảm ứng mật độ vi khuẩn* (quorum sensing), *viêm mạn tính do lão hóa* (inflammaging), *sự điều hòa tăng* (upregulation), *sự glycat hóa* (glycation), *tái chế nâng cấp* (upcycling), *thử nghiệm hiệu quả bảo quản* (challenge test), *chất khóa ẩm* (occlusive), *chất trợ tan* (solubiliser), *sự vi bao* (encapsulation), *chất điều chỉnh lưu biến* (rheology modifier), *lớp màng axit của da* (acid mantle).

## 2026-12-13 · Biochemistry: your own terms and topics

**Decision.** Nassim asked that, in Biochemistry only, you can add new cards and new topics. Built without a canvas: the forms sit in the map, the way the association's box sits on a card.
- **Where.** A dashed **＋ New topic** row at the foot of Biochemistry's map. In every topic's panel, built-in or yours, **＋ New card** opens the card's form there. Your cards in that topic are listed under it with **Edit** and **Delete**. A topic of yours also has **Rename** and **Delete topic**. Built-in cards and topics can't be changed. No other section has any of this (`cfg.ownCards`).
- **A card.** Vietnamese, English, *a or an* (`c` a or an, `u` never, `pl` plural, never: as the built-in `count`), *Also right* (abbreviations, other spellings, commas between) and an optional note. A leading *a*, *an* or *the* is taken off the term. It's refused with the Vietnamese or the English empty, with an English term already a card (it says where), or with a Vietnamese prompt another card has (add a word in brackets). It's checked as the built-in terms are (`checkAnswer`). The note is plain text: escaped, a line break kept. After a card is added the form stays open, empty, for the next one; *Close* ends it. A card added to a topic in your hand joins the hand.
- **A topic.** An English and a Vietnamese name, both needed; a name already on the map is refused. It goes after the eight, opens at once, and asks for its first card. With no cards yet its row says *no cards yet* and its ＋ Add is off.
- **Delete** asks first, in the panel (*Delete X and your answers to it? Delete · Keep it*). A card's answers, schedule and association go with it. A topic goes with its cards.
- **Store.** `biochem-own-v1` (under `bo-bai:`), an entry an id (`my-c…` a card, `my-t…` a topic): `{ type: 'card', topic, vi, term, count, alts, note, made, at }` or `{ type: 'topic', label, en, made, at }`. In backups, and synced as `latest`: each entry on its own, the newer edit winning; one deleted on one device and untouched on the other goes. A card's records are under its id, so editing its words keeps its history.
- **In place.** `bioOwnApply` puts the entries in the section's own copies of `BIOCHEM_ITEMS`, `BIOCHEM_THEMES` and `BIOCHEM_ORDER`, built-in first, in creation order, in place (the round, the map and the hand hold those arrays). It runs at start-up before the address is read (a link to a topic of yours opens it) and the section opens, after every save, after a sync or a restore. Cards whose topic is gone and broken entries are passed over. The start-up check (`validateEnglish`) still checks the built-in terms only. The bell's kept Ripasso count follows `bioOwnRev`.
- **The map redrawn.** The forms are drawn from `bioDraft` (what's typed, kept on every keystroke), so a redraw keeps a half-typed card; `mapPatch` now puts in any `[data-part]` (the ＋ New topic row) as it does the rows and the panel, and finds a focused box again. The panel is drawn twice (in the row on a phone, beside the map on a computer), so nothing in it has an id; `bioFocus` finds the copy you can see.
- **Tests.** `tests/biochem-own.test.js`: the buttons, every refusal, a card in a built-in topic and in your own, the note escaped, a round with it, editing keeping its record, the hand, a redraw keeping a half-typed card, Escape, renaming, deleting (with its records, and off the daily review), the store, its merge rule, a card arriving from another device, a fresh start, and a broken store.

## 2026-12-13 · Deck size in whole verbs, as Il Mazzo

- In a Present simple conjugation round the Deck size slider moves one verb's forms at a time: two with *I* and *you*, six with all six (Nassim, for Il Mazzo, then here). `verbStep(cards)` is the number of forms each verb brings when every card is a conjugation and every verb brings the same number, else 1. `refreshDeckSliders` gives the single slider that `step` and `min` when both the pool and the deck are whole verbs; the two sliders after *Practise the ones I missed*, a pick of single forms, Past simple's one-card verbs and mixed sections stay at 1. The infinitive card isn't one of the deck's cards, so it doesn't count. `handleGameResize` rounds the value to the step itself (a browser snaps it; jsdom doesn't). Tests: `tests/deck-sliders.test.js`.

## 2026-12-13 · The card as a playing card, as Il Mazzo

- Nassim chose C1 of Il Mazzo's canvas *Il Mazzo — the card as real card* (14ZAmZsBw7Vzd9vCpbbsLA) for Il Mazzo, then asked for it here. The same block ends `app.css`: sharp corners and a plain face. The same day Nassim dropped C1's linen (its lines read as little squares) and both lines of its printed frame (`.card::after` is `content: none`), so the corner marks and the back's stamp keep their old places. The № stays top right, with no second index at the foot.
- In a round the next two cards of the deck lie askew beneath it: `#game-area::before` and `::after`, pinned to the round's card (or the one peeked at, never the dealt-away ghost) by anchor positioning, inside `@supports (anchor-name: …)`; without it the card shows alone. The card's own `overflow: hidden` clips its pseudo-elements, so it can't draw them itself. The deck first touched the Check button, so the card keeps more room under it (34px, 22px on a phone) and the lower card drops less; on a phone, upright or on its side, the deck sits closer. Il Mazzo's `docs/decisions.md` has the rest.
- **Tests.** `tests/card-face.test.js`.

## 2026-12-17 · Il Mazzo's changes of 13–17 Dec, brought over

Nassim asked for Il Mazzo's recent changes here, all but the iPhone app's. Il Mazzo's `docs/decisions.md` has the why of each; what differs here:

| Change | Here |
|---|---|
| The gap above the floating band is the page itself | As Il Mazzo |
| The card's back fills a phone's screen; the check key reads *Next* (Il Mazzo's *Avanti*, aria-label *Next card*); the retyped word opens the back; the swipe | Tests: `back-full` |
| The keys under your thumbs: type on the lift, the nearest key, ⌫ held repeats, the answer box's mirror and cursor | The top row is punctuation, not accents. Tests: `kb-touch` |
| The round's top: no doubled gap under a home-screen phone's status bar | As Il Mazzo |
| A resumed deck rebuilds each card from today's data | Tests: `saved-deck` |
| Notes run on: no `<br>` before the tip | All 2,074 in `content/*.json`, Biochemistry's too, and the 13–19 numbers' note. The adjectives' forms line (*big → bigger → biggest*), which the build adds, keeps its line. `bobai` refuses a `<br>` |
| The example runs on after the note; cards 58px taller; the foot fades only while there's more below, 120px (80px on a phone) | Tests: `card-back` |
| Pages deploy waits and tries once more | As Il Mazzo |
| Quicker tests: one stylesheet parse and one data check per process | As Il Mazzo; the suite order is Bộ Bài's own |
| The end card, cleaner, with the round's topics (no message, no headings, × to leave, faint rings on the squares) | *⇄ EN → VI now open*; a band shows no words. Tests: `round-topics` (on a noun topic, not Mio) |
| Known, eased: out at 3 wrong in a row, a 4th miss in the last 10, more than 1 in 3 over the last 20; How it's scored as two tables | *↻ Review*, *⇄ EN → VI*. Tests: `knowing` (Il Mazzo's, on Bộ Bài's words) |

**Left out.**

| Change | Why |
|---|---|
| The iPhone app (`native/`) | Nassim's choice |
| The fonts, the site's own | Done for the iPhone app, and Il Mazzo's files hold only Latin: Bộ Bài's Vietnamese needs Google's Vietnamese sets too |
| The icon, 4C | Il Mazzo's App Store icon |
| Il percorso (eight changes) | Hidden here since the copy |
| Synonyms on the card's back | Il Mazzo's Italian data; never brought here |
| Italian content: the adverbs' prompts (*più*, *affatto*, *davvero*, *molto*…) | Italian words. The everyday nouns and *Materiali* came after, as English cards (next entry) |
| Suites sharing processes (`tests/worker.js`) | 16 suites run in 15 s here |

## 2026-12-17 · Everyday nouns and Materials, as English cards

**Decision.** Nassim asked for Il Mazzo's 8c03ab6 here too (its 53 everyday nouns and the *Materiali* topic). Nouns 1,460 → 1,545, topics 37 → 38. Tests: `everyday-nouns` (new); `scene` and `biochem` count 1,545.

| What | How |
|---|---|
| 85 new cards | 84 of Il Mazzo's 92, and *cotton* (Il Mazzo's *cotone*, in its lists since the copy but never a card here). Each has a Vietnamese note, an origin line, Il Mazzo's topic (`topics`) and a place where Il Mazzo ranked its Italian (`after`: the nearest noun before it that's a card here) |
| Months | Capitalised, as the days: *January* … *December*, prompts *tháng Một* … *tháng Mười Hai* |
| *mum*, *dad* | Cards of their own (*mẹ / bố (cách gọi thân mật)*), as Il Mazzo's *mamma*, *papà*. *mother* and *father* still take them |
| Materials (*Vật liệu*), 45 | 36 new, and 9 older cards tagged in: material, wood, paper, stone, brick, cement, wool, silk, plaster. Not iron, skin, rubber, cork or glass: here those cards are the clothes iron, a person's skin, the eraser, the stopper and the drinking glass. The topic is `materiali` in `italian-source.json`, its nouns given by `topics` |
| *soft toy* | In Objects, not Materials: the English is the toy, not Il Mazzo's *peluche* the plush |
| Weights | wordfreq 3.1.1, as on Dec 12: 75 new single words. *May* has none (its spelling is the modal, which the measure leaves out); phrases none. *drink*, *cost*, *lead* and *relative* already weighed as verbs or an adjective, and a word is one word across sections, so they're unchanged. *felt* takes the past of *feel*'s count too (spellings, not senses) |

**Not brought**, as their English is a card already: *vetro* (glass), *sughero* (cork), *ferie* (holiday), *soggiorno* (living room), *televisore* (television), *minestra* (soup, after *zuppa*), *stoffa* (cloth: *rag*'s and *fabric*'s other answer). *torto* (the wrong) neither: in English it's mostly an adjective.

Checked against data.js before: every old noun, note, origin line and weight is the same, the old order is kept, and topics only gained words.

## 2026-12-22 · Il Mazzo's changes of 17–22 Dec, brought over

Nassim asked for some of Il Mazzo's latest features here (its commits after `9f812fe`, up to `4e0f155`). Il Mazzo's `docs/decisions.md` has the why of each; what differs here:

| Change | Here |
|---|---|
| The round's two circles: its menu and Exit (a ×) side by side at the right; a phone shows the section's short name | *Daily review* → *Review*. Tests: `round-menu` |
| My English's two totals are the two directions | *Vietnamese → English*, then *English → Vietnamese*; *VI → EN* and *EN → VI* on a phone. Tests: `italiano` |
| Hints under the word | See below. Tests: `en-hints` |
| A line under an open topic's squares: known English → Vietnamese, to work on, not tried | As Il Mazzo, 4px. Tests: `round-menu` |
| No *opens with N more known* in a locked topic's panel; no *known* over the %; the key on a line of its own | As Il Mazzo |
| After a miss, only an English answer is typed again | English → Vietnamese shows the answer and moves on: the typing is for the English spelling |
| The round's menu: no direction switch, the actions a list with a line each | *Choose*, *Save*. The direction is chosen before the round |
| Shuffle in the card's top-left corner, with a short cut of the deck | Tests: `card-shuffle` |
| A done dot's tag on hover, with what you typed on a miss | Tests: `round-dots` |

**Hints, written for Vietnamese.** Il Mazzo reworded its English to *(as in …)* and draws only those. Here no prompt changed; the rule (`viHint`, `VI_PART`) reads the brackets as they are:

- A bracket that closes its meaning is a hint, drawn under it in small plain type: *không (phủ định)*, *kem (để ăn)*. 144 nouns have one.
- After several meanings it is for them all (*giỏi, tốt (làm việc gì)*). On an earlier one, each meaning stands apart with a dot between (*vì (đứng đầu câu), do*). Other commas stay commas.
- These stay in the line: a word that finishes the phrase (*đúng (là)*, *xuống (dưới)*, listed in `VI_PART`), a bracket inside the phrase (*anh (em) rể*, *(không) … chút nào*), an abbreviation (*MIC*), Pronouns' questions, and Articles' *(nói chung)*.
- A new small word whose bracket finishes the phrase goes in `VI_PART`.

**Left out.**

| Change | Why |
|---|---|
| Scenes out of the Words menu | In Il Mazzo they open from Il percorso, which is hidden here: they would be out of reach |
| Grammar in four sections | Il Mazzo's four were drawn for its Italian sections; Bộ Bài's six (Articles, Say it with be…) need a grouping of their own. Done the same day: next entry |
| Questo e quello (*this, that, all, some…*) | Italian cards; it would need an English deck written for it |
| The menus in English | They already are |
| Racconti's *per Varese* note, the billing kill switch | No stories here; the switch guards the Google project Il Mazzo's server uses |

## 2026-12-22 · Four grammar sections

**Decision.** Nassim chose to join the six grammar sections into four, as Il Mazzo did (its `4e0f155`), with the grouping suggested in chat (no canvas). The two new names were mine, after Il Mazzo's *My, this, some* and *Expressions*.

| Section | Was | Cards |
|---|---|---|
| A, the, my (`determiners`, `#/a-the-my`) | Articles + Possessives | 167 in 12 topics |
| Pronouns | the same | 82 in 6 topics |
| Prepositions | the same | 99 in 6 topics |
| Expressions (`expressions`, `#/expressions`) | Say it with be + Phrases | 134 in 12 topics |

- **Built as Present simple is**: `parts`, no stores of their own. Every card keeps its record in the store it had, and no saved key was renamed. `RETIRED` sends the old addresses, the last section, a kept hand (`loadHand`) and a kept round (`resumeDeck`) to the joined section.
- On the map each old section is a group, under its old name. The pairs share no card, key or Vietnamese prompt; the start-up check now watches the joined lists too.
- **Phrases is on the map** for the first time, so it gains a history (`frasi-…:hist`, in backups and sync) and its theme chips and weakest list are gone. No section had either any more, so their code went, with the Italian backwards verbs' chooser (`mpFacet`), as in Il Mazzo.
- Il Mazzo's `partWays` and `furtherOn` came with the engine; nothing here uses them yet.
- **My English's grammar patterns** follow the sections, 36 of them. The list still had Il Mazzo's Italian rows: Articles as one row called *Al contrario*, verbs in *-are* and *-ire*, 296 invariable adjectives, and no prepositions. Now each grammar topic is a pattern under its section, with regular and irregular verbs, and numbers. Articles had also counted as one nameless word in the totals; it doesn't now.
- Tests: `grammar-sections`.

**For the native speaker to check:** *cách diễn đạt* (Expressions), *mạo từ và sở hữu* (A, the, my).
