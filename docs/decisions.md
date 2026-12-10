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

**Not yet working: Vietnamese voice in Hands-free.** It asks Il Mazzo's Worker for a `vi` voice, and the Worker has only `it` and `en`. The device's own Vietnamese voice is used meanwhile.
