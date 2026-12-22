# Bộ Bài

British English flashcards for a Vietnamese speaker, at https://nassim55.github.io/bo-bai/.

A copy of [Il Mazzo](https://github.com/Nassim55/il-mazzo) (Italian flashcards), with English content in place of the Italian. The two now grow separately.

| Section | Cards | What you type |
|---|---|---|
| Nouns | 1,545 in 38 topics | the English noun; a, an or the may come first, but it must be the right one |
| Biochemistry | 200 in 8 topics, and your own | the English term, as Nouns (plant-active R&D, from sourcing to testing the product; MIC, TEWL and other abbreviations count). Add your own cards to any topic, and topics of your own, from the map |
| Adjectives | 296 | the adjective (the card's back shows big → bigger → biggest) |
| Present simple | 239 verbs | the verb, or the verb with a person (she speaks) |
| Past simple | 235 verbs | I spoke (the pronoun is optional; I have spoken also counts) |
| Small words | 290 | always, still, because… with an example on the back |
| Numbers | 0 – 1,000,000 | British: one hundred and five |
| A, the, my | 167 phrases in 12 topics | articles and possessives: an apple, my book, Lan's book |
| Pronouns | 82 phrases in 6 topics | I love her, it's raining |
| Prepositions | 99 phrases in 6 topics | on Monday, at school, good at |
| Expressions | 134 phrases in 12 topics | I'm hungry, it's cold, there is, and everyday phrases |

Scenes, beside Nouns in the menu, is a picture full of things to click and name in English: the kitchen has 133, each a noun of the deck, and naming one counts as a review of its card.

Every card has a Vietnamese prompt. Answers ignore capitals and punctuation, short forms count as long ones (I'm = I am), and Vietnamese answers count without their tone marks.

The content lives in `content/*.json`. `node tools/build-data.js` turns it into `data.js`, then builds `scenes.js` (the pictures, from `tools/scenes/`). See `CLAUDE.md` for how to work on it.
